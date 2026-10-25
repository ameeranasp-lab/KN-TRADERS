import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import BookingDetailsModal from './BookingDetailsModal';
import LiveRatesEditor from './LiveRatesEditor';

const mocks = vi.hoisted(() => ({ update: vi.fn(), insert: vi.fn(), invoke: vi.fn(), toast: vi.fn(), notify: vi.fn(), rows: [{ id: 'rate-1', category: 'Metal', material: 'Copper', rate: 600, unit: 'kg', description: '', sort_order: 1, is_active: true }] }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: () => ({ select: () => ({ order: async () => ({ data: mocks.rows, error: null }) }), update: mocks.update, insert: mocks.insert }),
  functions: { invoke: mocks.invoke },
} }));
vi.mock('@/hooks/use-toast', () => ({ toast: mocks.toast }));
vi.mock('sonner', () => ({ toast: { error: mocks.notify, success: mocks.notify } }));
vi.mock('@/components/ui/select', () => ({
  Select: ({ value, onValueChange, children }: { value: string; onValueChange: (value: string) => void; children: React.ReactNode }) => <><select aria-label="Decision" value={value} onChange={(e) => onValueChange(e.target.value)}><option value="pending">Pending</option><option value="accepted">Accepted</option><option value="declined">Declined</option><option value="completed">Completed</option></select>{children}</>,
  SelectTrigger: () => null, SelectValue: () => null, SelectContent: () => null, SelectItem: () => null,
}));
const booking = { id: 'booking-1', created_at: '2026-10-25', name: 'Test', email: 'test@example.invalid', phone: '1234567890', address: 'Test address', pincode: null, city: null, state: null, preferred_date: '2026-10-26', preferred_time: 'Morning', scrap_items: [], notes: null, distance: null, pickup_fee: null, total_estimate: 0, status: 'pending' };
beforeEach(() => {
  vi.clearAllMocks();
  mocks.update.mockReturnValue({ eq: async () => ({ error: null }) });
  mocks.insert.mockResolvedValue({ error: null });
});
afterEach(cleanup);
describe('admin booking updates', () => {
  it('uses the selected booking status rather than the previous booking draft', () => {
    const props = { open: true, onClose: vi.fn(), onUpdate: vi.fn() };
    const { rerender } = render(<BookingDetailsModal {...props} booking={booking} />);
    fireEvent.change(screen.getByLabelText('Decision'), { target: { value: 'declined' } });
    rerender(<BookingDetailsModal {...props} booking={{ ...booking, id: 'booking-2', status: 'accepted' }} />);
    expect(screen.getByLabelText('Decision')).toHaveValue('accepted');
    expect(screen.getByRole('button', { name: 'Update' })).toBeDisabled();
  });
  it('reports that status saved without falsely claiming failed email delivery succeeded', async () => {
    mocks.invoke.mockResolvedValue({ error: new Error('Delivery failed') });
    render(<BookingDetailsModal booking={booking} open onClose={vi.fn()} onUpdate={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Decision'), { target: { value: 'accepted' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ description: 'Status saved, but email delivery failed. Contact the customer on WhatsApp.' })));
    expect(mocks.update).toHaveBeenCalledWith({ status: 'accepted' });
  });
});
describe('admin exact prices', () => {
  it('rejects negative prices without changing the database', async () => {
    render(<LiveRatesEditor />);
    const input = await screen.findByLabelText('Price for Copper');
    fireEvent.change(input, { target: { value: '-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it('saves zero as a numeric rate', async () => {
    render(<LiveRatesEditor />);
    fireEvent.change(await screen.findByLabelText('Price for Copper'), { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ rate: 0 })));
  });
  it('preserves unsaved price edits when changing visibility', async () => {
    render(<LiveRatesEditor />);
    fireEvent.change(await screen.findByLabelText('Price for Copper'), { target: { value: '620' } });
    fireEvent.click(screen.getByRole('button', { name: 'Hide Copper' }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith({ is_active: false }));
    await waitFor(() => expect(screen.getByLabelText('Price for Copper')).toHaveValue(620));
  });
});