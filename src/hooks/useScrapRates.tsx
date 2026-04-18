import { useState, useEffect, useCallback } from "react";

export interface ScrapRate {
  id: string;
  category: string;
  material: string;
  rate: number;
  unit: string;
  trend: "up" | "down" | "stable";
  description: string;
  lastUpdated?: string;
}

// 🔒 FIXED RATES — Single Source of Truth
// These rates are based on average Kerala scrap market prices (2025-2026).
// Do NOT modify per-screen. All screens import from this file.
// Auto AI updates are DISABLED to ensure consistency.
export const FIXED_SCRAP_RATES: ScrapRate[] = [
  // Metal
  { id: "1", category: "Metal", material: "Aluminium", rate: 140, unit: "kg", trend: "stable", description: "Cans, foils, utensils" },
  { id: "2", category: "Metal", material: "Copper", rate: 600, unit: "kg", trend: "stable", description: "Wires, pipes, coins" },
  { id: "3", category: "Metal", material: "Brass", rate: 380, unit: "kg", trend: "stable", description: "Taps, decorative items" },
  { id: "4", category: "Metal", material: "Steel", rate: 35, unit: "kg", trend: "stable", description: "Appliances, furniture" },
  { id: "5", category: "Metal", material: "Iron", rate: 28, unit: "kg", trend: "stable", description: "Cast iron, gates, grills" },
  // Industrial
  { id: "6", category: "Industrial", material: "MS Scrap", rate: 32, unit: "kg", trend: "stable", description: "Mild steel sheets, bars, angles" },
  { id: "7", category: "Industrial", material: "Transformers", rate: 55, unit: "kg", trend: "stable", description: "Electrical transformers, cores" },
  { id: "8", category: "Industrial", material: "Machinery Scrap", rate: 40, unit: "kg", trend: "stable", description: "Old machines, parts, motors" },
  { id: "9", category: "Industrial", material: "Industrial Cables", rate: 220, unit: "kg", trend: "stable", description: "Power cables, armoured cables" },
  { id: "10", category: "Industrial", material: "Motors", rate: 70, unit: "kg", trend: "stable", description: "Electric motors, pumps" },
  { id: "11", category: "Industrial", material: "Radiators", rate: 100, unit: "kg", trend: "stable", description: "AC radiators, auto radiators" },
  { id: "12", category: "Industrial", material: "Lead Batteries", rate: 80, unit: "kg", trend: "stable", description: "UPS batteries, auto batteries" },
  // Paper
  { id: "13", category: "Paper", material: "Newspaper", rate: 14, unit: "kg", trend: "stable", description: "Old newspapers, magazines" },
  { id: "14", category: "Paper", material: "Cardboard", rate: 10, unit: "kg", trend: "stable", description: "Boxes, packaging" },
  { id: "15", category: "Paper", material: "Books", rate: 12, unit: "kg", trend: "stable", description: "Old books, notebooks" },
  { id: "16", category: "Paper", material: "Office Paper", rate: 16, unit: "kg", trend: "stable", description: "A4 sheets, documents" },
  // Plastic
  { id: "17", category: "Plastic", material: "PET Bottles", rate: 20, unit: "kg", trend: "stable", description: "Water bottles, containers" },
  { id: "18", category: "Plastic", material: "HDPE", rate: 25, unit: "kg", trend: "stable", description: "Drums, pipes, containers" },
  { id: "19", category: "Plastic", material: "PVC", rate: 18, unit: "kg", trend: "stable", description: "Pipes, cables, profiles" },
  // Electronics
  { id: "20", category: "Electronics", material: "Mobile Phones", rate: 599, unit: "piece", trend: "stable", description: "Old smartphones, tablets" },
  { id: "21", category: "Electronics", material: "Laptops", rate: 1000, unit: "piece", trend: "stable", description: "Old laptops, notebooks" },
  { id: "22", category: "Electronics", material: "Computer Scrap", rate: 50, unit: "kg", trend: "stable", description: "CPUs, monitors, keyboards" },
  { id: "23", category: "Electronics", material: "PCB Boards", rate: 150, unit: "kg", trend: "stable", description: "Circuit boards, motherboards" },
];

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
