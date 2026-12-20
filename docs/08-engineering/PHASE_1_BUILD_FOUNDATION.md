# Phase 1 — Build Foundation

## Scope

This phase establishes a valid Next.js App Router application foundation. It does not claim that the invitation product flows, Supabase schema, or production deployment are complete.

## Local development

- Node.js 20.9 or newer
- Run `npm install` to install the framework and regenerate the npm lockfile after dependency changes.
- Run `npm run dev` for local development.
- Run `npm run typecheck` for TypeScript validation.
- Run `npm run build` for the production Next.js build.

## Required public environment variables

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

The browser Supabase client is initialized lazily so the application can be compiled without production credentials. Authenticated data operations still require valid Supabase configuration and a correctly provisioned database.

## Phase 1 changes

- Added Next.js, React, Tailwind CSS v4 and PostCSS application dependencies/configuration.
- Replaced the invalid TSX content in `app/globals.css` with valid Tailwind/CSS.
- Standardized TypeScript and Next.js type configuration.
- Added a built-theme manifest index used by the theme registry.
- Marked interactive App Router pages as client components and corrected the homepage SVG JSX attributes.
- Corrected dashboard loading/error state handling and the Leaflet map lifecycle.
- Replaced the placeholder select wrapper with an accessible native select control.
- Added a create-route redirect to the occasion step.
- Added a safe, lazy browser Supabase client initializer.

## Explicitly deferred

- Rebuilding and applying Supabase migrations.
- End-to-end authentication and route authorization.
- Invitation creation/publishing data model and guest-safe reads.
- Referral reward correctness and transaction safety.
- Cloudflare Workers/vinext deployment configuration.

Do not treat the current create, publish, invitation, or referral flows as production-ready until those later phases are completed.
