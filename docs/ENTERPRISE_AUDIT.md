# Enterprise audit and staged implementation

Audit date: 30 October 2026 (India). Base commit: a13cfaf3a53442118c122c6dcc0466dd13d3998b.
Scope: existing KN TRADERS website and the full enterprise specification, including distinct service experiences and protection against accidental SEO regressions.

## Evidence and limits

Reviewed the complete tracked text/source/configuration inventory (296 files), route registry, components, integration handlers, generated HTML, schema/migrations and existing tests. Existing implementation reports are historical evidence, not a substitute for running the current checks. No production deployment, migration, customer notification or enquiry is authorized by a test. Live Supabase inspection previously returned permission denied; applied grants, provider credentials, notification delivery and production storage remain unverified. The local executor is unavailable; validation uses an isolated GitHub Actions checkout with external integrations mocked.

## Existing systems to preserve

React 18/Vite, Tailwind/shadcn, Framer Motion, Supabase and Firebase. Shared logo, typography and colour tokens remain. Public scrap routes, calculator, mixed-unit cart, booking handoff, rate history, admin interfaces and multilingual scrap controls already exist. Corporate home and distinct logistics/property briefs were added in intervening commits and must not be rebuilt. Separate business enquiries have a private backend foundation disabled until configured. Generated public HTML, sitemap and route metadata already provide a useful SEO foundation.

## Confirmed findings

| Priority | Finding | Planned treatment |
| --- | --- | --- |
| Critical | Tracking OTP phone path has no delivery call; email can report success when no provider is configured or delivery fails. | Fail closed unless a configured provider acknowledges the request; remove test-code display and add failure/replay tests. |
| Critical | Legacy public scrap booking inserts remain a direct browser path. | Document release blocker; controlled server validation/abuse protection requires a staged backend rollout, not silently weaker policies. |
| High | Logistics and property are still noindex preview routes with thin initial HTML. | Distinct shared visible/static service content, accurate schema, controlled public registry and generated-HTML checks. |
| High | No CI gate covers the full current test suite, TypeScript, corporate accessibility and SEO together. | Extend the existing PR workflow with repeatable isolated validation and artifacts. |
| High | Photo analysis invents a fallback rate of ₹25 and applies guessed weight, including mixed pricing units. | Remove model-derived valuation; retain explicit preliminary visual suggestions and customer-entered quantities. |
| High | AI chat prompt promises free pickup and distance charges not approved by the business. | Replace with assessment/confirmation rules; avoid treating inactive rates as official live prices. |
| High | Booking item persistence loses material name and unit; individual items and dates are insufficiently validated. | Preserve units/materials and reject invalid item/date combinations with regression tests. |
| Medium | Name validation rejects Malayalam/Hindi; PIN validation permits a leading zero. | Unicode-aware names and valid Indian PIN format. |
| Medium | Contact hours conflict with the approved Everyday 10:00 AM–10:00 PM IST footer. | Shared business facts and consistent customer-visible hours. |
| Medium | Provider acknowledgement is described as customer notification even after notification failure. | Separate stored decisions from notification delivery status. |
| Medium | Empty/error rates can retain seed or stale data. | Explicit unavailable state; no fabricated fallback pricing. |
| Medium | Cart uses tab storage only. | Bounded local persistence with expiry, material IDs/quantities only and safe migration. |
| Medium | No application error boundary. | Branded recovery without exposing internal error details. |

## Potential issues requiring environment verification

Historical migrations include broad policies later tightened; source alone does not establish the applied policy catalog. Inspect actual RLS, grants, private storage, staff access, booking triggers, API abuse limits, retention, backup/recovery and notification delivery in staging before release. A previous dependency audit recorded advisories; rerun and triage rather than applying breaking upgrades blindly. No current verified customer photos, testimonials, certifications, property inventory or expanded legal/service permissions were supplied; do not invent them. Existing unverified marketing claims need review.

## Route and data boundaries

Public: /, /scrap-trading, /rates, /booking, /bulk-industrial-scrap, /about, /contact, /blog and existing article URLs. Logistics and real estate are informational/enquiry services; preserve their separate questions, commercial conditions and contact handoffs. /services duplicates company home and uses the homepage canonical rather than becoming a competing indexed page. Auth, admin, customer history, confirmation, missing and OAuth routes must remain excluded from sitemap/indexing. Preserve /book handoff.

Private entities already include bookings, OTPs, action tokens, staff roles, uploads/limits and separate business enquiries/history/requests. Public rate/history and settings tables require approval/public-field review before any pricing architecture change. No destructive operations or speculative schema replacement.

## Implementation sequence

1. Stabilization: audit record, truthful tracking/notification behavior, validation and data-integrity fixes, safe rate failures and baseline checks.
2. Core improvements supported without cloud changes: persistent calculator cart and consistent existing booking handoff. Do not claim six-step private uploads, backend references, controlled publishing or outbox delivery until implemented and tested against deployed schema.
3. Service UX/SEO: distinct logistics and property positioning, shared crawler/customer content, unchanged identity, accurate service schemas and regression gates; preview builds must stay noindex.
4. Run full automated tests, build, type/SEO checks and mocked browser journeys; resolve introduced failures. Record measured results and remaining release blockers.
5. Defer cloud-dependent migrations, staff workflows, quotations, AI providers, maps and automated notifications until staging access/configuration and business inputs support real verification.

## Release policy

Use the review branch and CI artifacts. Do not merge or publish untested changes. Do not enable optional backend integrations just to make a demo appear functional. A test pass with mocks is not proof of delivery, production RLS, Google indexing or rankings. Keep live production unchanged until review and the applicable staging checks pass. Roll back application changes by reverting the reviewed commit; preserve customer records and migration history.
