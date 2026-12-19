# Testing Strategy

## Unit
Expiry boundaries; entitlement evaluation; referral qualification/deduplication; atomic reward redemption; theme manifest validation; .ics generation; input validation.

## Integration
Auth and owner isolation; RLS; draft CRUD; publish/public projection; upload ownership; RSVP and owner-only responses; referral attribution/qualification/reward/redemption; expiry/reactivation.

## E2E
Signup → create multi-function wedding → choose theme → upload media → preview → publish → guest mobile view → directions/calendar/RSVP → owner sees RSVP → expiry → upgrade/reactivate same URL → referral qualifies and unlock redeemed.

## Visual
Test all themes at narrow phone, common phone, tablet and desktop. Test long names/addresses, missing images, many events, languages, reduced motion, no clipped text or horizontal scrolling.

## Security
User A cannot read User B drafts/private guests. Anonymous cannot read RSVP lists. Client cannot change plan/expiry/rewards. Duplicate qualification blocked. Expired route exposes no private data.
