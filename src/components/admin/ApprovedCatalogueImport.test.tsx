import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import snapshot from '../../../config/approved-material-rates.json';
const { insert, select } = vi.hoisted(() => ({ insert: vi.fn(), select: vi.fn() }));
vi.mock('@/lib/publicRatesClient', () => ({ publicRatesClient: { from: () => ({ insert }) } }));
import ApprovedCatalogueImport from './ApprovedCatalogueImport';
afterEach(() => { cleanup(); vi.restoreAllMocks(); insert.mockReset(); select.mockReset(); });
it('requires review and confirms every inserted identifier before reporting publication', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(Date.parse(snapshot.observedAt) + 1000);
  insert.mockReturnValue({ select });
  select.mockResolvedValue({ data: snapshot.rows.map(({ id }) => ({ id })), error: null });
  render(<ApprovedCatalogueImport />);
  expect(insert).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Review approved rates' }));
  fireEvent.click(screen.getByRole('button', { name: 'Publish 155 approved rates' }));
  await screen.findByRole('button', { name: 'Publication confirmed' });
  expect(insert).toHaveBeenCalledTimes(1);
  expect(insert.mock.calls[0][0]).toHaveLength(155);
});
it('never reports success for an incomplete backend acknowledgement', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(Date.parse(snapshot.observedAt) + 1000);
  insert.mockReturnValue({ select });
  select.mockResolvedValue({ data: [{ id: snapshot.rows[0].id }], error: null });
  render(<ApprovedCatalogueImport />);
  fireEvent.click(screen.getByRole('button', { name: 'Review approved rates' }));
  fireEvent.click(screen.getByRole('button', { name: 'Publish 155 approved rates' }));
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('could not be confirmed'));
  expect(screen.queryByRole('button', { name: 'Publication confirmed' })).toBeNull();
});
it('disables expired catalogue publication', () => {
  vi.spyOn(Date, 'now').mockReturnValue(Date.parse(snapshot.validUntil));
  render(<ApprovedCatalogueImport />);
  fireEvent.click(screen.getByRole('button', { name: 'Review approved rates' }));
  expect(screen.getByRole('button', { name: 'Publish 155 approved rates' })).toBeDisabled();
  expect(insert).not.toHaveBeenCalled();
});
