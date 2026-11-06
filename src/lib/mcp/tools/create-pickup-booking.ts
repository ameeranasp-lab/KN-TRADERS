import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { env, getLiveRates } from "../rates";
import { bookingFormSchema } from "../../validationSchemas";
import { indiaDateKey, preferredTimeSlots } from "../../businessDetails";
import { parseQuantity, canEstimate, lineEstimate } from "../../scrapUx";

export { env };

function supabaseForUser(ctx: ToolContext) {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_PUBLISHABLE_KEY") || env("SUPABASE_ANON_KEY"), {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const itemSchema = z.object({
  material: z.string().describe("Material name, e.g. Copper. Must match a KN Traders rate item."),
  quantity: z.number().finite().positive().max(1_000_000).describe("Estimated quantity in kg (or pieces for phones/laptops)."),
});

export default defineTool({
  name: "create_pickup_booking",
  title: "Create scrap pickup booking",
  description:
    "Request a scrap pickup with KN Traders anywhere in India. Collection, transport charges and timing require team confirmation. Requires customer name, phone, address, preferred date and time slot.",
  inputSchema: {
    name: bookingFormSchema.shape.name.describe("Customer full name."),
    phone: bookingFormSchema.shape.phone.describe("Contact phone number."),
    email: bookingFormSchema.shape.email.describe("Optional contact email."),
    address: bookingFormSchema.shape.address.describe("Full pickup address."),
    city: z.string().optional(),
    state: z.string().optional().describe("Indian state or union territory."),
    pincode: bookingFormSchema.shape.pincode,
    preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Preferred pickup date, YYYY-MM-DD."),
    preferred_time: z.enum(preferredTimeSlots).describe("Preferred time slot, e.g. '10:00 AM - 12:00 PM'."),
    notes: bookingFormSchema.shape.notes.describe("Any extra instructions."),
    items: z.array(itemSchema).min(1).max(100).describe("Scrap items with estimated quantities."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async (input, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated." }], isError: true };
    }

    try {
      const date=new Date(input.preferred_date+'T12:00:00Z');
      if(!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10)!==input.preferred_date || input.preferred_date<indiaDateKey()) return {content:[{type:'text',text:'Choose today or a future valid preferred date. Collection requires confirmation.'}],isError:true};
      const liveRates = await getLiveRates();
      const scrap_items = input.items.map((item) => {
        const match = liveRates.find(
          (r) => r.material.toLowerCase() === item.material.toLowerCase(),
        );
        if(!match || parseQuantity(String(item.quantity),match.unit)===null)throw new Error('invalid_material');
        const priced=canEstimate(match.rate);
        return {
          category:match.category,material:match.material,quantity:item.quantity,weight:item.quantity,
          rate:priced?match.rate:null,unit:match.unit,quote_required:!priced,
          estimatedValue:priced?lineEstimate(match.rate,item.quantity):0,
        };
      });

      const total_estimate = scrap_items.reduce((sum, i) => sum + Math.round(i.estimatedValue*100), 0) / 100;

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
          state: input.state ?? null,
          distance: null,
          pickup_fee: null,
          status: "pending",
          pincode: input.pincode ?? null,
          preferred_date: input.preferred_date,
          preferred_time: input.preferred_time,
          notes: input.notes ?? null,
          scrap_items,
          total_estimate,
        });

      if (error) {
        return { content: [{ type: "text", text: 'Enquiry storage could not be confirmed. Please contact KN TRADERS before retrying.' }], isError: true };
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
            text: `Pickup request received for ${input.preferred_date}, ${input.preferred_time}. Indicative value for priced items: ${scrap_items.some(i=>!i.quote_required)?`₹${total_estimate}`:'Quote required'}. Unpriced materials require assessment. KN Traders will confirm availability, charges and timing.`,
          },
        ],
        structuredContent: { booking: summary },
      };
    } catch (e) {
      return { content: [{ type: "text", text: 'Please check the material, quantity and unit, or contact KN TRADERS for a quotation.' }], isError: true };
    }
  },
});

