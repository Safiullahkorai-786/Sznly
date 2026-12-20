# Phase 5 — Cloudflare Workers migration execution

**Target hostname:** `sznly.safiullahkorai.com`  
**Starting point:** `feat/phase-5-safepay-subscriptions`  
**Deployment strategy:** Preserve the current Pages deployment while validating a separate Worker. Do not attach the production hostname until the Worker preview passes.

## Current repository facts

- Application framework: Next.js 15.5.9, React 19.1.1, Node.js 22.
- App Router, React Server Components, client components, route handlers, and Supabase SSR are in use.
- Middleware refreshes Supabase sessions and protects `/dashboard/*` and `/create/*`.
- Billing route handlers explicitly select the Node.js runtime and use `node:crypto`.
- Supabase remains the system of record; this migration does not move the database or media to Cloudflare.
- The repository has no existing `wrangler.jsonc`, `cloudflare.config.ts`, or Cloudflare adapter configuration.
- The current Cloudflare Pages project is `sznly`; its production branch is `main`, and `sznly.safiullahkorai.com` is attached to Pages.

## Adapter selection gate

Cloudflare currently recommends vinext for new Next.js Workers deployments, but vinext is beta. Run `npx vinext check` against this exact application before selecting it. The new compatibility workflow also verifies the existing Next.js typecheck and production build.

If a critical feature used by Sznly is incompatible, use the documented OpenNext Cloudflare adapter instead. Do not configure both adapters together. In particular, test:

- App Router and server components.
- Middleware and Supabase SSR cookie refresh.
- Route handlers, including the Node.js runtime billing routes.
- Node.js crypto usage in Safepay webhook verification.
- Supabase browser/server clients and server-only admin client boundaries.
- `next/image`, static assets, and all imported packages.

## Deployment sequence

1. Pass the adapter compatibility check and select one adapter.
2. Add the adapter's generated source configuration and pinned dependencies.
3. Build and run the Worker locally; smoke-test public pages, auth, editor, invitation rendering, RSVP, and billing endpoints.
4. Create an isolated Worker deployment using non-production Supabase configuration.
5. Verify the public Worker URL, server-side routes, cookies, and logs.
6. Configure production Worker secrets without exposing them in GitHub or browser bundles.
7. Only after preview verification, detach `sznly.safiullahkorai.com` from Pages and attach it to the Worker. Keep the Pages project and its last successful deployment available for rollback.
8. Verify DNS, TLS, canonical URL, OAuth callback URLs, and mobile/desktop behavior.

## Safety boundaries

- No Supabase production migrations or data changes are part of the Worker deployment.
- Do not move Supabase Storage to R2 as part of this migration.
- Do not enable Safepay checkout; billing remains disabled until provider setup and sandbox tests.
- Never cache authenticated dashboard, editor, billing, or private RSVP responses publicly.
- Do not replace the production Pages hostname until the Worker is built and tested.
- Preserve a rollback path to the existing Pages deployment and record the Worker version/commit SHA.

## First isolated Worker deployment

- Worker: `sznly`
- Public test hostname: `https://sznly.safiullahkorai600.workers.dev`
- Cloudflare Worker version: `5ecf9004-717b-441d-ba83-814868637c9c`
- Initial source commit: `599fce52c6dcc9414b6370b3b4bfa892d41dd02c`
- Deployment command: `npx cf deploy --force`
- Build completed and uploaded 35 static assets; Cloudflare reported a 33 ms Worker startup time.
- The next gate is an external HTTPS smoke test before moving the custom hostname.

The Worker currently points at the connected Supabase project. That project still has no Sznly application migrations/tables or Storage buckets, and the server-only Supabase secret key and Safepay credentials are not configured. Therefore this deployment proves the Worker runtime and public homepage path, not the complete authenticated SaaS lifecycle. Keep the Pages hostname in place until the database environment is prepared and the application routes are verified.

