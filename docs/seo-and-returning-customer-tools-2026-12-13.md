# SEO and returning-customer tools — 13 December 2026

## Verified organic-search baseline

Windsor's connected Search Console domain property returned finalized data for 13 November–10 December 2026 (28 days), without a reported cache age:

| Scope | Clicks | Impressions | CTR | Average position |
| --- | ---: | ---: | ---: | ---: |
| Site total | 208 | 13,604 | 1.53% | 5.82 |
| Rates page | 139 | 11,329 | 1.23% | 5.90 |
| Homepage | 55 | 1,501 | 3.66% | 3.41 |

CTR and position were retrieved directly at the relevant aggregation level; they were not averaged across page rows. Query examples include “aluminium scrap rate in kerala” (311 impressions, zero clicks) and “scrap copper price per kg today in kerala” (212 impressions, one click). Query totals can differ from property totals because of Search Console reporting/privacy rules. These observations prioritize rates-page usefulness and clearer material/unit descriptions; they do not establish a ranking guarantee.

## Live checks

- robots.txt returned HTTP 200, allows public crawling and declares https://kntraders.com/sitemap.xml.
- The live XML sitemap returned HTTP 200 with 20 URLs, including /identify-scrap.
- Search Console's sitemap record had zero errors/warnings, 19 submitted URLs and last download 11 December 2026 at 23:42:56 UTC. That older record is not a current indexed-page count. It should be checked again after Google's next fetch.
- Homepage and /rates returned HTTP 200 with a normal browser user agent. Default Python requests returned 403, while the browser-agent requests succeeded. This is not proof that Googlebot is blocked.
- Fresh homepage HTML had one H1, index/follow directives and the HTTPS non-www canonical. It contained two Quick actions regions: the hero/nav were repeated by the generated homepage content. The duplicate description/actions are removed in this change, and regression checks protect against recurrence.
- Rates metadata now explicitly describes per-kg searches in Kerala and India, with grade/unit and recorded-update context. It does not claim fabricated live/today prices. Existing routes, canonical URLs, private-page exclusions and sitemap membership remain intact.

## New working customer features

1. A material shortlist saves up to six material/grade/unit identities in this browser for up to 30 days. It does not cache prices or personal information. Identities remain stable if a catalogue placeholder is replaced by a published database record. Returning visitors see the currently loaded publication or a request-quote state.
2. Saved cards show each record's actual unit, current/recorded status and update date. Per-piece and per-kg amounts are not ranked or summed together. Customers can copy a comparison link, download a text summary, remove/clear choices, and carry selected material details into a pickup enquiry. Shared links export only identities found in the available catalogue, never unknown URL payloads or contact data.
3. A homepage preparation checklist has different scrap, logistics and property steps, real completion progress and the correct service enquiry link. It never claims booking, inspection or pickup confirmation. The default checklist is shared with initial HTML, avoiding a separate crawler-only version.

The additions use the existing stack and catalogue, require no new paid provider, and preserve brand assets and commercial rules. They do not deploy backend AI functions, alter approved rates, send messages or change database policies. Google indexing/URL Inspection and live Core Web Vitals remain separate checks; read-only Windsor analytics cannot submit indexing requests or change Search Console settings.
