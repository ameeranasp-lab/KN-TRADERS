# Quiet architectural public design

The selected direction is quiet luxury: warm white, restrained typography and
architectural layouts. The company homepage now has one opening, a single-row
header, a restrained serif headline and clear enquiry actions. The business
index uses alternating editorial sections and hairline divisions rather than
matching photo cards. Service and scrap openings use the same visual language.

## Logo and imagery

The original bundled logo is already transparent (RGBA, alpha range 0–255).
The previous rectangle came from CSS background, border, padding and shadow
around it. Those wrapper surfaces are removed, including page-specific overrides.
Whole public header/footer bands use warm neutral surfaces so the unaltered blue
artwork remains readable. The image pixels and proportions have not changed.

Decorative service photographs are removed from the company showcase, business
index, logistics/property openings and scrap hero. Original decorative SVG
studies replace them: material geometry, route geometry and an architectural
volume. They do not represent fleet, listings, measurements or live data. No new
photography, generated photographic scenes or external image service is used.

## Motion and retained behavior

Artwork settles once when selected and respects the cinematic setting and
reduced-motion preference. Global card sheen, hidden scroll reveals and the
looping progress effect are removed. The human-contact shortcut is visually
quieter while retaining its context-specific WhatsApp handoff and accessible name.

Search, service selection, rate data and calculations, booking, translations and
separate enquiry pipelines are retained. No backend, auth, database, access or
notification configuration changes are included. Homepage copy is shared with
initial HTML; established public URLs, metadata and indexing policies remain.

## Validation

- Application TypeScript check passed.
- All 215 tests across 47 files passed, including division keyboard interaction,
  search and existing enquiry/rate/cart/booking regressions.
- Production build, 17-URL SEO guard and client credential pattern guard passed.
- Diff whitespace checks passed.

The managed environment still exposes no `cua_repl.js` tool. Full interactive
browser and mobile viewport scans are not established by these checks. A hosting
render, when available, can be inspected separately; it does not substitute for
real-device or interaction QA. No real enquiry or outbound message was used in
verification. The shared JavaScript bundle-size warning remains a performance
follow-up; no field Core Web Vitals or ranking improvement is claimed.
