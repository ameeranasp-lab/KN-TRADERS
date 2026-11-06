# Tracking and customer-notification activation

Source is implemented for staging validation, not proof of a working production provider. No real OTP, SMS, email, AI request or customer enquiry is sent by the regression tests. No database migration was added. The existing private OTP and bookings tables are reused; verify their applied RLS/grants first.

## Tracking

The former phone path never called a delivery service and the email path ignored failures. The replacement rejects requests unless configuration is enabled, validates a single-use CAPTCHA on the server, stores a keyed code digest, checks provider acknowledgement, limits attempts using conditional updates and consumes a code once before a minimal booking projection. It never returns test codes or exposes customer history by reference alone. Latest-request lookup prevents an older code resurfacing after the newest one is used.

Set server secrets through the provider dashboard, not Git or chat:
- TRACKING_OTP_ENABLED=true only after staging passes.
- TRACKING_OTP_SECRET: a random server-only secret of at least 32 characters. Rotation invalidates pending codes; legacy plaintext codes are intentionally not accepted.
- SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY: server only.
- TURNSTILE_SECRET_KEY and TRACKING_ALLOWED_ORIGIN (default https://kntraders.com).
- Email: RESEND_API_KEY and TRACKING_FROM_EMAIL using a verified business sender, not onboarding@resend.dev.
- SMS, only if the business chooses it: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_MESSAGING_SERVICE_SID with an authorized, correctly configured sender. Account setup, applicable sender requirements and actual deliverability are not verified here.

Frontend build configuration: VITE_TRACKING_OTP_ENABLED=true and the public VITE_TURNSTILE_SITE_KEY. These are not secrets. The widget action is tracking_otp; server verification requires the exact configured hostname and action. Without setup, the customer sees working phone/WhatsApp contact options.

The legacy five-per-identifier/hour count fails closed on query errors, but it is not an atomic global/IP quota. Enable provider fraud/spend limits. Add a transactionally enforced global/IP quota before high-volume public rollout; do not describe the existing limit as complete distributed abuse protection. Confirm expired-record cleanup/retention against the real database.

## Customer email updates

The handler requires service-role or verified admin authorization, reloads the booking from the database and requires a matching saved accepted/declined decision. It does not trust client-supplied recipient/customer/price details. It uses KN TRADERS branding and correct kg/piece/tonne units. Sender setup uses RESEND_API_KEY plus CUSTOMER_FROM_EMAIL or BOOKING_FROM_EMAIL. CUSTOMER_ALLOWED_ORIGIN defaults to the canonical domain; configure a staging origin separately when needed.

Only a successful provider response containing an ID yields accepted:true. Callers distinguish the saved decision from provider acknowledgement; they do not claim inbox delivery. A deterministic provider idempotency key reduces duplicate retries during the provider's supported deduplication window. This is not a durable notification outbox or delivery-receipt system. Staff must confirm failed attempts from the actual admin record. Real delivery, bounce handling and secure operational retry records remain release dependencies.

The existing new-booking email trigger must be inspected: repository migration history drops it, so saving a new scrap enquiry is not evidence of an email being sent. Do not enable or recreate an email trigger without staged validation and appropriate credentials.

## Staging acceptance

1. Verify that anon/non-admin cannot read OTPs, bookings, action tokens or private uploads.
2. With providers absent, prove that no success/code-sent message appears.
3. Test CAPTCHA failure, wrong hostname/action, oversized input, provider rejection, quota failure, wrong/expired/replayed codes and concurrent verification.
4. With an approved test recipient, verify actual provider acceptance and delivery. Use a real booking owned by that recipient only with authorization.
5. Check the saved decision and UI acknowledgement separately. Repeat a safe retry and verify provider deduplication.
6. Review sender, retention and operational response settings before enabling frontend/server flags.

Rollback: disable the tracking feature flags and restore the prior tested frontend if needed. Do not restore false delivery behavior. Keep private records and existing policies intact. Do not drop tables or expose service keys to the browser.

## Existing AI features

No AI provider was called during implementation or tests. Existing chat/photo features still require their configured server-side gateway credentials; no new Lovable editing request was made. The chat prompt now distinguishes indicative prices from final quotations and rejects invented transport charges. Photo upload no longer automatically requests paid model analysis. Optional analysis is explicitly disclosed, does not supply a weight/grade/value and ignores model-supplied numerical valuations. Suggested materials require customer-entered quantity and human review.

Real model behavior, multilingual quality, production usage limits and provider privacy/retention settings remain unverified. Do not describe mock-based policy tests as proof that every model response is correct.
