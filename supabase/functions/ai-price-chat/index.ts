import { createClient } from "npm:@supabase/supabase-js@2.81.1";
import type { RateRow } from "../../../src/lib/publicRates.ts";
import { gradePublicationsEnabled } from "../../../src/lib/rateSchema.ts";
import { createPriceChatHandler } from "./handler.ts";

const url = Deno.env.get("SUPABASE_URL");
const key = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY");
const client = url && key ? createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
}) : null;

Deno.serve(createPriceChatHandler({
  apiKey: Deno.env.get("LOVABLE_API_KEY"),
  gradePublicationsEnabled: gradePublicationsEnabled(Deno.env.get("GRADE_RATE_PUBLICATIONS_ENABLED")),
  readRates: async columns => client
    ? await client.from("live_scrap_rates").select(columns).eq("is_active", true).order("sort_order")
      .overrideTypes<RateRow[], { merge: false }>()
    : { data: null, error: "Rate feed is not configured" },
  fetch,
}));
