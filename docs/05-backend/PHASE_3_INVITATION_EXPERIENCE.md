# Phase 3 — Invitation experience

## Scope

Phase 3 turns the Phase 2 invitation records into a usable first guest-facing experience.

### Authoring

The editor stores:
- Invitation title, couple/celebrant names, and welcome message in `invitations.validated_content`.
- One primary event in `invitation_events`, including its UTC instant, IANA time zone, venue, address, dress code, and guest note.
- The selected theme ID remains on the invitation and is resolved against the built theme manifests at render time.

The browser converts the local date/time input to an ISO UTC instant before writing. The IANA time zone is stored separately so guests see the event in the host-selected zone.

### Public rendering

The public `/invite/[slug]` route reads only `published_invitation_pages`. Theme colors and display typography come from the local theme manifest. It does not query private invitation, event, media, or RSVP tables directly.

The map link is shown only when event coordinates are present. Private media remains unavailable to guests until a signed-URL delivery path is implemented.

### Guest RSVP

The guest form posts to `POST /api/invitations/:slug/rsvp`. The route validates payload shape and size, then calls `public.submit_invitation_rsvp`.

The database function:
- Accepts only an active, published, unexpired invitation with RSVP enabled.
- Trims and bounds guest name and message fields.
- Restricts guest count to 1–20.
- Serializes submissions for each invitation with a transaction advisory lock.
- Enforces a rolling cap of 100 submissions per invitation per 10 minutes.
- Inserts the response without granting guests direct table INSERT privileges.

The cap is a basic shared-invitation safeguard, not a complete abuse-prevention system. Before production launch, add CAPTCHA or another challenge and request-level abuse controls. Avoid collecting unnecessary guest personal data.

## Deliberate limitations

- Only one primary event can currently be authored; the schema supports multiple ordered events.
- Private guest media delivery, signed URLs, and gallery rendering are not included.
- No email notifications, RSVP exports, guest list management, or host moderation UI yet.
- The invitation expiry remains database-managed by the Phase 2 publication trigger.

## Validation

A follow-up migration adds the bounded welcome message to the guest-safe view without exposing the raw invitation JSON.

The CI workflow runs TypeScript checks, a Next.js production build, a clean Supabase migration reset, and pgTAP tests. The RSVP test asserts function availability and privilege boundaries. No hosted Supabase project is modified by local CI.
