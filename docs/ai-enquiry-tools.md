# Reviewed AI enquiry tools

## Behaviour

- Enquiry forms offer optional voice or typed notes, followed by an AI-generated, editable draft. Applying a draft fills empty service-specific fields only. It never submits the enquiry.
- Browser speech recognition requests en-IN, hi-IN or ml-IN according to the form language. Availability and transcription quality depend on the customer's browser/provider; typing remains available. The browser may send audio to its speech provider. KN TRADERS does not record or store raw audio in this feature.
- Scrap quotation, pickup and bulk forms can import CSV, TSV or TXT (50 KB; 12,000 characters; 60 items). Export spreadsheets as CSV first; native XLSX and PDF parsing are not included. Files are read locally; choosing Extract inventory items explicitly sends the reviewed text for AI extraction after a brief processing notice. Customers review quantities and units separately; mixed units are never totalled. Overflow is rejected rather than silently dropping items.
- Staff can explicitly generate a summary, missing-information checklist, next steps and editable reply for one authorised request. Copying a reply does not send it. No statuses, quotations, prices or bookings are changed.
- The optional tool interface is currently English. Speech locale and requested AI response language follow English, Hindi or Malayalam selection. Human language-quality review remains required.

## Deploy and verify before enabling in production

1. Deploy `supabase/functions/draft-service-enquiry` to the website's active Supabase project. Public draft modes must be reachable with the existing client publishable key; configure gateway JWT verification consistently with the other public functions. The handler separately validates staff bearer tokens and applies database RLS.
2. Check server-only `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and `LOVABLE_API_KEY`. Never add service-role or AI keys to Vite variables. Uses the existing Lovable gateway/model configuration; inference can consume credits.
3. Confirm existing `upload_rate_limits` table and staff `service_requests` RLS policies. No new tables or migrations are introduced. Private staff reads use the caller JWT and workspace/request filters; service role is used only for abuse counters. The current shared IP counter is a count-and-insert guard (20/hour), not an atomic billing limit; simultaneous requests may exceed it. Deploy an atomic limiter/provider budget cap before exposing high-volume traffic. Ensure the hosting proxy supplies trustworthy client IP headers.
4. Test anonymous enquiry and inventory modes, missing provider credentials, provider failure, limits, and staff cross-workspace denial against the deployed project. Confirm no raw source or contact data is logged. Free-text request details can contain personal data; staff must review their AI-processing consent and business policy.
5. Verify actual speech input on supported mobile/desktop browsers in all three languages. Mocked recognition tests cannot establish microphone availability or transcription quality.
6. Release the frontend only after the function and access checks pass. Without the function, the tool reports failure and leaves original input available; it never shows a fabricated result.

## Verification scope

Automated tests cover input/output validation, service-specific whitelists, source evidence, quantities/units, staff authorization gates, explicit consent, editable review, non-overwriting application, provider failure and mocked browser speech lifecycle. Provider output remains preliminary and needs human review. Live gateway calls, actual microphone tests, and active-project deployment were not performed with the current connection.
