# Material photo assistance

## Customer workflow

The homepage, rates and materials pages show the private photo uploader directly. Choosing Upload & identify starts AI analysis after a successful upload. A brief notice explains AI processing before this action; optional observations and additional privacy information remain available without a checkbox gate. JPEG, PNG and WebP files are limited to 5 MB by the existing uploader; this workflow accepts at most three photos.

The result supplies preliminary material possibilities, visible condition/attachments, confidence, useful follow-up questions and requests for additional photographs. Customers can answer in the notes field and deliberately analyse again. Each analysis consumes provider credits. A review action creates an editable description; Continue to pickup carries this text to the existing request form. No account, valuation or confirmed collection is manufactured.

Photos and signed URLs are not placed in navigation URLs or browser persistence. The photo is not silently attached to the later enquiry. The interface instructs customers to add relevant photos again in the request form's secure attachment step. Removing a preview does not delete an already uploaded private storage object. Existing storage retention must be reviewed operationally.

## Provider and backend

The owner selected the existing Lovable gateway if free operation cannot be assured. No free or unlimited inference is promised. Existing LOVABLE_API_KEY is server-only. The existing configured model is retained; it must be verified against the gateway account before release.

The analyzer validates method, request/notes size and signed URL bucket scope. It allows only the existing private scrap-photos signed URL path. A shared upload_rate_limits check caps combined uploads/analyses per IP over an hour; missing limiter access fails closed before a paid model call. This existing count-and-insert limiter is not atomic and distributed/concurrent abuse protection may require an atomic gateway/database limit at larger scale. A 45-second provider timeout and output token cap bound work. Provider errors and malformed output do not produce successful analysis.

The model receives material-family names and customer notes, not buying prices. Instructions treat notes/photo text as untrusted, forbid destructive tests and require human review. Returned weight/price fields are forced to null in both backend and frontend. Follow-up arrays and free text are length-limited. Model output remains uncertain and is never a material certificate, final grade, purity, weight, price, legality or acceptance decision.

## Deployment dependencies

Deploy analyze-scrap-photo and the website changes to the active project. Verify private scrap-photos storage, upload-scrap-photo, upload_rate_limits table access and LOVABLE_API_KEY. Confirm the gateway's model and available credits. The photoUpload feature flag must be enabled. No secrets are exposed to the browser and no new schema migration is introduced.

The active Supabase account connection remains pending. Production upload, paid model inference, private storage access and end-to-end live request submission have not been verified through this change. Tests use controlled provider/backend fixtures. Keep the existing human enquiry path available if the integration is not configured or fails.

## Verification

Current validation results are recorded in the pull request. The SEO guard covers 20 public URLs. Focused tests cover automatic analysis after an explicit upload action, stripping model-supplied valuations, invalid source URLs/output, request limits, fail-closed abuse protection, follow-up questions and editable pickup handoff. Scoped frontend lint passed without errors. Privacy content is shared by visible and initial HTML. No live provider or production storage result is represented by these fixture tests.
