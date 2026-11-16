import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import RequestTrackingPage from './RequestTrackingPage';
const mock = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mock.invoke } } }));
afterEach(() => { cleanup(); delete window.turnstile; mock.invoke.mockReset(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });
const reference = 'KN-0123456789ABCDEF0123'; const secret = 'a'.repeat(64);
function CurrentLocation() { const location = useLocation(); const navigate = useNavigate(); return <><output aria-label="Current location">{location.pathname}{location.hash}</output><button onClick={() => navigate(`/track-request#reference=KN-0123456789ABCDEF0124&secret=${secret}`)}>Open another private link</button></>; }
function mount(hash = `#reference=${reference}&secret=${secret}`) { return render(<MemoryRouter initialEntries={[`/track-request${hash}`]}><RequestTrackingPage /><CurrentLocation /></MemoryRouter>); }

it('does not send private fragment access until the customer explicitly checks status', async () => {
  mock.invoke.mockResolvedValue({ data: { reference, service: 'CONTACT', status: 'quoted', createdAt: '2026-11-14T09:00:00Z', updatedAt: '2026-11-14T10:00:00Z', internal_notes: 'Private staff note', email: 'private@example.com', history: [{ event: 'quoted', public_message: 'A quotation is ready for review.', created_at: '2026-11-14T10:00:00Z' }], quotes: [{ revision: 2, amount: 1500, currency: 'INR', text: 'Subject to assessment. <img src=x>', created_at: '2026-11-14T10:00:00Z' }] }, error: null });
  mount();
  expect(screen.getByLabelText('Reference')).toHaveValue(reference);
  expect(screen.getByLabelText('Private access key')).toHaveAttribute('type', 'password');
  expect(screen.getByLabelText('Private access key')).toHaveValue(secret);
  expect(mock.invoke).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Check status' }));
  expect(await screen.findByRole('heading', { name: 'Current status: Quoted' })).toHaveFocus();
  expect(screen.getByText('Subject to assessment. <img src=x>')).toBeInTheDocument();
  expect(document.querySelector('img[src="x"]')).toBeNull();
  expect(screen.queryByText('Private staff note')).not.toBeInTheDocument();
  expect(screen.queryByText('private@example.com')).not.toBeInTheDocument();
  expect(mock.invoke).toHaveBeenCalledWith('service-request-track', { body: { reference, secret }, timeout: 25000 });
  fireEvent.click(screen.getByRole('button', { name: 'Hide tracking details' }));
  expect(screen.getByLabelText('Private access key')).toHaveValue('');
  expect(screen.getByLabelText('Current location')).toHaveTextContent(/^\/track-request$/);
  expect(screen.queryByRole('heading', { name: 'Current status: Quoted' })).not.toBeInTheDocument();
});

it('uses the same generic failure for invalid access and an unconfirmed backend response', async () => {
  mount(''); fireEvent.click(screen.getByRole('button', { name: 'Check status' }));
  const failure = screen.getByRole('alert').textContent;
  expect(mock.invoke).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Reference'), { target: { value: reference } });
  fireEvent.change(screen.getByLabelText('Private access key'), { target: { value: secret } });
  mock.invoke.mockResolvedValue({ data: null, error: new Error('not found') });
  fireEvent.click(screen.getByRole('button', { name: 'Check status' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(failure!);
});

it('discards an older private response if the customer changes tracking links while it is pending', async () => {
  let resolve!: (value: unknown) => void;
  mock.invoke.mockImplementationOnce(() => new Promise(done => { resolve = done; }));
  mount(); fireEvent.click(screen.getByRole('button', { name: 'Check status' }));
  fireEvent.click(screen.getByRole('button', { name: 'Open another private link' }));
  expect(screen.getByLabelText('Reference')).toHaveValue('KN-0123456789ABCDEF0124');
  await act(async () => { resolve({ data: { reference, service: 'CONTACT', status: 'completed', createdAt: '2026-11-14T09:00:00Z', updatedAt: '2026-11-14T10:00:00Z', history: [], quotes: [] }, error: null }); });
  expect(screen.queryByRole('heading', { name: 'Current status: Completed' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Check status' })).not.toBeDisabled();
});

it('renders the same safe status and quotations after reference-code verification', async () => {
  vi.stubEnv('VITE_REQUEST_TRACKING_OTP_ENABLED', 'true'); vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'test');
  let options: Record<string, unknown>;
  window.turnstile = { render: vi.fn((_node, value) => { options = value; return 'otp'; }), remove: vi.fn() };
  mock.invoke.mockResolvedValueOnce({ data: { accepted: true, challengeId: '00000000-0000-4000-8000-000000000001' }, error: null })
    .mockResolvedValueOnce({ data: { request: { reference, service: 'CONTACT', status: 'quoted', createdAt: '2026-11-14T09:00:00Z', updatedAt: '2026-11-14T10:00:00Z', history: [], quotes: [{ revision: 1, amount: 1500, currency: 'INR', text: 'Customer quotation terms.', created_at: '2026-11-14T10:00:00Z' }], internal_notes: 'Hidden staff note' } }, error: null });
  mount('?method=code');
  expect(screen.queryByLabelText('Private access key')).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Request reference'), { target: { value: reference } });
  act(() => (options.callback as (value: string) => void)('token'));
  fireEvent.click(screen.getByRole('button', { name: 'Request code' }));
  fireEvent.change(await screen.findByLabelText('Verification code'), { target: { value: '123456' } });
  fireEvent.click(screen.getByRole('button', { name: 'Verify code' }));
  expect(await screen.findByRole('heading', { name: 'Current status: Quoted' })).toBeInTheDocument();
  expect(screen.getByText('Customer quotation terms.')).toBeInTheDocument();
  expect(screen.queryByText('Hidden staff note')).not.toBeInTheDocument();
  expect(screen.queryByLabelText('Verification code')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Use private receipt link' }));
  expect(screen.getByLabelText('Private access key')).toHaveValue('');
  expect(screen.queryByText('Customer quotation terms.')).not.toBeInTheDocument();
});
