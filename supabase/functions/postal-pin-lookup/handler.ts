import {
  boundedJson,
  cors,
  object,
  reply,
  requestOrigin,
  type Runtime,
} from "../_shared/requestRuntime.ts";
/** Configured official Department of Posts/data.gov.in API only. PIN existence is not serviceability. */
export function createPinLookupHandler(deps: Runtime) {
  return async (req: Request) => {
    const origin = requestOrigin(deps, req),
      headers = cors(origin || "null"),
      send = (body: unknown, status = 200) => reply(headers, body, status);
    if (!origin) return send({ error: "origin_not_allowed" }, 403);
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (req.method !== "POST")
      return send({ error: "method_not_allowed" }, 405);
    try {
      const raw = await boundedJson(req, 1000);
      if (
        !object(raw) ||
        typeof raw.pin !== "string" ||
        !/^[1-9]\d{5}$/.test(raw.pin)
      )
        return send({ error: "invalid_pin" }, 400);
      const fallback = {
        status: "unavailable",
        pin: raw.pin,
        postOffices: [],
        sourceUrl:
          "https://data.gov.in/catalog/all-india-pincode-directory-through-webservice",
        checkedAt: new Date().toISOString(),
      };
      const resource = deps.env("INDIA_POST_DATA_GOV_RESOURCE_ID"),
        key = deps.env("DATA_GOV_API_KEY");
      if (!resource || !key || !/^[a-f\d-]{36}$/.test(resource))
        return send(fallback);
      const url = new URL(`https://api.data.gov.in/resource/${resource}`);
      url.searchParams.set("api-key", key);
      url.searchParams.set("format", "json");
      url.searchParams.set("filters[pincode]", raw.pin);
      url.searchParams.set("limit", "50");
      const response = await deps.fetch(url.toString(), {
        signal: AbortSignal.timeout(8000),
      });
      const result = await response.json();
      if (
        !response.ok ||
        !Array.isArray(result.records) ||
        result.status === "error" ||
        result.message === "API key not valid"
      )
        return send(fallback);
      const records = result.records as Record<string, unknown>[];
      // An empty/unrecognised response cannot establish that a PIN is absent.
      const postOffices = records
        .filter(
          (row) =>
            String(row.pincode) === raw.pin &&
            typeof row.officename === "string" &&
            typeof row.district === "string" &&
            typeof row.statename === "string",
        )
        .map((row) => ({
          name: row.officename,
          district: row.district,
          state: row.statename,
        }));
      if (!postOffices.length) return send(fallback);
      return send({ ...fallback, status: "verified", postOffices });
    } catch {
      return send({
        status: "unavailable",
        postOffices: [],
        checkedAt: new Date().toISOString(),
      });
    }
  };
}
