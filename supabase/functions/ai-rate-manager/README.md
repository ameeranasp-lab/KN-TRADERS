# Market-fed scrap rates

The rate manager reads INR scrap resale observations from an approved market
data provider. It matches material, grade, and unit against the active buying
catalogue. The buying rate is calculated from the observed resale price and
the configured target margin. The AI gateway can summarize the evidence for
staff review when `LOVABLE_API_KEY` is configured.

## Configure the feed

Set `SCRAP_MARKET_FEED_URL` in the Edge Functions secrets. Use a stable HTTPS
endpoint. If it requires bearer authentication, store the token separately as
`SCRAP_MARKET_FEED_TOKEN`. The endpoint returns a JSON object with
`currency: "INR"` and a `rates` array. Each entry has:

| Field | Format |
| --- | --- |
| `material` | Catalogue material name |
| `grade` | Catalogue grade, or an empty string for an ungraded record |
| `unit` | `kg`, `tonne`, or `piece` |
| `marketRate` | Positive INR resale price per stated unit |
| `observedAt` | UTC ISO 8601 date and time of the observation |

The feed must contain one observation per material, grade, and unit. The
manager accepts observations less than one hour old and flags moves over
20 percent for review in the manual rates editor.

## Run and schedule

Review the production migration history before applying
`20261208140000_sourced_scrap_rate_refresh.sql`. The migration works with the
legacy and grade-aware rates schemas. Deploy `ai-rate-manager` and
`ai-price-chat` to the existing Supabase project. Run **Check market feed**
from the admin rate manager and review a sourced suggestion before enabling
automatic publication.

Schedule a recurring HTTPS POST to the deployed `ai-rate-manager` function
with JSON body `{"action":"run"}` at the provider's update cadence. Supabase Cron
can send this request using the project's service-role bearer from Vault.
Scheduled runs use the saved margin and obey the admin's **Publish sourced
rates automatically** switch. The public app refreshes on database changes
and polls once a minute while visible.
