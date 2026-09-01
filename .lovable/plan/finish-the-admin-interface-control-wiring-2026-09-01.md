# Finish the admin Interface Control wiring

Three switches in the admin Interface Control card are saved to the database but not yet respected by the site: **Accept new pickups**, **Photo upload & AI estimate**, and **Cinematic animations**. The rates page still shows rates regardless of the **Live rates section** switch on its own route. This finishes the wiring so every switch has a visible effect.

## What changes

**Accept new pickups (bookingsOpen)**
- On the Sell Now page, when off: show a clear "Pickups are paused right now" notice with phone/WhatsApp contact instead of the form, and disable the submit button.
- Sell Now buttons elsewhere still work; they land on the paused notice rather than silently failing.

**Photo upload & AI estimate (photoUpload)**
- Hide the photo upload block on the Sell Now page when off, so no photo is uploaded or AI-estimated.

**Cinematic animations (cinematicAnimations)**
- When off, skip the aurora glow, floating logo, and page transitions — pages render instantly and statically, matching the existing reduced-motion behaviour.

**Live rates section (showRates)**
- Apply the same gate on the dedicated rates page (currently only the home section respects it), showing a short "Rates are temporarily unavailable" note instead.

## Verification

With the site open, flip each switch in `/admin` and confirm the customer-facing site reacts live (realtime is already in place): booking form replaced by the paused notice, photo block gone, animations flat, rates page hidden.

## Technical notes

- Files touched: `src/pages/BookingPage.tsx` (bookingsOpen + photoUpload gates), `src/components/HeroSection.tsx` and `src/components/PageTransition.tsx` (cinematicAnimations), `src/pages/RatesPage.tsx` (showRates).
- All gates use the existing `useFeature(key)` hook from `src/hooks/useSiteSettings.tsx`; no schema or backend changes needed.
- The animation gate reuses the existing reduced-motion code paths rather than adding new variants.
