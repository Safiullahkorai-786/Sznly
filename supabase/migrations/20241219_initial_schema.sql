-- Migration 1: Core tables for Sznly

-- Create profiles table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  display_name text,
  avatar_url text,
  locale text default 'en',
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

comment on table public.profiles is 'User profile extension, one row per authenticated user';

-- Create occasions table
create table if not exists public.occasions (
  id uuid references public.profiles on delete cascade not null primary key,
  title text not null,
  occasion_type text not null, -- wedding, birthday, graduation, etc.
  slug text not null,
  status text not null default 'draft', -- draft, published, archived
  published_at timestamp with time zone,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique(owner_id, slug)
);

comment on table public.occasions is 'Occasion categories (wedding functions, birthdays, etc.)';

-- Create invitations table
create table if not exists public.invitations (
  id uuid references public.profiles on delete cascade not null primary key,
  owner_id uuid references public.profiles on delete cascade not null,
  occasion_id uuid references public.occasions on delete cascade not null,
  theme text not null, -- theme ID from theme registry
  title text not null,
  slug text not null,
  validated_content jsonb not null default '{}',
  status text not null default 'draft', -- draft, published, archived
  published_at timestamp with time zone,
  expires_at timestamp with time zone,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique(owner_id, slug)
);

comment on table public.invitations is 'Individual invitation instances with theme and content';

-- Create invitation_events table
create table if not exists public.invitation_events (
  id uuid references public.invitations on delete cascade not null primary key,
  invitation_id uuid references public.invitations on delete cascade not null,
  title text not null, -- e.g. "Mehndi", "Nikah", " reception"
  type text, -- e.g. "function", " ceremony"
  starts_at timestamptz not null,
  iana_timezone text not null,
  venue text,
  address text,
  coordinates jsonb, -- {lat, lng}
  dress_code text,
  description text,
  "order" integer not null default 0,
  unique(invitation_id, "order")
);

comment on table public.invitation_events is 'Event/functions within an invitation (Mehndi, Baraat, Nikah, Walima etc.)';

-- Create invitation_media table
create table if not exists public.invitation_media (
  id uuid references public.invitations on delete cascade not null primary key,
  invitation_id uuid references public.invitations on delete cascade not null,
  owner_id uuid references public.profiles on delete cascade not null,
  type text not null, -- photo, music, video
  storage_path text not null,
  mime_type text not null,
  size integer,
  alt_text text,
  "order" integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

comment on table public.invitation_media is 'Uploaded media (photos, optional music) per invitation';

-- Create rsvp_responses table
create table if not exists public.rsvp_responses (
  id uuid references public.invitations on delete cascade not null primary key,
  invitation_id uuid references public.invitations on delete cascade not null,
  guest_name text not null,
  attendance boolean not null,
  guest_count integer default 1,
  message text,
  timestamp timestamptz default timezone('utc'::text, now()),
  moderation_status text default 'pending' -- pending, approved, rejected
);

comment on table public.rsvp_responses is 'RSVP responses, owner-only accessible';

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.occasions enable row level security;
alter table public.invitations enable row level security;
alter table public.invitation_events enable row level security;
alter table public.invitation_media enable row level security;
alter table public.rsvp_responses enable row level security;

-- RLS policies

-- Profiles: users can only access their own profile
create policy "Users own their profile" on public.profiles
  for all using (auth.uid() = id);

-- Occasions: owners can access their own occasions
create policy "Users own their occasions" on public.occasions
  for all using (auth.uid() = owner_id);

-- Invitations: owners can access their own invitations
create policy "Users own their invitations" on public.invitations
  for all using (auth.uid() = owner_id);

-- Invitation events: owners can access events for their invitations
create policy "Users own their invitation events" on public.invitation_events
  for all using (exists(select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid()));

-- Invitation media: owners can access media for their invitations
create policy "Users own their invitation media" on public.invitation_media
  for all using (exists(select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid()));

-- RSVP responses: owners can access responses for their invitations; guests cannot query
create policy "Users own their RSVP responses" on public.rsvp_responses
  for all using (exists(select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid()));

-- Public projection: select only guest-safe fields from published invitations
create policy "Guests can view published invitations" on public.invitations
  for select using (status = 'published' and not isnull(expires_at) and expires_at > now());

-- Referral codes: users can access their own referral codes
create policy "Users own their referral codes" on public.referral_codes
  for all using (auth.uid() = user);

-- Referrals: complex policies for qualification and redemption
create policy "Referrers can view their referrals" on public.referrals
  for all using (referrer = auth.uid());

-- Reward ledger: users can access their own rewards
create policy "Users own their reward ledger" on public.reward_ledger
  for all using (auth.uid() = user);

-- Entitlements: users can access their own entitlements
create policy "Users own their entitlements" on public.entitlements
  for all using (auth.uid() = user);

-- Indexes for performance
create index if not exists idx_profiles_id on public.profiles(id);
create index if not occurs idx_occasions_owner on public.occasions(owner_id);
create index if not exists idx_invitations_owner on public.invitations(owner_id);
create index if not exists idx_invitations_slug on public.invitations(slug);
create index if not exists idx_invitations_expires on public.invitations(expires_at);
create index if not exists idx_events_invitation on public.invitation_events(invitation_id);
create index if not exists idx_media_invitation on public.invitation_media(invitation_id);
create index if not exists idx_rsvp_invitation on public.rsvp_responses(invitation_id);
create index if not exists idx_referral_codes_code on public.referral_codes(unique_code);
create index if not exists idx_referrals_referrer on public.referrals(referrer);
create index if not exists idx_reward_ledger_user on public.reward_ledger(user);
create index if not exists idx_entitlements_user on public.entitlements(user);

-- Create updated_at trigger for profiles
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language 'plpgsql';

create trigger handle_profiles_updated_at before update on public.profiles for each row execute function public.handle_updated_at();

grant all on public.profiles to authenticated;
grant all on public.occasions to authenticated;
grant all on public.invitations to authenticated;
grant all on public.invitation_events to authenticated;
grant all on public.invitation_media to authenticated;
grant all on public.rsvp_responses to authenticated;

grant usage, select on sequence public.profiles_id_seq to authenticated;
grant usage, select on sequence public.occasions_id_seq to authenticated;
grant usage, select on sequence public.invitations_id_seq to authenticated;
grant usage, select on sequence public.invitation_events_id_seq to authenticated;
grant usage, select on sequence public.invitation_media_id_seq to authenticated;
grant usage, select on sequence public.rsvp_responses_id_seq to authenticated;