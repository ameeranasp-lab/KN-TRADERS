import { describe, expect, it } from 'vitest';
import { benchmarkSnapshotFresh, parseBenchmarkCatalogue, premiumPrice } from '../lib/benchmarkCatalogue';
import { publishedBenchmark } from '../lib/publishedBenchmark';
import { comparisonRows } from '../components/RateComparisonChart';
import snapshot from '../../config/approved-material-rates.json';
import type { ScrapRate } from '../data/scrapRates';
const source = (subcategories: object[]) => ({ success: true, data: { dashboardMaterialPricing: [{ category_name: 'Copper', subcategories }] } });
const now = Date.parse(snapshot.observedAt) + 1000;
const approved = snapshot.rows[0];
const rate: ScrapRate = { ...approved, lastUpdated: approved.updated_at, validUntil: approved.valid_until, trend: 'stable' };
describe('approved benchmark pricing', () => {
  it('applies 2% and rounds upward without losing the premium', () => {
    expect(premiumPrice(1090)).toBe(1111.8);
    expect(premiumPrice(35.8)).toBe(36.52);
    expect(premiumPrice(785)).toBe(800.7);
    for (const base of [0, -1, NaN, Infinity]) expect(() => premiumPrice(base)).toThrow();
  });
  it('uses range upper bounds and keeps piece and kilogram prices independent', () => {
    const rows = parseBenchmarkCatalogue(source([{ subcategory_name: 'Grade A', has_only_kgs_unit_low_price: 10, has_only_kgs_unit_high_price: 20, has_high_price_in_pcs: 300 }]));
    expect(rows.map(row => [row.unit, row.marketRate, row.rate])).toEqual([['piece', 300, 306], ['kg', 20, 20.4]]);
  });
  it('rejects invalid, missing and conflicting source prices', () => {
    expect(() => parseBenchmarkCatalogue(source([{ subcategory_name: 'A', has_only_high_price_in_kgs: null }]))).toThrow();
    expect(() => parseBenchmarkCatalogue(source([{ subcategory_name: 'A' }]))).toThrow();
    expect(() => parseBenchmarkCatalogue(source([{ subcategory_name: 'A', has_only_high_price_in_kgs: 10 }, { subcategory_name: 'a', has_only_high_price_in_kgs: 11 }]))).toThrow(/Conflicting/);
  });
  it('contains unique approved grade/unit records with correct premiums', () => {
    expect(snapshot.rows).toHaveLength(155);
    expect(new Set(snapshot.rows.map(row => row.id)).size).toBe(155);
    for (const row of snapshot.rows) expect(row.rate).toBe(premiumPrice(row.marketRate));
  });
  it('rejects expired, future and overlong snapshots', () => {
    expect(benchmarkSnapshotFresh(snapshot, now)).toBe(true);
    expect(benchmarkSnapshotFresh(snapshot, Date.parse(snapshot.validUntil))).toBe(false);
    expect(benchmarkSnapshotFresh(snapshot, Date.parse(snapshot.observedAt) - 1)).toBe(false);
    expect(benchmarkSnapshotFresh({ ...snapshot, validUntil: new Date(now + 172800000).toISOString() }, now)).toBe(false);
  });
  it('shows source comparisons only for matching fresh published database rows', () => {
    expect(publishedBenchmark(rate, now)?.rate).toBe(approved.marketRate);
    for (const patch of [{ id: 'different' }, { rate: rate.rate + 1 }, { grade: 'different' }, { unit: 'tonne' }]) expect(publishedBenchmark({ ...rate, ...patch }, now)).toBeNull();
    expect(publishedBenchmark(rate, Date.parse(snapshot.validUntil))).toBeNull();
  });
  it('never mixes piece prices into kilogram comparisons or hides recorded dates', () => {
    const rows = comparisonRows([rate, { ...rate, id: 'piece', unit: 'piece' }], 'kg', 'All', now);
    expect(rows).toHaveLength(1);
    expect(rows[0].lastUpdated).toBe(approved.updated_at);
    expect(rows[0].reference).toBe(approved.marketRate);
  });
});
