// @vitest-environment node
import { createHash, createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { createReferenceTrackingOtpHandler } from "../../supabase/functions/request-tracking-otp/handler";

const origin = "https://kntraders.com";
const workspace = "11111111-1111-4111-8111-111111111111";
const challenge = "22222222-2222-4222-8222-222222222222";
const reference = "KN-0123456789ABCDEF0123";
const secret = "server-only-tracking-secret-at-least-32-characters";
const safe = {
  reference,
  service: "LOGISTICS",
  status: "quoted",
  createdAt: "2026-11-15T00:00:00Z",
  updatedAt: "2026-11-15T00:00:00Z",
  history: [],
  quotes: [],
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });
const request = (body: unknown, requestOrigin = origin) =>
  new Request(origin + "/functions/v1/request-tracking-otp", {
    method: "POST",
    headers: { origin: requestOrigin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const sendBody = {
  action: "send",
  reference,
  method: "email",
  turnstileToken: "test-captcha-token",
};

function setup() {
  const env: Record<string, string> = {
    REQUEST_TRACKING_OTP_ENABLED: "true",
    TRACKING_OTP_SECRET: secret,
    SUPABASE_URL: "https://db.example",
    SUPABASE_SERVICE_ROLE_KEY: "server-role",
    TURNSTILE_SECRET_KEY: "server-captcha",
    RESEND_API_KEY: "server-resend",
    TRACKING_FROM_EMAIL: "KN TRADERS <tracking@verified.example>",
    TWILIO_ACCOUNT_SID: "AC" + "a".repeat(32),
    TWILIO_AUTH_TOKEN: "server-twilio",
    TWILIO_MESSAGING_SERVICE_SID: "MG" + "b".repeat(32),
  };
  const state = {
    exists: true,
    method: "email",
    reservation: true,
    destination: "stored-contact@example.test",
    captcha: {
      success: true,
      hostname: "kntraders.com",
      action: "request_tracking",
    },
    providerAccepted: true,
    providerReceipt: true,
    finishAccepted: true,
    verified: true,
  };
  const tasks: Promise<void>[] = [];
  const fetch = vi.fn(async (url: string, options?: RequestInit) => {
    if (url.includes("siteverify")) return json(state.captcha);
    if (url.endsWith("/reference_tracking_otp_context")) {
      return json(
        state.exists ? { workspaceId: workspace, method: state.method } : null,
      );
    }
    if (url.endsWith("/begin_reference_tracking_otp")) {
      return json(
        state.reservation
          ? { destination: state.destination, method: state.method }
          : null,
      );
    }
    if (url.endsWith("/finish_reference_tracking_otp")) {
      const input = JSON.parse(String(options?.body));
      return json(input.p_accepted ? state.finishAccepted : true);
    }
    if (url.endsWith("/verify_reference_tracking_otp")) {
      return json(state.verified ? safe : null);
    }
    if (url.includes("api.resend.com")) {
      return json(
        state.providerReceipt ? { id: "provider-accepted-id" } : {},
        state.providerAccepted ? 200 : 503,
      );
    }
    if (url.includes("api.twilio.com")) {
      return json({
        sid: "SM" + "c".repeat(32),
        status: state.providerReceipt ? "queued" : "failed",
      }, state.providerAccepted ? 201 : 503);
    }
    throw new Error("Unexpected test URL");
  });
  const handler = createReferenceTrackingOtpHandler({
    env: (key) => env[key],
    fetch: fetch as typeof globalThis.fetch,
    digest: async (value) => createHash("sha256").update(value).digest("hex"),
    waitUntil: (task) => {
      tasks.push(task);
    },
  });
  const rpcBody = (suffix: string) => {
    const call = fetch.mock.calls.find(([url]) => url.endsWith(suffix));
    return call ? JSON.parse(String(call[1]?.body)) : null;
  };
  return {
    env,
    state,
    tasks,
    fetch,
    handler,
    rpcBody,
    flush: () => Promise.all(tasks),
  };
}

describe("reference and saved-contact tracking verification", () => {
  it("fails closed before lookup or delivery when disabled, unconfigured, or called from another origin", async () => {
    const test = setup();
    delete test.env.REQUEST_TRACKING_OTP_ENABLED;
    expect((await test.handler(request(sendBody))).status).toBe(503);
    test.env.REQUEST_TRACKING_OTP_ENABLED = "true";
    test.env.TRACKING_OTP_SECRET = "short";
    expect((await test.handler(request(sendBody))).status).toBe(503);
    test.env.TRACKING_OTP_SECRET = secret;
    expect(
      (await test.handler(request(sendBody, "https://attacker.example")))
        .status,
    ).toBe(403);
    expect(test.fetch).not.toHaveBeenCalled();
  });

  it("checks CAPTCHA hostname and request_tracking action before scheduling work", async () => {
    const test = setup();
    test.state.captcha.action = "tracking_otp";
    expect((await test.handler(request(sendBody))).status).toBe(400);
    test.state.captcha.action = "request_tracking";
    test.state.captcha.hostname = "attacker.example";
    expect((await test.handler(request(sendBody))).status).toBe(400);
    expect(test.tasks).toHaveLength(0);
    expect(test.fetch.mock.calls.every(([url]) => url.includes("siteverify")))
      .toBe(true);
  });

  it("returns the same accepted response shape for unknown references, absent contacts, quota denials and provider failure", async () => {
    for (
      const reason of [
        "known",
        "unknown",
        "missing-contact-or-quota",
        "provider-failure",
      ] as const
    ) {
      const test = setup();
      if (reason === "unknown") test.state.exists = false;
      if (reason === "missing-contact-or-quota") test.state.reservation = false;
      if (reason === "provider-failure") test.state.providerAccepted = false;
      const response = await test.handler(request(sendBody));
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(Object.keys(body).sort()).toEqual(["accepted", "challengeId"]);
      expect(body.accepted).toBe(true);
      expect(body.challengeId).toMatch(/^[a-f0-9-]{36}$/);
      await test.flush();
      if (reason === "unknown" || reason === "missing-contact-or-quota") {
        expect(
          test.fetch.mock.calls.some(([url]) => url.includes("api.resend.com")),
        ).toBe(false);
      }
      if (reason === "provider-failure") {
        expect(test.rpcBody("/finish_reference_tracking_otp").p_accepted).toBe(
          false,
        );
      }
    }
  });

  it("does not wait for contact lookup before returning its uniform send acknowledgement", async () => {
    const test = setup();
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const original = test.fetch.getMockImplementation()!;
    test.fetch.mockImplementation(async (url, options) => {
      if (url.endsWith("/reference_tracking_otp_context")) await pending;
      return original(url, options);
    });
    const response = await test.handler(request(sendBody));
    expect(response.status).toBe(200);
    expect(test.tasks).toHaveLength(1);
    expect(
      test.fetch.mock.calls.some(([url]) => url.includes("api.resend.com")),
    ).toBe(false);
    release();
    await test.flush();
  });

  it("delivers only to the canonical stored email and stores a fully bound HMAC instead of the code", async () => {
    const test = setup();
    const response = await test.handler(
      request({
        ...sendBody,
        email: "attacker@example.test",
        destination: "attacker@example.test",
        workspaceId: challenge,
      }),
    );
    const body = await response.json();
    await test.flush();
    const provider = test.fetch.mock.calls.find(([url]) =>
      url.includes("api.resend.com")
    )!;
    const payload = JSON.parse(String(provider[1]?.body));
    expect(payload.to).toEqual(["stored-contact@example.test"]);
    const code = payload.text.match(/code is ([0-9]{6})/)[1];
    const expected = createHmac("sha256", secret).update(
      JSON.stringify([
        "reference-tracking-otp:v1",
        origin,
        workspace,
        reference,
        body.challengeId,
        "email",
        code,
      ]),
    ).digest("hex");
    expect(test.rpcBody("/begin_reference_tracking_otp")).toEqual({
      p_origin: origin,
      p_reference: reference,
      p_workspace: workspace,
      p_challenge: body.challengeId,
      p_method: "email",
      p_code_hash: expected,
    });
    expect(JSON.stringify(body)).not.toContain(code);
    expect(JSON.stringify(test.rpcBody("/begin_reference_tracking_otp"))).not
      .toContain("attacker");
    expect(provider[1]?.headers).toMatchObject({
      "Idempotency-Key": `reference-tracking-${body.challengeId}`,
    });
    expect(test.rpcBody("/finish_reference_tracking_otp").p_accepted).toBe(
      true,
    );
  });

  it("treats provider acceptance as separate from delivery and invalidates an uncertain acceptance write", async () => {
    const test = setup();
    test.state.finishAccepted = false;
    expect((await test.handler(request(sendBody))).status).toBe(200);
    await test.flush();
    const finishes = test.fetch.mock.calls.filter(([url]) =>
      url.endsWith("/finish_reference_tracking_otp")
    ).map(([, options]) => JSON.parse(String(options?.body)).p_accepted);
    expect(finishes).toEqual([true, false]);
  });

  it("rejects unconfirmed provider receipts and never exposes the delivery outcome to the send caller", async () => {
    const test = setup();
    test.state.providerReceipt = false;
    expect(await (await test.handler(request(sendBody))).json()).toMatchObject({
      accepted: true,
    });
    await test.flush();
    expect(test.rpcBody("/finish_reference_tracking_otp").p_accepted).toBe(
      false,
    );
  });

  it("uses the saved E.164 SMS number and requires an accepted Twilio receipt", async () => {
    const test = setup();
    test.state.method = "sms";
    test.state.destination = "+919999999999";
    await test.handler(
      request({ ...sendBody, method: "sms", phone: "+12025550100" }),
    );
    await test.flush();
    const provider = test.fetch.mock.calls.find(([url]) =>
      url.includes("api.twilio.com")
    )!;
    expect(new URLSearchParams(String(provider[1]?.body)).get("To")).toBe(
      "+919999999999",
    );
    expect(test.rpcBody("/finish_reference_tracking_otp").p_accepted).toBe(
      true,
    );
  });

  it("fails closed for missing optional SMS setup or an unverified default email sender", async () => {
    const test = setup();
    delete test.env.TWILIO_AUTH_TOKEN;
    expect((await test.handler(request({ ...sendBody, method: "sms" }))).status)
      .toBe(503);
    test.env.TRACKING_FROM_EMAIL = "KN TRADERS <onboarding@resend.dev>";
    expect((await test.handler(request(sendBody))).status).toBe(503);
    expect(test.fetch).not.toHaveBeenCalled();
  });

  it.each([
    { language: "en", word: "tracking code" },
    { language: "hi", word: "ट्रैकिंग कोड" },
    { language: "ml", word: "ട്രാക്കിംഗ് കോഡ്" },
  ])(
    "localizes email and SMS in $language while keeping the code in Latin digits",
    async ({ language, word }) => {
      for (const method of ["email", "sms"]) {
        const test = setup();
        test.state.method = method;
        test.state.destination = method === "email"
          ? "stored-contact@example.test"
          : "+919999999999";
        await test.handler(request({ ...sendBody, method, language }));
        await test.flush();
        const provider = test.fetch.mock.calls.find(([url]) =>
          url.includes(method === "email" ? "api.resend.com" : "api.twilio.com")
        )!;
        const payload = method === "email"
          ? JSON.parse(String(provider[1]?.body))
          : null;
        const content = payload
          ? payload.text
          : new URLSearchParams(String(provider[1]?.body)).get("Body");
        expect(content).toContain("KN TRADERS");
        expect(content).toContain(word);
        expect(content).toMatch(/[0-9]{6}/);
        expect(content).not.toContain(reference);
        expect(content).not.toContain("stored-contact");
        if (payload) expect(payload.subject).toContain(word);
      }
    },
  );

  it("rejects unsupported message languages before contacting a provider", async () => {
    const test = setup();
    expect(
      (await test.handler(request({ ...sendBody, language: "fr" }))).status,
    ).toBe(400);
    expect(test.fetch).not.toHaveBeenCalled();
  });

  it("hashes verification using server-resolved workspace and delivery method and returns only the safe snapshot", async () => {
    const test = setup();
    const body = {
      action: "verify",
      reference,
      challengeId: challenge,
      code: "123456",
      workspaceId: "attacker",
      method: "sms",
    };
    expect(await (await test.handler(request(body))).json()).toEqual({
      request: safe,
    });
    const expected = createHmac("sha256", secret).update(
      JSON.stringify([
        "reference-tracking-otp:v1",
        origin,
        workspace,
        reference,
        challenge,
        "email",
        "123456",
      ]),
    ).digest("hex");
    expect(test.rpcBody("/verify_reference_tracking_otp")).toEqual({
      p_origin: origin,
      p_reference: reference,
      p_workspace: workspace,
      p_challenge: challenge,
      p_code_hash: expected,
    });
    expect(
      test.fetch.mock.calls.every(([url]) =>
        !url.includes("api.resend.com") && !url.includes("api.twilio.com")
      ),
    ).toBe(true);
  });

  it("returns one generic failure for wrong, expired, consumed, unknown or exhausted codes", async () => {
    const test = setup();
    test.state.verified = false;
    const body = {
      action: "verify",
      reference,
      challengeId: challenge,
      code: "000000",
    };
    expect(await (await test.handler(request(body))).json()).toEqual({
      error: "invalid_or_expired_code",
    });
    test.state.exists = false;
    expect(await (await test.handler(request(body))).json()).toEqual({
      error: "invalid_or_expired_code",
    });
    expect((await test.handler(request({ ...body, code: "12345" }))).status)
      .toBe(400);
  });
});
