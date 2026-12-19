# Sznly — Mandatory Agent Instructions

Every AI agent, sub-agent, developer, and contributor MUST read this file before working.

## Source of truth
Read in order: this file; `docs/00-project/PROJECT_OVERVIEW.md`; `PRODUCT_REQUIREMENTS.md`; `ROADMAP.md`; relevant domain specifications; `docs/08-engineering/ARCHITECTURE.md`; backend/security specifications; `docs/11-cloudflare/`; and quality acceptance criteria.

If documents conflict or a requirement is ambiguous, stop and ask the owner. Do not silently invent a decision.

## Product definition
Sznly is a global, mobile-first SaaS for creating immersive, animated, occasion-specific invitation websites. It is NOT a printable-card generator. A user selects an occasion and theme, enters event details, adds media, previews, publishes, and shares a URL. Guests view event details, directions, calendar actions, and RSVP where enabled.

## Non-negotiable principles
- Mobile-first; test small phones and desktop.
- Themes must differ in composition and animation choreography, not just color.
- Platform branding must not be forced onto customer invitation themes.
- Cultural and religious imagery must be optional and customer-selected. Never infer religion from country, language, or name.
- Support multiple wedding functions in one invitation.
- Honor reduced-motion preferences; essential information cannot depend on animation or audio.
- Music must never autoplay with sound before a guest gesture; provide a clear toggle.
- Preserve owner content after public-link expiry.
- Never claim a feature is complete without tests and acceptance criteria.

## Required workflow
1. Inspect repository and existing implementation before edits.
2. Read relevant specifications and define task scope.
3. Plan multi-file or architectural work.
4. Identify affected routes, components, tables, RLS, tests, and docs.
5. Reuse existing patterns; make the smallest complete change.
6. Add/update tests and documentation.
7. Run lint, typecheck, tests, production build, and Cloudflare Worker preview where available.
8. Report files changed, behavior, test results, limitations, and unfinished work.

## Stack baseline
- Application: Next.js + TypeScript, subject to a verified Cloudflare runtime compatibility check.
- Hosting/runtime: Cloudflare Workers with one selected Next.js adapter. Evaluate vinext first (currently beta); use OpenNext Cloudflare adapter as a documented fallback if a critical compatibility gap blocks vinext. Never configure both together.
- Data/auth: Supabase PostgreSQL, Auth, and Storage unless a separately approved storage migration is made.
- UI: Tailwind CSS + shadcn/ui; Motion where approved.
- Maps: Leaflet with a policy-compliant OpenStreetMap-compatible provider.
- Source control: GitHub.
- Deployment instructions: `docs/11-cloudflare/`.

Do not use Vercel or Cloudflare Pages static export as the production target for the full-stack SaaS unless the owner explicitly changes the hosting decision. Do not add paid APIs or dependencies without approval.

## Architecture boundaries
Keep platform shell, guided editor, theme registry, public invitation renderer, publishing/entitlements, guest interactions, referrals/rewards, and infrastructure adapters separate. Do not build one giant theme component or hardcode invitation content into renderer logic.

## Security rules
- RLS on every user-owned table.
- Public routes expose only explicitly guest-safe published fields.
- Never expose Supabase service-role keys or secrets in client code.
- Never trust client-submitted owner IDs, referral ownership, reward balances, expiry, plan, or payment status.
- Server-authorize publishing, expiry, entitlement changes, rewards, and redemption.
- Validate uploads, content, and all untrusted input server-side.
- Use migrations; no dashboard-only schema changes.
- No destructive migration or overwriting user work without approval and recovery plan.
- Do not cache private/authenticated responses publicly at the Cloudflare edge.
- Treat Worker runtime as serverless: do not assume persistent local disk or unrestricted Node.js APIs.

## Free invitation expiry
Free public URLs expire 30 days after first successful publication. Editing does not reset the clock. Expiry disables public access but does not delete owner data or media. Upgrading can extend/reactivate the same URL when a verified entitlement exists. Keep slugs reserved.

## Referral policy
A referral qualifies only after valid attribution, a distinct new account, account verification, and completion of the defined onboarding milestone. One qualified referral grants one premium design unlock. Reject self-referrals and duplicates. Use an auditable ledger and atomic one-time redemption. A click or app install alone is not qualification.

## Prohibited shortcuts
No fake buttons, fake payment success, fake analytics, unlicensed assets, unnecessary rewrites, unapproved providers, unhandled errors, broken links, console errors, or inaccessible controls.

## Definition of done
Acceptance criteria met; tests added and passing; lint/typecheck/build checked; responsive/accessibility/security implications reviewed; docs updated; no unrelated changes. Final report must list summary, changed files, migrations/RLS, tests/results, limitations, and remaining work.
