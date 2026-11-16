# Admin and rates compatibility recovery

## Current status

The public frontend from main revision `db8617b` is live on kntraders.com. The
workspace upgrade's backend migrations have **not** been applied: production
still lacks the new workspace tables, grade/expiry columns and publication
history table. New website submissions remain disabled.

The compatibility recovery is implemented on `fix/admin-access-rollout` and is
pending publication. Local production-build mobile browser QA passed against
the real backend: five administrator tabs and loaded rates, no nonexistent-schema
calls or backend HTTP errors, zero business writes/provider messages, and the
verification session signed out. Live-domain recovery checks remain pending;
these local results do not claim that the published site has already recovered.

## Required recovery configuration

Keep these switches false until their actual schema rollout is complete:

| Configuration | Recovery value | Selected behavior |
| --- | --- | --- |
| Frontend `VITE_WORKSPACE_ADMIN_ENABLED` | `false` | Existing administrator access and legacy booking/rate controls |
| Frontend `VITE_GRADE_RATE_PUBLICATIONS_ENABLED` | `false` | Existing rate columns and genuine legacy history |
| Server `GRADE_RATE_PUBLICATIONS_ENABLED` | `false` | Existing rate columns for MCP reads |

The browser flags are build-time configuration and require a rebuild/publication
to change deployed behavior. The server flag is configured separately. Missing
flags default to legacy compatibility; only the exact value `true` opts into the
new schema. A failed query never silently switches data sources.

Keep `VITE_SERVICE_REQUESTS_ENABLED=false` and `SERVICE_REQUESTS_ENABLED=false`.
Notification and reference-code tracking activation gates also remain false.
The [configuration example](../config/service-workspaces.env.example) is the
configuration reference; it is not proof that a backend has been deployed.

## Data behavior and cutover

Legacy compatibility preserves recorded rate amounts, units, identifiers and
dates. It does not invent grades or refresh stale records. Existing freshness
checks still require a current quote for stale, undated or future-dated prices.
Legacy history stays ungraded and unbound to publication IDs; the chart may use
it only for one uniquely matching, still-ungraded material/unit. Canonical
publication matching remains strict when explicitly enabled.

Publish the reviewed recovery frontend with these gates false, then verify the
existing administrator view and public rate catalog on the live domain. Confirm
that missing new tables are not queried, stale rates remain quote-only and
disabled submissions do not claim a saved request. Local production-build checks
have passed; record public-domain results separately after publication.

Later, apply and verify the appropriate migrations before enabling new paths:

1. Enable workspace administration only after the workspace/membership migration
   and actual administrator membership checks pass.
2. Enable browser/server grade-publication switches only after the grade/expiry
   migration and its read/publication checks pass. Existing amounts/dates must
   remain intact; historical observations must not be invented.
3. Activate new submissions, private attachments, tracking and notifications only
   after their required migrations, deployed endpoints and configuration have
   been verified. Keep intake disabled during an incomplete cutover.

See [SERVICE_WORKSPACE_RELEASE.md](SERVICE_WORKSPACE_RELEASE.md) for the staged
implementation and [RATES_AND_POSTAL_CHECKS.md](RATES_AND_POSTAL_CHECKS.md) for the
rate/history contract. Recovery does not require applying migrations or editing
price records merely to restore the existing schema path.

## Verification recorded for this recovery

- Full automated suite: **577 tests in 74 files passed**.
- TypeScript checks, production build, **18-public-URL SEO guard** and client
  credential guard passed.
- Local production-build mobile browser QA against the real backend: **passed**;
  five administrator tabs, loaded rates, no absent-schema calls/backend HTTP
  errors, zero business writes/provider messages, verification session signed out.
- Publication and live-domain recovery: **pending**.
- Production backend migrations for this upgrade: **none applied**.

Automated provider tests use mocks or isolated fixtures. No live submission,
notification delivery or schema activation is established by these results.
