# Phase 4 — Referrals, rewards, and plan entitlements

## Referral attribution
- Every authenticated account can lazily create one unique 10-character referral code.
- A referred account must be authenticated and have a confirmed email to claim a code.
- Each account can claim at most one referral code; self-referrals are rejected.
- Code usage is locked and incremented transactionally, with a one-use default cap.
- A referral code can be claimed only by a verified account created within the previous seven days.
- A referral qualifies only after the referred account publishes its first invitation.

## Reward value and redemption
- A qualified referral creates one reward-ledger entry for the referrer.
- The reward is 30 days of Premium, not vague points with no utility.
- Redemption is atomic, one-time, and tied to an invitation owned by the redeemer.
- The ledger is immutable to browser clients; only narrow authenticated RPCs can claim or redeem.

## Plans and subscription foundation
- A plan catalog stores feature flags and limits for Free, Premium Monthly, and Premium Yearly.
- The Free plan's one-active-published-invitation limit is enforced in a database trigger; a redeemed Premium entitlement or active paid subscription bypasses that limit.
- Prices are intentionally unset for paid tiers and checkout is disabled until pricing, payment provider, tax, refund, and webhook policy are approved.
- Subscription records are provider-neutral. Browser clients can read their own records but cannot create or modify subscription status.
- No payment provider is connected and no real charge or production subscription is created in this phase.

## Security boundaries
- Referral and redemption operations run through authenticated database functions that verify `auth.uid()`.
- Referral codes are locked during claims to prevent concurrent overuse.
- Subscription writes are reserved for trusted server-side billing integration/service role.
- Existing RLS policies continue to scope referral, reward, and entitlement reads to the account owner/participants.

## Deliberate limitations
- No payment checkout, webhook, cancellation portal, invoice/tax handling, coupon stack, or production pricing.
- No email notifications or CAPTCHA beyond the existing RSVP controls.
- Referral reward qualification currently uses first invitation publication as the meaningful activation event.

## Validation status
- TypeScript and production build are checked by the application CI job.
- A clean local Supabase reset and pgTAP suite validate migrations and security boundaries.
- This phase is not production-ready until CI is green and payment configuration has been reviewed.
