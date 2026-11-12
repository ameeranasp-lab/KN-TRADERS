# KN TRADERS: measured organic search growth

Baseline: Google Search Console, sc-domain:kntraders.com, 24 October–6 November 2026, retrieved through the read-only Windsor.ai connector on 10 November 2026.

## First opportunity: the rates page

| Measure | Baseline |
| --- | ---: |
| Site impressions | 1,490 |
| Site clicks | 46 |
| Rates page impressions | 558 |
| Rates page clicks | 5 |
| Rates page CTR | 0.9% |
| Rates page average position | 12.7401 |

Page-level and query-level figures are separate Search Console aggregations. Do not sum query rows to reproduce property totals: anonymized/omitted queries and aggregation can differ. These are observations from a short reporting window, not a forecast or nationwide ranking claim.

The rates page has more immediate evidence for improvement than newly introduced service pages. Its visible query rows include:
- scrap rate in kerala: 54 impressions, one click, average position 7.4074.
- scrap price in kerala: 28 impressions, zero clicks, average position 8.3214.
- steel scrap rate in kerala: 28 impressions, zero clicks, average position 8.
- akri price in kerala today: 21 impressions, two clicks, average position 9.0952.
- today scrap rate kerala: 17 impressions, zero clicks, average position 6.4706.

## Implemented first experiment

- Clarify the rates title, description and main heading around scrap rates per kg in India, with the verified Kerala base.
- Add a shared, visible introduction to the initial HTML and interactive page. Explain material/grade/unit/update checks and the effect of inspection, accepted weight, location and commercial arrangements.
- Add useful guidance links to the material-grade section, quote questions and contact page.
- Answer the observed Kerala/akri search intent without inventing a statewide daily rate or changing the nationwide enquiry scope.
- Match the existing rate-guide section to the blue/white brand tokens.
- Preserve the 17 public URLs, existing material guides, canonical domain, central rate database, calculator, cart, and business-specific journeys.

No price is fabricated or copied into a separate SEO table. No guarantee of daily updates, highest payout, nationwide pickup or first position is introduced. The current available rates and timestamps remain the existing database-driven UI.

## Next priorities

1. Business evidence: publish owner-approved project photographs, material examples, transaction process and permitted customer feedback. Actual evidence should support the claimed industrial capability.
2. Existing material guides: use Search Console page/query results to improve the copper, aluminium, iron/steel and brass pages where demand exists. Keep grades, contamination, net weight and transport terms specific to the material. Preserve established URLs.
3. Distinct services: maintain accurate logistics/property scope and unique requirements. Do not expand copy into unverified fleet, branches, inventory or transport availability.
4. Local business presence: verify the genuine Google Business Profile and consistent business details. Obtain feedback through normal customer relationships. No external listing change, message or review request was sent by this work.
5. Measurement: connect an existing GA4 property if the owner wants visitor/conversion analysis. Successful enquiry events must follow real backend acknowledgement; public click-to-chat is a contact click, not proof of a completed enquiry.
6. Technical follow-up: verify HTTP/www permanent redirects, host status codes, remaining live URLs and real mobile Core Web Vitals when access allows. The earlier live check was limited by session network permissions; an access failure is not evidence that the public website is broken.

## Evaluate after release

Keep this baseline, release commit and publication date. Once Google has recrawled the changed page and sufficient complete days exist, compare equal 14-day windows:
- Rates-page impressions, clicks, CTR and average position.
- Query/topic and device/country changes, with attention to sample size.
- Actual enquiries where secure analytics is configured.

Separate improved click-through from increased impressions and from conversion quality. For scale only, a 3% CTR on the same 558 impressions would be approximately 17 clicks; this arithmetic scenario is not a forecast or promised uplift.

Search Console can report progress but the connector cannot submit indexing requests or change Google settings. Search engines select their own displayed title/snippet. More connected tools alone do not create demand or establish business credibility.

## Validation and rollback

Use the completed PR checks as evidence: typechecks, existing tests, production/preview SEO, and browser journeys. Preserve preview noindex controls. No production deployment or Search Console write is part of this experiment.

Rollback by reverting this small content/metadata change. Preserve enquiries, rate records, existing pages and the rest of the website.

## Implementation references

- Google Search Central: https://developers.google.com/search/docs/appearance/title-link
- Google Search Central: https://developers.google.com/search/docs/appearance/snippet
- Google Search Central: https://developers.google.com/search/docs/fundamentals/creating-helpful-content

The experiment follows descriptive page titles, accurate snippet content and useful existing pages rather than multiplying near-duplicate pages.
