import catalogue from '../../config/approved-material-rates.json';
import type { ScrapRate } from '../data/scrapRates';

const identity = (row: Pick<ScrapRate, 'material' | 'grade' | 'unit'>) =>
  JSON.stringify([row.material.trim().toLowerCase(), (row.grade || '').trim().toLowerCase(), row.unit.trim().toLowerCase()]);

/** Catalogue membership is independent of pricing publication. Never expose proposed prices. */
export function allMaterialListings(published: ScrapRate[]): ScrapRate[] {
  const records = [...published];
  const keys = new Set(records.map(identity));
  for (const row of catalogue.rows) {
    const key = identity(row);
    if (keys.has(key)) continue;
    keys.add(key);
    records.push({ id: `catalogue-${row.id}`, material: row.material, grade: row.grade,
      category: row.category, unit: row.unit, description: row.description,
      rate: 0, trend: 'stable' });
  }
  return records;
}
