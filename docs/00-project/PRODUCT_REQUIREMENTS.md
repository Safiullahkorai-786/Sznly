# Product Requirements

## Roles
Visitor; registered invitation owner; guest; authorized admin/support.

## Domain concepts
- Occasion: what is celebrated (wedding, birthday, graduation).
- Theme: complete visual/interaction system for the invitation website.
- Event/function: scheduled item inside an occasion (Mehndi, Baraat, Nikah, Walima).
- Section: module such as opening, countdown, gallery, venue, RSVP.
Do not conflate these in code or schema.

## Editor
MVP is guided: occasion → theme → host details → event/functions → venue → media → theme settings → sections → preview → save/publish. Advanced drag-and-drop editor is optional later.

## Public invitation
A responsive website with theme-specific composition. Possible modules: animated opening, welcome/name reveal, countdown, event timeline/carousel, story, gallery, venue/directions, calendar, RSVP, closing. Themes may select/order modules.

## Occasions
Weddings and functions; birthdays; engagement/anniversary; graduation/farewell; baby shower; housewarming/reunion; Christmas, Halloween, New Year, Eid, Diwali, Holi, Thanksgiving, Lunar New Year and regional celebrations; corporate events and launches.

## Media
Photo upload in MVP. Music optional, validated, and user-controlled. Video may be deferred based on bandwidth/storage. Never autoplay sound without guest gesture. Respect media rights.

## Maps/calendar
Manual address and optional map pin. Leaflet with a compliant tile/geocoding provider; Google Maps may be an external directions handoff. Generate .ics locally; no paid calendar API required.

## RSVP
Owner-controlled enable/disable. Guest fields configurable (name, attendance, party size, optional message). Rate-limit and validate submissions. Responses private to owner.

## Sharing
Copy URL, native share, WhatsApp URL, QR, and mailto fallback. Automated email sending is future scope.

## Free expiry
Public URL expires 30 days after first successful publication. Edits do not reset it. Expiry hides public invitation but retains owner data/media. Paid access follows verified entitlements; pricing/duration/renewals need owner approval.

## Referral
Unique code/link; qualification requires new distinct verified account plus completed onboarding. One qualified referral = one premium design unlock, redeemable once for one invitation. No payment required. Reject self-referral/duplicates. App install attribution is future scope.

## Non-functional
Responsive, accessible, performant, secure RLS, international time zones, privacy, useful loading/empty/error states, observability.
