# KN TRADERS festival experiences

This change replaces the shared full-screen emoji engine with eleven individually composed, contained SVG scenes. Existing festival dates, automatic/forced/off controls and the global festival feature switch remain available. No image/font dependency, paid provider, API key, database migration or new infrastructure is required.

## Individual art direction

| Festival | Composition | Motion |
| --- | --- | --- |
| Diwali | Brass diyas, rangoli arch, gold linework light blooms | Gentle lamp breathing and slow radial opening |
| Onam | Multi-ring pookalam, kasavu borders, Kerala boat | Slow floral rotation |
| Holi | Three layered pigment fans on paper | Separate cyan, rose and gold brush movements |
| Eid | Crescent courtyard, geometric arches, hanging lanterns | Lantern suspension and a quiet crescent lift |
| Vishu | Konna flower cascades and brass kani bowl | Branch movement from the hanging point |
| Christmas | Layered evergreens, ornaments, gifts and snow | Gentle snowfall inside the artwork |
| New Year | Ornamental midnight clock and celebration year | Clock-hand approach and ribbon arcs |
| Independence Day | Tricolour wind trails and soaring kites | Open-air kite and wind movement |
| Republic Day | Ceremonial pavilion, tricolour panels, 24-spoke Chakra | Slow Chakra rotation |
| Earth Day | Living globe, sapling and recovery orbit | Circular arrows and gradual plant movement |
| Valentine's Day | Interlaced heart ribbons and botanical linework | Soft ribbon movement |

The art is decorative illustration, never evidence of company facilities, fleet or operations. There is no audio, strobing, page-covering firework burst or interaction-blocking popup. Diwali light blooms remain inside the scene.

## Brand and customer experience

- The existing logo, font families and normal blue/white UI tokens are retained. Festival palettes belong to the greeting, not the page's pricing, navigation, forms or business content.
- One shared greeting appears across the company and all three services. Public rates/about/contact/blog pages can also show it. Booking, account, admin, history, confirmation and unknown routes remain clear.
- Pause/resume controls affect actual CSS/SVG motion and remember the choice for the browser session.
- Offscreen/hidden-page scenes pause. System reduced motion and the existing cinematic-animation switch retain a complete static composition.
- Dismissal lasts for the festival occurrence, not forever. Dismissing Diwali this year does not suppress next year's Diwali.
- All visitors follow the existing calendar windows in Asia/Kolkata. The exact next Indian midnight and wake/focus checks remove expired automatic celebrations.
- New Year's December and January dates share the upcoming celebration year.
- Existing dated calendar entries are retained, not independently reverified. Future lunar/regional dates still need business review; the current dated table ends in 2031.

## Preview and campaign control

Admin → Festival Theme Control → Preview festival design shows all eleven scenes without saving or changing a live campaign. Motion can be played locally in the preview. The existing Save Setting action remains the only campaign write.

The existing ?festival=diwali preview mechanism is retained, with valid IDs only. It is an explicit browser-session preview that takes precedence over calendar/campaign selection, and does not write settings. The global festival feature switch still suppresses public greetings. Canonicals continue to exclude the query string.

Valid IDs: diwali, onam, holi, eid, vishu, christmas, newyear, independence, republic, earthday, valentines.

## Validation

The enterprise workflow runs existing type/unit/database/build/SEO checks plus scripts/check-festival-experiences.mjs. This adds:
- Each composition at 320, 390, 768 and 1440px (44 browser views).
- Geometry comparison to detect accidentally reused artwork.
- 22 automated accessibility scans.
- All eleven reduced-motion compositions.
- Actual pause/resume, dismissal/reload, cross-service navigation, feature switches, and no unexpected remote writes.
- Screenshots and JSON in the enterprise-validation workflow artifact.

Test outcomes must be taken from the PR's completed check run. Do not describe a pending run, mocked integration or screenshot capture as production verification or manual visual inspection.

## Files and rollback

FestivalBanner.tsx owns presentation/customer controls, FestivalOverlay.tsx now renders contained artwork, festival.css contains scoped design/motion, festivalScenes.ts defines the eleven art directions, useFestival.tsx owns calendar/campaign/dismissal state, and FestivalManager.tsx provides the local preview.

No public route, pricing calculation, contact number, booking persistence, logo asset, page metadata registry or database policy is changed. Roll back by reverting this application commit, or use the existing Festival theming switch / Off campaign control to disable the presentation.
