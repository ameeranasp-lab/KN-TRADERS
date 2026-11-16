import {
  boundedJson,
  cors,
  idPattern,
  object,
  reply,
  requestOrigin,
  rpc,
  secretPattern,
  type Runtime,
} from "../_shared/requestRuntime.ts";
import { db, sendPush } from "../_shared/pushGateway.ts";
export function createPushTestHandler(deps: Runtime) {
  return async (req: Request) => {
    const origin = requestOrigin(deps, req),
      headers = cors(origin || "null"),
      send = (body: unknown, status = 200) => reply(headers, body, status);
    if (!origin) return send({ error: "origin_not_allowed" }, 403);
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (req.method !== "POST")
      return send({ error: "method_not_allowed" }, 405);
    const token = req.headers.get("authorization");
    if (!token) return send({ error: "unauthorized" }, 401);
    try {
      const userResponse = await deps.fetch(
        `${deps.env("SUPABASE_URL")}/auth/v1/user`,
        {
          signal: AbortSignal.timeout(10000),
          headers: {
            Authorization: token,
            apikey:
              deps.env("SUPABASE_ANON_KEY") ||
              deps.env("SUPABASE_SERVICE_ROLE_KEY")!,
          },
        },
      );
      const user = await userResponse.json();
      if (!userResponse.ok || !idPattern.test(user.id))
        return send({ error: "unauthorized" }, 401);
      const raw = await boundedJson(req, 3000);
      if (
        !object(raw) ||
        typeof raw.workspaceId !== "string" ||
        !idPattern.test(raw.workspaceId) ||
        typeof raw.subscriptionId !== "string" ||
        !idPattern.test(raw.subscriptionId) ||
        !["send", "ack"].includes(String(raw.action))
      )
        return send({ error: "invalid_input" }, 400);
      const member = await db(
        deps,
        `workspace_memberships?select=user_id&workspace_id=eq.${raw.workspaceId}&user_id=eq.${user.id}`,
      );
      const memberships = await member.json();
      const workspace = await db(
        deps,
        `workspaces?select=id&id=eq.${raw.workspaceId}&active=eq.true`,
      );
      const spaces = await workspace.json();
      if (!member.ok || !workspace.ok || !memberships.length || !spaces.length)
        return send({ error: "forbidden" }, 403);
      const device = await db(
        deps,
        `admin_push_subscriptions?select=id,device_token&workspace_id=eq.${raw.workspaceId}&user_id=eq.${user.id}&id=eq.${raw.subscriptionId}&is_active=eq.true`,
      );
      const devices = await device.json();
      if (!device.ok || devices.length !== 1)
        return send({ error: "forbidden" }, 403);
      if (raw.action === "ack") {
        if (
          typeof raw.testId !== "string" ||
          !idPattern.test(raw.testId) ||
          typeof raw.challenge !== "string" ||
          !secretPattern.test(raw.challenge)
        )
          return send({ error: "invalid_input" }, 400);
        const response = await rpc(deps, "ack_push_test", {
          p_workspace: raw.workspaceId,
          p_subscription: raw.subscriptionId,
          p_user: user.id,
          p_test: raw.testId,
          p_challenge_hash: await deps.digest(raw.challenge as string),
        });
        if (!response.ok)
          return send({ error: "test_expired_or_not_accepted" }, 409);
        return send({ verified: true });
      }
      const challenge = Array.from(
        crypto.getRandomValues(new Uint8Array(32)),
        (byte) => byte.toString(16).padStart(2, "0"),
      ).join("");
      const testResponse = await rpc(deps, "begin_push_test", {
        p_workspace: raw.workspaceId,
        p_subscription: raw.subscriptionId,
        p_user: user.id,
        p_challenge_hash: await deps.digest(challenge),
        p_token_hash: await deps.digest(devices[0].device_token),
      });
      const testId = await testResponse.json();
      if (!testResponse.ok)
        return send({ error: "test_limit_or_forbidden" }, 429);
      const result = await sendPush(deps, devices[0].device_token, {
        workspaceId: raw.workspaceId,
        notificationId: testId,
        testId,
        testChallenge: challenge,
        path: "/admin",
        title: "KN TRADERS test notification",
        body: "Open the admin app and confirm you received this test.",
      });
      if (!result.accepted) return send({ error: result.reason }, 502);
      const saved = await db(
        deps,
        `admin_push_tests?id=eq.${testId}&workspace_id=eq.${raw.workspaceId}`,
        "PATCH",
        { accepted_at: new Date().toISOString() },
      );
      if (!saved.ok) return send({ error: "test_save_unconfirmed" }, 502);
      return send({ testId });
    } catch {
      return send({ error: "test_unavailable" }, 502);
    }
  };
}
