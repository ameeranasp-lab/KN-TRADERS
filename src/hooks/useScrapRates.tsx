import { useState, useEffect, useCallback } from "react";
import { FIXED_SCRAP_RATES, type ScrapRate } from "@/data/scrapRates";

export type { ScrapRate };
export { FIXED_SCRAP_RATES };


export function useScrapRates() {
  const [rates] = useState<ScrapRate[]>(FIXED_SCRAP_RATES);
  const [isLoading] = useState(false);
  const [isAutoUpdating] = useState(false);
  const [lastUpdated] = useState<Date | null>(null);

  // Clear any stale cached rates from previous AI-driven version (one-time cleanup)
  useEffect(() => {
    try {
      localStorage.removeItem('ai_scrap_rates');
      localStorage.removeItem('ai_scrap_rates_updated');
    } catch {}
  }, []);

  const updateRatesWithAI = useCallback(() => {
    // Rates are fixed — no-op
  }, []);

  const getTimeAgo = useCallback((_date: Date): string => 'Fixed rate', []);

  return {
    rates,
    isLoading,
    isAutoUpdating,
    lastUpdated,
    updateRatesWithAI,
    getTimeAgo,
    defaultRates: FIXED_SCRAP_RATES
  };
}
