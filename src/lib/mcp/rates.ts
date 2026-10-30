import { createClient } from "@supabase/supabase-js";
import { normalizePublishedRates } from "../publicRates";

export const env = (key: string): string =>
  ((globalThis as any).Deno?.env?.get?.(key) as string) ??
  ((globalThis as any).process?.env?.[key] as string) ??
  "";

export interface LiveRate {
  category: string;
  material: string;
  rate: number;
  unit: string;
  description: string;
}

export function supabaseAnon() {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_PUBLISHABLE_KEY") || env("SUPABASE_ANON_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Read active public records; never return bundled seed prices on failure. */
export async function getLiveRates(): Promise<LiveRate[]> {
 const {data,error}=await supabaseAnon().from("live_scrap_rates")
  .select("id,category,material,rate,unit,description,updated_at")
  .eq("is_active",true).order("sort_order");
 if(error || !Array.isArray(data))throw new Error("Published rates are unavailable. Please contact KN TRADERS for a current quote.");
 const result=normalizePublishedRates(data);
 if(result.conflicts.length)throw new Error("Conflicting material rates require administrator review.");
 return result.rates;
}
