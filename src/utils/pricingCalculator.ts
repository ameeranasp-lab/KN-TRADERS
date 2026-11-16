import { canEstimate, parseQuantity, lineEstimate } from "@/lib/scrapUx";
import type { ScrapRate } from "@/data/scrapRates";
import { canEstimateRate } from '@/lib/rateFreshness';

type RatesMap = Record<string, Record<string, number>>;

const buildMap = (items: ScrapRate[]): RatesMap =>
  items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = {};
    const value=canEstimateRate(item) ? item.rate : 0;
    acc[item.category][item.id] = value;
    // A legacy material label is usable only when it identifies exactly one record.
    if(items.filter(row=>row.category===item.category && row.material===item.material).length===1)acc[item.category][item.material]=value;
    return acc;
  }, {} as RatesMap);

/** Updated from the active public database snapshot. Empty means unavailable. */
export let scrapRates: RatesMap = {};
let sourceRates: ScrapRate[] = [];
export const setLiveRates = (items: ScrapRate[]) => {
 sourceRates=items;
 scrapRates=buildMap(items);
};

export function resolveRateSelection(category:string|undefined,selection:string,grade?:string,unit?:string):ScrapRate|undefined {
 const inCategory=sourceRates.filter(row=>category===undefined || row.category===category);
 const byId=inCategory.find(row=>row.id===selection);
 const matches=byId?[byId]:inCategory.filter(row=>row.material===selection);
 const eligible=matches.filter(row=>(grade===undefined || (row.grade || '')===grade) && (unit===undefined || row.unit===unit));
 return eligible.length===1?eligible[0]:undefined;
}
export const getRateUnit = (selection:string):string => resolveRateSelection(undefined,selection)?.unit ?? 'kg';
/** Recheck expiry at calculation/submission time, even if the browser stayed open. */
export const getEstimateRate = (category: string, material: string): number => {
 const item=resolveRateSelection(category,material);
 return item && canEstimateRate(item) ? item.rate : 0;
};

// Calculate estimated value for a scrap item
export const calculateItemValue = (category: string, material: string, quantity: string): number => {
  if (!category || !material || !quantity) return 0;

  const selected=resolveRateSelection(category,material);
  if(!selected || !canEstimateRate(selected))return 0;
  const rate=selected.rate;

  const numQuantity = parseQuantity(quantity, selected.unit);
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
