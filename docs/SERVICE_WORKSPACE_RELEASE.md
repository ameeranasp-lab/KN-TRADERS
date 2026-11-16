# KN TRADERS service workspaces — staged release

Implementation and local verification are recorded here. **This upgrade is not activated on kntraders.com.** No production request rows, migrations, notification jobs, credentials or DNS settings were changed by this implementation. Real customer submissions and installed-phone delivery remain launch checks.

## Audit and current live situation

Read-only inspection of kntraders.com and its managed database preceded edits. The live business has seven pending pickup records, no workspace isolation, direct anonymous booking inserts and an email-only Contact endpoint. Business enquiries already use a separate idempotent pipeline, but have no durable alert job. The existing push trigger does not provide reliable delivery records. These seven records are preserved by the migration and are **not** treated as new alerts.

The saved live feature flags were: bookingsOpen, cinematicAnimations, festivalTheme, photoUpload, rateHistoryChart, showRates and whatsappButton **true**; priceChat **false**. Pickup closure and photo settings remain enforced in the new UI and database paths. New enquiries have separate frontend/server rollout gates; missing verification configuration fails closed. The [project rule](../AGENTS.md) explicitly requires “CAPTCHA setup must remain fail-closed and a reference requires server-acknowledged persistence”; a missing private verification key cannot be treated as a successful submission.

Public pages had generic service copy, gated online business submissions and a disabled Contact form. A missing URL rendered a 404 screen with HTTP 200. The current managed host exposes no response-rule/domain binding control through the available tools. A tested, deployable edge adapter is included in [hosting/README.md](../hosting/README.md), but is not activated.

A managed-project capability check confirmed **TURNSTILE_SECRET_KEY is absent**, while **LOVABLE_API_KEY and FIREBASE_MESSAGING_API_KEY are configured**. This confirms secret presence, not correct Firebase project matching or successful delivery. The direct Supabase connection cannot manage this Lovable-owned project or run its hosted advisors. Lovable Cloud's managed deployment/migration workflow is the supported route. Git sync alone deploys neither SQL nor Edge Functions.

During that capability check, Lovable also made a small preview dependency/type correction on main (`66c3cd2`). It was reviewed and incorporated as this branch's base. It did not apply this release's migrations or send notifications.

## Generated migrations

Apply through the managed workflow in this order:

1. `20261114135033_service_workspaces.sql` — workspaces/memberships, historical envelopes, tenant policies, atomic intake/tracking, quotes/history and durable push outbox/tests.
2. `20261114140035_grade_rate_publications.sql` — grade/unit identity, expiry and genuine publication history/timestamp guards.
3. `20261114140345_private_request_attachments.sql` — private bucket, scoped file metadata, retry-safe upload reservation and limits.
4. `20261115190313_reference_tracking_otp.sql` — private contact-code challenges, quotas, provider acknowledgement and one-use verification.

`setup-alert-schedule.sql` is a separate optional operational setup after Vault/pg_net/pg_cron configuration, not an automatically applied migration.

## Customer and staff behavior

- Contact, scrap quotations, pickups, bulk scrap, logistics, property and international requirements share an account-free website submission flow. The old separate scrap/business storage pipelines remain the operational records beneath one service-request envelope.
- A transaction creates the pipeline row, one public reference, retry identity, initial history and one alert job. A repeated request key with identical input returns its original reference. A changed payload conflicts; a reused key in a different workspace remains independent. Normal uncertain retries retain a bounded random identity and SHA256 input fingerprint in session storage for 24 hours; raw contact/details are not stored there.
- Receipts appear only after a matching saved acknowledgement. Downloadable receipts include a private tracking link; its 256-bit credential stays in the URL fragment and POST body. Tracking exposes status, public messages and issued quote revisions, with no contact details or internal notes.
- Reference-and-code tracking provides an additional contact-on-file verification path when its providers and flags are configured. Codes, send limits and attempts are scoped to the workspace; codes are not put in URLs or browser storage. Provider tests remain mocked until configured.
- Bulk forms collect grades, quantity, inventory, site access and preferred timing. After saving, scrap customers can optionally attach up to five photos and one inventory file. Private uploads have size/type/magic checks, stable retry identities and tenant-scoped storage access. Staff generate short-lived file links only after clicking.
- Customer forms, errors, receipts, uploads and tracking have English, Malayalam and Hindi copy. Property begins with Buy/Sell/Rent/Let. International enquiries capture country, requested service and timezone. A receipt does not imply a confirmed collection, freight booking, property reservation or commercial agreement.
- `/admin` selects only verified workspace memberships and provides one queue for assignment, customer/internal messages, follow-ups, status history, issued quote revisions and failed alerts. Existing global admin roles are seeded only into KN TRADERS. Future staff must use workspace memberships; do not grant them global `user_roles.admin`.

## Phone notifications

There is no Exotel integration or telephone call requirement. The installed admin web app uses the existing Firebase messaging connector.

A phone must grant permission, register in the selected workspace, receive a test push and return its push-only random challenge before it is marked verified. Tests bind to the subscription version and token hash; replacement, recycled or disconnected tokens cannot reuse an older proof. HTTP acceptance of a test is not proof of delivery.

New-request alerts are sent after the database commit through the durable outbox. Workers recheck active workspaces and membership, use exclusive leases, record provider/device outcomes and retry an unacknowledged job up to three attempts at five-minute intervals. Staff acknowledgement stops retries. Dead/unconfigured delivery remains visible in the dashboard. Delivery is at least once; a worker crash can cause a repeat. Provider acceptance is displayed separately from staff acknowledgement.

Background notification sound is controlled by the phone/browser, volume and Silent/Focus settings. The app also offers a short foreground sound after a user gesture. It cannot force a ringtone. iPhone/iPad requires a supported version (16.4+) installed through Safari's Add to Home Screen; Android guidance uses Chrome's install/home-screen flow.

## Rates, PINs, copy and search

Recorded rate amounts and dates were not refreshed. Rates use material + grade + unit identities and actual record IDs. Expired, missing-date and future-date records require a current quote. An explicit expiry governs availability; legacy records use a disclosed 24-hour calculator safeguard. Arithmetic is preserved, and the first saved request resolves catalogue values inside its transaction. A retry does not recalculate its original saved estimate after a market edit.

The grade publication table records actual new publications only. Metadata or timestamp-only edits cannot make an old price look freshly published. The staff editor supports grade and expiry in IST and requires confirmed writes before success. Unknown grades remain unspecified. See [RATES_AND_POSTAL_CHECKS.md](RATES_AND_POSTAL_CHECKS.md).

PIN existence uses a configured official Department of Posts/data.gov.in source. An unavailable/unrecognised response becomes manual review; a six-digit shape or a directory match does not establish collection coverage. No official anonymous machine endpoint was verified during the audit. `999999` is never presented as verified by the client fallback. Sign-in for the optional distance tool is disclosed before address entry.

The public headline states the actual services, with “Value. In motion.” secondary. Service navigation and hero/next-step choices lead to the relevant form. The original transparent KN logo and existing motion identity are preserved. The original 17 indexed URLs and aliases remain, with `/privacy` added as the eighteenth public URL. Enquiry, tracking, account, admin and preview pages are noindex. Saved-enquiry events occur only after acknowledged persistence and are deduplicated; an analytics account/consent integration is still required to export them. Database request counts remain the authoritative saved-lead measure.

No new fleet claims, property inventory, rates, testimonials, registration details, job photographs or Google Business Profile verification were invented. Approved genuine proof/GBP details are still needed to publish those additions.

## Deployment batches and configuration

Use the exact same reviewed source revision for SQL, functions and frontend. First configure verification and test against an isolated backend. Applying these migrations to a shared preview backend also affects production if they share the database.

1. **Prepare configuration.** Use [the environment example](../config/service-workspaces.env.example). Add the private Turnstile key in Lovable Settings → Secrets and the public site key in build configuration; allow the intended host and the `service_request` / `request_tracking` actions. Do not paste private keys into Git or chat. Keep all new production gates false during setup. Supabase platform URL/service credentials remain server-only. Confirm Firebase Web App, sender ID, VAPID and connector server credentials belong to the same project.
2. **Coordinate the database cutover.** Back up the managed database and arrange the deployment window. Pause pickups through the existing bookingsOpen control before the cutover, so the old UI does not promise an available submission during the switch. Apply generated migrations in filename order. They backfill historical KN records and replace the legacy global/public write policies; reverting only frontend code afterwards will not restore old inserts.
3. **Deploy functions through Lovable Cloud.** Deploy `service-request`, `service-request-track`, `service-request-attachment`, `request-tracking-otp`, `admin-push-test`, `request-alert-worker`, `postal-pin-lookup`, the scoped legacy `send-tracking-otp` / `send-customer-notification`, retired legacy notification/action functions, and the regenerated `mcp` endpoint. Keep `LEGACY_BOOKING_NOTIFICATIONS_ENABLED=false` and `LEGACY_CONTACT_EMAIL_ENABLED=false`; deploy the retired `contact-enquiry` endpoint too. Old unscoped OTPs require a new code.
4. **Publish frontend and verify intake.** Enable paired server/frontend enquiry flags after migrations and endpoints are deployed, reopen pickups, and test genuine saved receipts and retry recovery for every service. Reference OTP also requires its server/frontend gates, a separate >=32-character secret, verified Resend sender for email and/or configured Twilio SMS. Tests must go only to approved contact details. PIN verification requires an activated official resource/API key; manual review remains usable without it.
5. **Verify the owner's installed phone.** In the installed new admin app, select KN TRADERS, enable notifications, send a test, open the notification and acknowledge receipt. Verify foreground and background behavior on the actual handset. Only then enable `REQUEST_PUSH_ENABLED=true`. Apply [the optional durable schedule/wakeup setup](../supabase/setup-alert-schedule.sql) after enabling pg_net/pg_cron/Vault and securely storing the worker URL/secret. Use the same random >=32-character worker secret in Vault and Edge secrets. Check acceptance, missed acknowledgement, retry and dashboard fallback.
6. **Activate real HTTP statuses.** Follow [the hosting adapter instructions](../hosting/README.md) using the built static assets and a separately configured hosting/domain binding. The current Lovable project origin redirects to kntraders.com, so the optional HTTP proxy mode cannot be used against that redirecting origin. Until that binding is active, the live soft 404 remains unresolved. Verify GET/HEAD status, private noindex, assets and all customer journeys on the public domain.

For an incident, close new intake/alert gates, retain saved requests/outbox rows, inspect logs and roll forward with a reviewed fix. Do not restore anonymous direct booking writes or global tenant policies as a shortcut. Hosted security advisors and cross-tenant tests must be repeated on the actual deployment; the connected Supabase advisor tool is not authorised for this managed project.

## Validation evidence

The final verification results and service matrix are recorded below after the complete suite. Local tests use synthetic data, isolated PostgreSQL and mocked/intercepted providers; they do not prove live provider acceptance, handset sound, DNS activation or production deployment.

| Check | Result | Scope / limit |
|---|---:|---|
| Full Vitest suite | 517 tests, 69 files passed | Includes 143 HTTP-adapter tests, private receipt/OTP flows, notification proof, grade freshness, PIN fallback, assignment/quotes and translations |
| Atomic intake / workspace PostgreSQL suite | 74 checks passed | All four migrations together on PostgreSQL 17; historical preservation, one-reference retries, rollback, quotas, cross-workspace denial, revocation, quotes, files, token replacement and alert retries |
| Reference OTP PostgreSQL suite | 73 checks passed | Concurrent attempts, one-use codes, expiry, provider acceptance, tenant/contact quotas and safe projections |
| Browser service journeys | 16 cases passed | Seven services at 390/1440px plus Hindi/Malayalam Contact; intercepted providers only; saved acknowledgement, downloadable receipt, explicit private tracking, no overflow or page exceptions |
| Existing calculator browser check | 3 widths passed | ₹12,000 mixed-unit arithmetic, real grade IDs, PIN states, new handoff and cart reload/reset |
| Existing logistics/festival browser checks | 3 logistics widths + 44 festival views / 22 accessibility scans passed | Route/weight/state controls, reduced motion, feature gates and persistence |
| Corporate browser checks | 63 route/viewport cases + 36 accessibility scans passed | Nine widths; navigation, metadata, images, overflow; backend mocked |
| Hosting adapter | Wrangler dry-run + 35 local HTTP checks passed | Built Static Assets; actual local GET/HEAD404, private noindex/no-store, assets, sitemap, redirects and POST405; no production route |
| Type/runtime/build guards | Passed | App TypeScript, strict function TypeScript, Deno 2.6.7 entry checks, Vite production build, 18-URL SEO guard and client credential guard |

Service coverage is explicit:

| Service | Edge validation + saved pipeline + duplicate retry | Mobile/desktop receipt + private tracking |
|---|---|---|
| Contact | Passed; business pipeline | Passed |
| Scrap quotation | Passed; scrap pipeline; canonical grade selection | Passed |
| Pickup | Passed; scrap pipeline; booking closure/retry checks | Passed |
| Bulk industrial | Passed; scrap pipeline; inventory/grade/access fields and private-file boundaries | Passed |
| Logistics | Passed; business pipeline; origin/destination/cargo, no invented tariffs | Passed |
| Property | Passed; business pipeline; Buy/Sell/Rent/Let | Passed |
| International | Passed; business pipeline; requested service/country, optional timezone/destination | Passed |

Reproduce from the repository root (Node 24 is used by the browser script's TypeScript copy import; Docker is required for isolated database checks):

```sh
npm run typecheck
npm run check:request-functions
npm test
npm run check:service-db
npm run check:reference-tracking-db
npm run build
npm run check:seo
npm run check:client-secrets
```

For the synthetic browser contract test, start a local Vite server with `VITE_SERVICE_REQUESTS_ENABLED=true VITE_TURNSTILE_SITE_KEY=local-test-only npm run dev -- --host 127.0.0.1 --port 5175`, then run `CHROMIUM_PATH=/usr/bin/chromium npm run check:service-browser`. Its provider/API requests are intercepted; the script refuses a non-local site. Do not publish this test configuration. The standalone `CHROMIUM_PATH=/usr/bin/chromium npm run check:service-browser-ci` command starts and stops that test server automatically. CI now includes both new database suites, strict function typing and these service journeys. Node build typing, the pre-existing private business-schema check and preview noindex checks also passed. The wider layout check accepts `CHROMIUM_PATH=/usr/bin/chromium CORPORATE_TEST_URL=http://127.0.0.1:5175 npm run check:corporate`.

Machine-readable local summaries are in [evidence/service-workspace-validation.json](evidence/service-workspace-validation.json). Actual provider delivery, phone sound, production schema/policies and domain response behavior must be verified after activation. Native language review of final customer copy is also advisable before launch. Vite reports a main-bundle size warning (~253KB gzip); production Core Web Vitals and further splitting remain performance work, not a claimed passing field-performance result.


## Remaining external setup and proof

Turnstile key/site configuration; managed SQL/function/frontend deployment; reference-code provider sender/secret setup; matching Firebase public configuration and the real installed-phone test; scheduler/Vault setup; official postal resource activation; domain/edge binding for HTTP 404; approved genuine business proof/GBP details; and analytics account/consent wiring remain operator configuration or owner-supplied input. No production alert test has been claimed.

For the complete changed-file inventory, see [SERVICE_WORKSPACE_CHANGED_FILES.md](SERVICE_WORKSPACE_CHANGED_FILES.md).
