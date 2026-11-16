// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, it, expect, vi } from "vitest";
import { createAlertWorker } from "../../supabase/functions/request-alert-worker/handler";
import { createPushTestHandler } from "../../supabase/functions/admin-push-test/handler";
import { sendPush } from "../../supabase/functions/_shared/pushGateway";
import type { Runtime } from "../../supabase/functions/_shared/requestRuntime";
const origin = "https://kntraders.com",
  workspace = "11111111-1111-4111-8111-111111111111",
  user = "22222222-2222-4222-8222-222222222222",
  subscription = "33333333-3333-4333-8333-333333333333",
  testId = "44444444-4444-4444-8444-444444444444";
const key = "server-only-service-role-key-at-least-32-chars";
const values: Record<string, string> = {
  SUPABASE_URL: "https://db.example",
  SUPABASE_SERVICE_ROLE_KEY: key,
  REQUEST_PUSH_ENABLED: "true",
  LOVABLE_API_KEY: "gateway-secret",
  FIREBASE_MESSAGING_API_KEY: "connection-secret",
};
const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status });
const deps = (fetch: ReturnType<typeof vi.fn>): Runtime => ({
  env: (name) => values[name],
  fetch: fetch as typeof globalThis.fetch,
  digest: async (value) => createHash("sha256").update(value).digest("hex"),
});
const workerRequest = () =>
  new Request(origin, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
  });
describe("durable workspace push worker", () => {
  it("requires server authentication and enabled alerts before claiming work", async () => {
    const fetch = vi.fn();
    const handler = createAlertWorker(deps(fetch));
    expect(
      (await handler(new Request(origin, { method: "POST" }))).status,
    ).toBe(401);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("sends only to verified workspace devices and rechecks membership, using minimal notification data", async () => {
    const fetch = vi.fn(async (url: string, options?: RequestInit) => {
      if (url.endsWith("/rpc/claim_alert_jobs"))
        return json([
          {
            id: testId,
            workspace_id: workspace,
            request_id: user,
            attempts: 1,
            lease_token: subscription,
          },
        ]);
      if (url.includes("/workspaces?")) return json([{ id: workspace }]);
      if (url.includes("/service_requests?"))
        return json([
          { reference: "KN-0123456789ABCDEF0123", service: "CONTACT" },
        ]);
      if (
        url.includes("/admin_push_subscriptions?") &&
        options?.method === "GET"
      )
        return json([
          { id: subscription, user_id: user, device_token: "device-token" },
        ]);
      if (url.includes("/workspace_memberships?"))
        return json([{ user_id: user }]);
      if (url.includes("connector-gateway"))
        return json({ name: "projects/test/messages/accepted" });
      if (url.includes("alert_deliveries")) return json(null, 201);
      if (url.endsWith("/rpc/complete_alert_job")) return json(null);
      throw new Error("Unexpected URL " + url);
    });
    const result = await createAlertWorker(deps(fetch))(workerRequest());
    expect(result.status).toBe(200);
    const deviceRead = fetch.mock.calls.find(([url]) =>
      url.includes("/admin_push_subscriptions?"),
    );
    expect(deviceRead?.[0]).toContain(`workspace_id=eq.${workspace}`);
    expect(deviceRead?.[0]).toContain("verified_at=not.is.null");
    const gateway = fetch.mock.calls.find(([url]) =>
      url.includes("connector-gateway"),
    );
    const data = JSON.parse(String(gateway?.[1]?.body)).message.data;
    expect(data).toMatchObject({ workspaceId: workspace, path: "/admin" });
    expect(JSON.stringify(data)).not.toMatch(/phone|email|address|name/i);
    const completion = fetch.mock.calls.find(([url]) =>
      url.endsWith("/rpc/complete_alert_job"),
    );
    expect(JSON.parse(String(completion?.[1]?.body))).toMatchObject({
      p_job: testId,
      p_lease: subscription,
      p_accepted: true,
    });
  });
  it("records retry fallback when no verified device exists and sends nothing to a provider", async () => {
    const fetch = vi.fn(async (url: string, _options?: RequestInit) => {
      if (url.endsWith("/claim_alert_jobs"))
        return json([
          {
            id: testId,
            workspace_id: workspace,
            request_id: user,
            lease_token: subscription,
          },
        ]);
      if (url.includes("/workspaces?")) return json([{ id: workspace }]);
      if (url.includes("/service_requests?"))
        return json([
          { reference: "KN-0123456789ABCDEF0123", service: "BULK" },
        ]);
      if (url.includes("/admin_push_subscriptions?")) return json([]);
      return json(null);
    });
    const result = await createAlertWorker(deps(fetch))(workerRequest());
    expect(result.status).toBe(200);
    expect(
      fetch.mock.calls.some(([url]) => url.includes("connector-gateway")),
    ).toBe(false);
    const completion = fetch.mock.calls.find(([url]) =>
      url.endsWith("/complete_alert_job"),
    );
    expect(JSON.parse(String(completion?.[1]?.body))).toMatchObject({
      p_accepted: false,
      p_error: "no_verified_device",
    });
  });
  it("only marks provider-confirmed unregistered tokens invalid, not transient or generic errors", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(json({ error: { message: "Transient" } }, 503))
      .mockResolvedValueOnce(
        json({ error: { details: [{ errorCode: "UNREGISTERED" }] } }, 404),
      );
    expect(await sendPush(deps(fetch), "token", {})).toEqual({
      accepted: false,
      reason: "push_provider_503",
      invalidToken: false,
    });
    expect(await sendPush(deps(fetch), "token", {})).toMatchObject({
      invalidToken: true,
    });
  });
});
describe("delivered push challenge gate", () => {
  it("returns only the test ID over HTTP; acknowledgement proof is sent through push", async () => {
    const fetch = vi.fn(async (url: string, _options?: RequestInit) => {
      if (url.includes("/auth/v1/user")) return json({ id: user });
      if (url.includes("/workspace_memberships?"))
        return json([{ user_id: user }]);
      if (url.includes("/workspaces?")) return json([{ id: workspace }]);
      if (url.includes("/admin_push_subscriptions?"))
        return json([{ id: subscription, device_token: "device-token" }]);
      if (url.endsWith("/begin_push_test")) return json(testId);
      if (url.includes("connector-gateway"))
        return json({ name: "projects/test/messages/accepted" });
      return json(null);
    });
    const req = new Request(origin, {
      method: "POST",
      headers: {
        origin,
        Authorization: "Bearer user-jwt",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        workspaceId: workspace,
        subscriptionId: subscription,
        action: "send",
      }),
    });
    const response = await createPushTestHandler(deps(fetch))(req);
    expect(await response.json()).toEqual({ testId });
    const push = fetch.mock.calls.find(([url]) =>
      url.includes("connector-gateway"),
    );
    const challenge = JSON.parse(String(push?.[1]?.body)).message.data
      .testChallenge;
    expect(challenge).toMatch(/^[a-f0-9]{64}$/);
    const begin = fetch.mock.calls.find(([url]) =>
      url.endsWith("/begin_push_test"),
    );
    expect(JSON.parse(String(begin?.[1]?.body)).p_challenge_hash).toBe(
      createHash("sha256").update(challenge).digest("hex"),
    );
  });
});
