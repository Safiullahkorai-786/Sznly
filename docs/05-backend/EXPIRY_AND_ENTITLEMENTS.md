# Expiry and Entitlements

Free public invitations are available for 30 days from first successful publication.

- Set published_at and expires_at atomically; expires_at is 30 days after first publication.
- Editing and republishing do not silently reset the clock.
- Expiry disables public rendering only; retain invitation, media and owner access under retention policy.
- Keep slug reserved.
- Verified upgrade before expiry extends the same URL.
- Verified upgrade after expiry may reactivate the same URL.
- Paid durations, renewals, grace periods and cancellation behavior require owner approval.
- Enforce server-side through one authoritative entitlement evaluator; never trust frontend timers or client plan values.
- Expired page reveals no private information.

Suggested dashboard reminders at 10 and 3 days before expiry. Email reminders only after a provider and delivery are implemented.

Test exact boundaries, edits, upgrade/reactivation, slug reservation, and data retention.
