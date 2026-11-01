# Logistics route, freight, fleet and trust data

Status: code is prepared on the review branch. No carrier API has been connected, no partner operational data has been supplied, and no live coverage or freight-price verification is claimed. The production data file is deliberately empty. It contains no sample prices, fabricated vehicle availability, fleet photographs, customer reviews or shipment totals.

## What works in source

- Origin and destination PIN fields at step one, with format validation, persistent form values, swapping and inclusion in the customer's prepared enquiry.
- Immediate matching against approved, unexpired route records; recorded transit ranges, supported tiers, declared payloads and source dates.
- A freight calculator in the cargo step when a listed route exists. It uses customer weight, the selected tier, an approved bracket and a sourced road distance.
- Optional real partner-fleet cards and genuine customer/metric evidence, hidden completely until approved content exists.
- One persistent, accessible WhatsApp helper on corporate/logistics/property and existing scrap layouts, with the correct division and no automatic sharing of contact fields.

Entering a valid PIN is not evidence of coverage. A listed route is not a reserved vehicle or guaranteed transit time. Unknown, expired, paused or conflicting data must never be presented as active service. The existing transport partners and all-India enquiry scope are preserved, without inventing specific routes.

## Data source

Maintain public/data/logistics-capabilities.json through reviewed GitHub changes. The frontend fetches the current public snapshot when the page opens and every 60 seconds while visible; expiry timers prevent continued display after validity ends. Build validation rejects invalid approval fields, broken references, overlaps and obvious automated-test fixtures. The same approved fleet/testimonial component is rendered in initial logistics HTML for crawlability.

This is a published partner-data integration, not a real-time carrier vehicle-capacity API. If the business has a carrier API, provide its name and documentation so a secure server adapter can be added. Carrier credentials, private buy rates, supplier contracts, margins, personal documents and customer records must never be put in this public file.

The existing Google Routes integration calculates a different, depot-based request and is not silently reused as nationwide coverage evidence. PIN-to-PIN road-distance automation remains dependent on an authorized mapping/provider integration and abuse controls. The current estimator requires an approved road-distance value and source in the lane record; it never substitutes straight-line distance or guessed kilometres.

## Minimum owner-approved inputs

1. Tiers: stable ID, distinct customer-facing name, permitted payload, verification date and evidence reference.
2. Lanes: exact origin/destination PIN pair, supported tier IDs, indicative transit-day range, active/paused status, expiry, source label and verification evidence. Reverse direction is a separate record.
3. Freight tariff: lane/tier, exclusive lower and inclusive upper weight bounds, base-price range, per-kilometre range, minimum charge, validity, inclusions/exclusions and approval evidence.
4. Fleet: authorized authentic partner photo, internal cargo dimensions in metres, declared payload in kg, usable volume in cubic metres, actual specification source and permission to publish. Check actual vehicle/body variants; generic manufacturer figures are not proof of a partner vehicle.
5. Testimonials: exact genuine quote, approved attribution, permission, verification evidence and public source URL where appropriate.
6. Metrics: actual measured value, label, as-of date and supporting evidence. No "500+ routes" or "25+ states" unless those figures are substantiated.

Do not add hazardous/restricted-cargo acceptance promises based on a tier or PIN match.

## Calculation contract

Convert tonnes to kg using 1 tonne = 1,000 kg. Do not convert pieces, volume or guessed photo weights into cargo weight. A single approved bracket must match the lane, vehicle and weight. Do not infer a multi-vehicle arrangement when payload is exceeded.

For the selected approved tariff:
- lower = max(minimum charge, lower base + published road km × lower per-km rate)
- upper = max(minimum charge, upper base + published road km × upper per-km rate)

Round to paise, reject non-finite/unsafe/zero totals, and display the range with approved inclusions, exclusions, source and expiry. Final cargo acceptance, vehicle, additional charges and quotation require team confirmation. The estimate is not payment collection or booking confirmation.

## Rollout and rollback

First test with synthetic fixtures in CI only. Validate one real lane and tariff with the partner in staging, including both direction checks, expiry, payload, overlapping-bracket rejection, source failure and mobile chat access. Verify genuine photos/specifications and permissions before publishing evidence.

No database schema was added. Existing private business-enquiry JSON validation accepts the two optional PIN fields and rejects invalid values. Saving a form remains gated by the existing secure backend activation, independently of public route information.

For rollback, revert the reviewed frontend/data commit and preserve private enquiries. To stop publishing operational claims quickly, restore the empty approved-data snapshot and rebuild; do not invent replacement values or delete customer records.
