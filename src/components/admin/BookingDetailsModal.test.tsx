import type { ReactNode } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({ from: vi.fn(), update: vi.fn(), eq: vi.fn(), select: vi.fn(), save: vi.fn(), invoke: vi.fn(), toast: vi.fn(), onUpdate: vi.fn(), onClose: vi.fn() }));
vi.mock('@/hooks/use-toast', () => ({ toast: mock.toast }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: mock.from, functions: { invoke: mock.invoke } } }));
// Keep selection deterministic in JSDOM; the real modal and mutation path are exercised.
vi.mock('@/components/ui/select', () => ({
  Select: ({ value, onValueChange, children, disabled }: { value: string; onValueChange: (value: string) => void; children: ReactNode; disabled?: boolean }) => <select aria-label="Booking status" value={value} disabled={disabled} onChange={event => onValueChange(event.target.value)}>{children}</select>,
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: ReactNode }) => <option value={value}>{children}</option>,
}));

import BookingDetailsModal from './BookingDetailsModal';
const booking = { id: 'synthetic-booking', created_at: '2026-11-16T00:00:00Z', name: 'Synthetic customer', email: 'synthetic@example.invalid', phone: '0000000000', address: 'Synthetic site', pincode: null, city: null, state: null, preferred_date: '2026-11-16', preferred_time: 'Flexible', scrap_items: [], notes: null, distance: null, pickup_fee: null, total_estimate: null, status: 'pending' };
const show = (initialStatus = 'pending') => render(<BookingDetailsModal booking={{ ...booking, status: initialStatus }} open onUpdate={mock.onUpdate} onClose={mock.onClose} />);
beforeEach(() => {
  vi.clearAllMocks();
  mock.from.mockReturnValue({ update: mock.update });
  mock.update.mockReturnValue({ eq: mock.eq });
  mock.eq.mockReturnValue({ select: mock.select });
  mock.select.mockReturnValue({ maybeSingle: mock.save });
  mock.save.mockResolvedValue({ data: { id: booking.id }, error: null });
});
afterEach(cleanup);

describe('confirmed legacy pickup status changes', () => {
  it('offers only the four statuses supported by the existing database', () => {
    show();
    expect(screen.getAllByRole('option').map(option => option.getAttribute('value'))).toEqual(['pending', 'confirmed', 'completed', 'cancelled']);
    expect(screen.getByRole('button', { name: 'Update' })).toBeDisabled();
  });

  it.each(['pending', 'confirmed', 'completed', 'cancelled'])('saves %s only after the matching booking row is acknowledged, without sending a notification', async status => {
    show(status === 'pending' ? 'confirmed' : 'pending');
    fireEvent.change(screen.getByRole('combobox', { name: 'Booking status' }), { target: { value: status } });
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    await waitFor(() => expect(mock.onUpdate).toHaveBeenCalledOnce());
    expect(mock.from).toHaveBeenCalledWith('bookings');
    expect(mock.update).toHaveBeenCalledWith({ status });
    expect(mock.eq).toHaveBeenCalledWith('id', booking.id);
    expect(mock.select).toHaveBeenCalledWith('id');
    expect(mock.save).toHaveBeenCalledOnce();
    expect(mock.toast).toHaveBeenCalledWith({ title: 'Saved', description: 'Booking status updated.' });
    expect(mock.onClose).toHaveBeenCalledOnce();
    expect(mock.invoke).not.toHaveBeenCalled();
  });

  it.each([
    { data: null, error: null },
    { data: { id: 'another-booking' }, error: null },
    { data: null, error: { message: 'denied' } },
  ])('keeps the selection and reports failure when the changed row is not acknowledged (%j)', async result => {
    mock.save.mockResolvedValue(result);
    show();
    fireEvent.change(screen.getByRole('combobox', { name: 'Booking status' }), { target: { value: 'confirmed' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    await waitFor(() => expect(mock.toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Update not confirmed', variant: 'destructive' })));
    expect(screen.getByRole('combobox', { name: 'Booking status' })).toHaveValue('confirmed');
    expect(screen.getByRole('button', { name: 'Update' })).toBeEnabled();
    expect(mock.onClose).not.toHaveBeenCalled();
    expect(mock.onUpdate).not.toHaveBeenCalled();
    expect(mock.invoke).not.toHaveBeenCalled();
  });

  it('retains the selected status on a network exception', async () => {
    mock.save.mockRejectedValue(new Error('offline'));
    show();
    fireEvent.change(screen.getByRole('combobox', { name: 'Booking status' }), { target: { value: 'cancelled' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    await waitFor(() => expect(mock.toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Update not confirmed' })));
    expect(screen.getByRole('combobox', { name: 'Booking status' })).toHaveValue('cancelled');
    expect(mock.onUpdate).not.toHaveBeenCalled();
    expect(mock.onClose).not.toHaveBeenCalled();
    expect(mock.invoke).not.toHaveBeenCalled();
  });

  it('does not submit an unsupported status supplied by an old record', () => {
    show('accepted');
    expect(screen.getByRole('button', { name: 'Update' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(mock.update).not.toHaveBeenCalled();
    expect(mock.invoke).not.toHaveBeenCalled();
  });
});
