# Cloudflare Migration Checklist

This checklist is deliberately staged. A checked item means verified in the repository or environment, not merely planned.

## Phase 0 — Preserve and inspect

- [ ] Keep the existing `main` branch unchanged during the migration.
- [x] Create isolated branch `chore/cloudflare-readiness`.
- [x] Remove committed `node_modules` from the branch.
- [x] Add ignore rules for generated dependencies/build output and local secrets.
- [ ] Inspect all tracked source, lockfile, assets, Supabase migrations, and existing docs.
- [ ] Confirm whether repository source compiles locally before changing the runtime.

## Phase 1 — Restore a reproducible Next.js baseline

- [ ] Confirm framework versions from lockfile and source.
- [ ] Ensure package manifest declares Next.js, React, React DOM, and all imported packages.
- [ ] Choose one package manager and commit only its lockfile.
- [ ] Add scripts for dev, build, lint, typecheck, test, preview, and deploy as appropriate.
- [ ] Fix invalid App Router client/server component boundaries.
- [ ] Replace browser-only cookie access in server middleware with supported request-cookie APIs and the current Supabase SSR pattern.
- [ ] Remove stale Next.js configuration options and obsolete type shims after verifying the actual Next.js version.
- [ ] Add a safe `.env.example` with names only.

## Phase 2 — Select Cloudflare runtime

- [ ] Run vinext compatibility checks against the current application.
- [ ] Test App Router, middleware/proxy, route handlers, server actions, Supabase SSR, image handling, and every dependency used by Sznly.
- [ ] If all critical features pass, adopt vinext and document beta risk.
- [ ] If a critical gap remains, evaluate OpenNext Cloudflare adapter and document the exact reason for fallback.
- [ ] Do not configure vinext and OpenNext simultaneously.
- [ ] Generate Wrangler config and environment types using the selected adapter's current guide.
- [ ] Confirm Node compatibility flags/date and runtime settings required by that adapter.
- [ ] Run local Worker preview and production build.

## Phase 3 — Security and product verification

- [ ] Verify Supabase RLS on every owner-owned table.
- [ ] Verify service-role key is server-only.
- [ ] Verify public invitation reads return only published guest-safe fields.
- [ ] Verify publish, expiry, entitlement, referral qualification, and reward redemption are server-authorized.
- [ ] Verify free expiry is based on first successful publication and edits do not reset it.
- [ ] Verify expired public links do not delete owner data.
- [ ] Verify RSVP privacy and abuse controls.
- [ ] Verify uploads and media access policies.
- [ ] Verify reduced motion and user-initiated audio.

## Phase 4 — Preview and production domain

- [ ] Deploy preview Worker with preview Supabase project.
- [ ] Smoke-test all routes and APIs.
- [ ] Configure production secrets.
- [ ] Deploy to temporary Worker hostname.
- [ ] Attach `sznly.safiullahkorai.com` as Worker custom domain.
- [ ] Verify DNS, TLS, redirects, canonical URL, and OAuth callbacks.
- [ ] Verify production invitation share URL on mobile and desktop.

## Phase 5 — Release

- [ ] CI checks pass.
- [ ] Accessibility and responsive checks pass.
- [ ] Worker logs and Supabase logs reviewed.
- [ ] Backup and recovery plan documented.
- [ ] Rollback procedure tested.
- [ ] Release notes include commit SHA and migration versions.
