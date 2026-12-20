# Phase 5B — Wedding book opening

## Guest journey
1. A published wedding invitation opens on a full-bleed, mobile-first hardcover book scene.
2. The guest activates the cover with tap, mouse or keyboard. The CSS 3D cover turns to reveal the paper interior.
3. The couple's invitation heading and optional partner name appear with a soft, accessible reveal.
4. When a first event date exists, a save-the-date panel appears with a gold tassel. Pulling down on the tassel or activating it by tap/keyboard reveals the date.
5. The guest can hide the date or replay the book opening. Event details, optional media and RSVP remain in the page below.

## Review preview
- `/preview/wedding-book` is a public, no-index demonstration route with clearly labeled sample names and date. It does not read or write Supabase data, so the interaction can be reviewed before production invitation records are available.

## Data contract
- Uses the published invitation's existing `title` as the small invitation heading and optional `content.partner_name` as the prominent couple/celebrant names. If partner names are not supplied, the title is used as the main heading.
- Uses the first published event's `starts_at`, `iana_timezone` and `title` for the date panel.
- The date panel is omitted when the invitation has no valid first event date. No date is fabricated.
- Existing event schedule, media and RSVP records remain the source of truth; no schema or migration change is needed.

## Accessibility and resilience
- Cover and tassel are native buttons with keyboard activation and visible focus.
- The pull gesture has a tap/keyboard alternative.
- Focus moves into the name reveal only after the book is opened; closing returns focus to the cover.
- Reduced-motion users receive the same content without the long cover transition.
- The invitation remains server-rendered with its existing public data fetch. The wedding interaction is a focused client component.
- Event, gallery and RSVP sections use the existing progressive reveal primitive, which retains a visible fallback when observation is unavailable.

## Scope boundaries
This phase implements the Wedding opening choreography only. It does not add countdowns, calendar files, multi-event carousels, map enhancements, theme-specific variants, music controls, creator preview, or other occasion openings. Those remain separate roadmap work.
