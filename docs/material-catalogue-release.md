# Material catalogue and SEO review — 11 December 2026

## Changes

The owner approved a 2% premium and inclusion of the competitor catalogue. The prepared import contains 155 grade/unit records across 17 families from MetalMandi's publicly displayed New Delhi pricing feed. Range prices use the upper end. Prices round upward to the next paise. This is a dated market comparison, not a continuously synchronized nationwide offer.

The existing live_scrap_rates database remains the only public pricing authority. No proposed amount becomes a public fallback. An authenticated pricing administrator can review the import and atomically insert the approved rows. Existing records are preserved. Duplicate identifiers fail the insert. Publication success requires acknowledgement of all 155 identifiers. Refresh the snapshot with `node scripts/prepare-approved-rate-import.mjs` if expired. Review existing grades before import to resolve any semantic duplicates. No schema migration is introduced.

The new /materials page lists the grade directory with original assessment guidance and contextual enquiry links. It does not promise unconditional acceptance or regulated handling permissions. Equipment, battery and electronic material movements require team confirmation of appropriate handling arrangements.

Published rates support grade-specific comparison graphs with separate unit selectors, accessible data tables and timestamps. Competitor bars and premium badges require an exact match to a fresh, approved, published database row. After expiry the recorded KN amount remains dated and readable but source-premium claims disappear. Existing historical charts continue to depend on genuine stored history, not invented 30-day data.

## SEO verification

Production build and SEO guard passed for 19 public URLs including /materials. Existing URLs remain. The directory is rendered into initial HTML using the same content component as the visible page. Unique metadata, canonical, CollectionPage structured data, internal discovery links and sitemap inclusion are provided.

Live robots.txt and sitemap.xml returned HTTP 200 during this review. Page requests from this execution environment returned HTTP 403 with error code 1010. This does not establish whether Googlebot is blocked. Inspect Search Console URL Inspection and hosting/firewall rules before certifying live crawlability.

The Windsor Search Console connector reports sc-domain:kntraders.com inactive with reason sign_in_again. Query impressions, indexing coverage and ranking changes cannot be verified until reconnected. No ranking guarantee is made.

## Verification

- TypeScript application check passed.
- Full existing test run plus benchmark tests: 601 tests passed across 78 files.
- Additional importer verification: 3 tests passed for complete acknowledgement, failed acknowledgement and expired snapshot. The 7 benchmark tests also passed again.
- Production build passed. Existing large-chunk warning remains; no Core Web Vitals improvement is claimed.
- SEO guard passed for all 19 public URLs.
- Headless browser with mocked approved published records checked 155 rate cards and all 17 directory families at 320, 390, 768 and 1440 pixels. No horizontal overflow or page errors.
- Scoped ESLint passed with no errors and one Fast Refresh export warning.

Browser and importer tests use controlled fixtures. They do not verify production database writes or notification delivery.

## Release dependencies

The active live frontend uses Supabase project vuseiucoppcabzietzyk. The connected database integration targets another project, so production pricing was not imported. Connect the active project or publish through the authenticated website pricing workspace after deploying the tested change. The existing grade/publication schema and administrator authorization must be present. Verify the import and public cards against actual saved records.

Reconnect Search Console and investigate the observed 403 response before declaring production SEO fully verified. No live deployment, external notification or production data import is claimed by this release.

## Follow-up: show the entire catalogue on /rates

The rate page previously rendered only rows returned by the pricing database, leaving the expanded catalogue visible only through /materials until import. This is corrected by merging catalogue identities into the rates list. Every one of the 153 source material/grade combinations (155 separate unit listings) now appears directly on /rates, even when the pricing database is empty or unavailable. Published database records retain their exact prices. Unpublished catalogue items have no invented amount and show Request current quote with an individual Pickup action. Search and filters cover the complete merged catalogue and no pagination hides entries. Existing extra KN materials remain.

The source feed was fetched again and compared by family and grade. There were zero missing grades. Tests cover catalogue completeness, preservation of published records and semantic deduplication. No production price import is implied by making the complete catalogue visible.
