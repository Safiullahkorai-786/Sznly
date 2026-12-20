-- Phase 4: transactional referrals, redeemable premium-time rewards, and billing foundations.
-- Payment activation remains disabled until a verified provider webhook is configured.

alter table public.reward_ledger
  drop constraint if exists reward_ledger_reward_type_check;
alter table public.reward_ledger
  add constraint reward_ledger_reward_type_check
  check (reward_type in ('premium_design_unlock', 'premium_days'));

create table public.plan_catalog (
  id text primary key check (id ~ '^[a-z][a-z0-9_-]{1,39}$'),
  display_name text not null check (char_length(display_name) between 1 and 80),
  billing_interval text not null check (billing_interval in ('free', 'month', 'year')),
  price_minor bigint check (price_minor is null or price_minor >= 0),
  currency text not null default 'PKR' check (currency ~ '^[A-Z]{3}$'),
  features jsonb not null default '{}'::jsonb check (jsonb_typeof(features) = 'object'),
  enabled boolean not null default true,
  checkout_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id text not null references public.plan_catalog(id) on delete restrict,
  provider text not null check (provider in ('stripe', 'manual')),
  provider_customer_id text,
  provider_subscription_id text unique,
  status text not null check (status in ('incomplete', 'trialing', 'active', 'past_due', 'cancelled', 'expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subscription_period_check check (
    current_period_end is null or current_period_start is null
    or current_period_end > current_period_start
  )
);

insert into public.plan_catalog (id, display_name, billing_interval, price_minor, currency, features, enabled, checkout_enabled)
values
  ('free', 'Free', 'free', 0, 'PKR',
   '{"active_invitations":1,"themes":"standard","media_limit_mb":10,"custom_domain":false,"analytics":false}'::jsonb,
   true, false),
  ('premium-monthly', 'Premium Monthly', 'month', null, 'PKR',
   '{"active_invitations":-1,"themes":"all","media_limit_mb":100,"custom_domain":true,"analytics":true}'::jsonb,
   true, false),
  ('premium-yearly', 'Premium Yearly', 'year', null, 'PKR',
   '{"active_invitations":-1,"themes":"all","media_limit_mb":100,"custom_domain":true,"analytics":true}'::jsonb,
   true, false)
on conflict (id) do nothing;

alter table public.plan_catalog enable row level security;
alter table public.subscriptions enable row level security;

create policy "plan_catalog_enabled_read"
  on public.plan_catalog for select to authenticated
  using (enabled);

create policy "subscriptions_owner_read"
  on public.subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.plan_catalog, public.subscriptions from public, anon, authenticated;
grant select on public.plan_catalog, public.subscriptions to authenticated;
grant all on public.plan_catalog, public.subscriptions to service_role;

create index subscriptions_user_status_idx
  on public.subscriptions(user_id, status, current_period_end desc);
create unique index entitlements_source_ref_unique
  on public.entitlements(source, source_ref)
  where source_ref is not null;

create trigger plan_catalog_set_updated_at
  before update on public.plan_catalog
  for each row execute function private.set_updated_at();

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function private.set_updated_at();

create or replace function public.get_or_create_referral_code()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_code text;
begin
  if v_user_id is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;

  select unique_code into v_code
  from public.referral_codes
  where user_id = v_user_id;

  if v_code is not null then
    return v_code;
  end if;

  for attempt in 1..5 loop
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    begin
      insert into public.referral_codes(user_id, unique_code)
      values (v_user_id, v_code);
      return v_code;
    exception when unique_violation then
      if exists (select 1 from public.referral_codes where user_id = v_user_id) then
        select unique_code into v_code
        from public.referral_codes where user_id = v_user_id;
        return v_code;
      end if;
    end;
  end loop;

  raise exception 'could not create referral code';
end;
$$;

create or replace function public.claim_referral_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_code public.referral_codes%rowtype;
  v_referral_id uuid;
  v_email_confirmed_at timestamptz;
  v_created_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;
  if p_code is null or p_code !~ '^[A-Za-z0-9]{6,20}$' then
    raise exception 'invalid referral code' using errcode = '22023';
  end if;

  select email_confirmed_at, created_at into v_email_confirmed_at, v_created_at
  from auth.users where id = v_user_id;
  if v_email_confirmed_at is null then
    raise exception 'verify your email before claiming a referral code' using errcode = '42501';
  end if;
  if v_created_at < pg_catalog.now() - interval '7 days' then
    raise exception 'referral codes can only be claimed within seven days of account creation' using errcode = '42501';
  end if;

  select * into v_code
  from public.referral_codes
  where unique_code = upper(p_code)
  for update;

  if not found or v_code.status <> 'active' or v_code.usage_count >= v_code.max_uses then
    raise exception 'referral code is unavailable' using errcode = '22023';
  end if;
  if v_code.user_id = v_user_id then
    raise exception 'you cannot use your own referral code' using errcode = '22023';
  end if;
  if exists (select 1 from public.referrals where referred_user_id = v_user_id) then
    raise exception 'a referral code has already been claimed for this account' using errcode = '23505';
  end if;

  insert into public.referrals(referrer_id, referred_user_id, code_id)
  values (v_code.user_id, v_user_id, v_code.id)
  returning id into v_referral_id;

  update public.referral_codes
  set usage_count = usage_count + 1,
      status = case when usage_count + 1 >= max_uses then 'exhausted' else 'active' end,
      used_at = pg_catalog.now()
  where id = v_code.id;

  return v_referral_id;
end;
$$;

create or replace function public.redeem_referral_reward(
  p_reward_id uuid,
  p_invitation_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_reward public.reward_ledger%rowtype;
  v_entitlement_id uuid;
begin
  if v_user_id is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;

  select * into v_reward
  from public.reward_ledger
  where id = p_reward_id and user_id = v_user_id
  for update;

  if not found or v_reward.status <> 'available' or v_reward.reward_type <> 'premium_days' then
    raise exception 'reward is unavailable or already redeemed' using errcode = '22023';
  end if;

  if not exists (
    select 1 from public.invitations
    where id = p_invitation_id and owner_id = v_user_id
  ) then
    raise exception 'invitation not found' using errcode = '42501';
  end if;

  insert into public.entitlements(
    user_id, invitation_id, entitlement_type, source, source_ref, starts_at, ends_at, status
  )
  values (
    v_user_id, p_invitation_id, 'premium', 'referral', v_reward.referral_id,
    pg_catalog.now(), pg_catalog.now() + interval '30 days', 'active'
  )
  returning id into v_entitlement_id;

  update public.reward_ledger
  set status = 'redeemed', redeemed_at = pg_catalog.now(), invitation_id = p_invitation_id
  where id = v_reward.id;

  return v_entitlement_id;
end;
$$;

create or replace function private.qualify_referral_after_first_publish()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_referral public.referrals%rowtype;
begin
  if new.status <> 'published' then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'published' then
    return new;
  end if;

  select * into v_referral
    from public.referrals
    where referred_user_id = new.owner_id and status = 'pending'
    for update;

    if found then
      update public.referrals
      set status = 'qualified', qualified_at = pg_catalog.now()
      where id = v_referral.id;

      insert into public.reward_ledger(user_id, referral_id, reward_type, status)
      values (v_referral.referrer_id, v_referral.id, 'premium_days', 'available')
      on conflict (referral_id) do nothing;
    end if;
  end if;
  return new;
end;
$$;

create trigger invitation_qualifies_referral
  after insert or update of status on public.invitations
  for each row execute function private.qualify_referral_after_first_publish();

revoke all on function public.get_or_create_referral_code() from public, anon;
revoke all on function public.claim_referral_code(text) from public, anon;
revoke all on function public.redeem_referral_reward(uuid, uuid) from public, anon;
grant execute on function public.get_or_create_referral_code() to authenticated;
grant execute on function public.claim_referral_code(text) to authenticated;
grant execute on function public.redeem_referral_reward(uuid, uuid) to authenticated;
revoke all on function private.qualify_referral_after_first_publish() from public, anon, authenticated;

comment on table public.plan_catalog is
  'Plan limits and feature flags. Premium prices and checkout remain disabled until payment configuration is approved.';
comment on table public.subscriptions is
  'Provider-neutral subscription records. Only trusted server-side billing integration may write subscription state.';
comment on function public.claim_referral_code(text) is
  'Atomically attributes one verified account to one active referral code; self-referrals and repeat claims are rejected.';
comment on function public.redeem_referral_reward(uuid, uuid) is
  'Atomically redeems one available 30-day premium referral reward against an invitation owned by the caller.';

-- Enforce the published-invitation limit at the database boundary, not only in the UI.
create or replace function private.enforce_invitation_plan_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_has_premium boolean;
  v_active_count integer;
begin
  if new.status <> 'published' then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'published' then
    return new;
  end if;

  select
      exists (
        select 1 from public.subscriptions s
        where s.user_id = new.owner_id
          and s.status in ('active', 'trialing')
          and (s.current_period_end is null or s.current_period_end > pg_catalog.now())
      )
      or exists (
        select 1 from public.entitlements e
        where e.user_id = new.owner_id
          and e.invitation_id = new.id
          and e.entitlement_type = 'premium'
          and e.status = 'active'
          and e.starts_at <= pg_catalog.now()
          and (e.ends_at is null or e.ends_at > pg_catalog.now())
      )
    into v_has_premium;

    if not v_has_premium then
      perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.owner_id::text, 0));
      select count(*)::integer into v_active_count
      from public.invitations i
      where i.owner_id = new.owner_id
        and i.id <> new.id
        and i.status = 'published'
        and i.expires_at > pg_catalog.now();

      if v_active_count >= 1 then
        raise exception 'Free plan allows one active published invitation. Redeem a Premium reward or upgrade your plan.'
          using errcode = 'P0001';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger invitations_enforce_plan_limit
  before insert or update of status on public.invitations
  for each row execute function private.enforce_invitation_plan_limit();

revoke all on function private.enforce_invitation_plan_limit() from public, anon, authenticated;
