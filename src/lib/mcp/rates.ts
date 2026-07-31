import { createClient } from "@supabase/supabase-js";
import { FIXED_SCRAP_RATES } from "../../data/scrapRates";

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

/**
 * Live AI-managed buying rates. Falls back to the bundled list if the table
 * cannot be reached so tools never return an empty price sheet.
 */
export async function getLiveRates(): Promise<LiveRate[]> {
  try {
    const { data, error } = await supabaseAnon()
      .from("live_scrap_rates")
      .select("category, material, rate, unit, description")
      .order("sort_order");
    if (error || !data?.length) throw error ?? new Error("no rates");
    return data.map((r) => ({
      category: r.category,
      material: r.material,
      rate: Number(r.rate),
      unit: r.unit,
      description: r.description ?? "",
    }));
  } catch {
    return FIXED_SCRAP_RATES.map((r) => ({
      category: r.category,
      material: r.material,
      rate: r.rate,
      unit: r.unit,
      description: r.description,
    }));
  }
}
