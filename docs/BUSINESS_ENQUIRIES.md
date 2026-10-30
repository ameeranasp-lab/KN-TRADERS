# Business enquiry activation and operations

The new workflow is **disabled by default**. A WhatsApp handoff is not a website submission. A website submission reports `Enquiry stored` only after the database RPC returns a reference. No email/WhatsApp notification is sent by this pipeline.

## Staging first

1. Use a separate staging Supabase project. Apply `supabase/migrations/20261030100000_business_enquiries.sql` through the normal reviewed migration process. It creates three separate RLS-protected tables, a service-only atomic submission RPC and a status-audit trigger; it does not change scrap tables.
2. In Supabase Edge Function settings, set `BUSINESS_ENQUIRIES_ENABLED=true`, `BUSINESS_ALLOWED_ORIGIN` to the exact staging origin (scheme and host, no trailing slash), and `TURNSTILE_SECRET_KEY` securely. Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`; never expose the service key in Vite or commit it. Use a real Cloudflare Turnstile widget restricted to the intended hostname.
3. Deploy `business-enquiry` and its `handler.ts` to **staging only**. Config uses `verify_jwt=false` because enquiries are public, protected by server CAPTCHA hostname/action checks and validation. CORS is not authentication. Missing flags, origin or credentials fail closed. The origin, action `business_enquiry`, and widget hostname must match. Browser testing uses mocks and does not verify a deployed CAPTCHA.
4. In the staging frontend build, set `VITE_BUSINESS_ENQUIRIES_ENABLED=true`, `VITE_TURNSTILE_SITE_KEY` to the public widget key, and the existing public Supabase project variables to the staging project. These Vite values are embedded at build time; rebuild after changing them. Contact email has its own separate flag and backend.
5. With synthetic data, verify receipt and persistence, retry after a network failure using a fresh CAPTCHA, unchanged request ID, a changed form generating a new request ID, and the server's limit of five new enquiries per normalized phone per hour. Tokens are not stored. The sender identifier is salted with a server-only key. CAPTCHA remains necessary: changing a phone number can evade a per-phone limit. Add platform-level abuse controls if traffic warrants them.
6. Check with anonymous, signed-in non-admin and admin identities: only admins may select enquiries/history or update status; no browser role may insert, delete, change personal fields or invoke the submission RPC. Verify these against the **applied** catalog, including existing default grants and policies. Local tests use a minimal auth/role fixture, not a full Supabase instance.
7. Confirm the `/admin` Business enquiries tab shows actual data, handles denied access honestly, and records status changes with actor IDs. Pages are server-paginated. Updating a status sends no notification. References cannot be used as a public read token.
8. Obtain owner approval for retention, privacy notice, staff access and response process. Test deployed behavior, then approve production migration/function deployment and enable the production frontend build. This development task does not perform any of those production actions.

## Data and limitations

The stored records include division, contact details, company, specialized brief, consent timestamp/version and status. An auxiliary private table holds the original request payload for exact idempotency and a sender hash for rate limiting. History records status transitions and staff actor. The RPC uses transaction-scoped advisory locks for request and sender, so concurrent submissions cannot create duplicate records or bypass the count through a race. Retry with a changed payload and the same request ID is rejected.

The customer form never clears itself after a failed submission. A changed brief invalidates its displayed reference. Customer attachments, property listings, quotation approvals, assignment, internal notes, exports, customer tracking and notifications are not implemented. Sensitive documents should not be sent in the initial form. Public search includes only existing public metadata, not enquiry tables. Existing scrap booking handling is separate.

Agree a retention period before activation. A trusted server/database operator can delete a specific enquiry after authorization; dependent request/history rows cascade. No public deletion endpoint or browser deletion grant exists. Document the handling of backups and any legal retention separately. Rotate service credentials according to normal Supabase procedures; sender hashes change with the key, so rotation starts a new rate-limit namespace. Never log form payloads, CAPTCHA tokens or service keys.

## Repeatable local checks

- `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, `npm run check:seo`.
- Start preview with `npm run preview -- --host 127.0.0.1 --port 4185 --strictPort`, then `npm run check:corporate`. Uses system `/usr/bin/chromium` by default; set `CHROMIUM_PATH` to another installed trusted Chromium. Backend calls are mocked. Artifacts go to ignored `test-results/`.
- `SCRAP_TEST_EXTERNAL_SERVER=1 node scripts/check-scrap-journey.mjs` validates the preserved calculator, cart, review and booking handoff on that preview, with synthetic rates and no remote writes.
- `LOCAL_POSTGRES_URL=postgres://<local-user>@127.0.0.1:55432/postgres npm run check:business-db` creates and drops a uniquely named **synthetic local database**. The server account needs create-database/role privileges. The script refuses non-loopback destinations. It tests the migration, admin/non-admin RLS, denied mutations, audit, idempotency conflict and concurrent rate limit. It creates shared `anon`, `authenticated` and `service_role` fixture roles only if absent. Use an isolated local PostgreSQL server, not a shared developer database.

## Rollback

Disable `VITE_BUSINESS_ENQUIRIES_ENABLED` and rebuild; disable `BUSINESS_ENQUIRIES_ENABLED` server-side. Preserve stored enquiries and history. Reverting the frontend does not require dropping tables. Review customer-data export/retention before any destructive database rollback. Use a reviewed application revert to restore the previous homepage and routes; do not force-push or reset production history.
