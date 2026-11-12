# KN TRADERS premium experience release

## Scope and public content

This release develops the existing KN TRADERS website and its established scrap,
logistics and real estate journeys. Shared company presentation copy now feeds
the interactive division hero and the generated homepage HTML. The initial HTML
includes the new Materials / Movement / Possibilities heading, all three business
introductions, and the approved next-step links and preparation checklists from
the same public journey catalog used by the interactive launcher. This makes the
core service choices useful before JavaScript loads.

The division tabs now select their panel when arrow, Home or End keys move focus.
Scrap rates, booking and bulk-lot destinations remain the established routes.
Logistics and property actions lead to their respective enquiry brief sections.
No shipment tracking, owned fleet, property inventory, instant valuation,
testimonials, customer counts or search-ranking results are invented.

This content work does not change the 17 public sitemap URLs, page titles,
descriptions, canonical policy, alias policy, private-route exclusions or preview
noindex behavior. The authoritative metadata registry remains `src/lib/seo.ts`.
The visual presentation uses scoped pearl, ink and KN blue surfaces, asymmetric
company and service openings, responsive navigation and prominent logo stages.
The cropped original logo is bundled locally as a 79 KB WebP, preserving its
metallic artwork and avoiding dependency on a project-specific asset route.
Public contact, booking, about and blog headers use the same brand primitive.

The search dialog supports touch activation, Ctrl/Cmd+K, keyboard selection,
Escape, focus restoration, service/material synonyms, grouped public results and
useful no-result shortcuts. It uses approved public information only. The
interactive next-step launcher gives relevant preparation checklists and links
to established enquiry journeys. Scrap/rates presentation retains translated
content, the source rate data, mixed-unit calculations, cart and booking logic.
New cinematic motion respects the feature toggle and reduced-motion preference;
core content is immediately visible. Rates and scrap explicitly scope their
light theme tokens to prevent inherited dark-theme contrast failures.

The lockfile was reconciled with the two existing Lovable development-plugin
dependencies so dependency installation is reproducible. No backend, database,
permission, authentication or notification configuration changes are included.

## Organic search baseline retrieved 12 November 2026

Source: the connected Google Search Console property `sc-domain:kntraders.com`,
read through Windsor.ai. Requested dates: 13 October–9 November 2026, with
unfinished fresh data disabled. Only 17 daily records were returned, covering
24 October–9 November; complete coverage of the requested 28 days is unverified.
These are Search Console dates as returned, without conversion to another zone.

| Metric | Reported result |
| --- | ---: |
| Property clicks | 54 |
| Property impressions | 1,789 |
| Property click-through rate | 3.02% |
| Property average position | 7.28 |
| Rates page clicks | 7 |
| Rates page impressions | 688 |
| Rates page click-through rate | 1.02% |
| Rates page average position | 12.83 |
| HTTPS homepage clicks / impressions | 45 / 888 |

Rates-page queries include `scrap rate in kerala` (70 impressions, one click),
`scrap price in kerala` (38, zero) and `steel scrap rate in kerala` (32, zero).
These support improving the existing rates journey before creating more pages.
The property-wide query `pattambi scrap market contact number` had 54 impressions
and zero clicks; clear verified contact details remain a practical priority.

The HTTP homepage received 184 impressions and one click in the historical page
report; the HTTP www homepage received five impressions. Live checks by the root
agent found the apex HTTP URL redirects permanently (301) to HTTPS, while both
www variants redirect temporarily (302) to the apex HTTPS URL. Historical search
rows do not prove a current redirect failure. Permanent www redirects require a
hosting change if supported and are not implemented by this content release.

Property, page and query reports use different aggregations and must not be
summed to reconcile totals. These reporting dates overlap the earlier 14-day
baseline and are not a measured post-redesign improvement. No first-position,
traffic or conversion uplift is promised.

## Growth priorities and dependencies

1. Preserve and improve `/rates`: material/grade navigation, real timestamps,
   accurate units, useful existing material guides and a clear quote handoff.
2. Use authentic company/material photos, documented processes and permitted
   customer feedback to strengthen service credibility. Confirm location and
   genuine coverage before adding local service content.
3. Keep each service's preparation and enquiry path distinct. Real estate
   inventory requires actual listings and publication permissions; shipment
   tracking requires real carrier or dispatch data.
4. Connect an owner-approved analytics property and reliable lead workflow to
   measure qualified enquiries by source and service. A contact click alone does
   not establish a persisted enquiry or completed booking.

## Validation

- TypeScript application check passed.
- All 215 tests across 47 files passed, including the new command search,
  division tabs and service/intent selection tests. Existing rate/cart, booking,
  service enquiry, metadata and notification tests remain passing.
- Production build and production SEO guard passed: 17 public sitemap URLs,
  company alias, canonical metadata, one H1, useful service HTML, structured
  data and private-route indexing exclusions.
- Client credential pattern guard and whitespace/diff checks passed.
- Preview build and SEO guard passed, including an empty public sitemap and
  noindex metadata on preview output. A final production build restored the
  approved public indexing output and passed the production guard again.

Full browser, viewport and browser accessibility scans were not run. The managed
environment advertises a desktop but does not expose the required `cua_repl.js`
tool. The managed preview workflow therefore cannot be launched here; no
alternative browser-control path was installed. Keyboard interaction tests use
the DOM test environment and do not establish pixel layout or real-device
performance. `check:corporate` is a browser script and is included in this limit.
No real customer enquiry, booking or outbound message was used for testing.

The existing large shared JavaScript chunk still produces a build-size warning.
This release does not establish field Core Web Vitals or a ranking improvement;
measure actual mobile performance and qualified enquiries after release. Build
and source checks are separate from publication through the existing hosting
project and verification of the live artifact.
