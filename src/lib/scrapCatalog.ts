import type { ScrapRate } from '@/data/scrapRates';
import { categoriesFor, normalizeCategory, parseQuantity, canEstimate, lineEstimate } from './scrapUx';
export type SortOrder = 'category' | 'name' | 'low' | 'high';
export interface CatalogFilter { search: string; category: string; unit: string; sort: SortOrder }
export function filterCatalog(rates: ScrapRate[], filter: CatalogFilter, translate: (name: string) => string = () => '') {
  const query = filter.search.trim().toLocaleLowerCase();
  const categories = categoriesFor(rates);
  return rates.filter(r => (filter.category === 'All' || normalizeCategory(r.category) === filter.category)
    && (filter.unit === 'all' || r.unit.trim().toLowerCase() === filter.unit)
    && [r.material, r.description, translate(r.material)].some(value => value.toLocaleLowerCase().includes(query)))
    .sort((a,b) => {
      const byName = () => a.material.localeCompare(b.material, 'en') || a.id.localeCompare(b.id);
      if (filter.sort === 'name') return byName();
      if (filter.sort === 'low' || filter.sort === 'high') {
        // Never compare a price per piece directly against a price per kg.
        const unitOrder = a.unit.trim().toLowerCase().localeCompare(b.unit.trim().toLowerCase());
        if (unitOrder) return unitOrder;
        if (canEstimate(a.rate) !== canEstimate(b.rate)) return canEstimate(a.rate) ? -1 : 1;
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
  return rates.filter(r => canEstimate(r.rate) && (parseQuantity(quantities[r.id] ?? '',r.unit) ?? 0) > 0)
    .map(r => ({ ...r, quantity: quantities[r.id], estimatedValue: lineEstimate(r.rate, Number(quantities[r.id])) }));
}
