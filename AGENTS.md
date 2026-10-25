# Project rules
- New build-time generators belong in `scripts/`, not `build/`, because the global ignore rules exclude new files under `build/` from saved deployments.
- Business expansion pages use a dedicated lazy-loaded layout and scoped styles; the existing scrap experience must remain unchanged.
- Preview business routes use a separate metadata registry and generated noindex HTML outside the production sitemap, so approval can happen before indexing.
- Logistics and property enquiries use explicit call/WhatsApp handoffs, not scrap booking storage or notifications, until separate persistence is approved.