import { reply, rpc, type Runtime } from "../_shared/requestRuntime.ts";
import { db, sendPush } from "../_shared/pushGateway.ts";
/** Scheduled server-only worker. Provider acceptance is not proof a phone displayed/sounded. */
export function createAlertWorker(deps: Runtime) {
  return async (req: Request) => {
    const headers = {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
      send = (body: unknown, status = 200) => reply(headers, body, status);
    const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
    const allowed = [
      deps.env("SUPABASE_SERVICE_ROLE_KEY"),
      deps.env("REQUEST_ALERT_WORKER_SECRET"),
    ].filter((key): key is string => !!key && key.length >= 32);
    if (!token || !allowed.includes(token))
      return send({ error: "unauthorized" }, 401);
    if (req.method !== "POST")
      return send({ error: "method_not_allowed" }, 405);
    if (deps.env("REQUEST_PUSH_ENABLED") !== "true")
      return send({ error: "push_disabled" }, 503);
    try {
      const claimed = await rpc(deps, "claim_alert_jobs", { p_limit: 5 });
      if (!claimed.ok) return send({ error: "claim_failed" }, 502);
      const jobs = await claimed.json();
      if (!Array.isArray(jobs)) return send({ error: "claim_failed" }, 502);
      const completedJobs = await Promise.all(
        jobs.map(async (job) => {
          let accepted = false,
            reason: string | null = "no_verified_device";
          try {
            const spaceResponse = await db(
              deps,
              `workspaces?select=id&id=eq.${job.workspace_id}&active=eq.true`,
            );
            const spaces = await spaceResponse.json();
            if (!spaceResponse.ok || !spaces.length)
              throw new Error("workspace_inactive");
            const requestResponse = await db(
              deps,
              `service_requests?select=id,reference,service&workspace_id=eq.${job.workspace_id}&id=eq.${job.request_id}`,
            );
            const records = await requestResponse.json();
            if (!requestResponse.ok || !records[0])
              throw new Error("request_unavailable");
            const deviceResponse = await db(
              deps,
              `admin_push_subscriptions?select=id,user_id,device_token&workspace_id=eq.${job.workspace_id}&is_active=eq.true&verified_at=not.is.null`,
            );
            const devices = await deviceResponse.json();
            if (!deviceResponse.ok || !Array.isArray(devices))
              throw new Error("devices_unavailable");
            for (const device of devices) {
              // Membership can be removed after device registration. Recheck before sending.
              const member = await db(
                deps,
                `workspace_memberships?select=user_id&workspace_id=eq.${job.workspace_id}&user_id=eq.${device.user_id}`,
              );
              const members = await member.json();
              if (!member.ok || !members.length) continue;
              const result = await sendPush(deps, device.device_token, {
                workspaceId: job.workspace_id,
                notificationId: `${job.id}-${job.attempts}`,
                jobId: job.id,
                path: "/admin",
                title: records[0].service === "PICKUP" ? "New pickup request" : "New service enquiry",
                body: `${records[0].service} · ${records[0].reference}`,
              });
              accepted = accepted || result.accepted;
              reason = accepted ? null : result.reason;
              const logged = await db(deps, "alert_deliveries", "POST", {
                workspace_id: job.workspace_id,
                job_id: job.id,
                subscription_id: device.id,
                attempt: job.attempts,
                accepted: result.accepted,
                error: result.reason,
              });
              if (!logged.ok) throw new Error("delivery_log_failed");
              if (result.invalidToken)
                await db(
                  deps,
                  `admin_push_subscriptions?id=eq.${device.id}&workspace_id=eq.${job.workspace_id}`,
                  "PATCH",
                  { is_active: false, verified_at: null },
                );
            }
          } catch (error) {
            reason =
              error instanceof Error &&
              [
                "workspace_inactive",
                "request_unavailable",
                "devices_unavailable",
                "delivery_log_failed",
              ].includes(error.message)
                ? error.message
                : "delivery_failed";
          }
          const completed = await rpc(deps, "complete_alert_job", {
            p_job: job.id,
            p_lease: job.lease_token,
            p_accepted: accepted,
            p_error: reason,
          });
          return completed.ok;
        }),
      );
      const processed = completedJobs.filter(Boolean).length;
      return completedJobs.every(Boolean)
        ? send({ processed })
        : send({ error: "completion_unconfirmed", processed }, 502);
    } catch {
      return send({ error: "worker_unavailable" }, 502);
    }
  };
}

