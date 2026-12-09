# HTTP status adapter with Worker Static Assets

The repository's root Wrangler configuration targets the `kntraders` Worker connected through Cloudflare Workers Builds. It builds and serves Vite `dist` through the Worker Static Assets binding and returns HTTP 404 for unknown pages. The Worker serves its own assets and keeps the application's authorization and customer requests with Supabase.

Configure the approved production Vite variables in Workers Builds, including the existing request feature flags and Turnstile site key. The custom domain is managed in Cloudflare. Verify the intended domain binding and the build status after publication.

Live checks found unknown URLs returning HTTP 200 with indexable SPA HTML, while `/404.html` returned HTTP 200 with noindex HTML. React cannot change the document's HTTP status. The Lovable project origin currently redirects to `https://kntraders.com/`, so proxying it would hit the adapter's loop guard. The default Static Assets configuration avoids that dependency entirely.

## Routing and privacy

- Public pages come from `publicPaths` in `src/lib/seo.ts`; transactional pages come from `utilityPages`. `/services` remains a public alias, and `/privacy` stays indexable.
- Known public and private clean URLs read their exact generated documents: `/` reads `/index.html`, `/logistics` reads `/logistics/index.html`, and `/track-request` reads `/track-request/index.html`. The visitor's URL is unchanged and known-route queries are preserved.
- Exact private SPA paths are `/auth`, `/admin`, `/order-history`, `/booking/confirmation`, and `/.lovable/oauth/consent`. These and `/enquiry` and `/track-request` receive `X-Robots-Tag: noindex, nofollow` and `private, no-store` caching. This is indexing/cache policy; application and database authorization still control staff access.
- `/book` and `/book/` redirect to `/booking` with HTTP 308. A single trailing slash on a known page redirects to its canonical path with HTTP 308. `/admin/pickup/<UUID>` redirects to `/admin` with HTTP 302. Queries are retained, and private redirects remain noindex/no-store.
- Unknown pages, unknown staff paths, API paths and direct `/404.html` read only the exact `/404.html` asset, without the caller's query, and return its validated noindex HTML with **HTTP 404**. A missing, redirecting, indexable or unavailable fallback returns HTTP 502 with noindex HTML.
- Built `/assets/` files and static `/fonts/`, `/images/`, `/data/` files, plus the explicit root asset list including `sitemap.xml`, preserve their actual status and content type. A missing asset that receives an HTML SPA fallback becomes HTTP 404. Add new root assets to `rootAssets` before publishing them.
- GET and HEAD are supported; other methods return HTTP 405 and are never relayed. Unknown-path HEAD reads the fallback using GET to validate its HTML, then suppresses the outgoing body. The adapter does not proxy Supabase or implement an intake API.
- Cookies, authorization and referrers are not passed to the asset binding; `Set-Cookie` is stripped. Query-bearing responses, private pages, errors and noindex responses receive no-store policy. Tracking queries are never logged by this code; configure Cloudflare logging separately to redact them before activation.

## Static Assets configuration

`wrangler.example.toml` binds `../dist`, relative to the hosting configuration file:

```toml
[assets]
directory = "../dist"
binding = "ASSETS"
run_worker_first = true
html_handling = "none"
not_found_handling = "single-page-application"
```

`run_worker_first = true` is required so browser navigations and existing assets pass through this status policy. `html_handling = "none"` is deliberate: Cloudflare's default HTML handling redirects folder pages to trailing slashes and `/404.html` to `/404`, conflicting with the site's clean URLs and exact fallback validation. The Worker therefore reads the explicit generated HTML files. The binding's SPA fallback stays enabled for the app shell; the Worker intercepts unknown public paths before that fallback can become an indexable HTTP 200.

These settings and binding behavior are documented in Cloudflare's [configuration and bindings](https://developers.cloudflare.com/workers/static-assets/binding/), [HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/), [SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) and [Wrangler assets reference](https://developers.cloudflare.com/workers/wrangler/configuration/#assets). `ASSETS.fetch` resolves files within this Worker version's uploaded assets; its URL hostname does not cause an external HTTP request.

## Build, local validation and activation

1. Run `npm run build` with the approved production client configuration, then `npm run check:seo`. Keep the `dist` artifacts and Worker metadata from the same revision. The output must include the public pages, utility/private shells and noindex `404.html`.
2. With a current Cloudflare Wrangler CLI, validate the Worker and asset binding without deploying:

   ```sh
   wrangler deploy --dry-run --config hosting/wrangler.example.toml --outdir /tmp/kntraders-worker
   ```

   For a local HTTP check without a Cloudflare account or deployment:

   ```sh
   wrangler dev --local --config hosting/wrangler.example.toml
   ```

3. Before making a local `hosting/wrangler.toml`, add `/hosting/wrangler.toml` to the local exclude file returned by `git rev-parse --git-path info/exclude`. Review the Cloudflare account and intended hostname. The template disables `workers.dev` and preview URLs and contains **no domain route, zone ID or DNS binding**.
4. Production activation still requires the hosting operator's Cloudflare credentials and a reviewed binding for the intended hostname. No DNS/domain access or deployment is performed by this artifact. Keep the existing Supabase endpoints, origin allowlist, CAPTCHA domain configuration and application access controls in place; validate them when changing hosting.
5. After an authorized deployment, verify GET and HEAD: known public pages and `/privacy` are indexable; private/utility routes are noindex/no-store; arbitrary missing URLs and `/404.html` return HTTP 404; JS/CSS and sitemap return their real content types; missing JS never returns HTML/200; aliases preserve queries; POST receives HTTP 405. Test real customer and staff flows separately without interpreting static HTML as proof of backend readiness.

The focused local fake-fetch suite is `npm test -- src/lib/httpStatusAdapter.test.ts`. It covers both Static Assets and the optional proxy mode, without contacting production or submitting customer data.

Validated locally on 2026-11-15: 143 unit tests, app typecheck, scoped ESLint, a Wrangler 4.162.0 dry-run with the `ASSETS` binding, and 35 local HTTP checks covering public/private GET and HEAD, real 404 responses, assets, sitemap, redirects and rejected POST. The dry-run read 136 built files and produced a 44.37 KiB Worker. These checks did not deploy, change DNS or submit customer requests.

## Optional proxy mode

If `ASSETS` is present, it always wins, even if `UPSTREAM_ORIGIN` is also set. A binding failure returns an error and never falls back to the network.

Only without `ASSETS`, an optional `UPSTREAM_ORIGIN` enables the previous static proxy. It must be a directly reachable HTTPS origin on one `*.lovable.app` project hostname, without credentials, port, path, query or fragment. The current `https://sell-your-scrap.lovable.app` redirects to the custom domain, so **it is unsuitable as the current proxy source**. Do not use `https://kntraders.com` as an upstream.

The proxy manually checks redirects, rewrites approved origin locations, preserves an omitted redirect query and rejects canonical loops or external destinations. The default template intentionally omits `UPSTREAM_ORIGIN`; Static Assets is the deployable mode for this site.
