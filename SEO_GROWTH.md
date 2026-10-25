# Search Console improvements — 25 October 2026

## Measured baseline

Source: the connected Google Search Console property `https://sell-your-scrap.lovable.app/`, read through Windsor.ai. Period: **25 September–22 October 2026**, excluding the most recent days. These measurements precede this change; they do not measure its effect.

- Site totals: **5,604 impressions, 124 clicks, 2.21% CTR**.
- `/rates`: **3,846 impressions, 64 clicks, 1.66% CTR**.
- Homepage: **1,574 impressions, 57 clicks, 3.62% CTR**.
- Existing copper guide: **238 impressions, 0 clicks**.

Selected reported queries:

| Query | Impressions | Clicks | Average position |
| --- | ---: | ---: | ---: |
| aluminium scrap rate in kerala | 143 | 0 | 6.76 |
| scrap rate in kerala | 119 | 5 | 4.29 |
| scrap rate today | 111 | 1 | 7.44 |
| brass scrap rate in kerala | 63 | 0 | 8.03 |
| copper scrap rate in kerala | 59 | 0 | 7.31 |
| kn traders | 23 | 4 | 6.09 |

These are selected query rows, not an exhaustive keyword list. Average position describes the impressions reported by Google and is not a fixed national ranking. Page/query reports should not be summed to reconstruct property totals. The broad query `scrap` had only 15 reported impressions and no clicks, which is too little evidence to claim nationwide visibility.

## Changes in this release

- Clearer homepage brand title and rates-page title/description.
- Material guide cards and practical price questions on `/rates`, shared between generated HTML and the interactive page. No invented prices, daily-update claims or fixed nationwide offers.
- Revised copper, aluminium and industrial guides; removed unsupported instant-payment, certification and contract claims from the edited guides.
- New iron/steel and brass guides, each linked from the homepage, rates page and relevant articles. Existing article URLs remain stable.
- Company identity markup uses the existing Pattambi/Kerala location, confirmed email, phone and supplied logo. No invented offices or ratings.
- Visible revision dates, matching article metadata, author links and dated article sitemap entries.
- Crawlable article action links, correctly formatted headings/lists and scrollable tables for narrow screens. Article date-only values display consistently across time zones.
- Existing CSS, theme and font configuration retained. The rates additions reuse the existing orange cards and typography; guide pages reuse the established article layout.

## Publication and measurement

1. Review and merge the pull request, then publish the updated Lovable site.
2. Verify the live homepage, `/rates`, and the new guides return their own titles, canonical URLs and readable HTML. Confirm the live sitemap lists 13 public URLs.
3. In Search Console, inspect the updated rates page and new guides and request indexing where appropriate. The existing sitemap is already submitted; Windsor reported zero sitemap errors/warnings, with its latest recorded Google download on 14 October 2026. That timestamp is not confirmation that this release has been crawled.
4. Record the actual publication date. Compare 28 complete days after publication with the preceding 28 days, using the same property and filters. Track clicks, impressions and CTR by page and query; separate KN TRADERS name searches from generic material searches. Do not attribute early changes to this release without enough data.

No Search Console submission, website deployment, purchase or account change is performed by this code change. Custom-domain ownership, verified business hours, real project photographs and permission to publish customer reviews still need business input.

## Validation

- Production build and TypeScript check.
- Generated HTML checks for 13 public pages and four utility routes: canonical URLs, index directives, titles, headings, schema, asset paths and internal links.
- Full automated suite: 35 tests passed, including new guide discovery and article revision metadata checks.
- Browser checks at 390px and 1440px for the homepage, rates page and four metal guides; no-JavaScript checks for the rates page and brass guide.

Google guidance used: [title links](https://developers.google.com/search/docs/appearance/title-link), [crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [organization markup](https://developers.google.com/search/docs/appearance/structured-data/organization), and [helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). The work improves relevance and accessibility; rankings remain Google's decision.
