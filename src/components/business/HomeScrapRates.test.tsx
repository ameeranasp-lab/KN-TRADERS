import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import HomeScrapRates from './HomeScrapRates';

const mock = vi.hoisted(() => ({ rates: [] as Record<string, unknown>[] }));
vi.mock('@/components/scrap/ScrapExperience', () => ({ useScrapExperience: () => ({ rates: mock.rates, ratesLoading: false, ratesError: null, refreshRates: vi.fn() }) }));
vi.mock('@/hooks/useSiteSettings', () => ({ useFeature: () => true }));
afterEach(() => { cleanup(); mock.rates = []; });

it('shows an expired published price with its source date instead of an empty homepage preview', () => {
  mock.rates = [{ id: 'copper', material: 'Copper', unit: 'kg', rate: 1300, lastUpdated: '2026-09-06T08:49:38Z' }];
  render(<MemoryRouter><HomeScrapRates /></MemoryRouter>);
  expect(screen.getByText('₹1,300')).toBeInTheDocument();
  expect(screen.getByText(/Last recorded/)).toHaveTextContent('6 Sept 2026');
  expect(screen.getByRole('status')).toHaveTextContent('Recorded prices');
  expect(screen.getByRole('link', { name: 'View all scrap rates' })).toHaveAttribute('href', '/rates');
});

it('does not present an invalid or undated amount as a published price', () => {
  mock.rates = [{ id: 'copper', material: 'Copper', unit: 'kg', rate: 1300 }];
  render(<MemoryRouter><HomeScrapRates /></MemoryRouter>);
  expect(screen.queryByText('₹1,300')).not.toBeInTheDocument();
  expect(screen.getAllByText('No current rate')).toHaveLength(4);
});
