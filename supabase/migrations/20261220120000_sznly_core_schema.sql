-- Sznly core relational model.
-- All user-owned records reference auth.users directly; no client-provided owner IDs
-- are trusted without matching RLS policies.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 80),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 2048),
  locale text not null default 'en' check (char_length(locale) between 2 and 16),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Public-facing profile fields only; authentication and authorization remain in Supabase Auth.';

create table public.occasions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  occasion_type text not null check (char_length(occasion_type) between 1 and 40),
  slug text not null default lower(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)),
  status text not null default 'draft' check (status in ('draft', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint occasions_owner_slug_unique unique (owner_id, slug),
  constraint occasions_id_owner_unique unique (id, owner_id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  occasion_id uuid not null,
  theme text not null check (char_length(theme) between 1 and 80),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  slug text not null unique default lower(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)),
  validated_content jsonb not null default '{}'::jsonb
    check (jsonb_typeof(validated_content) = 'object'),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint invitations_occasion_owner_fk
    foreign key (occasion_id, owner_id)
    references public.occasions(id, owner_id) on delete cascade,
  constraint invitations_id_owner_unique unique (id, owner_id),
  constraint invitations_publication_window_check
    check (status <> 'published' or (
      published_at is not null and expires_at is not null and expires_at > published_at
    ))
);

comment on table public.invitations is 'Invitation drafts and published invitations. Slugs are globally unique and remain reserved after expiry.';
comment on column public.invitations.validated_content is 'Editor content JSON. Guest access is exposed only through an explicit allow-listed view.';

create table public.invitation_events (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  event_type text check (event_type is null or char_length(event_type) <= 40),
  starts_at timestamptz not null,
  iana_timezone text not null default 'UTC' check (char_length(iana_timezone) between 1 and 64),
  venue text check (venue is null or char_length(venue) <= 160),
  address text check (address is null or char_length(address) <= 500),
  coordinates jsonb check (
    coordinates is null or (
      jsonb_typeof(coordinates) = 'object'
      and case
        when jsonb_typeof(coordinates -> 'lat') = 'number'
          and jsonb_typeof(coordinates -> 'lng') = 'number'
        then (coordinates ->> 'lat')::numeric between -90 and 90
          and (coordinates ->> 'lng')::numeric between -180 and 180
        else false
      end
    )
  ),
  dress_code text check (dress_code is null or char_length(dress_code) <= 80),
  description text check (description is null or char_length(description) <= 2000),
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  constraint invitation_events_order_unique unique (invitation_id, sort_order)
);

create table public.invitation_media (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  media_type text not null check (media_type in ('photo', 'music', 'video')),
  storage_path text not null unique,
  mime_type text not null check (char_length(mime_type) between 3 and 120),
  byte_size bigint not null check (byte_size between 1 and 10485760),
  alt_text text check (alt_text is null or char_length(alt_text) <= 300),
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  constraint invitation_media_path_scope_check
    check (storage_path like invitation_id::text || '/%'),
  constraint invitation_media_mime_type_allowed_check check (
    (media_type = 'photo' and mime_type in ('image/jpeg', 'image/png', 'image/webp'))
    or (media_type = 'music' and mime_type in ('audio/mpeg', 'audio/mp4'))
    or (media_type = 'video' and mime_type = 'video/mp4')
  ),
  constraint invitation_media_order_unique unique (invitation_id, sort_order)
);

create table public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null check (char_length(btrim(guest_name)) between 1 and 120),
  attendance boolean not null,
  guest_count integer not null default 1 check (guest_count between 1 and 20),
  message text check (message is null or char_length(message) <= 1000),
  submitted_at timestamptz not null default now(),
  moderation_status text not null default 'pending'
    check (moderation_status in ('pending', 'approved', 'rejected'))
);

comment on table public.rsvp_responses is 'Guest responses. Collection is server-mediated; only invitation owners can read and moderate responses.';

create table public.referral_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  unique_code text not null unique check (unique_code ~ '^[A-Z0-9]{6,20}$'),
  usage_count integer not null default 0 check (usage_count >= 0),
  max_uses integer not null default 1 check (max_uses between 1 and 100),
  status text not null default 'active' check (status in ('active', 'exhausted', 'revoked')),
  created_at timestamptz not null default now(),
  used_at timestamptz,
  constraint referral_code_usage_limit_check check (usage_count <= max_uses),
  constraint referral_codes_id_user_unique unique (id, user_id)
);

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users(id) on delete cascade,
  referred_user_id uuid not null unique references auth.users(id) on delete cascade,
  code_id uuid not null,
  status text not null default 'pending'
    check (status in ('pending', 'qualified', 'redeemed', 'rejected')),
  attributed_at timestamptz not null default now(),
  qualified_at timestamptz,
  redeemed_at timestamptz,
  rejection_reason text check (rejection_reason is null or char_length(rejection_reason) <= 500),
  constraint referrals_not_self_referred check (referrer_id <> referred_user_id),
  constraint referrals_code_owner_fk foreign key (code_id, referrer_id)
    references public.referral_codes(id, user_id) on delete restrict,
  constraint referrals_referrer_pair_unique unique (id, referrer_id)
);

create table public.reward_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  referral_id uuid not null unique,
  reward_type text not null check (reward_type in ('premium_design_unlock')),
  design_id text check (design_id is null or char_length(design_id) <= 80),
  invitation_id uuid,
  status text not null default 'available' check (status in ('available', 'redeemed', 'expired')),
  created_at timestamptz not null default now(),
  redeemed_at timestamptz,
  constraint reward_ledger_referrer_fk
    foreign key (referral_id, user_id)
    references public.referrals(id, referrer_id) on delete cascade,
  constraint reward_ledger_invitation_owner_fk
    foreign key (invitation_id, user_id)
    references public.invitations(id, owner_id) on delete set null (invitation_id),
  constraint reward_redemption_consistency_check
    check ((status = 'redeemed') = (redeemed_at is not null))
);

create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  invitation_id uuid,
  entitlement_type text not null
    check (entitlement_type in ('free_trial', 'premium', 'design_unlock')),
  source text not null check (source in ('signup', 'referral', 'upgrade', 'purchase', 'admin')),
  source_ref uuid,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  status text not null default 'active' check (status in ('active', 'expired', 'cancelled')),
  created_at timestamptz not null default now(),
  constraint entitlement_window_check check (ends_at is null or ends_at > starts_at),
  constraint entitlement_invitation_owner_fk
    foreign key (invitation_id, user_id)
    references public.invitations(id, owner_id) on delete cascade
);

create index occasions_owner_created_idx on public.occasions(owner_id, created_at desc);
create index invitations_owner_created_idx on public.invitations(owner_id, created_at desc);
create index invitations_occasion_idx on public.invitations(occasion_id);
create index invitations_public_expiry_idx on public.invitations(status, expires_at);
create index invitation_events_invitation_order_idx on public.invitation_events(invitation_id, sort_order);
create index invitation_media_invitation_order_idx on public.invitation_media(invitation_id, sort_order);
create index rsvp_responses_invitation_submitted_idx on public.rsvp_responses(invitation_id, submitted_at desc);
create index referrals_referrer_status_idx on public.referrals(referrer_id, status);
create index reward_ledger_user_status_idx on public.reward_ledger(user_id, status);
create index entitlements_user_status_window_idx on public.entitlements(user_id, status, starts_at, ends_at);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'avatar_url'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function private.set_invitation_publication_window()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'published' then
      new.published_at := pg_catalog.now();
      new.expires_at := new.published_at + interval '30 days';
    else
      -- Drafts and archived rows cannot pre-seed a future publication clock.
      new.published_at := null;
      new.expires_at := null;
    end if;
    return new;
  end if;

  if new.status = 'published' and old.published_at is null then
    new.published_at := pg_catalog.now();
    new.expires_at := new.published_at + interval '30 days';
  else
    -- Edits, archives, and re-publication preserve the first publication window.
    new.published_at := old.published_at;
    new.expires_at := old.expires_at;
  end if;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;
revoke all on function private.set_updated_at() from public, anon, authenticated;
revoke all on function private.set_invitation_publication_window() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Backfill accounts that existed before the profile trigger was installed.
insert into public.profiles (id, display_name, avatar_url)
select
  u.id,
  nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'full_name'), ''),
  nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'avatar_url'), '')
from auth.users u
on conflict (id) do nothing;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create trigger occasions_set_updated_at
  before update on public.occasions
  for each row execute function private.set_updated_at();

create trigger invitations_set_updated_at
  before update on public.invitations
  for each row execute function private.set_updated_at();

create trigger invitations_publication_window
  before insert or update on public.invitations
  for each row execute function private.set_invitation_publication_window();
