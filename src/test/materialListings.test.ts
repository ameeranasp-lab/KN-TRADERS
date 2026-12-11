import { expect, it } from 'vitest';
import { allMaterialListings } from '../lib/materialListings';
import catalogue from '../../config/approved-material-rates.json';
it('shows every approved material-grade-unit without requiring database publication', () => {
  const rows = allMaterialListings([]);
  expect(rows).toHaveLength(155);
  for (const source of catalogue.rows) expect(rows.some(row => row.material === source.material && row.grade === source.grade && row.unit === source.unit)).toBe(true);
  expect(rows.every(row => row.rate === 0 && !row.lastUpdated)).toBe(true);
});
it('preserves published prices and existing materials without duplicating matched grades', () => {
  const source = catalogue.rows[0];
  const published = { ...source, id: 'database-row', rate: 900, trend: 'stable' as const, lastUpdated: '2026-12-11T10:00:00Z' };
  const rows = allMaterialListings([published]);
  expect(rows).toHaveLength(155);
  expect(rows[0]).toBe(published);
  expect(rows.filter(row => row.material === source.material && row.grade === source.grade && row.unit === source.unit)).toHaveLength(1);
});
