import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { canEstimateRate } from "../../rateFreshness";
import { rateLabel } from "../../rateIdentity";
import { getLiveRates } from "../rates";

export default defineTool({
  name: "get_scrap_rates",
  title: "Get scrap rates",
  description:
    "List KN Traders' current scrap buying rates (INR) for metals, industrial scrap, paper, plastic and electronics. Displayed rates are indicative; grade, quantity, condition and location require team confirmation. Optionally filter by category or material.",
  inputSchema: {
    category: z
      .string()
      .optional()
      .describe("Optional category filter: Metal, Industrial, Paper, Plastic or Electronics."),
    material: z.string().optional().describe("Optional material name filter, e.g. Copper."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ category, material }) => {
    let live: Awaited<ReturnType<typeof getLiveRates>>;
    try { live = await getLiveRates(); } catch { return { content: [{ type:'text', text:'Published rates are unavailable. Contact KN TRADERS for a current quote.' }], isError:true }; }
    const selected = live.filter(
      (r) =>
        (!category || r.category.toLowerCase() === category.toLowerCase()) &&
        (!material || r.material.toLowerCase().includes(material.toLowerCase())),
    );

    const rates=selected.map(rate=>({...rate,rate:canEstimateRate(rate)?rate.rate:null,quote_required:!canEstimateRate(rate)}));
    const text = selected.length
      ? selected.map((r) => `${rateLabel(r)} (${r.category}): ${canEstimateRate(r) ? `₹${r.rate}/${r.unit}` : 'Request Current Quote'} — ${r.description}`).join("\n")
      : "No matching scrap rates found.";

    return { content: [{ type: "text", text }], structuredContent: { rates } };
  },
});
