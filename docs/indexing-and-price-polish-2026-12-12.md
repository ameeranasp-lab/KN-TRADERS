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
