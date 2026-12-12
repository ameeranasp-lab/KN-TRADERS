import type { ScrapRate } from '@/data/scrapRates';
import { categoriesFor, normalizeCategory, parseQuantity, lineEstimate } from './scrapUx';
import { canEstimateRate } from './rateFreshness';
export type SortOrder = 'category' | 'name' | 'low' | 'high' | 'recent';
export interface CatalogFilter { search: string; category: string; unit: string; sort: SortOrder; priceAvailability?: 'all' | 'priced' | 'quote' }
export function filterCatalog(rates: ScrapRate[], filter: CatalogFilter, translate: (name: string) => string = () => '') {
  const query = filter.search.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const synonyms:Record<string,string>={aluminium:'aluminum al',copper:'cu',brass:'brass',iron:'ferrous cast iron','ms scrap':'mild steel ms','steel':'mild steel ms','stainless steel':'stainless ss'};
  const categories = categoriesFor(rates);
  return rates.filter(r => (filter.category === 'All' || normalizeCategory(r.category) === filter.category)
    && (filter.unit === 'all' || r.unit.trim().toLowerCase() === filter.unit)
    && (!filter.priceAvailability || filter.priceAvailability === 'all' || (filter.priceAvailability === 'priced' ? canEstimateRate(r) : !canEstimateRate(r)))
    && query.every(term => [r.material,r.grade || '',r.description,r.category,normalizeCategory(r.category),translate(r.material),synonyms[r.material.toLowerCase()] || '', 'scrap'].join(' ').toLocaleLowerCase().includes(term)))
    .sort((a,b) => {
      const byName = () => a.material.localeCompare(b.material, 'en') || a.id.localeCompare(b.id);
      if (filter.sort === 'name') return byName();
      if (filter.sort === 'recent') return (Date.parse(b.lastUpdated || '') || 0) - (Date.parse(a.lastUpdated || '') || 0) || byName();
      if (filter.sort === 'low' || filter.sort === 'high') {
        // Never compare a price per piece directly against a price per kg.
        const unitOrder = a.unit.trim().toLowerCase().localeCompare(b.unit.trim().toLowerCase());
        if (unitOrder) return unitOrder;
        if (canEstimateRate(a) !== canEstimateRate(b)) return canEstimateRate(a) ? -1 : 1;
        return (filter.sort === 'low' ? a.rate - b.rate : b.rate - a.rate) || byName();
      }
      return categories.indexOf(normalizeCategory(a.category)) - categories.indexOf(normalizeCategory(b.category)) || byName();
    });
}
export function readQuoteCart(raw: string | null): Record<string,string> {
  try {
    const value: unknown = JSON.parse(raw ?? '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).slice(0,100).filter(([id,qty]) =>
      id.length > 0 && id.length <= 100 && typeof qty === 'string' && /^\d{1,7}(?:\.\d{1,3})?$/.test(qty)));
  } catch { return {}; }
}
export function cartLines(rates: ScrapRate[], quantities: Record<string,string>) {
  return rates.filter(r => (parseQuantity(quantities[r.id] ?? '',r.unit) ?? 0) > 0)
    .map(r => ({ ...r, quantity: quantities[r.id], estimatedValue: canEstimateRate(r) ? lineEstimate(r.rate, Number(quantities[r.id])) : 0 }));
}

