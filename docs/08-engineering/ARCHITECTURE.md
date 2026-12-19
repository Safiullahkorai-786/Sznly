# Technical Architecture

## Baseline
Next.js + TypeScript; Cloudflare Workers runtime using one verified adapter (evaluate vinext first; OpenNext Cloudflare fallback); Supabase Postgres/Auth/Storage; Tailwind + shadcn/ui; Motion; Leaflet with compliant OpenStreetMap-compatible provider; GitHub.

The selected Cloudflare adapter is not yet installed or validated. See `docs/11-cloudflare/`. Do not assume Pages static export is suitable for the full-stack SaaS.

## Layers
App shell; domain services (occasions, invitations, events, publishing, RSVP, referrals, entitlements); theme registry; guided editor/preview; public renderer; infrastructure adapters (storage/maps/calendar/share/email); shared UI/validation.

## Theme registry
Theme manifest includes ID/version, supported occasions, tokens/type, section composition, customization controls, required/optional assets, animation choreography and reduced-motion behavior. Use composable theme sections; avoid giant conditional components.

## Public rendering
Resolve slug and check publication/entitlement server-side. Fetch only guest-safe published data. Render via theme registry. Lazy-load optional media. Do not bundle editor code into public pages.

## Validation and providers
Validate untrusted data server-side: theme IDs, sections, dates, URLs, uploads and content. Keep storage/maps/email/analytics behind narrow replaceable interfaces.

## Cloudflare runtime
- Treat Worker instances as ephemeral; no persistent local filesystem.
- Use only supported Web APIs/Node compatibility APIs and validate dependencies in the chosen adapter.
- Keep secrets in Worker environment secrets; never expose privileged keys to client bundles.
- Do not edge-cache authenticated, personalized, draft, RSVP-private, or owner-only responses.
- Public invitation caching must respect publication state, edits, entitlement changes, and the 30-day expiry.
- Supabase remains the system of record; no D1 migration is planned.
- Keep media in Supabase Storage for the initial implementation unless R2 migration is explicitly approved.

## Environment
Validate env vars at startup. Document names in `.env.example`. Server-only values must never use public prefixes. See `docs/11-cloudflare/DEPLOYMENT_RUNBOOK.md`.
