# Environment and Deployment

Keep secrets in local environment files or Cloudflare Worker secret storage. Commit `.env.example` with variable names and safe placeholders only. Never commit `.env`, `.dev.vars`, or real credentials.

## Environments
Use separate development/preview/production Supabase projects where feasible. Preview deployments must never use production secrets by default. Apply Supabase migrations; test RLS and storage policies. Never use production customer data locally.

## Current environment variables
- `NEXT_PUBLIC_SUPABASE_URL`: public Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: public publishable/anon key.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only and only if a reviewed privileged server operation requires it.

Match actual variable names in code. Do not add values to docs. Any new provider credentials must be approved and documented.

## Hosting
Production target is Cloudflare Workers at `sznly.safiullahkorai.com`. Select and validate one Next.js adapter before creating production deployment configuration. See:
- `docs/11-cloudflare/CLOUDFLARE_ARCHITECTURE.md`
- `docs/11-cloudflare/DEPLOYMENT_RUNBOOK.md`
- `docs/11-cloudflare/DOMAIN_AND_DNS.md`
- `docs/11-cloudflare/MIGRATION_CHECKLIST.md`

Do not follow old Vercel deployment instructions. Do not use Pages static export for the full-stack SaaS.

## Release checklist
Build and Worker preview pass; environment configured; migrations applied; RLS/storage tested; public invitation tested; expiry tested; HTTPS/custom domain configured; monitoring and backup/recovery reviewed; provider usage/terms checked.
