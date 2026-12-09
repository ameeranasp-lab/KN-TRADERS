import type { ScrapRate } from '@/data/scrapRates';
import { categoriesFor, normalizeCategory, parseQuantity, lineEstimate } from './scrapUx';
import { canEstimateRate } from './rateFreshness';
export type SortOrder = 'category' | 'name' | 'low' | 'high' | 'recent';
export interface CatalogFilter { search: string; category: string; unit: string; sort: SortOrder; priceAvailability?: 'all' | 'priced' | 'quote' }
export type CatalogMaterial = Pick<ScrapRate, 'category' | 'material' | 'description' | 'unit' | 'grade' | 'lastUpdated' | 'validUntil'> &
  Partial<Pick<ScrapRate, 'id' | 'rate'>>;

function hasCurrentPrice(material: CatalogMaterial) {
  return typeof material.rate === 'number' && canEstimateRate({ ...material, rate: material.rate });
}

export function filterCatalog<T extends CatalogMaterial>(rates: T[], filter: CatalogFilter, translate: (name: string) => string = () => '') {
  const query = filter.search.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const synonyms:Record<string,string>={aluminium:'aluminum al',copper:'cu',brass:'brass',iron:'ferrous cast iron','ms scrap':'mild steel ms','steel':'mild steel ms','stainless steel':'stainless ss'};
  const categories = categoriesFor(rates);
  return rates.filter(r => (filter.category === 'All' || normalizeCategory(r.category) === filter.category)
    && (filter.unit === 'all' || r.unit.trim().toLowerCase() === filter.unit)
    && (!filter.priceAvailability || filter.priceAvailability === 'all' || (filter.priceAvailability === 'priced' ? hasCurrentPrice(r) : !hasCurrentPrice(r)))
    && query.every(term => [r.material,r.grade,r.description,r.category,normalizeCategory(r.category),translate(r.material),synonyms[r.material.toLowerCase()] || '', 'scrap'].join(' ').toLocaleLowerCase().includes(term)))
    .sort((a,b) => {
      const byName = () => a.material.localeCompare(b.material, 'en')
        || (a.grade ?? '').localeCompare(b.grade ?? '', 'en')
        || (a.id ?? '').localeCompare(b.id ?? '');
      if (filter.sort === 'name') return byName();
      if (filter.sort === 'recent') return (Date.parse(b.lastUpdated || '') || 0) - (Date.parse(a.lastUpdated || '') || 0) || byName();
      if (filter.sort === 'low' || filter.sort === 'high') {
        // Never compare a price per piece directly against a price per kg.
        const unitOrder = a.unit.trim().toLowerCase().localeCompare(b.unit.trim().toLowerCase());
        if (unitOrder) return unitOrder;
        const aCurrent = hasCurrentPrice(a);
        const bCurrent = hasCurrentPrice(b);
        if (aCurrent !== bCurrent) return aCurrent ? -1 : 1;
        if (!aCurrent) return byName();
        const difference = (a.rate ?? 0) - (b.rate ?? 0);
        return (filter.sort === 'low' ? difference : -difference) || byName();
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
