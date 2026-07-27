import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { FIXED_SCRAP_RATES } from "../../../data/scrapRates";

export default defineTool({
  name: "get_scrap_rates",
  title: "Get scrap rates",
  description:
    "List KN Traders' fixed scrap buying rates (INR) for metals, industrial scrap, paper, plastic and electronics. Optionally filter by category or material.",
  inputSchema: {
    category: z
      .string()
      .optional()
      .describe("Optional category filter: Metal, Industrial, Paper, Plastic or Electronics."),
    material: z.string().optional().describe("Optional material name filter, e.g. Copper."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ category, material }) => {
    const rates = FIXED_SCRAP_RATES.filter(
      (r) =>
        (!category || r.category.toLowerCase() === category.toLowerCase()) &&
        (!material || r.material.toLowerCase().includes(material.toLowerCase())),
    ).map((r) => ({
      category: r.category,
      material: r.material,
      rate: r.rate,
      unit: r.unit,
      description: r.description,
    }));

    const text = rates.length
      ? rates.map((r) => `${r.material} (${r.category}): ₹${r.rate}/${r.unit} — ${r.description}`).join("\n")
      : "No matching scrap rates found.";

    return { content: [{ type: "text", text }], structuredContent: { rates } };
  },
});
