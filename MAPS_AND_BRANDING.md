# Google Maps transport estimates and search branding

The supplied cobalt JPEG is preserved exactly at /kn-traders-cobalt.jpeg. The square, self-contained SVG favicon uses a viewport around its original monogram; it does not regenerate the logo. PNG/ICO browser fallbacks and an Apple touch icon are rendered from that SVG. HTML, installed-app icons, social image and organization logo reference KN TRADERS assets. WebSite schema includes the alternate name KN Traders Scrap Solutions. Existing site header artwork and fonts/styles are unchanged.

## Maps activation — pending owner configuration

The user selected setup with quotes kept pending. No Google key, guessed depot or tariff is committed. The UI feature is hidden and the server returns pending by default.

1. Enable Google Routes API and billing. Restrict the server API key to Routes API, set appropriate request quotas and billing alerts; keep the key in backend secrets only. Never put it in a VITE variable.
2. Supply the exact depot Google place ID and approve tariff rules, vehicle assumptions, toll/loading treatment and one-way versus return mileage.
3. Configure backend secrets: GOOGLE_ROUTES_API_KEY, TRANSPORT_DEPOT_PLACE_ID, TRANSPORT_ALLOWED_ORIGIN, TRANSPORT_BASE_INR, TRANSPORT_PER_KM_INR, TRANSPORT_MINIMUM_INR, TRANSPORT_FREE_KM and TRANSPORT_DISTANCE_MULTIPLIER (1 or 2). All numeric settings must be explicit, including zero; per-km charge must be positive. Formula: max(minimum, base + max(0, road_km × multiplier − free_km) × per_km), rounded to paise.
4. Deploy transport-quote with JWT verification enabled. The function additionally verifies a real signed-in user. Apply migration 20261024121500_transport_quote_limit.sql (five requests per signed-in user per minute, fail-closed if unavailable) and confirm Google Maps attribution/terms requirements for the display. Google API quotas are also required to cap billable use.
5. Test a known local route, an interstate route, incorrect addresses, missing configuration, timeout and expired login. Review vehicle accessibility: DRIVE routing is not a truck-access guarantee. Then set TRANSPORT_QUOTES_ENABLED=true on the backend and VITE_TRANSPORT_QUOTES_ENABLED=true for the frontend build.

The optional route calculation is indicative only; booking transport charges stay pending and are never accepted from browser-submitted quote values. Changing the address clears displayed quote results. No Google API call or live booking was made during implementation.

## Search publication

Merge and publish. Confirm the homepage serves the generated KN TRADERS WebSite JSON-LD, og:site_name, new favicon and canonical HTML. Request homepage indexing through Search Console and submit /sitemap.xml. Google controls recrawl timing and displayed site names/icons. A custom business domain can establish a clearer brand URL, but must be verified and canonical URLs/sitemap updated together.

National SEO work should focus on accurate material-specific buying information, useful scrap guides, transparent dated buying rates, real trading evidence and reputable industry mentions. Do not generate fake local branches, reviews or prices. Rankings for broad terms like “scrap” cannot be guaranteed. Search Console access is needed to prioritize queries and measure impressions, clicks and enquiries.

## Validation

Production build, generated metadata checks and application TypeScript checks pass. 24 automated tests cover existing behaviour, tariff arithmetic, disabled setup, authentication, rate-limit rejection, Google response handling, missing routes, failure fallback and stale address results. Google calls are mocked; the SQL migration and edge function have not been deployed or tested against production.
