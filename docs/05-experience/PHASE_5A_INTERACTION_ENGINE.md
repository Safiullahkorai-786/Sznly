# Phase 5A — Invitation Interaction Engine

## Goal
Create the reusable interaction foundation for Sznly's mobile-first invitation microsites. This phase builds primitives, not six finished occasion experiences.

## Included primitives
- **BookOpening** — accessible tap/keyboard-operated 3D hardcover book with a reveal slot and optional ambient petals.
- **GestureSurface** — pointer-based directional gestures for future tassel, ribbon, tear-ticket and swipe mechanics. It does not capture page scrolling pre-emptively.
- **ParticleLayer** — lightweight canvas ambience with petals, snow, confetti and sparkles; pauses outside the viewport and respects reduced-motion preferences.
- **ScrollReveal** — progressive scroll reveal with an IntersectionObserver fallback.
- Shared CSS choreography for perspective, depth, paper surfaces and reduced-motion fallbacks.

## Architecture rules
1. Occasion mechanics compose these primitives; they do not duplicate the rendering engine.
2. Invitation content and theme tokens remain data-driven.
3. Optional content sections render only when their data exists or the creator explicitly enables them.
4. Every gesture must have a tap/keyboard alternative in its consuming experience.
5. The engine must not autoplay audio, trap vertical scrolling, or require animation to access invitation content.
6. The current public invitation route and Supabase query/RSVP behavior remain unchanged in this foundation slice.

## Deliberate non-goals for 5A
- No occasion-specific mechanics beyond the reusable book foundation.
- No production music catalogue, Spotify integration, upload workflow, or calendar implementation.
- No homepage mini-book integration yet.
- No database schema, migrations, storage buckets, auth, expiry, billing, or Cloudflare routing changes.

## Validation checklist
- TypeScript strict typecheck.
- Production build and Cloudflare compatibility build.
- Manual mobile touch, desktop mouse, keyboard and reduced-motion checks.
- Verify canvas animation pauses out of view and cleans up observers/frames.
- Verify the public invitation route still uses its existing data query and RSVP form.
