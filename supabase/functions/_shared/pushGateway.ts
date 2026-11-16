import type { Runtime } from "./requestRuntime.ts";
export async function sendPush(
  deps: Runtime,
  token: string,
  data: Record<string, string>,
): Promise<{
  accepted: boolean;
  reason: string | null;
  invalidToken?: boolean;
}> {
  const key = deps.env("LOVABLE_API_KEY"),
    connection = deps.env("FIREBASE_MESSAGING_API_KEY");
  if (!key || !connection)
    return { accepted: false, reason: "push_provider_not_configured" };
  try {
    const response = await deps.fetch(
      "https://connector-gateway.lovable.dev/firebase_messaging/v1/projects/_/messages:send",
      {
        method: "POST",
        signal: AbortSignal.timeout(15000),
        headers: {
          Authorization: `Bearer ${key}`,
          "X-Connection-Api-Key": connection,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: {
            token,
            data,
            webpush: { headers: { Urgency: "high", TTL: "300" } },
          },
        }),
      },
    );
    const result = await response.json();
    if (response.ok && !result.error && typeof result.name === "string")
      return { accepted: true, reason: null };
    const invalidToken =
      result?.error?.details?.some(
        (detail: Record<string, unknown>) =>
          detail.errorCode === "UNREGISTERED",
      ) === true;
    return {
      accepted: false,
      reason: invalidToken
        ? "unregistered_device"
        : `push_provider_${response.status}`,
      invalidToken,
    };
  } catch {
    return { accepted: false, reason: "push_provider_unavailable" };
  }
}
export const serverHeaders = (deps: Runtime) => ({
  "Content-Type": "application/json",
  apikey: deps.env("SUPABASE_SERVICE_ROLE_KEY")!,
  Authorization: `Bearer ${deps.env("SUPABASE_SERVICE_ROLE_KEY")}`,
});
export async function db(
  deps: Runtime,
  path: string,
  method = "GET",
  body?: unknown,
) {
  return deps.fetch(`${deps.env("SUPABASE_URL")}/rest/v1/${path}`, {
    method,
    signal: AbortSignal.timeout(15000),
    headers: serverHeaders(deps),
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}
