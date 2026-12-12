# Photo identification promotion and catalogue prices

## Discovery

A homepage action leads to /identify-scrap, a dedicated public feature page with the photo tool initially expanded and an original guide explaining the workflow. The guide also exists in initial HTML, with unique title, description, canonical, sitemap entry and internal links to materials, rates, pickup and privacy. Public search recognises photo/image/AI/identification terms. The existing rates/materials tool has a stronger primary action and visual treatment. No fake AI demo or fabricated results are shown.

## Price references

After successful analysis, the UI fetches published database rates independently of the AI provider. Medium/high confidence suggestions can match a material family or exact material-plus-grade label; a grade-only name is accepted only when it belongs to one family. Family matches show all relevant published grades with their exact units and dates. The tool never arbitrarily selects a grade or multiplies an AI-guessed weight.

Current approved observations are labelled Updated. Older valid recorded observations remain readable only as Historical reference, confirm current rate. Zero, missing, invalid or future observations do not become displayed prices. Low confidence, unknown materials and unavailable pricing direct customers to WhatsApp. No proposed bundled rates or model-supplied prices are substituted for database records.

## Human escalation

An explicit WhatsApp link opens the official number with a short preliminary summary and asks the customer to attach the photo in WhatsApp. No photo URL, private attachment or customer notes are added to the link. Opening the link does not send a message automatically. If analysis fails before returning a result, the general WhatsApp action remains available.

## Release verification

Test the homepage feature link and direct /identify-scrap route, upload/consent/analysis, matched current and historical rates, ambiguous or low-confidence results, unavailable rate feed, WhatsApp message review and editable pickup handoff. Existing live AI integration was reported working by the owner. This release does not claim to have made a paid production inference or production rate write. Numeric results still depend on actual published records and their update history.

The public feature route is /identify-scrap and is included alongside the existing 19 sitemap URLs. It does not create duplicate thin pages for cities or individual AI outcomes. Uploaded images and private analysis results are not turned into indexable URLs. Feature promotion uses the same homepage opening component in initial HTML and the interactive application.

Verification completed: full local suite passed 628 tests across 85 files; final focused checks passed 24 tests across five files after the repeat-analysis and guide-link adjustments. Application typecheck and scoped lint passed. Production build and SEO guards passed for all 20 public URLs. Headless Chromium with controlled upload/AI/rate fixtures checked 320, 390 and 1440px: published price reference shown, unknown-result WhatsApp handoff shown, previous price removed after an unknown result, and no horizontal overflow. No live paid inference was performed by these tests. Existing large-bundle warning remains.
