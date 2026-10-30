# Corporate entrance and private business enquiry workflow

KN TRADERS currently enters directly into the scrap interface, while logistics and property experiences live in isolated preview routes with separate metadata handling. This branch adds a corporate entrance and shared navigation, retains the complete scrap experience at `/scrap-trading`, and preserves the existing rates and booking routes.

The existing Services composition is refined with portable illustrations, accessible navigation/search and scoped styles. RouteSeo now owns metadata across layouts. A separate, disabled-by-default business enquiry pipeline includes a validated CAPTCHA-protected edge handler, RLS-protected tables, atomic retry/rate-limit handling and admin status review/audit. It does not trigger scrap notifications or send messages.

Validation and release details are in `docs/CORPORATE_TRANSFORMATION.md`, `docs/BUSINESS_ENQUIRIES.md` and `docs/TRANSFORMATION_REPORT.md`. Production activation requires staging migration/function/CAPTCHA tests and privacy/service review. No production database, deployment, merge or messages were performed.

Validation: frozen npm install, application/config TypeScript, all 85 tests, production build, 15 public/four utility HTML checks, 28 route/viewport checks, 16 axe scans, the scrap browser journey at three widths, and isolated PostgreSQL RLS/idempotency/concurrency tests passed. Existing repository lint still fails (65 errors/23 warnings). The production dependency audit reports 21 high/four moderate affected package entries; these and staging activation requirements block production release. No field performance or real external-provider delivery is claimed.
