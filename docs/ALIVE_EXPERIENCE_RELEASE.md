# KN TRADERS: typography, motion and public experience

This revision gives the public website a contemporary, expressive direction
using the metallic blue logo as its colour reference. The original transparent
logo and photo-free service artwork are retained. No logo backing tile, invented
fleet/property imagery, fabricated business metrics or new rate data is added.

## Final presentation

- Self-hosted, unmodified Inter Latin variable WOFF2 (48,256 bytes), with its OFL
  license and source record. Font swapping, preload and native script fallbacks
  keep text available while the font loads.
- A larger two-line Value / In motion headline, blue chrome colour treatment,
  clearer supporting type and stronger primary actions.
- A service sculpture with fine-pointer tilt capped at four degrees and gentle
  movement only while visible. It stops offscreen, in hidden tabs, when cinematic
  animation is disabled and for reduced-motion preferences.
- Once-only section entrances and a moving service-selection indicator. Initial
  content stays readable; no custom cursor, scroll hijacking or video/canvas is
  introduced. Browsers without IntersectionObserver get a static fallback.
- More varied page composition: service cards, a contrasting blue enquiry
  chapter, material-guide links and a compact process strip.
- The full general/international forms load when requested through focused
  dialogs, with preserved submission gates, handoffs, unique IDs, close controls
  and trigger focus restoration. Smaller screens show the form immediately.

The homepage measured approximately 7,346 px at 390 px viewport width and 4,970 px
at 1440 px, compared with 10,150 px and 7,209 px in the live baseline. These are
layout observations, roughly a 30% reduction, not speed or conversion results.

## Read-only website situation observed in the audit

The six public routes checked were reachable, and search, service tabs, mobile
navigation, rate display and enquiry preparation were usable. The rates page
rendered eight material cards with a latest price-list timestamp of 25 October
2026. A real commercial update is required to improve freshness; timestamps and
prices were not manufactured by this design release.

The contact page says email enquiries are being connected. Telephone, mailto and
customer-controlled WhatsApp alternatives are available. Source and UI checks do
not establish end-to-end production booking storage or notification delivery.

The approved logistics capability file has no lanes, tariffs, fleet or metrics;
carrier/GPS tracking is not connected. Real estate gathers property requirements
and has no maintained verified listing inventory. The checked-in application
contains no GA4 conversion installation; Search Console reporting exists. Those
operational inputs remain the next business priorities.

## Validation

- TypeScript application check passed.
- All 222 tests across 49 files passed.
- Production build, 17-URL SEO guard and client credential pattern guard passed.
- Browser checks covered six routes at 320, 390, 768 and 1440 px, with no observed
  overflow, missing assets, broken visible images, font failures or uncaught page
  exceptions. Accessibility scans covered pages, search and both enquiry dialogs.
- Keyboard search, tabs, mobile menu, modal closing/focus restoration, reduced
  motion and stationary offscreen artwork were verified.
- The final focused follow-up passed at 320 and 390 px: form fields appear in
  the first dialog viewport, focus returns correctly, and reduced motion sets
  document scrolling to auto with zero running animations.

Automation used preinstalled Chromium. TLS-verified API/proxy interception served
HTTPS responses to the browser; the local production artifact was then checked
at the real origin without starting a preview server. Non-read requests were
suppressed. No production enquiry, booking, login or outbound message was used.
This setup verifies rendering and interactions, not field Core Web Vitals or
production WebSocket behavior. The existing large shared JS chunk still emits a
build-size warning and remains a performance follow-up.

Backend configuration, authentication, databases, rates, permissions, commercial
terms and notification settings are unchanged. Publication and live revision
verification follow the source checks through the existing hosting project.
