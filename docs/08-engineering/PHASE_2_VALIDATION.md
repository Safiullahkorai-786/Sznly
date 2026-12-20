# Phase 2 Validation

## Database checks

Run against the local Supabase stack only:

```bash
supabase start
supabase db reset
supabase test db
```

The pgTAP suite verifies:
- Auth profile provisioning.
- Invitation and event owner access.
- Cross-user read and update isolation.
- Database-managed first-publication expiry.
- Expiry clock preservation on edits.
- Anonymous access only through the curated published-invitation view.
- Exclusion of unapproved JSON content.
- No anonymous base-table or RSVP access.
- No client-side referral-code issuance.

## Application checks

```bash
npm ci
npm run typecheck
npm run build
```

Auth provider flows additionally require real Supabase Auth configuration and should be tested with a dedicated test account before production release.
