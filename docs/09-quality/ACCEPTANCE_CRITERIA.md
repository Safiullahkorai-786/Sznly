# Acceptance Criteria

## Account/dashboard
Signup, verification, login/logout; protected dashboard; owner sees only own invitations/rewards; loading/empty/error/success states.

## Authoring
Select occasion/theme; enter host details and multiple events; date/time/timezone, venue, dress code; upload/remove permitted media; save/reopen draft; preview uses public renderer; edits preserve published_at/expires_at.

## Themes
Distinct composition and animation; optional media can be absent; mobile/desktop; reduced-motion; essential content readable without motion; licensed/original assets.

## Publish/guest
Validate and publish; unique reserved slug; guest-safe public data only; share URL; directions and calendar work; music requires gesture; RSVP works and remains private.

## Expiry
30 days from first free publication; editing does not extend; expired page is unavailable; owner retains data/media; slug reserved; upgrade/reactivation uses same URL; client cannot bypass.

## Referral
Unique code; attribution persists through signup; only verified/onboarded new user qualifies; self/duplicate rejected; exactly one reward; one-time redemption; client cannot forge state.

## Quality
No horizontal overflow, keyboard/focus works, no severe console errors, lint/type/tests/build pass, RLS isolation tested.
