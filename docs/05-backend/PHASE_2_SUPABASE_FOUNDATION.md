# Phase 2 — Supabase Foundation

## Scope

This phase replaces the invalid, unapplied SQL with a clean relational schema, row-level security, guest-safe published invitation reads, private media storage, and cookie-based authentication plumbing.

The remote Sznly Supabase project was verified to have no public tables and no applied migrations before this work. The new migrations are therefore a clean initial schema, not an in-place conversion of customer data.

## Data model

- `profiles`: one profile per Supabase Auth user, created by an Auth trigger.
- `occasions`: user-owned occasion records.
- `invitations`: user-owned drafts and published invitations; globally unique slugs.
- `invitation_events`: ordered event/function schedule per invitation.
- `invitation_media`: private media metadata and scoped Storage object paths.
- `rsvp_responses`: guest responses, readable/moderatable only by the invitation owner.
- `referral_codes`, `referrals`, `reward_ledger`, `entitlements`: durable records with uniqueness and ownership constraints.

## Security model

- RLS is enabled on every application table in the exposed `public` schema.
- Owners can manage only their own occasions, invitations, events, and media.
- Profiles, referrals, rewards, and entitlements are read-only to users except for safe profile-field updates.
- Referral issuance, qualification, reward creation, redemption, and RSVP insertion are not client-writable. They require a later trusted server-side transactional endpoint.
- The `published_invitation_pages` view is an explicit guest-safe projection. It exposes only selected invitation fields, an allow-list of JSON content keys, and event/media presentation fields. It does not expose owner IDs, drafts, raw invitation JSON, guest responses, referral records, or entitlement records.
- Media is stored in a private `invitation-media` bucket. Only the authenticated owner can access objects. Guest signed-URL delivery is a separate server-side capability to add before gallery media is launched.
- The service-role grant is for trusted server operations only. Never put a service-role/secret key in a `NEXT_PUBLIC_*` variable or browser bundle.

## Publication expiry

The database assigns the first publication timestamp and a 30-day expiry window. Draft inserts cannot pre-seed publication timestamps. Later edits, archiving, and re-publishing preserve the original publication clock. The invitation slug remains reserved after expiry. Paid upgrades/reactivation and entitlement evaluation are future server-side work.

Event coordinates are constrained to valid latitude/longitude ranges. Media metadata enforces the supported MIME types and invitation-scoped storage paths. Reward and entitlement invitation references are constrained to the same user who owns the invitation.

## Local setup

1. Copy `.env.example` to `.env.local` and supply the project URL and publishable key.
2. Install the Supabase CLI and Docker.
3. Start the local Supabase stack with `supabase start`.
4. Apply migrations with `supabase db reset`.
5. Run database tests with `supabase test db`.

The committed `supabase/config.toml` pins the local database major version to PostgreSQL 17. The repository migration files are the schema source of truth.

## Production setup — manual gate

Before applying migrations to the hosted project:

1. Confirm the intended Supabase project ref.
2. Take/verify a current backup.
3. Review the migration diff.
4. Run the same migrations and pgTAP suite locally.
5. Apply the migrations to the hosted project in order.
6. Run Supabase security/performance/health issues checks and verify the resulting tables, policies, view, and Storage bucket.
7. Configure the Auth Site URL, redirect allow-list, Google provider, and SMTP in the Supabase Dashboard.

This phase intentionally does not apply DDL to the hosted Supabase project or change Auth provider settings.

## Auth environment and redirect configuration

Required application variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Add these Auth redirect URLs in Supabase:
- `http://localhost:3000/auth/callback`
- `https://sznly.safiullahkorai.com/auth/callback`

For Google OAuth, enable the Google provider in Supabase and register the Supabase-provided callback URL in Google Cloud Console. The exact callback URL is shown in the Supabase provider settings.

Email confirmation and production SMTP must be configured before public signups are enabled.

## Deferred before production

- Guest RSVP submission endpoint with CAPTCHA/rate limiting and abuse controls.
- Signed media URL generation for public invitation pages.
- Atomic referral attribution, qualification, reward issuance, and redemption.
- Entitlement evaluator, paid upgrade and expiry reactivation flows.
- Auth UI end-to-end testing against configured OAuth and email providers.
