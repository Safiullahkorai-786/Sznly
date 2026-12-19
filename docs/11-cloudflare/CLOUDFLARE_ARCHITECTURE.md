# Sznly Cloudflare Architecture

**Status:** Proposed target architecture; not yet deployed or validated.
**Production hostname:** `sznly.safiullahkorai.com`
**Root domain:** `safiullahkorai.com`

## Decision

Use Cloudflare Workers as the runtime for the full-stack Next.js application. Do not use Cloudflare Pages' static-export preset for the SaaS application: Sznly requires server-side authentication, route handlers, invitation publishing, RSVP writes, entitlement checks, and expiry enforcement.

Evaluate Cloudflare's recommended vinext path first. Vinext is currently beta; run its compatibility checks against the actual repository and test all critical routes before adopting it. If a required Next.js feature or dependency is incompatible, use the supported OpenNext Cloudflare adapter as the fallback for the existing Next.js application. Do not combine both adapters in one deployment.

Official guidance:
- https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/
- https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/
- https://developers.cloudflare.com/workers/framework-guides/automatic-configuration/

## Logical topology

```text
Browser
  |
  | HTTPS: sznly.safiullahkorai.com
  v
Cloudflare DNS + edge network
  |
  v
Cloudflare Worker (Next.js via one selected adapter)
  |-- public pages and invitation renderer
  |-- authenticated dashboard and guided editor
  |-- server route handlers / server actions
  |-- server-side authorization and publication checks
  |
  +--> Supabase Auth + PostgreSQL (RLS)
  |
  +--> Cloudflare R2 (optional media object storage)
  |
  +--> Leaflet + approved OpenStreetMap-compatible tile provider
  |
  +--> .ics calendar generation and external directions links
```

Supabase remains the system of record for users, invitations, events, RSVP, referrals, entitlements, and expiry. Cloudflare Workers is the application runtime, not a replacement database.

## Runtime boundaries

- Use Workers-compatible APIs in server code. Do not assume a persistent Node.js server, local disk, or unrestricted Node APIs.
- Keep service-role keys and all privileged operations server-only.
- Use Supabase RLS as a second authorization boundary, not as a substitute for server-side authorization.
- Store uploaded media in Supabase Storage initially unless an approved migration to R2 is designed. Avoid maintaining two media systems in the MVP.
- Use Cloudflare bindings only where they provide a clear benefit; declare bindings in Wrangler configuration and generate types.
- Keep provider integrations behind small interfaces.
- Do not cache authenticated dashboard, editor, RSVP-private, or personalized responses at the public edge.
- Cache only explicitly public, published invitation data after reviewing invalidation and expiry behavior.

## Application modes

1. Local development: Next.js development server remains the default authoring workflow.
2. Cloudflare preview: selected adapter's local/preview runtime with Wrangler; test against non-production Supabase.
3. Production: Cloudflare Worker with custom domain and production secrets.
4. Database: Supabase migrations applied independently; never couple schema mutation to a Worker deploy.

## Important product requirements

- Published invitation pages are mobile-first and guest-safe.
- Multiple functions per wedding invitation are supported.
- Free public links expire 30 days after first successful publication. Editing does not reset the clock.
- Expiry blocks public access but retains owner data and media.
- Music never autoplays with sound before a guest gesture.
- Reduced-motion preferences are respected.
- Maps use Leaflet and an approved tile provider; no Google Maps billing dependency.
- Platform branding does not dictate customer invitation theme design.

## Explicit non-decisions

- No Cloudflare D1 migration: Supabase is retained.
- No mandatory R2 migration: decide after media needs, egress, backup, and cost review.
- No Cloudflare Pages static export for the full SaaS.
- No payment, email, analytics, or paid map provider without owner approval.
