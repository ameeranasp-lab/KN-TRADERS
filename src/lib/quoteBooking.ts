import { scrapRates, getRateUnit, calculateItemValue } from '@/utils/pricingCalculator';
import { parseQuantity, canEstimate } from './scrapUx';
export function quoteBookingItems(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  const seen=new Set<string>();
  return raw.slice(0,100).flatMap((value:unknown,index) => {
    if (!value || typeof value !== 'object') return [];
    const row=value as Record<string,unknown>;
    if (typeof row.category !== 'string' || typeof row.material !== 'string' || typeof row.quantity !== 'string') return [];
    // Resolve only against the current catalogue; never trust a transferred rate or total.
    if (!Object.prototype.hasOwnProperty.call(scrapRates,row.category)) return [];
    const category = scrapRates[row.category];
    if (!Object.prototype.hasOwnProperty.call(category,row.material) || !canEstimate(category[row.material])) return [];
    const unit=getRateUnit(row.material);
    if (row.unit !== unit || !(Number(parseQuantity(row.quantity,unit)) > 0)) return [];
    const key=JSON.stringify([row.category,row.material]);
    if (seen.has(key)) return [];
    seen.add(key);
    return [{id:'quote-'+index,category:row.category,material:row.material,quantity:row.quantity,
      estimatedValue:calculateItemValue(row.category,row.material,row.quantity)}];
  });
}
