# Phase 5A — Invitation Interaction Engine

## Goal
Create the reusable interaction foundation for Sznly's mobile-first invitation microsites. This phase builds primitives, not six finished occasion experiences.

## Included primitives
- **BookOpening** — accessible tap/keyboard-operated 3D hardcover book with a semantic, initially hidden reveal region, focus handoff after the cover transition, and replay control.
- **GestureSurface** — primary-pointer-only, axis-aware gestures for future tassel, ribbon, tear-ticket and swipe mechanics. Horizontal mode preserves vertical page scrolling; vertical pull mode is intended for a dedicated handle; `both` is an explicit opt-in that captures both axes. Pointer cancellation and lost capture reset drag progress.
- **ParticleLayer** — lightweight canvas ambience with petals, snow, confetti and sparkles; pauses outside the viewport and when the tab is hidden, supports browsers without ResizeObserver/IntersectionObserver, and respects reduced-motion preferences.
- **ScrollReveal** — progressive scroll reveal with an IntersectionObserver fallback.
- Shared CSS choreography for perspective, depth, paper surfaces and reduced-motion fallbacks.

## Architecture rules
1. Occasion mechanics compose these primitives; they do not duplicate the rendering engine.
2. Invitation content and theme tokens remain data-driven.
3. Optional content sections render only when their data exists or the creator explicitly enables them.
4. Every gesture must have a tap/keyboard alternative in its consuming experience. The gesture primitive itself only reports pointer intent; it must not masquerade as an inaccessible button.
5. The engine must not autoplay audio, trap vertical scrolling, or require animation to access invitation content.
6. The current public invitation route and Supabase query/RSVP behavior remain unchanged in this foundation slice.

## Deliberate non-goals for 5A
- No occasion-specific mechanics beyond the reusable book foundation.
- No production music catalogue, Spotify integration, upload workflow, or calendar implementation.
- No homepage mini-book integration yet.
- No database schema, migrations, storage buckets, auth, expiry, billing, or Cloudflare routing changes.

## Validation checklist

The Phase 5A pull request is wired to run application type-check/build and Cloudflare compatibility checks. Completion requires green checks on the latest head commit, not an earlier commit.
- TypeScript strict typecheck.
- Production build and Cloudflare compatibility build.
- Manual mobile touch, desktop mouse, keyboard and reduced-motion checks.
- Verify canvas animation pauses out of view and when the document is hidden, and cleans up observers, listeners and animation frames.
- Verify horizontal gestures leave vertical page scrolling intact and dedicated vertical handles can track pull progress.
- Verify book focus moves into the reveal after opening (immediately with reduced motion) and returns to the cover after closing.
- Verify the public invitation route still uses its existing data query and RSVP form.
