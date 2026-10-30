import { canEstimate, parseQuantity } from "@/lib/scrapUx";
import { FIXED_SCRAP_RATES, type ScrapRate } from "@/data/scrapRates";

type RatesMap = Record<string, Record<string, number>>;

const buildMap = (items: ScrapRate[]): RatesMap =>
  items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = {};
    acc[item.category][item.material] = item.rate;
    return acc;
  }, {} as RatesMap);

/**
 * Live rates map — seeded with the fallback list and replaced with the
 * AI-managed rates from the database as soon as they load (useScrapRates
 * calls setLiveRates). Exported as `let` so importers always read the
 * current values.
 */
export let scrapRates: RatesMap = buildMap(FIXED_SCRAP_RATES);

let unitsByMaterial: Record<string, string> = FIXED_SCRAP_RATES.reduce(
  (acc, i) => ({ ...acc, [i.material]: i.unit }),
  {} as Record<string, string>,
);

export const setLiveRates = (items: ScrapRate[]) => {
  if (!items.length) return;
  scrapRates = buildMap(items);
  unitsByMaterial = items.reduce((acc, i) => ({ ...acc, [i.material]: i.unit }), {} as Record<string, string>);
};

export const getRateUnit = (material: string): string => unitsByMaterial[material] ?? "kg";

// Calculate estimated value for a scrap item
export const calculateItemValue = (category: string, material: string, quantity: string): number => {
  if (!category || !material || !quantity) return 0;

  const rate = scrapRates[category]?.[material];
  if (!canEstimate(rate)) return 0;

  const numQuantity = parseQuantity(quantity, getRateUnit(material));
  if (numQuantity === null || numQuantity <= 0) return 0;

  return Math.round((rate * numQuantity + Number.EPSILON) * 100) / 100;
};

/** Transport needs a real quote; never infer kilometres from address text. */
export const getPickupEstimate = (items: { estimatedValue: number }[]) => ({
  distance: null,
  pickup_fee: null,
  total_estimate: items.reduce((sum, item) => {
    const value = Number(item.estimatedValue);
    return sum + (Number.isFinite(value) && value > 0 ? value : 0);
  }, 0),
});
