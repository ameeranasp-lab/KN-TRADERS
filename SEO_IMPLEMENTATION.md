# KN TRADERS SEO implementation

## Changes

- Central route metadata for all public pages and five existing articles; the same source powers initial HTML, client navigation, canonical URLs, breadcrumbs and sitemap generation.
- Vite generates public route HTML with a visible service overview, or full guide content for articles. This is a progressive static content shell, not server rendering of the entire interactive application. React still renders the booking, live rates and account UI after loading. No live database values are frozen into HTML.
- Removed duplicated fixed price offers, unverified aggregate ratings, incorrect site-wide breadcrumb lists and nonfunctional search markup from the global template. Article excerpts now supply article descriptions.
- Added noindex to account/transactional routes and unknown routes, and removed utility pages from the sitemap. These directives are not security controls; authentication and data permissions still apply.
- Corrected booking canonical to /booking and retained /book as a client redirect. A permanent server redirect should also be configured on the hosting platform if supported.
- Replaced headline fixed prices and unverified superlatives with specific local service information and real crawlable booking/rates links. Archived guide prices now direct readers to request a current quote.
- Replaced regex-based article HTML conversion with ReactMarkdown + remark-gfm for semantic headings, lists, links and tables. Added a visible last-updated time from the existing price-list data and fallback-price wording.

## Verification

Run `npm install`, `npm run build`, `node scripts/check-seo.mjs`, `npx tsc --noEmit -p tsconfig.app.json` and `npx vitest run`.

The existing festival tests require VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. They can run with a nonproduction example URL/key. Never commit new secrets for testing.

## Deployment and owner follow-up

1. Deploy the branch to a preview. Check that the host serves each generated route's index.html before the SPA fallback. Inspect /rates, /contact and one /blog/slug with JavaScript disabled and verify their unique title and canonical. Some SPA hosts require routing configuration; the build output alone cannot guarantee deployed routing.
2. Configure unmatched routes to serve 404.html with HTTP 404 where supported. Unknown SPA routes are noindexed after JavaScript, but a host that returns the homepage for every unknown URL can still produce soft 404s.
3. Confirm the business's actual address, hours, service area, accepted materials, collection charges, review source and any authorisation claims. Existing contact/about pages contain inconsistent hours/email details; this change does not invent replacements. The contact form currently simulates sending and should be wired to a real delivery service in a separate change.
4. Verify and submit the sitemap in Google Search Console. Inspect rendered pages, indexing and chosen canonicals after deployment. Monitor organic enquiries and clicks; no ranking gain is guaranteed.
5. Check Google Business Profile against confirmed details and add genuine photos/reviews. Measure deployed mobile Core Web Vitals. The existing app still has a large shared JS bundle, so further performance work should be guided by a real performance trace.
6. llms.txt is descriptive only; it does not guarantee inclusion or promotion in AI answers.

No production deployment, database write, Search Console submission or Google Business Profile change is performed by this pull request.

## Validation recorded for this change

- Production build passed; TypeScript application check passed.
- Eight tests passed (six new SEO/navigation tests and two existing festival tests), using nonproduction placeholder Supabase environment values for the test run.
- Generated-output validation passed for all eleven public pages and four utility pages.
- ESLint passed for new SEO modules and the modified metadata hook; this is not a claim that the whole legacy application is lint-clean.
- Browser testing was subsequently completed for the nationwide update below. Deployed host routing still requires verification.
- Install/build verified with npm and package-lock.json. Existing Bun lockfiles were not regenerated; use npm for the review build, or regenerate the Bun lock with the project's normal Bun version before using a frozen Bun install.

## Nationwide enquiry update

Public copy and metadata now target India-wide enquiries while retaining the real Pattambi headquarters and existing article URLs. Pickup availability, transport charges and scheduling require team confirmation. Removed guessed address-based distance and the local free/₹10-per-kilometre calculation. New requests store null distance and pickup fee; customers and administrators see pending transport quotes, with material estimates shown before transport. Calendar dates use local calendar formatting, and rejected booking submissions restore the form. The generated MCP function is updated alongside its source; deploy that function through the normal backend release workflow.

Validation: 16 automated tests, production build, generated HTML checks and application TypeScript checks passed. Browser checks covered six routes at 390px and 1440px with external services mocked: matching headline typography against the prior version, no horizontal overflow, and no JavaScript exceptions. Core stylesheet and Tailwind configuration files are unchanged. These checks do not exercise production database writes, notifications or host routing.
