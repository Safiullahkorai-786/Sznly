-- Migration 2: Referral and Entitlement tables

-- Create referral_codes table
create table if not exists public.referral_codes (
  id uuid references auth.users on delete cascade not null primary key,
  user_id uuid references public.profiles on delete cascade not null,
  unique_code text not null,
  usage_count integer default 0,
  max_uses integer default 1,
  status text default 'active', -- active, used, revoked
  created_at timestamp with time zone default timezone('utc'::text, now()),
  used_at timestamp with time zone,
  unique(user_id, unique_code)
);

comment on table public.referral_codes is 'Unique referral codes per user, one-time use';

-- Create referrals table
create table if not exists public.referrals (
  id uuid references auth.users on delete cascade not null primary key,
  referrer_id uuid references public.profiles on delete cascade not null,
  referred_id uuid references public.profiles on delete cascade not null,
  code_id uuid references public.referral_codes on delete cascade not null,
  status text default 'pending', -- pending, qualified, redeemed, rejected
  qualification_timestamp timestamp with time zone,
  redemption_timestamp timestamp with time zone,
  rejection_reason text,
  ip_address inet,
  user_agent text,
  unique(referrer_id, referred_id)
);

comment on table public.referrals is 'Referral transactions, auditable ledger';

-- Create reward_ledger table
create table if not exists public.reward_ledger (
  id uuid references auth.users on delete cascade not null primary key,
  user_id uuid references public.profiles on delete cascade not null,
  referral_id uuid references public.referrals on delete cascade not null,
  reward_type text not null, -- 'premium_design_unlock'
  design_id text, -- theme ID that was unlocked
  invitation_id uuid references public.invitations on delete cascade,
  status text default 'available', -- available, redeemed, expired
  redeemed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique(user_id, referral_id)
);

comment on table public.reward_ledger is 'One reward per qualified referral, one-time redemption';

-- Create entitlements table
create table if not exists public.entitlements (
  id uuid references auth.users on delete cascade not null primary key,
  user_id uuid references public.profiles on delete cascade not null,
  invitation_id uuid references public.invitations on delete cascade,
  entitlement_type text not null, -- 'free_trial', 'premium', 'design_unlock'
  source text not null, -- 'referral', 'upgrade', 'purchase'
  starts_at timestamp with time zone,
  ends_at timestamp with time zone,
  status text default 'active', -- active, expired, cancelled
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique(user_id, entitlement_type, source)
);

comment on table public.entitlements is 'User entitlements for premium features and designs';

-- Enable RLS
alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;
alter table public.reward_ledger enable row level security;
alter table public.entitlements enable row level security;

-- RLS policies

-- Referral codes: users can only access their own codes
create policy "Users own referral codes" on public.referral_codes
  for all using (auth.uid() = user_id);

-- Referrals: complex policies
-- Referrers can view their referrals
create policy "Referrers view their referrals" on public.referrals
  for all using (referrer_id = auth.uid());

-- Referrals: new users can create a referral entry when signing up via code
create policy "New referrals creation" on public.referrals
  for insert with check (exists(select 1 from auth.users where id = referred_id));

-- Reward ledger: users can access their own rewards
create policy "Users own reward ledger" on public.reward_ledger
  for all using (auth.uid() = user_id);

-- Entitlements: users can access their own entitlements
create policy "Users own entitlements" on public.entitlements
  for all using (auth.uid() = user_id);

-- Indexes
create index if not exists idx_referral_codes_code on public.referral_codes(unique_code);
create index if not exists idx_referrals_referrer on public.referrals(referrer_id);
create index if not exists idx_referrals_referred on public.referrals(referred_id);
create index if not exists idx_reward_ledger_user on public.reward_ledger(user_id);
create index if not exists idx_reward_ledger_referral on public.reward_ledger(referral_id);
create index if not exists idx_entitlements_user on public.entitlements(user_id);
create index if not exists idx_entitlements_invitation on public.entitlements(invitation_id);