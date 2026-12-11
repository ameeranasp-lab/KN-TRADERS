import snapshot from '../../config/approved-material-rates.json';
import type { ScrapRate } from '@/data/scrapRates';
import { benchmarkSnapshotFresh } from './benchmarkCatalogue';
import { canEstimateRate } from './rateFreshness';

const approved = new Map(snapshot.rows.map(row => [row.id, row]));

/** A public comparison requires the matching published database record and a fresh source. */
export function publishedBenchmark(rate: ScrapRate, now = Date.now()) {
  const row = approved.get(rate.id);
  if (!row || !benchmarkSnapshotFresh(snapshot, now) || !canEstimateRate(rate, now)
    || row.material !== rate.material || row.grade !== (rate.grade || '') || row.unit !== rate.unit || row.rate !== rate.rate) return null;
  return { rate: row.marketRate, source: snapshot.sourceName, city: snapshot.sourceCity,
    url: snapshot.sourceUrl, observedAt: snapshot.observedAt, premiumPercent: snapshot.premiumPercent };
}
