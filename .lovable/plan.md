# Guarantee the festival theme reverts when the event ends

The festival theming is already date-driven and does remove its color tokens, banner, and particles when no festival is active. Two gaps can leave a stale theme on screen:

1. The active festival is only re-checked once an hour and on window focus, so a tab left open past the last day of a festival can keep showing it for up to an hour after the event ends.
2. The `?festival=` preview override is re-read on every re-check, so once someone opens a preview link the forced theme keeps re-applying — including after in-app navigation drops the query string from the URL.

## What changes

- Schedule the next check exactly at the upcoming midnight (local time) instead of a fixed hourly interval, then re-arm it for each following day. The theme flips off the moment the last day of a festival passes, with no reload.
- Keep the focus/visibility re-check as a safety net for devices that suspend timers (phones waking from sleep).
- Treat `?festival=` strictly as a one-time preview: read it only on first load and keep it pinned for that session, so later re-checks never resurrect it and never fight the real calendar.
- Explicitly clear every festival token, the `data-festival` attribute, the banner, and the particle overlay when the calendar returns no festival, so the site returns to the normal white/blue KN Traders look.

## Verification

Simulate dates around a festival boundary (last day and the day after) in the browser and confirm: tokens removed, `data-festival` gone, banner and particles gone, hero back to the blue gradient — without a manual refresh.

## Technical notes

- Files touched: `src/hooks/useFestival.tsx` only (timer scheduling, override handling, token cleanup). `src/data/festivals.ts`, `FestivalBanner.tsx`, and `FestivalOverlay.tsx` already react correctly to a null festival and need no changes.
- Midnight scheduling: compute ms until next local midnight, `setTimeout`, re-check, then re-schedule; clear the timeout on unmount.
- Add a `visibilitychange` listener alongside the existing `focus` listener.
