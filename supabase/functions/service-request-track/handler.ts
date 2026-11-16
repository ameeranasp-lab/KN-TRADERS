import {
  boundedJson,
  cors,
  object,
  referencePattern,
  reply,
  requestOrigin,
  rpc,
  secretPattern,
  type Runtime,
} from "../_shared/requestRuntime.ts";
export function createTrackingHandler(deps: Runtime) {
  return async (req: Request): Promise<Response> => {
    const origin = requestOrigin(deps, req),
      headers = cors(origin || "null"),
      send = (body: unknown, status = 200) => reply(headers, body, status);
    if (!origin) return send({ error: "origin_not_allowed" }, 403);
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (req.method !== "POST")
      return send({ error: "method_not_allowed" }, 405);
    if (
      deps.env("SERVICE_REQUESTS_ENABLED") !== "true" ||
      !deps.env("SUPABASE_URL") ||
      !deps.env("SUPABASE_SERVICE_ROLE_KEY")
    )
      return send({ error: "not_configured" }, 503);
    try {
      const raw = await boundedJson(req, 2000);
      if (
        !object(raw) ||
        typeof raw.reference !== "string" ||
        !referencePattern.test(raw.reference) ||
        typeof raw.secret !== "string" ||
        !secretPattern.test(raw.secret)
      )
        return send({ error: "invalid_tracking_link" }, 400);
      const response = await rpc(deps, "track_service_request", {
        p_origin: origin,
        p_reference: raw.reference,
        p_secret_hash: await deps.digest(raw.secret),
      });
      const result = await response.json();
      if (!response.ok) return send({ error: "tracking_unavailable" }, 502);
      if (!result) return send({ error: "invalid_tracking_link" }, 404);
      return send(result);
    } catch {
      return send({ error: "tracking_unavailable" }, 502);
    }
  };
}
