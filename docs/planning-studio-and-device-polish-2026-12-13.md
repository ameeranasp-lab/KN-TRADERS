# Planning Studio and device polish — 13 December 2026

## Scope

Incremental work on the merged returning-customer release (PR #47). The original logo, font declarations, colour palette, published prices, existing catalogue, booking flows and service-specific pages are preserved. No claims of overseas offices, guaranteed collection, vehicle availability or international operating capacity are introduced.

## Implemented

- **Scrap weight planner:** up to six weight-only lots, kg/tonne conversion, individual editing/removal, combined estimated weight and reset. Piece-counted items are explicitly kept separate; the tool never invents a weight, grade or buying price.
- **Cargo-volume calculator:** length, width, height, cm/metres and whole package count; returns outer volume per package and in total. The original illustration responds to dimensions. It does not infer freight prices, vehicle fit, volumetric billing rules or stackability.
- **Property-area converter:** square feet, square metres, cents and acres using the exact international-foot/acre definitions. Output is arithmetic conversion, not a survey, valuation or ownership check.
- **Plan handoff:** user-initiated clipboard copy and editable enquiry transfer. Scrap carries notes to pickup; logistics/property carry a bounded `preparedDetails` draft to their own forms. Existing AI-draft transfer remains compatible. Nothing is submitted by the studio and no customer details are persisted or placed in query strings.
- **Shared language preference:** the new tools' labels, validation guidance, results, accessible names and explanations support English, Hindi and Malayalam without another language selector.
- **Distinct service presentation:** the homepage offers three studio modes; individual service pages show only the relevant tool. Existing scrap page sections retain their order; the weight planner is an additional section after rates.
- **Restrained interaction:** different material/route/architectural hover responses, keyboard focus feedback and a scroll-linked reading line where supported. No scroll hijacking, particles, forced timers, loading overlays or new animation dependency. Reduced-motion users and the existing cinematic-off setting retain a static experience.
- **Discoverability:** site-search synonyms locate the actual tools on the established service routes. The same studio components render in initial public HTML; canonicals, public URLs and sitemap membership are preserved.

## Validation evidence

- Chromium browser checks passed at 320, 360, 390, 430, 768, 1024, 1440 and 1920 px in English, with additional Hindi/Malayalam checks at 320, 768 and 1440 px: 14 configurations, each exercising the three tools.
- Verified valid calculations, clipboard action, correct service destinations, no document horizontal overflow and no browser page errors.
- Automated axe checks scoped to the studio reported zero WCAG A/AA-tagged violations across those configurations. This is not whole-site WCAG certification.
- An actual keyboard-triggered logistics handoff populated the enquiry textarea with the calculated volume.
- Browser providers were intercepted; no real customer submission, inference, rate publication or outbound message was made. A temporary Chromium package was used for testing and was not added as an application dependency.
- Browser testing identified unstable implicit dropdown labels; explicit `label`/`id` associations fixed them before release.
- Production build and the existing SEO guard passed for 20 public URLs. Type-check and final regression results are recorded in the pull request.

## Limits and follow-up

The production build still warns about the pre-existing large entry bundle, outdated Browserslist data and the font binary missing from this local source reconstruction. Font assets in the GitHub tree are preserved. The measured entry changed from approximately 984 kB / 311 kB gzip to 1,003 kB / 319 kB gzip with these features; this is a build-size observation, not a Core Web Vitals result. Real-device Safari/iOS/Android testing and real-user performance remain follow-up checks. Browser emulation does not prove support for every physical device.

No database migrations, permissions, secrets, provider configuration or hosting settings change. All arithmetic runs locally and requires no new paid service. Existing optional integrations retain their configuration requirements. Search indexing and rankings are controlled by Google; this release does not establish that all pages are indexed or guarantee first position.
