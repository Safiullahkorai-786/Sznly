# Repository Audit — Initial Cloudflare Readiness Review

**Repository:** `Safiullahkorai-786/Sznly`
**Branch reviewed:** `main`
**Review date:** 2026-12-19
**Scope:** GitHub tree, package manifest, README, AGENTS instructions, Next.js config, middleware, root layout, homepage, and selected architecture docs.

## Confirmed findings

1. `node_modules/` was committed to Git (7,262 paths in the recursive tree). This is generated dependency output and should not be versioned. It has been removed on the isolated readiness branch; `.gitignore` now excludes it.
2. `package.json` did not declare `next`, `react`, or `react-dom`, and contained only a placeholder test script. The manifest is not a reproducible Next.js app definition in its reviewed state.
3. The repository had no Cloudflare Wrangler or adapter configuration.
4. `middleware.ts` used `document.cookie` in server middleware, which is not available in the Worker/server request context. It also used a hand-written cookie adapter rather than the supported Supabase SSR request/response cookie pattern.
5. `app/page.tsx` calls React hooks but did not declare a client component boundary. It also contains raw SVG attributes such as `class`, `font-family`, and `font-size` that need JSX-compatible names.
6. Existing deployment docs and architecture baseline named Vercel, conflicting with the owner's Cloudflare hosting requirement.
7. The repository contains product documentation and Supabase migrations. Their presence does not prove that the application routes, schema, RLS, or features are production-ready.

## Changes made on this branch

- Removed tracked `node_modules/` from the branch tree.
- Added root `.gitignore` for dependencies, build outputs, local tooling, and environment secrets.
- Added Cloudflare architecture, deployment, DNS, migration checklist, and audit documents under `docs/11-cloudflare/`.

## Not yet changed

- Application source files and package manifest are intentionally not rewritten in this documentation/cleanup pass.
- No Cloudflare adapter has been installed or selected.
- No Wrangler config has been invented before the framework version and compatibility are known.
- No production domain, DNS, OAuth, or Supabase settings have been modified.
- No Supabase schema or migration has been changed.

## Required next engineering pass

Restore a clean package manifest and lockfile first; run install, lint, typecheck, tests, and build; fix actual compiler/runtime errors; then evaluate vinext compatibility and OpenNext fallback. The initial homepage and middleware findings must be corrected and tested before a Worker deploy can be considered.
