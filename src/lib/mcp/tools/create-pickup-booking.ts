import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { FIXED_SCRAP_RATES } from "../../../data/scrapRates";

export const env = (key: string): string =>
  ((globalThis as any).Deno?.env?.get?.(key) as string) ??
  ((globalThis as any).process?.env?.[key] as string) ??
  "";

function supabaseForUser(ctx: ToolContext) {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_PUBLISHABLE_KEY") || env("SUPABASE_ANON_KEY"), {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const itemSchema = z.object({
  material: z.string().describe("Material name, e.g. Copper. Must match a KN Traders rate item."),
  quantity: z.number().describe("Estimated quantity in kg (or pieces for phones/laptops)."),
});

export default defineTool({
  name: "create_pickup_booking",
  title: "Create scrap pickup booking",
  description:
    "Book a free doorstep scrap pickup with KN Traders (Pattambi, Kerala). Requires customer name, phone, address, preferred date and time slot.",
  inputSchema: {
    name: z.string().describe("Customer full name."),
    phone: z.string().describe("Contact phone number."),
    email: z.string().optional().describe("Optional contact email."),
    address: z.string().describe("Full pickup address."),
    city: z.string().optional(),
    pincode: z.string().optional(),
    preferred_date: z.string().describe("Preferred pickup date, YYYY-MM-DD."),
    preferred_time: z.string().describe("Preferred time slot, e.g. '10:00 AM - 12:00 PM'."),
    notes: z.string().optional().describe("Any extra instructions."),
    items: z.array(itemSchema).describe("Scrap items with estimated quantities."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async (input, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated." }], isError: true };
    }

    try {
      const scrap_items = input.items.map((item) => {
        const match = FIXED_SCRAP_RATES.find(
          (r) => r.material.toLowerCase() === item.material.toLowerCase(),
        );
        return {
          material: match?.material ?? item.material,
          quantity: item.quantity,
          rate: match?.rate ?? 0,
          unit: match?.unit ?? "kg",
        };
      });

      const total_estimate = scrap_items.reduce((sum, i) => sum + i.rate * i.quantity, 0);

      // Booking rows are only readable by admins, so insert without a RETURNING
      // clause — requesting the row back would be blocked by row-level security.
      const { error } = await supabaseForUser(ctx)
        .from("bookings")
        .insert({
          name: input.name,
          phone: input.phone,
          email: input.email ?? null,
          address: input.address,
          city: input.city ?? null,
          pincode: input.pincode ?? null,
          preferred_date: input.preferred_date,
          preferred_time: input.preferred_time,
          notes: input.notes ?? null,
          scrap_items,
          total_estimate,
        });

      if (error) {
        return { content: [{ type: "text", text: `Booking failed: ${error.message}` }], isError: true };
      }

      const summary = {
        status: "pending",
        preferred_date: input.preferred_date,
        preferred_time: input.preferred_time,
        scrap_items,
        total_estimate,
      };

      return {
        content: [
          {
            type: "text",
            text: `Pickup booked for ${input.preferred_date}, ${input.preferred_time}. Estimated value: ₹${total_estimate}. KN Traders will confirm shortly.`,
          },
        ],
        structuredContent: { booking: summary },
      };
    } catch (e) {
      return { content: [{ type: "text", text: `Booking failed: ${(e as Error).message}` }], isError: true };
    }
  },
});
