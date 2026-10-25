import { describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useScrapRates } from './useScrapRates';
const mocks = vi.hoisted(() => ({ setLiveRates: vi.fn() }));
vi.mock('@/utils/pricingCalculator', () => ({ setLiveRates: mocks.setLiveRates }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: () => ({ select: () => ({ eq: () => ({ order: async () => ({ data: [], error: null }) }) }) }),
  channel: () => ({ on: () => ({ subscribe: () => ({}) }) }), removeChannel: vi.fn(),
} }));
describe('admin rate visibility', () => {
  it('returns no rates when all items are hidden instead of restoring fallback prices', async () => {
    const { result } = renderHook(() => useScrapRates());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.rates).toEqual([]);
    expect(mocks.setLiveRates).toHaveBeenCalledWith([]);
  });
});