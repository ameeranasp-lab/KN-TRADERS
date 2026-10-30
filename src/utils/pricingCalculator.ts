import { canEstimate, parseQuantity, lineEstimate } from "@/lib/scrapUx";
import type { ScrapRate } from "@/data/scrapRates";

type RatesMap = Record<string, Record<string, number>>;

const buildMap = (items: ScrapRate[]): RatesMap =>
  items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = {};
    acc[item.category][item.material] = item.rate;
    return acc;
  }, {} as RatesMap);

/** Updated from the active public database snapshot. Empty means unavailable. */
export let scrapRates: RatesMap = {};
let unitsByMaterial: Record<string,string> = {};
export const setLiveRates = (items: ScrapRate[]) => {
 scrapRates=buildMap(items);
 unitsByMaterial=Object.fromEntries(items.map(item=>[item.material,item.unit]));
};

export const getRateUnit = (material: string): string => unitsByMaterial[material] ?? "kg";

// Calculate estimated value for a scrap item
export const calculateItemValue = (category: string, material: string, quantity: string): number => {
  if (!category || !material || !quantity) return 0;

  const rate = scrapRates[category]?.[material];
  if (!canEstimate(rate)) return 0;

  const numQuantity = parseQuantity(quantity, getRateUnit(material));
  if (numQuantity === null || numQuantity <= 0) return 0;

  return lineEstimate(rate, numQuantity);
};

/** Transport needs a real quote; never infer kilometres from address text. */
export const getPickupEstimate = (items: { estimatedValue: number }[]) => ({
  distance: null,
  pickup_fee: null,
  total_estimate: items.reduce((sum, item) => {
    const value = Number(item.estimatedValue);
    return sum + (Number.isFinite(value) && value > 0 ? Math.round(value * 100) : 0);
  }, 0) / 100,
});
