import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { ScrapRate } from '@/data/scrapRates';
import { categoriesFor } from '@/lib/scrapUx';
import { filterCatalog, type CatalogFilter, type SortOrder } from '@/lib/scrapCatalog';
import { materialTranslation } from '@/lib/scrapLanguages';
import { useScrapExperience } from './ScrapExperience';

export function useRateCatalog(rates: ScrapRate[]) {
  const { language } = useScrapExperience();
  const [filter,setFilter] = useState<CatalogFilter>({search:'',category:'All',unit:'all',sort:'category',priceAvailability:'all'});
  const [limit,setLimit] = useState(8);
  const matches = filterCatalog(rates,filter,name => materialTranslation(name,language));
  const update = (next: Partial<CatalogFilter>) => {setFilter(old => ({...old,...next}));setLimit(8);};
  return { filter, update, matches, visible:matches.slice(0,limit), categories:categoriesFor(rates),
    units:[...new Set(rates.map(r=>r.unit.trim().toLowerCase()))].sort(),
    more:()=>setLimit(old=>old+8), less:()=>setLimit(8), expanded:limit>8, hasMore:limit<matches.length };
}
type Catalog = ReturnType<typeof useRateCatalog>;
export function RateControls({ catalog }: { catalog: Catalog }) {
  const {t,language} = useScrapExperience();
  const {filter,update,categories,units,matches,visible}=catalog;
  return <div lang={language} data-catalog-controls className="mb-6 rounded-lg border border-border bg-background/95 p-4 shadow-soft space-y-4">
    <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="text-xs block"><span className="sr-only">{t.search}</span><Input aria-label={t.search} type="search" className="h-11" value={filter.search} onChange={e=>update({search:e.target.value})} placeholder={t.search} /></label>
      <label className="text-xs space-y-1 block"><span>{t.sort}</span><select aria-label={t.sort} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm min-w-0" value={filter.sort} onChange={e=>update({sort:e.target.value as SortOrder})}><option value="category">{t.sortRecommended}</option><option value="name">{t.sortName}</option><option value="recent">{t.sortRecent}</option><option value="low">{t.sortLow}</option><option value="high">{t.sortHigh}</option></select></label>
      <label className="text-xs space-y-1 block"><span>{t.unit}</span><select aria-label={t.unit} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm" value={filter.unit} onChange={e=>update({unit:e.target.value})}><option value="all">{t.allUnits}</option>{units.map(unit=><option key={unit} value={unit}>{unit}</option>)}</select></label>
      <label className="text-xs space-y-1 block"><span>{t.priceAvailability}</span><select aria-label={t.priceAvailability} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm min-w-0" value={filter.priceAvailability || 'all'} onChange={e=>update({priceAvailability:e.target.value as CatalogFilter['priceAvailability']})}><option value="all">{t.allPrices}</option><option value="priced">{t.publishedPrice}</option><option value="quote">{t.quoteRequired}</option></select></label>
    </div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Material categories">{categories.map(category=><Button key={category} size="sm" className="min-h-11 h-auto px-3" variant={filter.category===category?'default':'outline'} aria-pressed={filter.category===category} onClick={()=>update({category})}>{category}</Button>)}</div>
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground max-w-3xl">{t.categories}</p><Button variant="ghost" size="sm" onClick={()=>update({search:'',category:'All',unit:'all',sort:'category',priceAvailability:'all'})}>{t.resetFilters}</Button></div>
    <p role="status" aria-live="polite" className="text-xs text-muted-foreground" data-catalog-count>{visible.length} / {matches.length} {t.results}</p>
  </div>;
}
export function CatalogPagination({catalog}:{catalog:Catalog}) {
  const {t}=useScrapExperience();
  return <div className="flex justify-center flex-wrap gap-3 my-6">
    {catalog.hasMore && <Button className="min-h-11 h-auto py-3 whitespace-normal" variant="outline" onClick={catalog.more}>{t.showMore}</Button>}
    {catalog.expanded && <Button className="min-h-11 h-auto py-3 whitespace-normal" variant="ghost" onClick={catalog.less}>{t.showLess}</Button>}
  </div>;
}
