import { resolveRateSelection, calculateItemValue } from '@/utils/pricingCalculator';
import { parseQuantity } from './scrapUx';
export function quoteBookingItems(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  const seen=new Set<string>();
  return raw.slice(0,100).flatMap((value:unknown,index) => {
    if (!value || typeof value !== 'object') return [];
    const row=value as Record<string,unknown>;
    if (typeof row.category !== 'string' || typeof row.material !== 'string' || typeof row.quantity !== 'string') return [];
    // Resolve only against the current catalogue; never trust a transferred rate or total.
    const selected=resolveRateSelection(row.category,typeof row.rateId==='string'?row.rateId:row.material,typeof row.grade==='string'?row.grade:undefined,typeof row.unit==='string'?row.unit:undefined);
    if(!selected || (typeof row.rateId==='string' && selected.material!==row.material))return [];
    const unit=selected.unit;
    if (row.unit !== unit || !(Number(parseQuantity(row.quantity,unit)) > 0)) return [];
    const key=selected.id;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{id:'quote-'+index,rateId:selected.id,grade:selected.grade || '',category:selected.category,material:selected.id,quantity:row.quantity,
      estimatedValue:calculateItemValue(selected.category,selected.id,row.quantity)}];
  });
}
