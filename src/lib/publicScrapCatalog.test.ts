import { describe, expect, it } from 'vitest';
import { FIXED_SCRAP_RATES, type ScrapRate } from '@/data/scrapRates';
import { buildPublicScrapCatalog } from './publicScrapCatalog';

const copper: ScrapRate = {
  id: 'db-copper',
  category: 'Metal',
  material: 'Copper',
  unit: 'kg',
  grade: 'Bare bright',
  description: 'Bare bright copper wire',
  rate: 650,
  trend: 'stable',
  lastUpdated: '2025-02-01T10:00:00Z',
  validUntil: '2025-02-02T10:00:00Z',
};

describe('buildPublicScrapCatalog', () => {
  it('lists every established material without a fixture price or booking identity', () => {
    const entries = buildPublicScrapCatalog([]);

    expect(entries).toHaveLength(23);
    expect(entries.map(({ material, category, unit, description }) => ({ material, category, unit, description })))
      .toEqual(FIXED_SCRAP_RATES.map(({ material, category, unit, description }) => ({ material, category, unit, description })));
    expect(new Set(entries.map(entry => entry.key)).size).toBe(entries.length);
    for (const entry of entries) {
      expect(entry.kind).toBe('unpriced');
      expect(entry).not.toHaveProperty('rate');
      expect(entry).not.toHaveProperty('id');
      expect(entry).not.toHaveProperty('lastUpdated');
    }
  });

  it('preserves grade-specific and added publications, including expired prices', () => {
    const copperGrade = { ...copper, id: 'db-copper-mixed', material: ' COPPER ', grade: 'Mixed' };
    const added = { ...copper, id: 'db-zinc', material: 'Zinc', grade: 'Clean' };
    const entries = buildPublicScrapCatalog([copper, copperGrade, added]);

    expect(entries).toHaveLength(25);
    expect(entries.filter(entry => entry.kind === 'published')).toEqual([
      { ...copper, kind: 'published', key: 'rate:db-copper' },
      { ...copperGrade, kind: 'published', key: 'rate:db-copper-mixed' },
      { ...added, kind: 'published', key: 'rate:db-zinc' },
    ]);
    expect(entries.find(entry => entry.kind === 'unpriced' && entry.material === 'Copper')).toBeUndefined();
  });

  it('keeps the established per-kg entry when a publication uses another unit', () => {
    const tonne = { ...copper, id: 'db-copper-tonne', unit: 'tonne' };
    const entries = buildPublicScrapCatalog([tonne]).filter(entry => entry.material === 'Copper');

    expect(entries).toMatchObject([
      { kind: 'published', id: 'db-copper-tonne', unit: 'tonne' },
      { kind: 'unpriced', unit: 'kg' },
    ]);
  });
});
