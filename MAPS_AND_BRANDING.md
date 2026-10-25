# Google Maps transport estimates and search branding

The supplied cobalt JPEG is preserved exactly at /kn-traders-cobalt.jpeg. The square, self-contained SVG favicon uses a viewport around its original monogram; it does not regenerate the logo. PNG/ICO browser fallbacks and an Apple touch icon are rendered from that SVG. HTML, installed-app icons, social image and organization logo reference KN TRADERS assets. WebSite schema includes the alternate name KN Traders Scrap Solutions. Existing site header artwork and fonts/styles are unchanged.

## Distance-only Maps activation — pending configuration

The booking address form provides a **Calculate distance** button once enabled. It shows approximate one-way driving kilometres from the configured yard, with no transport price. Transport costs will be discussed after the deal is agreed. Scrap material value estimates are separate and unchanged.

The endpoint retains its existing `transport-quote` name and feature flags for deployment compatibility, but no longer reads tariff settings or returns a fee/currency. No Google key is committed. The owner confirmed the yard using https://maps.app.goo.gl/FXQKfq15KjpShoZp6. Its redirect identifies KN TRADERS SCRAP SOLUTION, place ID `ChIJYztIrfXFpzsRHYDcZ6NKGvw`, latitude 10.8085868, longitude 76.20631. This is the default route origin; TRANSPORT_DEPOT_PLACE_ID remains an optional backend override.

1. Enable Google Routes API and billing. Restrict the server API key to Routes API and set request quotas and billing alerts. Keep the key in backend secrets only, never a VITE variable.
2. Set backend secrets GOOGLE_ROUTES_API_KEY and TRANSPORT_ALLOWED_ORIGIN=https://kntraders.com. The confirmed yard is already the default; no depot or transport price settings are required.
3. Deploy the updated transport-quote function and its rate-limit migration. The current endpoint requires a signed-in user and enforces a per-user quota.
4. Test a known route, interstate route, invalid address, missing setup and expired login. Driving distance is indicative; it does not establish truck access or guarantee collection.
5. Enable TRANSPORT_QUOTES_ENABLED=true on the backend and VITE_TRANSPORT_QUOTES_ENABLED=true for the frontend build, then publish. Until then, the button stays hidden.

The address is sent to Google only when the visitor requests calculation. Changing it clears the displayed distance. Booking transport charges remain pending, and browser-submitted distances/prices are not trusted. No live Google request or production deployment was performed for this change.

## Search publication

Merge and publish. Confirm the homepage serves the generated KN TRADERS WebSite JSON-LD, og:site_name, new favicon and canonical HTML. Request homepage indexing through Search Console and submit /sitemap.xml. Google controls recrawl timing and displayed site names/icons. A custom business domain can establish a clearer brand URL, but must be verified and canonical URLs/sitemap updated together.

National SEO work should focus on accurate material-specific buying information, useful scrap guides, transparent dated buying rates, real trading evidence and reputable industry mentions. Do not generate fake local branches, reviews or prices. Rankings for broad terms like “scrap” cannot be guaranteed. Search Console access is needed to prioritize queries and measure impressions, clicks and enquiries.

## Validation

Production build, generated metadata checks and application TypeScript checks pass. 24 automated tests cover existing behaviour, tariff arithmetic, disabled setup, authentication, rate-limit rejection, Google response handling, missing routes, failure fallback and stale address results. Google calls are mocked; the SQL migration and edge function have not been deployed or tested against production.
