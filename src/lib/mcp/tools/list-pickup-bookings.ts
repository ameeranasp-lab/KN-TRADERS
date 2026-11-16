import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const env = (key: string): string =>
  ((globalThis as any).Deno?.env?.get?.(key) as string) ??
  ((globalThis as any).process?.env?.[key] as string) ??
  "";

function supabaseForUser(ctx: ToolContext) {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_PUBLISHABLE_KEY") || env("SUPABASE_ANON_KEY"), {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "list_pickup_bookings",
  title: "List scrap pickup bookings",
  description:
    "List scrap pickup bookings visible to the signed-in user (workspace membership controls access). Optionally filter by status.",
  inputSchema: {
    status: z.string().optional().describe("Optional status filter: pending, confirmed, completed or cancelled."),
    limit: z.number().optional().describe("Maximum bookings to return (default 20)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ status, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated." }], isError: true };
    }

    try {


    let query = supabaseForUser(ctx)
      .from("bookings")
      .select("id, name, phone, address, status, preferred_date, preferred_time, total_estimate, created_at")
      .order("created_at", { ascending: false })
      .limit(Math.min(limit ?? 20, 100));

    if (status) query = query.eq("status", status);

    const { data, error } = await query;

    if (error) {
      return { content: [{ type: "text", text: `Could not load bookings: ${error.message}` }], isError: true };
    }

    const bookings = data ?? [];
    const text = bookings.length
      ? bookings
          .map(
            (b) =>
              `${b.preferred_date} ${b.preferred_time} — ${b.name} (${b.status}) — ₹${b.total_estimate ?? 0} — ${b.address}`,
          )
          .join("\n")
      : "No bookings visible for this account.";

      return { content: [{ type: "text", text }], structuredContent: { bookings } };
    } catch (e) {
      return {
        content: [{ type: "text", text: `Could not load bookings: ${(e as Error).message}` }],
        isError: true,
      };
    }
  },
});
