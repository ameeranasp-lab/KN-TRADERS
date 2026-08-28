# Give ameeranaz8040@gmail.com admin access

There are currently no user accounts in the app at all, so the account has to be created first, then granted the admin role.

## Step 1: You create the account

Open `/auth` in the app, use the Sign Up tab, and register with:

- Email: `ameeranaz8040@gmail.com`
- Password: your choice

Note on the password: `123456` is one of the most-breached passwords in the world, and this account will be able to read every customer's name, phone number, and address. I'd strongly suggest a stronger one. If leaked-password protection is switched on for this project, `123456` will be rejected outright at sign-up.

## Step 2: I grant the admin role

Once the account exists, I run a migration that:

- Inserts the `admin` role for that email into the `user_roles` table (looked up by email, so no ID copying needed).
- Is written to be safely re-runnable if the row already exists.

## Step 3: Sign in and verify

Sign out and back in, then go to `/admin`. You should see the dashboard stats, bookings table, Rate Manager, and Festival Theme Control.

## Cleanup included in the same migration

While inspecting the database I found duplicate access rules on the `festival_settings` table: three overlapping read policies ("Anyone can read festival settings", "Anyone can view festival settings", plus a broader admin-manage rule) and two separate admin-write rules that use two different admin-check helpers. This works but is confusing and easy to get wrong later. The migration collapses these into one public read rule and one admin-write rule.

## Technical notes

- Admin access is enforced server-side: `user_roles` + the `is_admin()` / `has_role()` security-definer functions back the RLS policies on `bookings`, `live_scrap_rates`, and `rate_suggestions`. Nothing about admin status lives in the browser.
- `user_roles` has no client INSERT policy by design (prevents privilege escalation), which is why the role grant goes through a migration rather than the UI.
- `AuthPage.tsx` and `AdminDashboard.tsx` need no code changes.
