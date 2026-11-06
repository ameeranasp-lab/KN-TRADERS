# SEO safeguards and distinct service experiences

This change is a review branch, not a production deployment. Search rankings, Google-selected canonicals and indexing are not guaranteed. No Search Console verification or indexing success is claimed.

## Service identity

| Division | Customer need | Distinct journey |
| --- | --- | --- |
| Scrap Trading (primary) | Understand material value and request assessment | Material search, indicative rates, mixed-unit calculator, estimate review and existing scrap enquiry |
| Logistics | Explain a goods movement | Route, cargo, dimensions/weight, packaging, vehicle and handling preferences; partner assessment and separately confirmed terms |
| Real Estate | Explain a property requirement | Buying/selling/renting/letting purpose, location, area/unit, budget, priorities and optional visit preference; no invented listings or confirmed appointments |

Logo, shared colour/font tokens, motion system and service-specific forms/conditions are preserved. The service overview component is shared by visible pages and generated HTML. Context illustrations remain labelled and do not represent fleet, property inventory or completed projects.

## SEO policy

- Production registry contains the original 15 public URLs plus /logistics and /real-estate. Existing public URLs remain intact.
- Each service has its own title, description, H1, self-canonical, useful initial HTML, contextual CTA and accurate Service schema. Real estate makes no unsupported nationwide coverage or estate-agent certification claim.
- /services remains usable as the company overview and canonicals to /, with consistent visible content; it is excluded from the sitemap as a duplicate. Configure an HTTP permanent redirect only if the hosting platform can do so safely; none is claimed here.
- Private/account/history/confirmation/OAuth and missing pages remain noindex, without customer data or service schema in their static shells.
- Sitemap generation uses the same public registry as route metadata. scripts/seo-baseline.json protects established paths. Intentional URL changes require review and appropriate hosting redirects.
- Build CI checks production and preview output, links, canonical count/domain, robots directives, page uniqueness, visible HTML, real branding metadata and private-route exclusions.
- Staging/branch-preview builds must set SEO_DEPLOYMENT_TARGET=preview. This produces noindex HTML and client metadata across public pages and an empty sitemap. Keep staging access private where hosting supports it. This code cannot configure a third-party host's build environment automatically.
- The default production build preserves indexability. Never set the preview flag on the live production build. Provider HTTP X-Robots-Tag headers can override HTML and must be inspected after staging/release.

## Before production release

Run npm ci, npm run typecheck, npm test, npm run build, npm run check:seo, and the browser checks. Preview artifacts do not send real enquiries or notifications. Verify the deployed HTTPS status, www/non-www redirect, custom-domain canonical, actual response headers, generated service HTML, robots.txt, sitemap and 404 HTTP behavior on the chosen host. Hosting fallback/status behavior cannot be proven from a static build.

Review source capability statements and service conditions. Online business submission remains configuration-gated; WhatsApp sharing is a customer-controlled handoff. Validate Supabase policies, CAPTCHA and real notification services separately before enabling any integration.

Then submit the sitemap in the authorized Search Console property and inspect the service URLs. Crawl and indexing decisions take time. Keep titles useful and service-specific; do not add fabricated locations, reviews, market rates or keyword doorway pages.

Guidance:
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content

## Rollback

Revert the reviewed application commit or restore the previous tested frontend artifact. No database schema or customer record is changed by these SEO/service edits. Re-run the production SEO guard before republishing.
