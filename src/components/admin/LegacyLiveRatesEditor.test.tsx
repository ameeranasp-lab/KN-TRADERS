import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => ({
  from: vi.fn(), readSelect: vi.fn(), mutationSelect: vi.fn(), order: vi.fn(),
  update: vi.fn(), insert: vi.fn(), deletion: vi.fn(), eq: vi.fn(),
  save: vi.fn(), add: vi.fn(), remove: vi.fn(), success: vi.fn(), error: vi.fn(),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: mock.from } }));
vi.mock('sonner', () => ({ toast: { success: mock.success, error: mock.error } }));

import LegacyLiveRatesEditor from './LegacyLiveRatesEditor';

const copper = {
  id: 'copper', category: 'Metal', material: 'Copper', rate: 1300, unit: 'kg', description: 'Clean copper',
  sort_order: 1, is_active: true, updated_at: '2026-09-06T00:00:00Z',
};
const iron = { ...copper, id: 'iron', material: 'Iron', rate: 40, sort_order: 2 };
const legacyColumns = new Set(['id', 'category', 'material', 'rate', 'unit', 'description', 'sort_order', 'is_active', 'updated_at', 'updated_by']);

beforeEach(() => {
  vi.resetAllMocks();
  mock.order.mockResolvedValue({ data: [copper], error: null });
  mock.save.mockImplementation(async (value: Record<string, unknown>, id: string) => ({ data: { ...copper, ...value, id }, error: null }));
  mock.add.mockImplementation(async (value: Record<string, unknown>) => ({ data: { ...value, id: 'new-item', is_active: true, updated_at: '2026-11-16T00:00:00Z' }, error: null }));
  mock.remove.mockImplementation(async (id: string) => ({ data: { id }, error: null }));
  mock.from.mockImplementation(() => ({
    select: (columns: string) => {
      mock.readSelect(columns);
      return { order: mock.order };
    },
    update: (value: Record<string, unknown>) => {
      mock.update(value);
      return { eq: (field: string, id: string) => {
        mock.eq(field, id);
        return { select: (columns: string) => {
          mock.mutationSelect(columns);
          return { single: () => mock.save(value, id) };
        } };
      } };
    },
    insert: (value: Record<string, unknown>) => {
      mock.insert(value);
      return { select: (columns: string) => {
        mock.mutationSelect(columns);
        return { single: () => mock.add(value) };
      } };
    },
    delete: () => {
      mock.deletion();
      return { eq: (field: string, id: string) => {
        mock.eq(field, id);
        return { select: (columns: string) => {
          mock.mutationSelect(columns);
          return { single: () => mock.remove(id) };
        } };
      } };
    },
  }));
});
afterEach(cleanup);

const fillNewItem = (price = '320') => {
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: ' Metal ' } });
  fireEvent.change(screen.getByLabelText('Item'), { target: { value: ' Brass ' } });
  fireEvent.change(screen.getByLabelText('Price (₹)'), { target: { value: price } });
  fireEvent.change(screen.getByLabelText('Note (optional)'), { target: { value: ' Clean brass ' } });
};

describe('legacy-compatible rates editor', () => {
  it('loads only pre-migration columns without writes or timestamp refreshes on read', async () => {
    render(<LegacyLiveRatesEditor />);
    expect(await screen.findByLabelText('Price for Copper')).toHaveValue(1300);
    expect(mock.from).toHaveBeenCalledWith('live_scrap_rates');
    expect(mock.readSelect).toHaveBeenCalledTimes(1);
    expect(mock.order).toHaveBeenCalledWith('sort_order', { ascending: true });
    expect(mock.readSelect.mock.calls[0][0].split(',').every((column: string) => legacyColumns.has(column.trim()))).toBe(true);
    expect(mock.readSelect.mock.calls[0][0]).not.toMatch(/grade|valid_until|rate_publications|workspace|\*/);
    expect(mock.update).not.toHaveBeenCalled();
    expect(mock.insert).not.toHaveBeenCalled();
    expect(mock.deletion).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
  });

  it('waits for the server to acknowledge the exact changed row before reporting success', async () => {
    let acknowledge: (value: unknown) => void;
    mock.save.mockImplementation(() => new Promise(resolve => { acknowledge = resolve; }));
    render(<LegacyLiveRatesEditor />);
    fireEvent.change(await screen.findByLabelText('Price for Copper'), { target: { value: '1200.5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));
    expect(mock.save).toHaveBeenCalledTimes(1);
    expect(mock.eq).toHaveBeenCalledWith('id', 'copper');
    expect(mock.success).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    expect(mock.update.mock.calls[0][0]).toEqual({ rate: 1200.5, updated_by: 'admin', updated_at: expect.any(String) });
    expect(Number.isFinite(Date.parse(mock.update.mock.calls[0][0].updated_at))).toBe(true);
    expect(Object.keys(mock.update.mock.calls[0][0]).every(column => legacyColumns.has(column))).toBe(true);
    expect(mock.mutationSelect.mock.calls[0][0].split(',').every((column: string) => legacyColumns.has(column.trim()))).toBe(true);
    await act(async () => acknowledge({ data: { ...copper, rate: 1200.5 }, error: null }));
    await waitFor(() => expect(mock.success).toHaveBeenCalledWith('1 price saved.'));
    expect(screen.getByLabelText('Price for Copper')).toHaveValue(1200.5);
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
    expect(mock.order).toHaveBeenCalledTimes(1);
  });

  it.each([
    { data: null, error: null },
    { data: null, error: { message: 'permission denied' } },
    { data: { ...copper, id: 'another-row', rate: 1200 }, error: null },
    { data: copper, error: null },
  ])('retains edits when the changed row is not confirmed: %j', async result => {
    mock.save.mockResolvedValue(result);
    render(<LegacyLiveRatesEditor />);
    const price = await screen.findByLabelText('Price for Copper');
    fireEvent.change(price, { target: { value: '1200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));
    await waitFor(() => expect(mock.error).toHaveBeenCalledWith('Saved 0 of 1 changes. Unsaved edits remain for retry.'));
    expect(price).toHaveValue(1200);
    expect(screen.getByRole('button', { name: 'Save 1 change' })).toBeEnabled();
    expect(mock.success).not.toHaveBeenCalled();
    expect(mock.order).toHaveBeenCalledTimes(1);
  });

  it('handles a rejected save without losing the draft or leaving controls locked', async () => {
    mock.save.mockRejectedValue(new Error('network unavailable'));
    render(<LegacyLiveRatesEditor />);
    const price = await screen.findByLabelText('Price for Copper');
    fireEvent.change(price, { target: { value: '1200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));
    await waitFor(() => expect(mock.error).toHaveBeenCalled());
    expect(price).toHaveValue(1200);
    expect(price).toBeEnabled();
    expect(mock.success).not.toHaveBeenCalled();
  });

  it('keeps only failed changes pending after a partially confirmed batch', async () => {
    mock.order.mockResolvedValue({ data: [copper, iron], error: null });
    mock.save.mockImplementation(async (value: Record<string, unknown>, id: string) => id === 'copper'
      ? { data: { ...copper, ...value }, error: null }
      : { data: null, error: { message: 'denied' } });
    render(<LegacyLiveRatesEditor />);
    fireEvent.change(await screen.findByLabelText('Price for Copper'), { target: { value: '1200' } });
    fireEvent.change(screen.getByLabelText('Price for Iron'), { target: { value: '45' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save 2 changes' }));
    await waitFor(() => expect(mock.error).toHaveBeenCalledWith('Saved 1 of 2 changes. Unsaved edits remain for retry.'));
    expect(screen.getByRole('button', { name: 'Save 1 change' })).toBeEnabled();
    expect(screen.getByLabelText('Price for Iron')).toHaveValue(45);
    mock.save.mockResolvedValue({ data: { ...iron, rate: 45 }, error: null });
    fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));
    await waitFor(() => expect(mock.success).toHaveBeenCalledWith('1 price saved.'));
    expect(mock.save.mock.calls[2][1]).toBe('iron');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
  });

  it.each(['', '-1', '1e309', 'NaN'])('rejects an empty, negative or non-finite edited price: %s', async value => {
    render(<LegacyLiveRatesEditor />);
    fireEvent.change(await screen.findByLabelText('Price for Copper'), { target: { value } });
    fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));
    expect(mock.error).toHaveBeenCalledWith('Enter a finite, nonnegative price.');
    expect(mock.update).not.toHaveBeenCalled();
    expect(mock.success).not.toHaveBeenCalled();
  });

  it('accepts zero as a deliberately saved nonnegative price', async () => {
    render(<LegacyLiveRatesEditor />);
    fireEvent.change(await screen.findByLabelText('Price for Copper'), { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));
    await waitFor(() => expect(mock.success).toHaveBeenCalled());
    expect(mock.update.mock.calls[0][0].rate).toBe(0);
  });

  it('adds a trimmed item through legacy columns after server acknowledgement', async () => {
    render(<LegacyLiveRatesEditor />);
    await screen.findByLabelText('Price for Copper');
    fillNewItem('0');
    fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
    await waitFor(() => expect(mock.success).toHaveBeenCalledWith('Brass added'));
    expect(mock.insert).toHaveBeenCalledWith({ category: 'Metal', material: 'Brass', rate: 0, unit: 'kg', description: 'Clean brass', sort_order: 2, updated_by: 'admin' });
    expect(screen.getByLabelText('Price for Brass')).toHaveValue(0);
    expect(screen.getByLabelText('Item')).toHaveValue('');
    expect(mock.order).toHaveBeenCalledTimes(1);
  });

  it.each(['', '-1', '1e309'])('rejects invalid new-item price %s without sending an insert', async price => {
    render(<LegacyLiveRatesEditor />);
    await screen.findByLabelText('Price for Copper');
    fillNewItem(price);
    fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
    expect(mock.error).toHaveBeenCalledWith('Enter a finite, nonnegative price.');
    expect(mock.insert).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Item')).toHaveValue(' Brass ');
  });

  it('retains the complete new-item draft when an insert is not confirmed', async () => {
    mock.add.mockResolvedValue({ data: null, error: null });
    render(<LegacyLiveRatesEditor />);
    await screen.findByLabelText('Price for Copper');
    fillNewItem();
    fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
    await waitFor(() => expect(mock.error).toHaveBeenCalledWith('The new item could not be confirmed. Your draft remains for retry.'));
    expect(screen.getByLabelText('Category')).toHaveValue(' Metal ');
    expect(screen.getByLabelText('Item')).toHaveValue(' Brass ');
    expect(screen.getByLabelText('Price (₹)')).toHaveValue(320);
    expect(screen.getByLabelText('Note (optional)')).toHaveValue(' Clean brass ');
    expect(mock.success).not.toHaveBeenCalled();
  });

  it('changes visibility only after acknowledgement, retaining price edits and the old timestamp', async () => {
    mock.save.mockResolvedValue({ data: { id: 'copper', is_active: false }, error: null });
    render(<LegacyLiveRatesEditor />);
    const price = await screen.findByLabelText('Price for Copper');
    fireEvent.change(price, { target: { value: '1200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Hide Copper' }));
    await waitFor(() => expect(mock.success).toHaveBeenCalledWith('Copper hidden from the site'));
    expect(mock.update).toHaveBeenCalledWith({ is_active: false });
    expect(mock.mutationSelect).toHaveBeenCalledWith('id,is_active');
    expect(screen.getByRole('button', { name: 'Show Copper' })).toBeEnabled();
    expect(price).toHaveValue(1200);
    expect(screen.getByRole('button', { name: 'Save 1 change' })).toBeEnabled();
    expect(mock.order).toHaveBeenCalledTimes(1);
  });

  it('keeps visibility and drafts unchanged on an unacknowledged visibility update', async () => {
    mock.save.mockResolvedValue({ data: null, error: null });
    render(<LegacyLiveRatesEditor />);
    const price = await screen.findByLabelText('Price for Copper');
    fireEvent.change(price, { target: { value: '1200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Hide Copper' }));
    await waitFor(() => expect(mock.error).toHaveBeenCalled());
    expect(screen.getByRole('button', { name: 'Hide Copper' })).toBeEnabled();
    expect(price).toHaveValue(1200);
    expect(mock.success).not.toHaveBeenCalled();
  });

  it('removes an item only after the exact deleted ID is returned', async () => {
    render(<LegacyLiveRatesEditor />);
    await screen.findByLabelText('Price for Copper');
    fireEvent.click(screen.getByRole('button', { name: 'Delete Copper' }));
    await waitFor(() => expect(mock.success).toHaveBeenCalledWith('Copper removed'));
    expect(mock.eq).toHaveBeenCalledWith('id', 'copper');
    expect(mock.mutationSelect).toHaveBeenCalledWith('id');
    expect(screen.queryByLabelText('Price for Copper')).not.toBeInTheDocument();
  });

  it('retains a row and its price draft after unconfirmed deletion', async () => {
    mock.remove.mockResolvedValue({ data: null, error: { message: 'denied' } });
    render(<LegacyLiveRatesEditor />);
    const price = await screen.findByLabelText('Price for Copper');
    fireEvent.change(price, { target: { value: '1200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete Copper' }));
    await waitFor(() => expect(mock.error).toHaveBeenCalled());
    expect(price).toHaveValue(1200);
    expect(screen.getByRole('button', { name: 'Save 1 change' })).toBeEnabled();
    expect(mock.success).not.toHaveBeenCalled();
  });

  it('shows a retryable read error and prevents adding against an unknown list', async () => {
    mock.order.mockResolvedValueOnce({ data: null, error: { message: 'denied' } });
    render(<LegacyLiveRatesEditor />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Rates could not be loaded');
    expect(screen.getByRole('button', { name: 'Add item' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Retry loading rates' }));
    expect(await screen.findByLabelText('Price for Copper')).toHaveValue(1300);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(mock.update).not.toHaveBeenCalled();
  });
});
