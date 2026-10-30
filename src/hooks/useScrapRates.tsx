import { useState, useEffect, useCallback, useId } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FIXED_SCRAP_RATES, type ScrapRate } from "@/data/scrapRates";
import { setLiveRates } from "@/utils/pricingCalculator";

export type { ScrapRate };
export { FIXED_SCRAP_RATES };

/**
 * Single source of truth for prices.
 * Rates live in the `live_scrap_rates` table and are managed by the AI pricing
 * manager (admin-approved or auto-applied). FIXED_SCRAP_RATES is only a
 * fallback so the site never renders empty prices.
 */
export function useScrapRates() {
  const channelId = useId();
  const [rates, setRates] = useState<ScrapRate[]>(FIXED_SCRAP_RATES);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchRates = useCallback(async () => {
    const { data, error } = await supabase
      .from("live_scrap_rates")
      .select("id, category, material, rate, unit, description, trend, updated_at")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });


    if (!error && data && data.length > 0) {
      const mapped: ScrapRate[] = data.map((r) => ({
        id: r.id,
        category: r.category,
        material: r.material,
        rate: Number(r.rate),
        unit: r.unit,
        trend: (r.trend as ScrapRate["trend"]) ?? "stable",
        description: r.description ?? "",
        lastUpdated: r.updated_at ?? undefined,
      }));
      setRates(mapped);
      setLiveRates(mapped);
      const newest = data
        .map((r) => (r.updated_at ? new Date(r.updated_at).getTime() : 0))
        .reduce((a, b) => Math.max(a, b), 0);
      setLastUpdated(newest ? new Date(newest) : null);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    // One-time cleanup of stale cached rates from an older version.
    try {
      localStorage.removeItem("ai_scrap_rates");
      localStorage.removeItem("ai_scrap_rates_updated");
    } catch {}

    fetchRates();

    const channel = supabase
      .channel(`live-scrap-rates-${channelId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "live_scrap_rates" }, () => {
        fetchRates();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchRates, channelId]);

  const getTimeAgo = useCallback((date: Date): string => {
    const mins = Math.floor((Date.now() - date.getTime()) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }, []);

  return {
    rates,
    isLoading,
    isAutoUpdating: false,
    lastUpdated,
    refresh: fetchRates,
    updateRatesWithAI: fetchRates,
    getTimeAgo,
    defaultRates: FIXED_SCRAP_RATES,
  };
}
