import { describe, expect, it } from 'vitest';
import { calculateFare, readTariff } from '../../supabase/functions/transport-quote/fare';
describe('configured transport tariff', () => {
  it('keeps absent and invalid tariffs disabled', () => {
    expect(readTariff(() => undefined)).toBeNull();
    expect(readTariff(() => '')).toBeNull();
    expect(readTariff(() => '-1')).toBeNull();
  });
  it('calculates distance, included kilometres and minimum without rounding distance first', () => {
    const tariff = {base: 50, perKm: 10, minimum: 100, freeKm: 5, multiplier: 1};
    expect(calculateFare(2000, tariff)).toBe(100);
    expect(calculateFare(12550, tariff)).toBe(125.5);
    expect(calculateFare(12550, {...tariff, multiplier:2})).toBe(251);
    expect(() => calculateFare(NaN, tariff)).toThrow();
  });
});
