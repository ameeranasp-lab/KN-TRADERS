# Mobile Admin and Booking Alerts

## What will change

### A faster admin panel
- Make **Bookings** the default admin view, with separate tabs for **Rates**, **Site controls**, and **Festival themes**.
- Replace the wide booking table with easy-to-scan booking cards on phones while keeping the desktop table.
- Show pending requests first, add clear status filters, and provide one-tap **Open**, **Call**, and **WhatsApp** actions.
- Keep approve/decline messaging in the existing protected pickup screen, with consistent `pending`, `accepted`, and `declined` labels.

### Phone installation and alerts
- Make the site installable from Chrome or Safari as **KN TRADERS Admin**, using the existing logo and no offline caching.
- Add an admin-only notification control that explains permission status and lets the signed-in admin enable or disable booking alerts.
- Show an immediate device notification for new bookings while the installed app is open, and open the exact protected booking when tapped.
- Prepare secure background push subscription storage and delivery so alerts can arrive when the installed app is closed.

### WhatsApp workflow
- Every booking will have a secure admin link plus **Call customer** and **Message customer** actions.
- Accepting or declining remains protected by admin login and can send the editable customer message by email and open the matching WhatsApp message.
- Existing one-use email action links will be changed to a confirmation step before any booking status changes, preventing link scanners from accepting or declining accidentally.

## Technical details
- Add manifest-only home-screen support and a dedicated messaging worker; do not add offline caching.
- Add an admin-owned push-subscription table with strict access controls and an alert-sending function.
- Use real-time booking events for open-app alerts and the server alert path for closed-app notifications.
- Background push requires Firebase Cloud Messaging credentials. The app and secure storage will be prepared first; the final background-delivery connection will wait only if those credentials are not yet available.
- Keep the admin route hidden from customer navigation and preserve the current admin-role protection.

## Verification
- Test the admin dashboard and booking actions at phone and desktop sizes.
- Confirm new bookings appear live, alert taps open the correct request, and WhatsApp links contain the correct customer/message.
- Confirm non-admin users cannot read subscriptions or manage bookings.
- Confirm the installed-app files do not introduce offline or stale-cache behavior.
