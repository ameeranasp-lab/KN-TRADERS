import { describe, expect, it } from 'vitest';
import { parseFeed, proposeRates, type LiveMaterial } from '../../supabase/functions/ai-rate-manager/feed';

const now = Date.parse('2026-12-08T11:30:00Z');
const observation = { material: 'Copper', grade: 'Bare bright', unit: 'kg', marketRate: 800, observedAt: '2026-12-08T11:00:00Z' };
const live: LiveMaterial = {
  id: 'copper-bare-bright', material: 'Copper', grade: 'Bare bright', unit: 'kg',
  rate: 575, category: 'Metal', updated_at: '2026-12-08T10:50:00.000Z',
};
const source = 'https://approved-market.example/rates';
const feed = (rates: unknown[]) => parseFeed({ currency: 'INR', rates }, now);

describe('verified market observations', () => {
  it('rejects wrong currency, stale observation, future date, date overflow, and invalid amounts', () => {
    expect(() => parseFeed({ currency: 'USD', rates: [observation] }, now)).toThrow();
    expect(feed([
      { ...observation, observedAt: '2026-12-08T10:30:00Z' },
      { ...observation, observedAt: '2026-12-08T11:30:01Z' },
      { ...observation, marketRate: -1 },
      { ...observation, marketRate: '800' },
      { ...observation, unit: 'lbs' },
    ])).toEqual([]);
    expect(parseFeed({
      currency: 'INR', rates: [{ ...observation, observedAt: '2026-02-29T11:00:00Z' }],
    }, Date.parse('2026-03-01T11:30:00Z'))).toEqual([]);
  });

  it('applies the configured margin and retains price provenance and exact identity', () => {
    expect(proposeRates([live, { ...live, grade: '', id: 'generic' }], feed([observation]), 25, source))
      .toMatchObject([{
        rate_id: live.id, grade: live.grade, unit: live.unit,
        market_rate: 800, suggested_rate: 600, current_rate: 575, source_url: source,
        source_observed_at: '2026-12-08T11:00:00.000Z', based_on_updated_at: live.updated_at,
      }]);
  });

  it('leaves duplicate identities, mismatched units and moves beyond 20% for review', () => {
    expect(proposeRates([live], feed([observation, { ...observation, marketRate: 810 }]), 25, source)).toEqual([]);
    expect(proposeRates([live, { ...live, id: 'second' }], feed([observation]), 25, source)).toEqual([]);
    expect(proposeRates([live], feed([{ ...observation, unit: 'piece' }]), 25, source)).toEqual([]);
    expect(proposeRates([live], feed([{ ...observation, marketRate: 1000 }]), 25, source)).toEqual([]);
  });
});
