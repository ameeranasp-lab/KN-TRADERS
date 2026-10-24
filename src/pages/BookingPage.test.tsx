import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import BookingPage from './BookingPage';
const mocks = vi.hoisted(() => ({ insert: vi.fn(), toast: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ insert: mocks.insert }) } }));
vi.mock('@/hooks/use-toast', () => ({ toast: mocks.toast }));
vi.mock('@/hooks/useSiteSettings', () => ({ useFeature: (key: string) => key !== 'photoUpload' }));
vi.mock('@/components/PhotoUpload', () => ({ default: () => null }));
vi.mock('@/components/DateTimeSelector', () => ({ default: (p: { onDateChange: (d: Date) => void; onTimeSlotChange: (s: string) => void }) => <button onClick={() => { p.onDateChange(new Date(2026, 11, 15)); p.onTimeSlotChange('10:00 AM - 12:00 PM'); }}>Set preferred date</button> }));
vi.mock('@/components/TermsAcceptance', () => ({ default: (p: { onAcceptChange: (v: boolean) => void }) => <button onClick={() => p.onAcceptChange(true)}>Accept terms</button> }));
vi.mock('@/components/ScrapItemsList', () => ({ default: (p: { scrapItems: { id: string }[]; onAddItem: () => void; onUpdateItem: (id: string, key: string, value: string) => void }) => <><button onClick={p.onAddItem}>Add test material</button><button onClick={() => { const id = p.scrapItems[0].id; p.onUpdateItem(id, 'category', 'Metal'); p.onUpdateItem(id, 'material', 'Iron'); p.onUpdateItem(id, 'quantity', '20'); p.onUpdateItem(id, 'estimatedValue', '600'); }}>Set test material</button></> }));
async function submit() {
  render(<MemoryRouter><BookingPage /></MemoryRouter>);
  for (const [id, value] of Object.entries({ name: ' Test Seller ', phone: '98765 43210', address: '10 Central Road, New Delhi', city: 'New Delhi', state: 'Delhi', pincode: '110001' })) fireEvent.change(document.getElementById(id)!, { target: { value } });
  fireEvent.click(screen.getByText('Set preferred date'));
  fireEvent.click(screen.getByText('Add test material'));
  fireEvent.click(screen.getByText('Set test material'));
  fireEvent.click(screen.getByText('Accept terms'));
  fireEvent.click(screen.getByText('Submit Pickup Request'));
  await waitFor(() => expect(mocks.insert).toHaveBeenCalledOnce());
}
beforeEach(() => { mocks.insert.mockReset(); mocks.toast.mockReset(); });
afterEach(cleanup);
describe('nationwide request submission', () => {
  it('saves normalized location details, a local calendar date and unknown transport charges', async () => {
    mocks.insert.mockResolvedValue({ error: null });
    await submit();
    expect(mocks.insert.mock.calls[0][0][0]).toMatchObject({ name: 'Test Seller', phone: '9876543210', city: 'New Delhi', state: 'Delhi', pincode: '110001', preferred_date: '2026-12-15', distance: null, pickup_fee: null, total_estimate: 600, status: 'pending' });
  });
  it('recovers from a failed request and allows retry', async () => {
    mocks.insert.mockRejectedValue(new Error('offline'));
    await submit();
    await waitFor(() => expect(screen.getByText('Submit Pickup Request')).toBeEnabled());
    expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Booking Failed' }));
  });
});
