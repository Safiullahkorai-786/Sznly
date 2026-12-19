# Logical Database Model

Review and implement through versioned migrations; this is a logical model, not production SQL.

## Tables
- profiles: auth user profile, display name, avatar, locale.
- occasions: owner, title, occasion type, slug, status, timestamps.
- invitations: owner, occasion, theme, title, unique slug, validated content, status, published_at, expires_at.
- invitation_events: invitation, title/type, starts_at UTC, IANA timezone, venue/address/coordinates, dress code, description, order.
- invitation_media: invitation, owner, type, storage path, MIME, size, alt text, order.
- rsvp_responses: invitation, guest name, attendance, guest count, message, timestamp, moderation status.
- referral_codes: user, unique code.
- referrals: referrer, unique referred user, code, status, attribution/qualification timestamps, rejection reason.
- reward_ledger: user, referral, reward type, design, status, redeemed invitation, timestamps.
- entitlements: user/invitation, entitlement type, starts/ends, source, status.

## Constraints
Unique invitation slug retained after expiry; one qualification per referred account; one reward per qualified referral; atomic one-time redemption. Index owner, slug, invitation, expiry, referral, status. Store event timestamps UTC and retain IANA timezone. Do not keep authoritative plans only in client JSON.

## Migrations
All schema, indexes, constraints and RLS in versioned migrations. Test clean and representative upgrade paths. No manual-only dashboard schema changes.
