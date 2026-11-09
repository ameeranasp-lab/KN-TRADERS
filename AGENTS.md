# Project rules
- New build-time generators belong in `scripts/`, not `build/`, because the global ignore rules exclude new files under `build/` from saved deployments.
- Business expansion pages use a dedicated lazy-loaded layout and scoped styles; the existing scrap experience must remain unchanged.
- Preview business routes use a separate metadata registry and generated noindex HTML outside the production sitemap, so approval can happen before indexing.
- Logistics/property/general enquiries use the separate private business pipeline and admin history; never reuse scrap booking storage. CAPTCHA setup must remain fail-closed and a reference requires server-acknowledged persistence.
- Business service content is shared with prerendered HTML to keep public SEO factual; stock media must carry license records and never imply owned fleet or property inventory.