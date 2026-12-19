# Security and Privacy

## Auth and access
Use Supabase Auth; protect owner routes server-side; never trust browser-supplied user ID.

## RLS
Enable RLS on every user-owned table. Owners access only their own data. Public invitations use restricted guest-safe published projection. Guests cannot query RSVP collections. Referral/reward tables cannot allow self-awarding or referrer reassignment. Service-role key is server-only.

## Public privacy
Do not expose owner email/phone, private notes, guest lists, internal metadata, draft content or private media. Validate and rate-limit public RSVP.

## Uploads
Restrict file type/size; verify ownership for upload/update/delete; do not trust extension alone; prevent executable content; document retention/deletion.

## Secrets
Commit .env.example with placeholders only. Never commit .env.local, API secrets, service keys or credentials. Rotate any exposed secret.

## Privacy
Collect only necessary data. Explain RSVP collection and visibility. Define export/deletion behavior. Never use customer media/content for public examples or AI training without explicit permission.
