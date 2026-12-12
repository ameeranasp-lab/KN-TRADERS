# Indexing screenshots, initial rendering and rate presentation

## Screenshot diagnosis

The supplied Search Console screenshots show 16 noindex URLs. Two are public service destinations, /logistics and /real-estate, last crawled 30 October. Both are already indexable in the current production-build source and sitemap. Regression tests now explicitly protect this. Their current Google status requires URL Inspection and recrawl; the screenshots do not establish the live response today.

The remaining examples are enquiry variants, tracking, order history and three /index.html host variants. Private/transactional noindex exclusions are intentional. /index.html is now normalized to the root canonical with a client redirect to the homepage. Hosting must still serve or redirect legacy index requests correctly. The three root host/protocol redirects in the screenshot are expected alternate-domain exclusions. /services intentionally canonicalizes to the homepage. Do not remove these protections merely to make exclusion counts zero.

## Changes

- Styled the initial rendered HTML with scoped critical Inter typography, brand-related colours, spacing and cards. Content remains available to crawlers and JavaScript-disabled visitors. The initial content is replaced by the normal application; it is not a separate SEO-only page. The plain unstyled document flash is addressed without hiding public content.
- Floating WhatsApp retains its official-style SVG and correct business destination, with a green surface, white icon, rounded shape and darker hover treatment.
- Added individual 7/30-day recorded-price graphs below listings. Green indicates a net rise, red a net fall and slate no change, with text and percentages so colour is not the only signal. Points are matched to actual material/grade/unit history, not competitor trends or invented observations. Insufficient records are disclosed.
- Refreshed all 155 grade/unit proposed prices from the public New Delhi MetalMandi feed using the owner's 2% premium. Source metadata and expiry remain explicit. Public prices still require authenticated publication in the active database.

## Dependencies

The connected Supabase account still exposes only an inactive unrelated project. Owner is connecting the account containing vuseiucoppcabzietzyk. Until verified, no production import or price publication is claimed. The authenticated admin import remains available after deployment, subject to fresh snapshot and schema/access checks.

After deployment, inspect /logistics and /real-estate in Search Console, run the live test, confirm noindex is absent and the canonical matches, then request indexing. Allow Google to recrawl. This repository connection does not supply URL Inspection writes or hosting controls.

## Follow-up: material families and nationwide coordination

Rates are grouped under one heading per material family with jump links and a listing count. Selected search, unit and price filters apply before grouping; the chosen ordering remains within each family. Catalogue-recognized unique grade names such as Heatsink join Aluminium even when a legacy database row uses the grade as its material name. Ambiguous names are never assigned to an arbitrary family. All individual cards, prices, history and pickup links remain available without pagination. Grade names are explicitly searchable.

Homepage, rates introduction and pickup-page help now describe requests anywhere in India and coordination with the nearest available team after material/location review. Enquiry acceptance is not an unconditional pickup guarantee. The verified Pattambi headquarters remains accurate company information rather than a restriction on enquiry reach. The pickup explanation is supplied in English, Hindi and Malayalam. Prerendered rate HTML uses the same family grouping.
