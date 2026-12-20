# Phase 3 — Invitation experience

## Scope

Phase 3 implements the first complete authoring-to-guest invitation loop on top of the Phase 2 Supabase foundation.

### Authoring and event schedule

The editor stores:
- Invitation title, couple/celebrant names, welcome message, and RSVP setting in `invitations.validated_content`.
- Multiple ordered functions in `invitation_events`, each with its own date/time, IANA time zone, venue, address, dress code, and guest note.
- Event instants as UTC while preserving the host-selected IANA time zone for guest display.

The editor supports adding and removing functions without requiring a schema change. It writes existing event IDs and new UUIDs under the invitation owner's RLS boundary.

### Private media

The editor supports JPG, PNG, WebP, MP4 video, and MP3/M4A audio up to 10 MB per file. Objects are stored in the private `invitation-media` bucket beneath the invitation UUID folder. The metadata table remains owner-only.

Guests see media only through short-lived signed URLs generated from the allow-listed published invitation view. A private-schema SECURITY DEFINER predicate lets the Storage SELECT policy verify that an object belongs to an active published invitation without granting guests direct SELECT access to `invitation_media`. The bucket is not public.

### Public rendering

The public `/invite/[slug]` route reads only `published_invitation_pages`. Theme colors and display typography come from the local theme manifest. It displays every event in its stored order, and shows photo, video, and audio items only when signed URL creation succeeds.

The invitation expiry remains database-managed by the Phase 2 publication trigger. Signed media URLs expire after one hour; a copied URL is therefore temporary, not permanent public access.

### Guest RSVP and host management

The guest form posts to `POST /api/invitations/:slug/rsvp`. The route validates payload shape and size, then calls `public.submit_invitation_rsvp`.

The database function:
- Accepts only an active, published, unexpired invitation with RSVP enabled.
- Trims and bounds guest name and message fields.
- Restricts guest count to 1–20.
- Serializes submissions per invitation with a transaction advisory lock.
- Enforces a rolling cap of 100 submissions per invitation per 10 minutes.
- Inserts responses without granting guests direct table INSERT privileges.

The host dashboard links to an invitation-specific RSVP page. Owners can review replies, filter/search, approve/reject/reset moderation status, view attendance totals, and export the filtered set to CSV. RLS continues to scope response reads and moderation updates to the invitation owner.

The cap is a basic shared-invitation safeguard, not a complete abuse-prevention system. Before production launch, add CAPTCHA or another challenge and request-level abuse controls. Avoid collecting unnecessary guest personal data.

## Deliberate limitations

- CAPTCHA/per-IP abuse controls, email notifications, guest deduplication, and collaborator permissions are not included.
- Media ordering/cropping and advanced theme-specific animation are not included.
- The current editor supports a practical set of event fields; richer event types and maps/coordinate editing can be expanded later.

## Validation

The CI workflow runs TypeScript checks, a Next.js production build, a clean Supabase migration reset, and pgTAP tests. The database tests assert the RSVP function's permission boundary and the private-media policy/helper boundary. Local CI does not modify the hosted Supabase project.
