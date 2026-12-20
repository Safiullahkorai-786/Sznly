# Phase 6 — Production quality and UI polish

## Purpose

This phase turns the feature-complete implementation branches into a production-ready experience. It covers responsive UX, accessibility, reliable empty/loading/error states, end-to-end verification, security checks, observability, and release readiness.

## Current implementation slice

- Replaced the generic landing page with a responsive, editorial-style Sznly homepage using the existing plum, champagne, and warm-neutral brand palette.
- Refreshed sign-in and account creation screens while preserving Google OAuth, email/password authentication, referral attribution, and redirect behavior.
- Rebuilt occasion selection as an accessible, responsive card grid with a clear three-step progress indicator.
- Rebuilt theme selection with six visual theme previews, selected-state feedback, and the existing occasion-scoped draft creation logic.
- Refreshed the dashboard with invitation statistics, responsive invitation cards, explicit empty/loading/error states, and direct actions for editing, guest responses, and viewing published invitations.
- Added a clear primary journey to occasion selection, sign-in entry points, theme previews, product capabilities, and a concise three-step explanation.
- Removed the previous non-functional "Watch Demo" / "Get Started" modal behavior. Primary actions now navigate to real routes.
- Kept theme previews explicitly illustrative and linked theme exploration to the landing-page gallery; the theme-selection route requires an occasion ID and is not incorrectly linked without one.
- Kept the homepage server-rendered and added accessible navigation labels, semantic sections, descriptive headings, and visible keyboard focus styles.

## Phase 6 work remaining

### UI and accessibility
- Review and polish occasion selection, theme selection, invitation editor, dashboard, RSVP management, referral and billing screens as one consistent design system.
- Verify narrow mobile, common mobile, tablet, and desktop layouts.
- Test keyboard navigation, visible focus, screen-reader labels, contrast, reduced motion, long names/addresses, and empty/error/loading states.
- Confirm all buttons and links have real actions and no dead-end routes.

### Functional and integration verification
- Run the complete signup → create occasion → choose theme → edit → preview → publish → guest view → RSVP → owner review flow.
- Verify all six theme renderers with optional media missing and multiple events present.
- Verify expiry is enforced by the database, edits do not extend the first publication window, and expired pages expose no private data.
- Verify referral attribution, qualification, reward redemption, and subscription state transitions with isolated test accounts.

### Security and operations
- Apply the reviewed Supabase migrations to a development/branch database first, then verify schema, RLS, Storage, triggers, and pgTAP coverage before any production migration.
- Enable leaked-password protection and resolve remaining Supabase security advisories.
- Confirm production server-only secrets are configured through Cloudflare secrets; never commit them or expose them to browser bundles.
- Confirm backup/restore, monitoring, rollback, and incident procedures.

## Current production blockers

- The hosted Supabase project currently reports zero application tables and zero applied migrations. Auth sign-in working does not provision the Sznly application schema.
- No production database migration has been applied. Do not treat invitation persistence, RSVP, referrals, or billing as live until the hosted schema and server-side credentials are provisioned and verified.
- Safepay checkout remains disabled pending merchant credentials, plan IDs, and sandbox end-to-end validation.
- All implementation pull requests remain draft and must be reviewed and merged in dependency order before the main branch becomes the release source.

## Verification checklist

- [ ] TypeScript check and production build pass on the Phase 6 branch.
- [ ] Cloudflare compatibility and deployed smoke tests pass for the candidate commit.
- [ ] No horizontal overflow at supported viewport sizes.
- [ ] No dead links, inert controls, or uncaught console errors in core journeys.
- [ ] Keyboard-only navigation and reduced-motion behavior pass.
- [ ] RLS isolation and pgTAP tests pass against a clean database.
- [ ] Hosted Supabase schema is provisioned and security issues reviewed.
- [ ] Production secrets, backups, monitoring, and rollback are verified.
- [ ] Product owner approves final UI and release candidate.
