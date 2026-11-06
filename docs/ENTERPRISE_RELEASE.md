# KN TRADERS enterprise review: implementation and release record

Review branch: fix/enterprise-seo-service-safety. Pull request: https://github.com/ameeranasp-lab/sell-your-scrap/pull/21.
Original main baseline: a13cfaf3a53442118c122c6dcc0466dd13d3998b. No main merge, production deployment or production migration was performed by this work. GitHub was used directly; no Lovable editing request was sent.

This is a staged implementation, not completion of every item in the master specification. Missing production permissions, operational data and provider verification are genuine release dependencies.

## Audit and stabilization

The audit inventories the existing public/utility/business routes, React components, hooks, edge handlers, migration history and integrations. Working systems and the corporate transformation already present on main were preserved. Confirmed issues and potential applied-policy risks are distinguished in ENTERPRISE_AUDIT.md.

Implemented:
- Tracking no longer reports OTP success without an acknowledged provider request. Config gates, bounded requests, CAPTCHA hostname/action checks, hashed codes, conditional attempt/consumption, minimal customer projections and replay prevention replace the unsafe paths. Test-code display is removed.
- Customer email updates require authorization, use canonical stored booking details, verified sender configuration, correct units and KN TRADERS branding. UI/action handlers distinguish a saved decision from provider acknowledgement; inbox delivery is not claimed.
- Inactive/unavailable public rates do not fall back to bundled prices. Conflicting material prices/units are withheld for review. UI/calculator/MCP consume active database records, with clear unavailable/quote-required states.
- Booking material names, quantities and units persist together. Invalid quantities, mismatched materials, past dates and unsupported slots are rejected. Names accept Hindi/Malayalam, PIN format is corrected, email/phone normalization is consistent, and in-flight duplicate clicks are guarded.
- Unpriced items remain in the estimate separately, without a fabricated zero purchase offer. Totals respect units and paise rounding. The cart survives tab reopening for up to seven days and stores no contact details or photographs.
- Published hours are consistent; unsupported claims about thousands of customers, immediate payment, calibrated equipment and universal pickup were replaced with honest enquiry/confirmation language.
- A branded 404 and error boundary provide recovery without exposing stack traces.
- AI prompts no longer promise free pickup/distance charges. Photo upload does not automatically spend model credits. Photo assistance is explicit and preliminary; guessed prices, weights and the hardcoded fallback rate are removed from the customer valuation path.

## Service experience and SEO

Scrap remains the primary division. Logistics retains its route/cargo/handling workflow; property retains purpose/location/budget/visit priorities and its own conditions. Shared logo assets, fonts and colour tokens are preserved. The legacy orange rates treatment now uses the established blue/white tokens. Reduced-motion support is improved through the shared motion configuration.

Distinct service overviews, titles, descriptions, headings, canonicals, accurate Service schema and crawlable initial HTML cover logistics and real estate. Their production URLs join the existing public sitemap; no public scrap URL is removed. /services remains usable with the homepage canonical. Private/utility/missing routes remain excluded. Preview builds explicitly emit noindex HTML/client metadata and an empty sitemap.

CI guards the protected URL baseline, internal destinations, metadata uniqueness, canonical domain/count, real logo metadata, static content, private-route exclusion and obvious privileged credentials in client output. These checks protect against regressions; they do not guarantee rankings, production headers or Google-selected canonicals.

## Latest logistics additions

- Two PIN fields and a current approved-data lookup at step one; swapping and enquiry handoff retain both codes.
- Coverage tiers/transit estimates appear only for a current, explicitly approved lane. Missing, expired, paused or conflicting routes require team confirmation.
- The freight estimator uses an approved vehicle/weight bracket and sourced road distance. It rejects invalid weight, excess payload, missing distance, expired prices and conflicting brackets.
- Authentic partner fleet/specification cards, testimonials and dated metrics are supported and hidden until approved content exists. No example numbers, stock-as-partner photos or invented feedback are published.
- A persistent WhatsApp helper remains reachable during the cargo step and across all divisions, using service-specific copy and the official number.

The public logistics data file is empty because no approved operational records were supplied. This is not a connected carrier API or a tested live route-price service. PIN-to-PIN road-distance automation, authentic fleet/specifications and real social proof remain pending. See LOGISTICS_ROUTE_DATA.md for the precise data contract, activation and rollback.

## Database and integrations

No new table, grant, RLS policy or migration was added in this work. Existing private business-enquiry JSON validation now accepts two optional valid logistics PINs. The existing business schema/concurrency tests run in isolated PostgreSQL; they do not establish the applied production Supabase state.

| Integration | Actual status |
| --- | --- |
| Public route metadata/static HTML/calculator | Implemented; repeatable build/unit/browser validation |
| WhatsApp | Correct official click-to-chat URL/context; no automatic message is sent |
| Production Supabase policies/storage | Inspection permission-blocked; staging/production verification pending |
| Scrap enquiry persistence | Existing direct-insert path preserved with better client data integrity; controlled server validation/abuse rollout remains critical |
| Private business enquiries | Existing configuration-gated secure pipeline retained; deployed live flow not verified |
| OTP email/SMS | Source adapters tested with mocks; sender/provider/abuse configuration and real delivery pending |
| Customer notification | Source acceptance/authorization tested with mocks; actual sender/delivery/outbox tracking pending |
| AI | Existing gateway retained; policy/normalization tested without real model calls; real behavior/quality/usage limits unverified |
| Logistics availability/freight | Approved-data engine implemented; no real partner records, carrier API or PIN-to-PIN map integration supplied |
| Fleet/testimonials/metrics | Data model and rendering ready; actual evidence/media/permissions pending |
| Analytics/Search Console | No tracking installation, verification or indexing success claimed |

## Validation evidence

The earlier implementation checkpoint d8c9ed911fbe5543442f7744c9aff6f73a7b773b passed GitHub Actions run 41315731604:
- npm ci and both application/build TypeScript checks.
- 145 tests in 37 files.
- Existing private business schema, denied access, admin audit, concurrency, idempotency and request-quota checks in isolated PostgreSQL.
- Production build, 17 public URL SEO checks and client credential-pattern guard.
- Scrap browser journeys at 320, 390 and 1440px.
- 63 route/viewport checks at 320, 360, 375, 390, 430, 768, 1024, 1440 and 1920px; 36 automated corporate accessibility scans.
- Preview build/noindex/sitemap checks.

The latest logistics validation is recorded in the PR checks and final validation summary, with screenshots/JSON in the workflow artifact. Do not treat a pending run as a pass. Automated checks use synthetic fixtures and mocked external integrations. Screenshots and lab LCP/CLS observations are attached to the workflow artifact. They are not real-user Core Web Vitals, full WCAG certification, production delivery or a manually inspected live backend.

## Remaining work and release gates

1. Verify actual Supabase grants/RLS/storage/staff access and deploy a controlled scrap-submission endpoint with durable abuse/idempotency protection. Do not claim frontend validation enforces server authorization.
2. Review dependency advisories and existing lint debt. The main JavaScript bundle still exceeds the warning threshold; no field INP/LCP/CLS guarantee is made.
3. Confirm notification sender/provider settings, actual receipt/delivery and safe operational retries/outbox history.
4. Supply approved partner coverage/tariffs, sourced distances, genuine fleet media/specifications and permitted customer evidence before enabling those operational claims.
5. Complete admin approval/audit publishing, grade/effective-date price records, six-step private attachments, full quotation/PDF workflow, staff roles/assignment and secure customer tracking extensions.
6. Review commercial/privacy/retention terms and corporate Hindi/Malayalam translations with the business. Never invent GST, bank, license, signature, project or review information.
7. Measure performance and manually review all responsive/focus/assistive-technology journeys in staging. Verify hosting HTTP status/redirects/headers, domain canonical behavior, robots/sitemap and authorized Search Console diagnostics after a validated release.

## Quality assessment

Brand continuity, service distinctions, error honesty, calculator reliability and repeatable SEO/accessibility checks have materially improved. Production reliability/security still depend on applied database permissions, provider configuration, abuse controls and dependency remediation. Conversion paths remain genuine enquiries and customer-controlled contact handoffs. A 10/10 certification or guaranteed search position would be unsupported.

## Rollback

Revert reviewed application/data commits or restore the previous tested frontend artifact. Disable optional features that lack verified configuration. Preserve enquiry records, private storage and migration history; do not drop customer tables or restore false success behavior.

## Main file map

| Area | Relevant files/services |
| --- | --- |
| SEO and distinct divisions | src/data/serviceProfiles.ts, src/lib/seo.ts, RouteSeo.tsx, ServiceOverview.tsx, build/seoPages.tsx, vite.config.ts, scripts/check-seo.mjs, scripts/seo-baseline.json |
| Public rates and calculation | src/lib/publicRates.ts, useScrapRates.tsx, pricingCalculator.ts, scrapCatalog.ts, RateControls.tsx, ScrapRates.tsx, RatesPage.tsx, src/lib/mcp/rates.ts and MCP tools |
| Persistent estimates and quotation handoff | estimatePersistence.ts, ScrapExperience.tsx, quoteBooking.ts, bookingItems.ts, BookingPage.tsx, BookingConfirmation.tsx |
| Tracking and notifications | OTPVerification.tsx, OrderHistory.tsx, ContactVerification.tsx, send-tracking-otp, send-customer-notification, update-booking-status and admin decision components |
| Logistics tools | logisticsCapabilities.ts, useLogisticsCapabilities.ts, LogisticsRouteTools.tsx, LogisticsEvidence.tsx, LogisticsExperience.tsx, public/data/logistics-capabilities.json |
| Persistent human help | App.tsx, FloatingWhatsApp.tsx, shared contact positioning and corporate footer styles |
| Reliability and accuracy | AppErrorBoundary.tsx, NotFound.tsx, businessDetails.ts, validationSchemas.ts, AboutUs.tsx, ContactUs.tsx, HeroSection.tsx, photo assistance and AI policy handlers |
| Verification | Enterprise safety workflow, client credential guard, corporate/scrap/logistics browser scripts and focused handler/domain/component tests |

The PR Files changed view is the authoritative complete file manifest. No existing logo image assets were replaced. No new dependency or external infrastructure was introduced for the logistics additions.
