# Project rules

- Admin screens reuse the existing authenticated role check and shared controls; never introduce a separate admin login.
- Admin mutations must guard repeated submissions and report notification delivery separately from saved booking status, so service failures never appear as successful messages.
- The public rate hook treats a successful empty query as authoritative; hiding all items must not restore fallback prices.