import {
  boundedJson,
  cors,
  idPattern,
  object,
  reply,
  requestOrigin,
  rpc,
  secretPattern,
  text,
  type Runtime,
} from "../_shared/requestRuntime.ts";
export const services = [
  "CONTACT",
  "SCRAP_QUOTE",
  "PICKUP",
  "BULK",
  "LOGISTICS",
  "PROPERTY",
  "INTERNATIONAL",
] as const;
const fields: Record<string, Record<string, [number, number]>> = {
  CONTACT: {},
  SCRAP_QUOTE: { location: [2, 300], material: [2, 1000] },
  PICKUP: { location: [2, 300], material: [2, 1000] },
  BULK: {
    location: [2, 300],
    inventory: [10, 3000],
    grades: [2, 1000],
    siteAccess: [2, 1000],
    quantity: [1, 120],
  },
  LOGISTICS: { origin: [2, 300], destination: [2, 300] },
  PROPERTY: { location: [2, 300], purpose: [2, 300] },
  INTERNATIONAL: { country: [2, 120], requestedService: [3, 9] },
};
const optional: Record<string, [number, number]> = {
  company: [0, 160],
  quantity: [0, 120],
  date: [0, 10],
  budget: [0, 120],
  material: [0, 1000],
  pincode: [0, 6],
  timezone: [0, 100],
  destination: [0, 300],
  catalogItems: [0, 12000],
};
export function validateServiceRequest(raw: unknown) {
  if (
    !object(raw) ||
    !text(raw.service, 1, 30) ||
    !services.includes(raw.service as (typeof services)[number]) ||
    !text(raw.requestId, 36, 36) ||
    !idPattern.test(raw.requestId) ||
    !text(raw.receiptSecret, 64, 64) ||
    !secretPattern.test(raw.receiptSecret) ||
    !["en", "ml", "hi"].includes(String(raw.language)) ||
    raw.consent !== true ||
    !text(raw.name, 2, 100) ||
    !text(raw.phone, 7, 30) ||
    !/^\+?[\d ()-]+$/.test(raw.phone) ||
    raw.phone.replace(/\D/g, "").length < 7 ||
    !text(raw.email ?? "", 0, 254) ||
    (raw.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(raw.email))) ||
    !text(raw.turnstileToken, 1, 2048) ||
    !object(raw.details)
  )
    return null;
  const allowed: Record<string, [number, number]> = {
    requirement: [10, 4000] as [number, number],
    ...optional,
    ...fields[raw.service],
  };
  const details: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw.details)) {
    const range = allowed[key];
    if (!range || !text(value, range[0], range[1])) return null;
    details[key] = value.trim();
  }
  if (
    !details.requirement ||
    Object.keys(fields[raw.service]).some((key) => !details[key])
  )
    return null;
  if (details.catalogItems) {
    if (!["PICKUP", "SCRAP_QUOTE", "BULK"].includes(raw.service)) return null;
    try {
      const rows = JSON.parse(details.catalogItems);
      if (!Array.isArray(rows) || rows.length > 100 || !rows.length)
        return null;
      const ids = new Set<string>();
      for (const row of rows) {
        if (
          !object(row) ||
          typeof row.rateId !== "string" ||
          !idPattern.test(row.rateId) ||
          ids.has(row.rateId) ||
          typeof row.quantity !== "string" ||
          !/^\d+(?:\.\d+)?$/.test(row.quantity) ||
          !Number.isFinite(Number(row.quantity)) ||
          Number(row.quantity) <= 0 ||
          Number(row.quantity) > 1_000_000
        )
          return null;
        ids.add(row.rateId);
      }
      details.catalogItems = JSON.stringify(
        rows.map((row) => ({ rateId: row.rateId, quantity: row.quantity })),
      );
    } catch {
      return null;
    }
  }
  if (
    raw.service === "PROPERTY" &&
    !["BUY", "SELL", "RENT", "LET"].includes(details.purpose)
  )
    return null;
  if (raw.service === "INTERNATIONAL" && !["SCRAP", "LOGISTICS", "PROPERTY", "OTHER"].includes(details.requestedService)) return null;
  if (details.timezone) { try { new Intl.DateTimeFormat("en", { timeZone: details.timezone }); } catch { return null; } }
  if (details.pincode && !/^[1-9]\d{5}$/.test(details.pincode)) return null; // Format only; no coverage claim.
  if (details.date) {
    const date = new Date(details.date + "T12:00:00Z");
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(details.date) ||
      !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== details.date ||
      details.date < today
    )
      return null;
  }
  return {
    requestId: raw.requestId,
    receiptSecret: raw.receiptSecret,
    turnstileToken: raw.turnstileToken,
    payload: {
      service: raw.service,
      language: raw.language,
      name: raw.name.trim(),
      phone: raw.phone.trim(),
      email: String(raw.email ?? "").trim(),
      consent: true,
      details,
    },
  };
}
export function createServiceRequestHandler(deps: Runtime) {
  return async (req: Request): Promise<Response> => {
    const origin = requestOrigin(deps, req),
      headers = cors(origin || "null");
    const send = (body: unknown, status = 200) => reply(headers, body, status);
    if (!origin) return send({ error: "origin_not_allowed" }, 403);
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (req.method !== "POST")
      return send({ error: "method_not_allowed" }, 405);
    if (
      deps.env("SERVICE_REQUESTS_ENABLED") !== "true" ||
      !deps.env("TURNSTILE_SECRET_KEY") ||
      !deps.env("SUPABASE_URL") ||
      !deps.env("SUPABASE_SERVICE_ROLE_KEY")
    )
      return send({ error: "not_configured" }, 503);
    try {
      const input = validateServiceRequest(await boundedJson(req));
      if (!input) return send({ error: "invalid_input" }, 400);
      const verify = await deps.fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          signal: AbortSignal.timeout(10000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            secret: deps.env("TURNSTILE_SECRET_KEY"),
            response: input.turnstileToken,
          }),
        },
      );
      const captcha = await verify.json();
      if (
        !verify.ok ||
        !captcha.success ||
        captcha.hostname !== new URL(origin).hostname ||
        captcha.action !== "service_request"
      )
        return send({ error: "verification_failed" }, 400);
      const stored = await rpc(deps, "submit_service_request", {
        p_origin: origin,
        p_request_key: input.requestId,
        p_payload: input.payload,
        p_secret_hash: await deps.digest(input.receiptSecret),
        p_sender_hash: await deps.digest(
          `${deps.env("SUPABASE_SERVICE_ROLE_KEY")}:${input.payload.phone.replace(/\D/g, "")}`,
        ),
      });
      const result = await stored.json();
      if (!stored.ok) {
        if (result.message === "booking_closed") return send({ error: "booking_closed" }, 409);
        if (result.message === "request_conflict")
          return send({ error: "request_conflict" }, 409);
        if (result.message === "rate_limit")
          return send({ error: "rate_limit" }, 429);
        return send({ error: "save_unconfirmed" }, 502);
      }
      if (
        result.stored !== true ||
        result.requestId !== input.requestId ||
        typeof result.reference !== "string" ||
        !/^KN-[A-F0-9]{20}$/.test(result.reference) ||
        !Number.isFinite(Date.parse(result.createdAt))
      )
        return send({ error: "save_unconfirmed" }, 502);
      // The durable job is created in the save transaction. Wake its worker now;
      // the existing scheduled worker remains responsible for missed wakeups/retries.
      if (result.replayed !== true && deps.env("REQUEST_PUSH_ENABLED") === "true" && deps.waitUntil) {
        const workerSecret = deps.env("REQUEST_ALERT_WORKER_SECRET");
        if (workerSecret && workerSecret.length >= 32) {
          const task = Promise.resolve().then(() => deps.fetch(`${deps.env("SUPABASE_URL")}/functions/v1/request-alert-worker`, {
            method: "POST",
            signal: AbortSignal.timeout(10000),
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${workerSecret}` },
            body: "{}",
          })).then(async response => { await response.body?.cancel(); }).catch(() => undefined);
          try { deps.waitUntil(task); } catch { /* The durable retry job remains saved. */ }
        }
      }
      return send(result);
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      return code === "too_large"
        ? send({ error: "too_large" }, 413)
        : error instanceof SyntaxError || code === "invalid_body"
          ? send({ error: "invalid_input" }, 400)
          : send({ error: "save_unconfirmed" }, 502);
    }
  };
}

