# Phase 5 — Safepay subscription billing

## Provider choice

Provider documentation: [Safepay subscriptions](https://safepay.pk/docs/payments/get-started/subscriptions) and [Safepay API reference](https://safepay.pk/docs/api-reference).
Safepay is the first billing adapter because it documents recurring subscription checkout in PKR and USD and is a Pakistan-relevant provider. Stripe is not assumed: its current supported merchant-country list does not include Pakistan. Confirm merchant eligibility, supported currencies, settlement, and subscription terms directly with Safepay before launch.

## Checkout flow
1. A signed-in user selects a paid plan. The server sends only Safepay's documented checkout parameters: plan ID, short-lived auth token, environment, success URL, and cancel URL; the merchant reference is stored before redirect and passed as the checkout correlation parameter.
2. The server reads the enabled plan and Safepay plan ID from the database. Browser-submitted amounts and provider plan IDs are never trusted.
3. The server persists an `incomplete` subscription and a unique merchant reference before contacting Safepay.
4. The server requests a short-lived Safepay auth token and creates a hosted checkout URL.
5. Redirects back to Sznly are informational only; they never activate paid access.

## Webhook flow
- `POST /api/webhooks/safepay` verifies the HMAC-SHA256 signature against the raw request body using constant-time comparison.
- The service-role-only database function stores the raw event and applies the subscription state transition in one transaction.
- Provider event IDs are unique, so duplicate delivery is idempotent.
- `subscription.created` stores the Safepay subscription ID.
- `subscription.payment.succeeded` activates the subscription and advances the local billing period.
- `subscription.payment.failed` marks the subscription past due.
- `subscription.cancelled` marks it cancelled.
- Unknown event types are durably recorded but do not change access.
- A failed database transaction returns HTTP 500 so Safepay can retry. A successfully committed duplicate returns HTTP 200.

## Required environment
- `APP_URL`: canonical public application origin.
- `SUPABASE_SECRET_KEY`: server-only Supabase secret key; never use a `NEXT_PUBLIC_` prefix.
- `SAFEPAY_ENV`: `sandbox` or `production`.
- `SAFEPAY_SECRET_KEY`: matching environment's merchant server key.
- `SAFEPAY_WEBHOOK_SECRET`: matching environment's HMAC signing key.

Safepay plan IDs are stored in `plan_catalog.provider_plan_id`. For each paid plan, an operator must create the matching plan in the Safepay Dashboard, confirm its amount/currency/interval, update the database catalog, and only then set `checkout_enabled = true`. Keep it false until merchant onboarding and sandbox tests are complete.

## Required Safepay webhook events
Register `https://YOUR_DOMAIN/api/webhooks/safepay` for:
- `subscription.created`
- `subscription.payment.succeeded`
- `subscription.payment.failed`
- `subscription.cancelled`

Use the HMAC key for the same environment as the API credentials. Sandbox and production secrets are different.

## Deliberate limitations
- No Safepay credentials, plan IDs, or prices are committed.
- Checkout remains unavailable by default because all paid plans have `checkout_enabled = false`.
- No production webhook endpoint was registered and no live payments were attempted.
- Cancellation initiation, refunds, invoices, taxes, proration, and email dunning notifications remain follow-up work pending confirmation of the merchant account's enabled Safepay API capabilities and business policy.
- The webhook processor applies events atomically in the request rather than acknowledging an uncommitted background job. If persistence fails, it returns a retryable 500 response.

## Validation
- Application type-check and production build run in GitHub Actions.
- Fresh local Supabase migration reset and pgTAP tests validate the schema and service-role boundaries.
- This phase is not ready for live payments until sandbox end-to-end tests, provider onboarding, pricing approval, webhook registration, and operational monitoring are complete.
