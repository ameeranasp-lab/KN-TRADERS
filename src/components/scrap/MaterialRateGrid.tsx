import { Box, CircuitBoard, Cog, FileText, Layers3, Recycle, type LucideIcon } from 'lucide-react';
import { useScrapExperience, MaterialLabel, QuantityInput, WeeklyTrend } from './ScrapExperience';
import RateFreshnessDetails from './RateFreshnessDetails';
import { canEstimateRate } from '@/lib/rateFreshness';
import type { PublicScrapCatalogEntry } from '@/lib/publicScrapCatalog';
import { normalizeCategory, seriesKey, weekTrend, type HistorySeries } from '@/lib/scrapUx';
import './material-rate-grid.css';

const categoryIcons = new Map<string, LucideIcon>([
  ['Metal', Layers3],
  ['Industrial', Cog],
  ['Paper', FileText],
  ['Plastic', Recycle],
  ['Electronics', CircuitBoard],
]);

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

type Props = {
  materials: PublicScrapCatalogEntry[];
  history: HistorySeries[];
  loading: boolean;
  allowUnpricedPickup?: boolean;
};

export default function MaterialRateGrid({ materials, history, loading, allowUnpricedPickup = false }: Props) {
  const { language, t } = useScrapExperience();
  const now = Date.now();
  const historyByIdentity = new Map(history.map(series => [
    seriesKey(series.material, series.unit, series.grade, series.rateId), series,
  ]));

  return (
    <ul className="material-rate-grid" aria-label="Scrap buying rates" aria-busy={loading}>
      {materials.map(material => {
        const category = normalizeCategory(material.category);
        const Icon = categoryIcons.get(category) ?? Box;
        const publication = material.kind === 'published' ? material : null;
        const rate = publication && canEstimateRate(publication, now) ? publication : null;
        const trend = rate && weekTrend(historyByIdentity.get(seriesKey(rate.material, rate.unit, rate.grade, rate.id)), rate, now);

        return (
          <li className="material-rate-card" key={material.key} data-category={category}>
            <div className="material-rate-card__header">
              <span className="material-rate-card__icon"><Icon size={22} aria-hidden="true" /></span>
              <div>
                <p className="material-rate-card__category">{category}</p>
                <h3><MaterialLabel material={material.material} grade={material.grade} /></h3>
              </div>
            </div>
            {material.description && <p className="material-rate-card__description">{material.description}</p>}
            <div className="material-rate-card__price" data-current={Boolean(rate)}>
              {rate ? (
                <p className="material-rate-card__amount">
                  {money.format(rate.rate)}
                  <small><span aria-hidden="true"> / </span><span className="sr-only"> per </span>{rate.unit}</small>
                </p>
              ) : (
                <div>
                  <p className="material-rate-card__status" lang={language}>{loading && !publication ? 'Checking rate…' : t.requestCurrentQuote}</p>
                  <p className="material-rate-card__unit"><span lang={language}>{t.unit}</span> {material.unit}</p>
                </div>
              )}
              {trend && <WeeklyTrend trend={trend} unit={material.unit} />}
            </div>
            {publication && <RateFreshnessDetails rate={publication} language={language} compact />}
            {publication && (rate || allowUnpricedPickup) && (
              <div className="material-rate-card__estimate"><QuantityInput rate={publication} /></div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
