# Rate freshness, postal checks and optional distance disclosure

## Public rate behavior

Current rollout: the public frontend from main revision `db8617b` is live, while
the legacy-schema recovery is pending publication/live-domain verification.
Local production-build mobile browser QA against the real backend passed.
No production grade/publication migration has been applied. Keep frontend
`VITE_GRADE_RATE_PUBLICATIONS_ENABLED=false` and server
`GRADE_RATE_PUBLICATIONS_ENABLED=false`; see [ADMIN_RECOVERY.md](ADMIN_RECOVERY.md).

Recorded prices and timestamps are preserved. Each material displays its own
recorded update time and its supplied grade, or an explicit statement that the
grade is unspecified. No grade is inferred from a generic material name.

`canEstimateRate` is the common public calculator gate. A positive amount alone
is insufficient. Missing, malformed, future-dated and expired records require a
current quote. Explicit source `validUntil` is supported when present. Without
one, the calculator uses records less than 24 hours old. This conservative
calculator safeguard is disclosed in English, Malayalam and Hindi; it is not a
claim that the business guarantees a price for 24 hours.

Rates, cart totals, handoff arithmetic and booking-item serialization use that
gate. The original paise rounding and kg/piece/tonne handling remain intact.
An open tab re-evaluates freshness periodically and on return to the tab.
Calculation and serialization recheck the time independently, so an expired
record cannot continue estimating just because the tab remained open.

`normalizePublishedRates` groups by material, grade and unit and rejects conflicting
timestamps, prices or categories within one identity. The UI and quote handoff
use the actual rate record ID. An old material-only selection is accepted only
when it identifies one record; it never silently chooses between two grades.
Booking serialization carries `rate_id`, material, grade and unit and recalculates
from that record instead of trusting transferred amounts.

The default recovery path selects existing rate columns and reads genuine
`scrap_rate_history` observations. It does not add grades, publication IDs, dates
or prices to that source. The chart accepts legacy history only for one uniquely
matching, still-ungraded material/unit; a specified grade cannot reuse it.

Only exact `VITE_GRADE_RATE_PUBLICATIONS_ENABLED=true` opts the browser into
`grade`/`valid_until` reads and the new `rate_publications` history table. MCP
requires its separate server `GRADE_RATE_PUBLICATIONS_ENABLED=true` switch.
Apply and verify the stage-two migration before enabling either path. Query
failure never selects a different schema. `publicRatesClient.ts` provides a narrow
typed extension until the generated Database type is refreshed. Canonical history
remains separate by rate ID, grade and unit, excludes conflicting observations
and never backfills invented observations from material-only history.
A general row timestamp is labelled as an item update rather than guaranteed
market-price verification; the backend publication trigger owns actual rate
publication dates.

Server submission and MCP owners must use the same gate when pricing a request;
client-side filtering does not secure a backend. This task does not alter those
backend handlers or write any rate record.

## Postal endpoint contract

The public checker calls `postal-pin-lookup` only after the customer requests a
check, with `{ "pin": "679303" }`. A six-digit format is never presented as a
verified postal match or as pickup coverage.

Expected verified response:

```json
{
  "status": "verified",
  "pin": "679303",
  "postOffices": [{ "name": "Pattambi", "district": "Palakkad", "state": "Kerala" }],
  "sourceUrl": "https://www.indiapost.gov.in/",
  "checkedAt": "<actual current ISO timestamp>"
}
```

The example is a contract illustration, not a production lookup result. A
verified/not-found result must come from actual India Post or data.gov.in postal
records, retain the requested PIN and carry an HTTPS source URL under those
official domains. A not-found response omits `postOffices`. An unavailable or
unconfigured provider must return `status: "unavailable"`, not fabricate a match.

The client rejects malformed/mismatched responses, third-party provenance,
missing offices for verified responses and old/invalid check times. Provider
failure/timeouts lead to a manual location-review link. Changing the PIN clears
the result and late responses for previous input are discarded. A real postal
match still requires manual confirmation of transport/pickup arrangements.

The frontend endpoint adapter and fallback are implemented. This task does not
deploy or configure the server function or an authoritative postal data source.
No actual provider lookup is established by the mocked tests.

## Distance disclosure

The existing optional Google Maps distance tool requires sign-in. That condition
is now shown before the address fields and on standalone instances of the tool.
Submitting a pickup enquiry does not require calculating a distance. No new
Google request, key, distance estimate or transport fee is introduced.

## Validation

The schema recovery's targeted run passed 24 tests across five files, including
explicit legacy/canonical selection, no error fallback, preserved amounts/dates,
unknown-grade history and rejection of known-grade reuse. The overall recovery
records 577 tests in 74 files, TypeScript, production build, the 18-public-URL SEO
guard and client credential guard passed. API-boundary tests are mocked. No
production backend migrations were applied. Local production-build mobile browser
QA loaded rates without absent-schema calls/backend HTTP errors and made zero
business writes/provider messages. Publication/live-domain checks remain pending;
earlier implementation checks are separately recorded in the
[release report](SERVICE_WORKSPACE_RELEASE.md).
