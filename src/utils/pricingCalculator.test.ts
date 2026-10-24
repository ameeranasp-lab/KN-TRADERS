import { describe, expect, it } from 'vitest';
import { getPickupEstimate } from './pricingCalculator';

describe('nationwide transport estimates', () => {
  it('keeps unknown transport and distance null instead of inventing a fee', () => {
    expect(getPickupEstimate([{ estimatedValue: 500 }, { estimatedValue: 250 }])).toEqual({
      distance: null, pickup_fee: null, total_estimate: 750,
    });
  });
  it('never produces negative or non-finite estimates', () => {
    expect(getPickupEstimate([{ estimatedValue: -5 }, { estimatedValue: NaN }, { estimatedValue: Infinity }, { estimatedValue: 100 }]).total_estimate).toBe(100);
    expect(getPickupEstimate([]).total_estimate).toBe(0);
  });
});
