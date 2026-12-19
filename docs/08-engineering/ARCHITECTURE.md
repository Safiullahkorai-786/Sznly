# Technical Architecture

## Baseline
Next.js + TypeScript; Supabase Postgres/Auth/Storage; Tailwind + shadcn/ui; Motion; Leaflet with compliant provider; Vercel; GitHub.

## Layers
App shell; domain services (occasions, invitations, events, publishing, RSVP, referrals, entitlements); theme registry; guided editor/preview; public renderer; infrastructure adapters (storage/maps/calendar/share/email); shared UI/validation.

## Theme registry
Theme manifest includes ID/version, supported occasions, tokens/type, section composition, customization controls, required/optional assets, animation choreography and reduced-motion behavior. Use composable theme sections; avoid giant conditional components.

## Public rendering
Resolve slug and check publication/entitlement server-side. Fetch only guest-safe published data. Render via theme registry. Lazy-load optional media. Do not bundle editor code into public pages.

## Validation and providers
Validate untrusted data server-side: theme IDs, sections, dates, URLs, uploads and content. Keep storage/maps/email/analytics behind narrow replaceable interfaces.

## Environment
Validate env vars at startup. Document names in .env.example. Server-only values must never use public prefixes.
