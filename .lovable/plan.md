# Add an admin dashboard intro card

The admin panel exists at `/admin`, but a new admin may not know what each section does. Add a concise, non-intrusive intro card at the top of the dashboard that explains the three main areas.

## What changes

- Create a small `AdminIntro` component inside `src/components/admin/`.
- Show it as the first card on `src/pages/AdminDashboard.tsx`.
- Explain in plain language:
  - **Stats cards** — live counts of bookings, pending requests, today's pickups, and estimated revenue.
  - **Rate Manager** — set buying rates for each scrap material; these rates power customer estimates across the site.
  - **Festival Theme Control** — choose Auto (calendar-driven), Forced (pin one festival), or Off (normal KN Traders look).
- Keep the existing "no visible admin link" decision: the page remains accessible only by direct URL for admins.

## Verification

- Open `/admin` as an admin and confirm the intro card appears at the top, reads clearly on mobile and desktop, and does not break existing layout or scroll.
