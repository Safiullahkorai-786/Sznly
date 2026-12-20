-- Phase 5: Safepay recurring billing, signed webhooks, and provider-owned subscription state.
-- No live plan IDs, credentials, or checkout activation are included in source control.

alter table public.subscriptions
  drop constraint if exists subscriptions_provider_check;
alter table public.subscriptions
  add constraint subscriptions_provider_check
  check (provider in ('safepay', 'manual'));

alter table public.subscriptions
  add column if not exists provider_reference text,
  add column if not exists provider_plan_id text;

create unique index if not exists subscriptions_provider_reference_unique
  on public.subscriptions(provider_reference)
  where provider_reference is not null;

alter table public.plan_catalog
  add column if not exists provider_plan_id text;

create unique index if not exists plan_catalog_provider_plan_unique
  on public.plan_catalog(provider_plan_id)
  where provider_plan_id is not null;

create table public.payment_webhook_events (
  provider text not null check (provider = 'safepay'),
  event_id text not null check (char_length(event_id) between 1 and 200),
  event_type text not null check (char_length(event_type) between 1 and 160),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  primary key (provider, event_id)
);

alter table public.payment_webhook_events enable row level security;
revoke all on public.payment_webhook_events from public, anon, authenticated;
grant all on public.payment_webhook_events to service_role;

comment on table public.payment_webhook_events is
  'Raw, deduplicated Safepay webhook inbox. Only trusted server-side code can read or write payment events.';

create or replace function public.process_safepay_webhook(
  p_event_id text,
  p_event_type text,
  p_payload jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_data jsonb;
  v_reference text;
  v_subscription_id text;
  v_plan_interval text;
  v_current_period_end timestamptz;
  v_period_start timestamptz;
  v_period_end timestamptz;
  v_inserted_event_id text;
begin
  if p_event_id is null or char_length(p_event_id) not between 1 and 200
     or p_event_type is null or char_length(p_event_type) not between 1 and 160
     or p_payload is null or jsonb_typeof(p_payload) <> 'object' then
    raise exception 'invalid webhook event envelope' using errcode = '22023';
  end if;

  insert into public.payment_webhook_events(provider, event_id, event_type, payload)
  values ('safepay', p_event_id, p_event_type, p_payload)
  on conflict (provider, event_id) do nothing
  returning event_id into v_inserted_event_id;

  if v_inserted_event_id is null then
    return false;
  end if;

  if p_event_type not in (
    'subscription.created',
    'subscription.payment.succeeded',
    'subscription.payment.failed',
    'subscription.cancelled'
  ) then
    update public.payment_webhook_events
      set processed_at = pg_catalog.now()
      where provider = 'safepay' and event_id = p_event_id;
    return true;
  end if;

  v_data := p_payload -> 'data';
  v_reference := v_data ->> 'reference';
  v_subscription_id := coalesce(v_data ->> 'subscription_id', v_data ->> 'sub_id');

  if v_reference is null then
    raise exception 'Safepay subscription event is missing its merchant reference'
      using errcode = '22023';
  end if;

  select pc.billing_interval, s.current_period_end
    into v_plan_interval, v_current_period_end
    from public.subscriptions s
    join public.plan_catalog pc on pc.id = s.plan_id
    where s.provider = 'safepay' and s.provider_reference = v_reference
    for update of s;

  if not found then
    raise exception 'No pending Sznly subscription matches this Safepay reference'
      using errcode = 'P0002';
  end if;

  if p_event_type = 'subscription.created' then
    update public.subscriptions
      set provider_subscription_id = coalesce(v_subscription_id, provider_subscription_id),
          status = case when status = 'active' then status else 'incomplete' end
      where provider = 'safepay' and provider_reference = v_reference;

  elsif p_event_type = 'subscription.payment.succeeded' then
    v_period_start := case
      when v_current_period_end is not null and v_current_period_end > pg_catalog.now()
        then v_current_period_end
      else pg_catalog.now()
    end;
    v_period_end := v_period_start + case
      when v_plan_interval = 'year' then interval '1 year'
      else interval '1 month'
    end;

    update public.subscriptions
      set provider_subscription_id = coalesce(v_subscription_id, provider_subscription_id),
          status = 'active',
          current_period_start = v_period_start,
          current_period_end = v_period_end,
          cancel_at_period_end = false
      where provider = 'safepay' and provider_reference = v_reference;

  elsif p_event_type = 'subscription.payment.failed' then
    update public.subscriptions
      set provider_subscription_id = coalesce(v_subscription_id, provider_subscription_id),
          status = 'past_due'
      where provider = 'safepay' and provider_reference = v_reference;

  elsif p_event_type = 'subscription.cancelled' then
    update public.subscriptions
      set provider_subscription_id = coalesce(v_subscription_id, provider_subscription_id),
          status = 'cancelled',
          cancel_at_period_end = false
      where provider = 'safepay' and provider_reference = v_reference;
  end if;

  update public.payment_webhook_events
    set processed_at = pg_catalog.now()
    where provider = 'safepay' and event_id = p_event_id;

  return true;
end;
$$;

revoke all on function public.process_safepay_webhook(text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.process_safepay_webhook(text, text, jsonb)
  to service_role;

comment on function public.process_safepay_webhook(text, text, jsonb) is
  'Service-role-only, idempotent Safepay webhook processor. Event inbox insertion and subscription state transition commit atomically.';
