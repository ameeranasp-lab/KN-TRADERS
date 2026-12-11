// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, it, expect, vi } from "vitest";
import {
  createServiceRequestHandler,
  validateServiceRequest,
  services,
} from "../../supabase/functions/service-request/handler";
import { createTrackingHandler } from "../../supabase/functions/service-request-track/handler";
import { createPinLookupHandler } from "../../supabase/functions/postal-pin-lookup/handler";
import {
  fileExtension,
  createAttachmentHandler,
} from "../../supabase/functions/service-request-attachment/handler";
import type { Runtime } from "../../supabase/functions/_shared/requestRuntime";
const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const env: Record<string, string> = {
  SERVICE_REQUESTS_ENABLED: "true",
  TURNSTILE_SECRET_KEY: "server-only-captcha",
  SUPABASE_URL: "https://database.example",
  SUPABASE_SERVICE_ROLE_KEY: "server-only-key-not-for-browser",
};
const origin = "https://kntraders.com",
  id = "11111111-1111-4111-8111-111111111111",
  reference = "KN-0123456789ABCDEF0123";
const input = (service = "CONTACT") => ({
  requestId: id,
  receiptSecret: "a".repeat(64),
  service,
  language: "ml",
  name: "Test customer",
  phone: "+91 90000 00000",
  email: "",
  consent: true,
  turnstileToken: "captcha-token",
  details: {
    requirement: "Please review this test requirement.",
    ...(service === "PICKUP" || service === "SCRAP_QUOTE"
      ? { location: "Test location", material: "Copper wire" }
      : {}),
    ...(service === "BULK"
      ? {
          location: "Test site",
          inventory: "Steel inventory list",
          grades: "Mixed steel",
          siteAccess: "Gate entry",
          quantity: "10 tonnes",
        }
      : {}),
    ...(service === "LOGISTICS"
      ? { origin: "Test origin", destination: "Test destination" }
      : {}),
    ...(service === "PROPERTY"
      ? { purpose: "BUY", location: "Test location" }
      : {}),
    ...(service === "INTERNATIONAL"
      ? { country: "Test country", destination: "Test destination", requestedService: "SCRAP", timezone: "Asia/Kolkata" }
      : {}),
  },
});
const request = (body: unknown, from = origin) =>
  new Request(`${origin}/api`, {
    method: "POST",
    headers: { origin: from, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const response = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });
const ack = {
  stored: true,
  reference,
  requestId: id,
  createdAt: "2026-11-14T12:00:00Z",
  replayed: false,
};
const makeDeps = (fetch = vi.fn()): Runtime => ({
  env: (key) => env[key],
  fetch: fetch as typeof globalThis.fetch,
  digest: async (value) => hash(value),
});
describe("anonymous durable intake edge contract", () => {
  it.each(services)(
    "%s verifies then saves using the atomic RPC",
    async (service) => {
      const fetch = vi
        .fn()
        .mockResolvedValueOnce(
          response({
            success: true,
            hostname: "kntraders.com",
            action: "service_request",
          }),
        )
        .mockResolvedValueOnce(response(ack));
      const result = await createServiceRequestHandler(makeDeps(fetch))(
        request(input(service)),
      );
      expect(result.status).toBe(200);
      expect(await result.json()).toEqual(ack);
      expect(fetch.mock.calls[0][0]).toContain("siteverify");
      expect(fetch.mock.calls[1][0]).toContain("/rpc/submit_service_request");
      const body = JSON.parse(fetch.mock.calls[1][1].body);
      expect(body.p_secret_hash).toBe(hash("a".repeat(64)));
      expect(body.p_payload.language).toBe("ml");
      expect(body.p_payload.service).toBe(service);
      expect(body.p_payload).not.toHaveProperty("receiptSecret");
      expect(body.p_payload).not.toHaveProperty("turnstileToken");
    },
  );
  it("rejects unconfigured, wrong-origin, missing verification and cross-action tokens before any save", async () => {
    const fetch = vi.fn();
    const deps = makeDeps(fetch);
    deps.env = (key) =>
      key === "SERVICE_REQUESTS_ENABLED" ? "false" : env[key];
    expect(
      (await createServiceRequestHandler(deps)(request(input()))).status,
    ).toBe(503);
    expect(fetch).not.toHaveBeenCalled();
    expect(
      (
        await createServiceRequestHandler(makeDeps(fetch))(
          request(input(), "https://attacker.example"),
        )
      ).status,
    ).toBe(403);
    expect(
      (
        await createServiceRequestHandler(makeDeps(fetch))(
          request({ ...input(), turnstileToken: "" }),
        )
      ).status,
    ).toBe(400);
    fetch.mockResolvedValue(
      response({ success: true, hostname: "kntraders.com", action: "contact" }),
    );
    expect(
      (await createServiceRequestHandler(makeDeps(fetch))(request(input())))
        .status,
    ).toBe(400);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it.each([
    ["rate_limit", 429],
    ["request_conflict", 409],
    ["database_unavailable", 502],
  ])("returns %s without issuing a fake reference", async (message, status) => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        response({
          success: true,
          hostname: "kntraders.com",
          action: "service_request",
        }),
      )
      .mockResolvedValueOnce(response({ message }, 400));
    const result = await createServiceRequestHandler(makeDeps(fetch))(
      request(input()),
    );
    expect(result.status).toBe(status);
    expect(await result.json()).not.toHaveProperty("reference");
  });
  it("rejects oversized streams, unknown details, invalid property intent and invalid dates", async () => {
    const fetch = vi.fn();
    const handler = createServiceRequestHandler(makeDeps(fetch));
    expect(
      (await handler(request({ ...input(), extra: "x".repeat(25000) }))).status,
    ).toBe(413);
    expect(fetch).not.toHaveBeenCalled();
    expect(
      validateServiceRequest({
        ...input(),
        details: {
          requirement: "Valid requirement text",
          internal_note: "Forbidden",
        },
      }),
    ).toBeNull();
    expect(
      validateServiceRequest({
        ...input("PROPERTY"),
        details: { ...input("PROPERTY").details, purpose: "UNKNOWN" },
      }),
    ).toBeNull();
    expect(
      validateServiceRequest({
        ...input("PICKUP"),
        details: { ...input("PICKUP").details, date: "2030-02-31" },
      }),
    ).toBeNull();
  });
});
describe("private tracking and official PIN lookup", () => {
  it("requires a full secret and POST body; wrong secrets return no record", async () => {
    const fetch = vi.fn().mockResolvedValue(response(null));
    const handler = createTrackingHandler(makeDeps(fetch));
    expect(
      (await handler(request({ reference, secret: "short" }))).status,
    ).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
    const result = await handler(
      request({ reference, secret: "b".repeat(64) }),
    );
    expect(result.status).toBe(404);
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body.p_secret_hash).toBe(hash("b".repeat(64)));
    expect(fetch.mock.calls[0][0]).not.toContain(reference);
  });
  it("fails to manual review without a configured official dataset; existence never implies coverage", async () => {
    const fetch = vi.fn();
    const result = await createPinLookupHandler(makeDeps(fetch))(
      request({ pin: "999999" }),
    );
    expect(await result.json()).toMatchObject({
      pin: "999999",
      status: "unavailable",
      postOffices: [],
    });
    expect(fetch).not.toHaveBeenCalled();
  });
  it("uses only the configured data.gov.in API and exact returned PIN fields", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(
        response({
          records: [
            {
              pincode: "679303",
              officename: "Pattambi",
              district: "Palakkad",
              statename: "Kerala",
            },
          ],
        }),
      );
    const deps = makeDeps(fetch);
    deps.env = (key) =>
      ({
        INDIA_POST_DATA_GOV_RESOURCE_ID: id,
        DATA_GOV_API_KEY: "official-api-key",
      })[key] || env[key];
    const result = await createPinLookupHandler(deps)(
      request({ pin: "679303" }),
    );
    const data = await result.json();
    expect(data).toMatchObject({ status: "verified", pin: "679303" });
    expect(fetch.mock.calls[0][0]).toContain(
      "https://api.data.gov.in/resource/",
    );
    expect(data).not.toHaveProperty("serviceable");
  });
});
describe("private attachment boundary", () => {
  it("checks magic bytes and rejects SVG/HTML masquerading as photos or inventory", () => {
    const bytes = (text: string) => new TextEncoder().encode(text);
    expect(
      fileExtension(bytes("<svg onload=alert(1)>"), "image/png", "photo"),
    ).toBeNull();
    expect(
      fileExtension(bytes("<html>bad</html>"), "text/csv", "inventory"),
    ).toBeNull();
    expect(
      fileExtension(bytes("%PDF-1.7 fixture"), "application/pdf", "inventory"),
    ).toBe("pdf");
    expect(
      fileExtension(
        bytes("material,quantity\nSteel,10"),
        "text/csv",
        "inventory",
      ),
    ).toBe("csv");
  });
  it("does not touch storage for invalid receipt proof", async () => {
    const fetch = vi.fn();
    const form = new FormData();
    form.set("reference", reference);
    form.set("secret", "wrong");
    form.set("uploadId", id);
    form.set("kind", "inventory");
    form.set(
      "file",
      new File(["material,quantity\nSteel,10"], "inventory.csv", {
        type: "text/csv",
      }),
    );
    const result = await createAttachmentHandler(makeDeps(fetch))(
      new Request(origin, { method: "POST", headers: { origin }, body: form }),
    );
    expect(result.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
});


describe('prompt durable alert wakeup after saving', () => {
  it.each([false, true])('only wakes for a newly stored request, replayed=%s', async replayed => {
    const tasks: Promise<unknown>[] = [];
    const fetch = vi.fn().mockResolvedValueOnce(response({ success: true, hostname: 'kntraders.com', action: 'service_request' })).mockResolvedValueOnce(response({ ...ack, replayed })).mockResolvedValueOnce(response({ processed: 1 }));
    const deps = makeDeps(fetch);
    const previousEnv = deps.env;
    deps.env = key => key === 'REQUEST_PUSH_ENABLED' ? 'true' : key === 'REQUEST_ALERT_WORKER_SECRET' ? 's'.repeat(40) : previousEnv(key);
    deps.waitUntil = task => { tasks.push(task); };
    const result = await createServiceRequestHandler(deps)(request(input('PICKUP')));
    expect(result.status).toBe(200);
    await Promise.all(tasks);
    expect(tasks.length).toBe(replayed ? 0 : 1);
    if (!replayed) {
      expect(fetch.mock.calls[2][0]).toBe('https://database.example/functions/v1/request-alert-worker');
      expect(fetch.mock.calls[2][1].headers.Authorization).toBe('Bearer ' + 's'.repeat(40));
      expect(fetch.mock.calls[2][1].body).toBe('{}');
    }
  });
  it('keeps a saved receipt successful when alert delivery is unavailable', async () => {
    const tasks: Promise<unknown>[] = [];
    const fetch = vi.fn().mockResolvedValueOnce(response({ success: true, hostname: 'kntraders.com', action: 'service_request' })).mockResolvedValueOnce(response(ack)).mockRejectedValueOnce(new Error('worker unavailable'));
    const deps = makeDeps(fetch), previousEnv = deps.env;
    deps.env = key => key === 'REQUEST_PUSH_ENABLED' ? 'true' : key === 'REQUEST_ALERT_WORKER_SECRET' ? 's'.repeat(40) : previousEnv(key);
    deps.waitUntil = task => { tasks.push(task); };
    const result = await createServiceRequestHandler(deps)(request(input('PICKUP')));
    await Promise.all(tasks);
    expect(await result.json()).toEqual(ack);
  });
});
