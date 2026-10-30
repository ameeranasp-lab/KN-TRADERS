# Corporate transformation: audit, implementation and release record

## Audit baseline (30 October 2026)

Repository HEAD: 34e1c0e. React 18/Vite 5, npm, Tailwind/shadcn, Framer Motion, Supabase, Firebase messaging. Lovable configuration retained. No framework migration or deployment requested. Branch: feat/corporate-transformation.

Working: indicative rates, mixed-unit quote cart, persistent draft, booking handoff, authenticated admin and rate approval, business division briefs with download and WhatsApp handoff, generated public HTML, contact email foundation disabled until configured. Baseline: 66 tests passed; production build and generated HTML checks passed.

Confirmed defects: npm manifest/lock mismatch (drizzle dependencies), two application type errors, 65 lint errors/24 warnings, missing portable logistics/property assets, estimated booking amounts labelled revenue. BusinessBoundary prevents simultaneous scrap/business layouts, but metadata ownership is duplicated and preview canonical handling is imperative. Business routes appropriately remain noindex pending business review. Live /services inspection returned HTTP 403; checked-in page is the structural reference.

Security review: has_role/admin policies exist; scrap photo bucket made private by migration; OTP client access was restricted in later migrations. Earlier migrations contain broad grants/policies, with explicit removal in later migrations for OTP writes, public booking reads and rate-history writes. PostgreSQL permissive policies combine with OR, so false policies alone do not establish security. The applied database policy catalog must be inspected before release; repository history cannot prove live security. New enquiries must use separate tables and never reuse scrap booking notifications. No remote database writes, mail, bookings, migrations or deployments are performed by this development task.

## Implementation sequence

1. Corporate root with existing brand and three-card Services composition; preserve full scrap UI at /scrap-trading and current rates/booking routes. Share the crawlable corporate introduction with generated HTML. Keep unfinished division routes noindex.
2. One route metadata owner; portable illustrative assets; accessible navigation, reduced-motion behavior and scoped styling.
3. Separate validated, consent-based business enquiries, private admin access, durable deduplication and server rate limits. Keep activation disabled until migration/function/CAPTCHA are verified. WhatsApp remains a separate customer-controlled handoff.
4. Admin enquiry review and truthful metrics. Correct lockfile/type failures; run regression checks, browser checks and document evidence.

## Deferred requirements and dependencies

No property inventory, verified projects, listing permissions, authentic company photos, staff assignment model, approved commercial quotation templates, retention period or multilingual corporate copy has been supplied. Do not fabricate these. Listing publication, automated notifications, quotation approval/PDFs, CRM, analytics collection, AI, maps, payments and shipment tracking remain deferred. Existing English/Malayalam/Hindi scrap controls remain intact; corporate translations need human review. Division preview indexing requires content/service approval. Browser/lab checks do not establish field Core Web Vitals or search rankings.

## Release gates

Review the diff and preview first. Apply migrations only to an isolated staging Supabase project. Verify anonymous/non-admin denial and admin-only reads/updates against the actual database. Configure CAPTCHA and origin, deploy the function to staging, test rejection, retry/deduplication and persistence, then enable the frontend flag. Confirm privacy/retention operations and administrator access before production activation. Review generated HTML, canonicals, noindex and sitemap; run the documented checks. No production merge/deployment without approval.

Rollback: disable the enquiry frontend flag and rebuild first; preserve stored customer records and audit history. Revert the application commit(s) through a reviewed PR to restore the original root. Do not drop enquiry tables as a rollback; export/retain privately and decide data disposition separately. Restore the previously published frontend artifact if necessary. Database migration is additive and can remain with feature disabled.
