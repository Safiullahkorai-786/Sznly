# Sznly

**Make every moment an occasion.**

Sznly is a global, mobile-first SaaS platform for creating immersive, animated invitation websites for weddings, birthdays, festivals, graduations, corporate events, and more.

> Sznly creates shareable invitation websites — it is not a printable-card generator.

## Hosting target

- Production: [sznly.safiullahkorai.com](https://sznly.safiullahkorai.com)
- Hosting/runtime: Cloudflare Workers
- Framework: Next.js + TypeScript, using one Cloudflare-compatible adapter selected after compatibility testing
- Data/auth: Supabase PostgreSQL, Auth, and Storage
- Maps: Leaflet + an approved OpenStreetMap-compatible provider

Cloudflare currently recommends vinext for Next.js on Workers; vinext is beta. OpenNext Cloudflare is the documented fallback when a required feature is not yet compatible. This repository's adapter and production deployment are **not yet configured or verified**. See [Cloudflare architecture](docs/11-cloudflare/CLOUDFLARE_ARCHITECTURE.md).

## Project documentation

Start with [AGENTS.md](AGENTS.md). It is mandatory for every AI agent and contributor.

The full product, brand, experience, engineering, security, and quality specifications live in [docs/](docs/). Cloudflare-specific architecture, DNS, deployment, audit findings, and migration steps live in [docs/11-cloudflare/](docs/11-cloudflare/).

## Brand at a glance

- Direction: Modern Editorial Luxury
- Midnight Plum: `#211827`
- Champagne: `#D9BCA7`
- Warm Ivory: `#F7F2EC`
- Dusty Rose: `#B98298`
- Display type: Playfair Display
- UI type: DM Sans

See [Brand Guidelines](docs/01-brand/BRAND_GUIDELINES.md) and [Logo & Asset Specification](docs/01-brand/LOGO_AND_ASSET_SPEC.md).

## Product principles

- Mobile-first, globally usable, and culturally respectful.
- Distinct animated website experiences for each theme.
- Guided invitation editor first; advanced editor later.
- Free public invitation links expire 30 days after first publication; owner content is retained.
- One qualified referral earns one premium design unlock.
- Free-first infrastructure with paid providers introduced only after approval.

## Current status

The repository contains a planning/documentation foundation and an early application implementation. Product specifications are requirements or roadmap items, not proof that features are complete. The Cloudflare readiness branch removes accidentally committed dependency output and documents the deployment target; the application build and Worker deployment still require validation.

## Development

Install dependencies from the committed lockfile after the package manifest has been reconciled with the actual Next.js source. Do not commit `node_modules`, build output, or environment secrets. Follow [the migration checklist](docs/11-cloudflare/MIGRATION_CHECKLIST.md) before deploying.
