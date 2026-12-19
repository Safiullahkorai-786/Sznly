# Environment and Deployment

Keep secrets in local environment files or deployment secret manager. Commit .env.example only. Separate development/preview/production Supabase where feasible. Apply migrations; test RLS and storage policies. Never use production customer data locally.

Document public Supabase URL/anon key, server-only service key, site URL, optional map provider, future email/payment variables. Match actual variable names in code.

Release checklist: build passes; env configured; migrations applied; RLS/storage tested; public invitation tested; expiry tested; HTTPS/domain configured; monitoring and backup/recovery reviewed; provider usage/terms checked.
