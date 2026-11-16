import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ReferenceTrackingVerification from './ReferenceTrackingVerification';
import { requestCopy } from '@/lib/requestCopy';
import type { RequestLanguage } from '@/lib/serviceRequests';
const mock = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mock.invoke } } }));
const reference = 'KN-0123456789ABCDEF0123';
const challengeId = '00000000-0000-4000-8000-000000000001';
const request = { reference, service: 'CONTACT', status: 'reviewing', createdAt: '2026-11-14T09:00:00Z', updatedAt: '2026-11-14T10:00:00Z', history: [], quotes: [], internal_notes: 'Never public' };
let widgetOptions: Record<string, unknown>;
beforeEach(() => {
  vi.stubEnv('VITE_REQUEST_TRACKING_OTP_ENABLED', 'true'); vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'test'); mock.invoke.mockReset();
  window.turnstile = { render: vi.fn((_node, options) => { widgetOptions = options; return 'tracking-widget'; }), remove: vi.fn() };
});
afterEach(() => { cleanup(); delete window.turnstile; vi.restoreAllMocks(); vi.unstubAllEnvs(); });
function mount(language: RequestLanguage = 'en') { const onVerified = vi.fn(); const onClear = vi.fn(); const view = render(<MemoryRouter><ReferenceTrackingVerification language={language} onVerified={onVerified} onClear={onClear} /></MemoryRouter>); return { ...view, onVerified, onClear }; }
function captcha() { act(() => (widgetOptions.callback as (token: string) => void)('tracking-token')); }

it.each(['en', 'hi', 'ml'] as const)('explains the unavailable code channel in %s without simulating a send', language => {
  vi.stubEnv('VITE_REQUEST_TRACKING_OTP_ENABLED', 'false'); mount(language);
  expect(screen.getByRole('status')).toHaveTextContent(requestCopy[language].trackingOtp.unavailable);
  expect(screen.getByRole('button', { name: requestCopy[language].trackingOtp.send })).toBeDisabled();
  expect(window.turnstile?.render).not.toHaveBeenCalled(); expect(mock.invoke).not.toHaveBeenCalled();
});

it('requests a code on the saved contact and exposes only one verified snapshot without persisting the code', async () => {
  mock.invoke.mockResolvedValueOnce({ data: { accepted: true, challengeId }, error: null }).mockResolvedValueOnce({ data: { request }, error: null });
  const { onVerified } = mount();
  const store = vi.spyOn(Storage.prototype, 'setItem');
  fireEvent.change(screen.getByLabelText('Request reference'), { target: { value: reference } });
  expect(screen.getByRole('button', { name: 'Request code' })).toBeDisabled();
  captcha(); expect(widgetOptions.action).toBe('request_tracking');
  fireEvent.click(screen.getByRole('button', { name: 'Request code' }));
  const code = await screen.findByLabelText('Verification code');
  expect(code).toHaveFocus(); expect(screen.getByRole('status')).toHaveTextContent(requestCopy.en.trackingOtp.accepted);
  expect(mock.invoke.mock.calls[0]).toEqual(['request-tracking-otp', { body: { action: 'send', reference, method: 'email', turnstileToken: 'tracking-token', language: 'en' }, timeout: 25000 }]);
  expect(screen.queryByRole('textbox', { name: /phone|email/i })).not.toBeInTheDocument();
  fireEvent.change(code, { target: { value: '123456' } });
  fireEvent.click(screen.getByRole('button', { name: 'Verify code' }));
  expect(await screen.findByText(requestCopy.en.trackingOtp.snapshot)).toHaveAttribute('role', 'status');
  expect(onVerified).toHaveBeenCalledOnce(); expect(onVerified.mock.calls[0][0]).not.toHaveProperty('internal_notes');
  expect(mock.invoke.mock.calls[1]).toEqual(['request-tracking-otp', { body: { action: 'verify', reference, challengeId, code: '123456' }, timeout: 25000 }]);
  expect(screen.queryByLabelText('Verification code')).not.toBeInTheDocument(); expect(store).not.toHaveBeenCalled();
  expect(window.location.href).not.toContain('123456');
  fireEvent.click(screen.getByRole('button', { name: 'Request a fresh code' }));
  expect(screen.getByRole('button', { name: 'Request code' })).toBeDisabled();
  expect(mock.invoke).toHaveBeenCalledTimes(2);
});

it('keeps SMS verification failures generic and clears the entered code', async () => {
  mock.invoke.mockResolvedValueOnce({ data: { accepted: true, challengeId }, error: null }).mockRejectedValueOnce(new Error('private backend details'));
  const { onVerified } = mount('hi'); const text = requestCopy.hi.trackingOtp;
  fireEvent.change(screen.getByLabelText(text.reference), { target: { value: reference } });
  fireEvent.change(screen.getByLabelText(text.method), { target: { value: 'sms' } }); captcha();
  fireEvent.click(screen.getByRole('button', { name: text.send }));
  const code = await screen.findByLabelText(text.code);
  fireEvent.change(code, { target: { value: '987654' } }); fireEvent.click(screen.getByRole('button', { name: text.verify }));
  expect(await screen.findByRole('alert')).toHaveTextContent(text.invalid);
  expect(code).toHaveValue(''); expect(onVerified).not.toHaveBeenCalled();
  expect(screen.queryByText('private backend details')).not.toBeInTheDocument();
  expect(mock.invoke.mock.calls[0][1].body.method).toBe('sms');
  expect(mock.invoke.mock.calls[0][1].body.language).toBe('hi');
});
