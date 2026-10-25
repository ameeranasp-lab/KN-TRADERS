# Project rules

- Admin screens reuse the existing authenticated role check and shared controls; never introduce a separate admin login.
- Admin mutations must guard repeated submissions and report notification delivery separately from saved booking status, so service failures never appear as successful messages.
- The public rate hook treats a successful empty query as authoritative; hiding all items must not restore fallback prices.
- Edge functions using a service client must authorize a verified user's admin role with an explicit user_roles query; the self-only is_admin RPC requires auth.uid and cannot validate a service-client request.