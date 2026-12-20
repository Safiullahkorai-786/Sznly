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

## First Worker deployment and reversible hostname route

- Worker: `sznly`
- Worker URL: `https://sznly.safiullahkorai600.workers.dev`
- Latest deployed Worker version: `b89bf603-d911-4bc2-baa2-1d879d3a5857`
- Source commit deployed: `452822a3a18c12782e352e89435b85c00f0535d9`
- Deployment command: `npx cf deploy --force`
- Worker build succeeded, static assets were uploaded, and Cloudflare reported a 30 ms startup time on the latest deployment.
- Worker Route: `sznly.safiullahkorai.com/*` -> `sznly` (route ID `a71d001de7194770abbcf31e716cd0cd`).
- Both the `workers.dev` hostname and `https://sznly.safiullahkorai.com` returned the expected homepage in GitHub Actions.
- Additional live checks passed for the homepage, a static asset, the login page, and the protected `/create` redirect.

The hostname is currently served by the Worker Route. The original Pages CNAME and Pages custom-domain attachment are intentionally still present, so removing the Worker Route is a quick rollback to Pages. This is a reversible migration/testing stage, not the final Pages-to-Workers custom-domain cutover.

The Worker points at the connected Supabase project. That project still has no Sznly application migrations/tables or Storage buckets, and the server-only Supabase secret key and Safepay credentials are not configured. The public website is reachable, but account creation, invitation persistence, media, RSVP, referrals, and billing are not yet production-ready. Keep the Pages project as rollback until the Supabase environment is prepared and the full application journey is verified.


## Current deployment status — 2026-12-20

- Worker name: `sznly`.
- Worker version: `aa34d03b-0818-4817-b836-112294a22cd3`.
- Worker URL: `https://sznly.safiullahkorai600.workers.dev`.
- Adapter: vinext with Cloudflare Vite plugin and typed `cloudflare.config.ts`.
- Dependency remediation: React and React DOM pinned to 19.3.1; PostCSS and fflate overrides applied; npm audit reports zero vulnerabilities.
- Runtime bindings: Supabase project URL and publishable key, `APP_URL`, and `SAFEPAY_ENV=sandbox`. No Supabase service-role/secret key or Safepay secrets were installed.
- Worker Logs, sampled Traces (5%), and Issues are enabled. Cloudflare source maps are generated/uploaded by the current CLI/plugin defaults.
- Live hostname routing: an existing proxied DNS CNAME remains pointed at Pages, and the existing Worker route `sznly.safiullahkorai.com/*` targets Worker `sznly`. This gives a reversible Worker cutover without deleting the Pages custom-domain association or changing DNS.
- Pages project and its custom-domain configuration remain available for rollback.

## Known application-level dependency

The connected hosted Supabase project currently has no Sznly application tables or applied migrations. The Worker can serve the public homepage, static assets, and login UI, and the protected route redirects to login. Invitation data, dashboard data, RSVP persistence, referral rewards, and billing operations still depend on the hosted Supabase schema and server secrets being configured in the appropriate earlier phases. Safepay remains sandbox-only and checkout is not enabled.

## Verification completed

- vinext compatibility check.
- TypeScript check.
- Worker production build.
- Local Worker runtime homepage smoke test.
- Deployed `workers.dev` homepage, static asset, login page, and protected-route redirect smoke tests.
- npm audit with zero high, critical, or total advisories after dependency remediation.

The custom hostname route is verified separately in the deployment workflow. Do not remove the Pages custom-domain association or DNS CNAME as part of this reversible stage.
