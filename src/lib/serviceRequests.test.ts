import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import { announceStoredRequest, canonicalRequestFingerprint, clearPendingRequestAttempt, createRequestIdentity, parseTrackedRequest, pendingRequestMaxAge, pendingRequestStorageKey, readPendingRequestAttempt, rememberPendingRequestAttempt, requestAnnouncementStorageKey, requestFingerprintHash, sendRequestTrackingCode, submitServiceRequest, trackServiceRequest, trackingAccessFromHash, trackingPath, verifyRequestTrackingCode, type ServiceRequestInput } from './serviceRequests';
const mock = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mock.invoke } } }));
const reference = 'KN-0123456789ABCDEF0123';
const secret = 'a'.repeat(64);
const input: ServiceRequestInput = { requestId: '00000000-0000-4000-8000-000000000001', receiptSecret: secret, service: 'CONTACT', language: 'en', name: 'Example Customer', phone: '9497871067', details: { requirement: 'Please discuss a scrap enquiry.' }, consent: true, turnstileToken: 'verified' };
const acknowledgement = { stored: true, requestId: input.requestId, reference, createdAt: '2026-11-14T09:00:00.000Z', replayed: false };
const tracked = { reference, service: 'CONTACT', status: 'reviewing', createdAt: acknowledgement.createdAt, updatedAt: acknowledgement.createdAt, history: [{ event: 'reviewing', public_message: 'Your request is under review.', created_at: acknowledgement.createdAt }], quotes: [{ revision: 1, amount: '1250.50', currency: 'INR', text: 'Terms for your review.', created_at: acknowledgement.createdAt }] };
beforeEach(() => { vi.stubEnv('VITE_SERVICE_REQUESTS_ENABLED', 'true'); vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'test-key'); vi.stubGlobal('crypto', webcrypto); sessionStorage.clear(); mock.invoke.mockReset(); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('service request acknowledgement and private access', () => {
  it('generates a cryptographic per-attempt identity and keeps the private key in the fragment', () => {
    const identity = createRequestIdentity();
    expect(identity.receiptSecret).toMatch(/^[a-f0-9]{64}$/);
    expect(identity.requestId).toMatch(/^[a-f0-9-]{36}$/);
    const path = trackingPath({ reference, secret, language: 'ml' });
    expect(path).toMatch(/^\/track-request#reference=/);
    expect(path).not.toContain('?');
    expect(trackingAccessFromHash(path.slice(path.indexOf('#')))).toEqual({ reference, secret, language: 'ml' });
    expect(trackingAccessFromHash('#reference=invalid&secret=short&language=de')).toEqual({ reference: '', secret: '', language: 'en' });
  });

  it('fails closed when disabled, CAPTCHA is absent, or success is not explicitly acknowledged', async () => {
    vi.stubEnv('VITE_SERVICE_REQUESTS_ENABLED', 'false');
    await expect(submitServiceRequest(input)).rejects.toThrow('requests_disabled');
    expect(mock.invoke).not.toHaveBeenCalled();
    vi.stubEnv('VITE_SERVICE_REQUESTS_ENABLED', 'true');
    await expect(submitServiceRequest({ ...input, turnstileToken: '' })).rejects.toThrow('invalid_request');
    for (const data of [{ accepted: true }, { ...acknowledgement, requestId: 'different' }, { ...acknowledgement, reference: 'example' }, { ...acknowledgement, createdAt: 'invalid' }]) {
      mock.invoke.mockResolvedValue({ data, error: null });
      await expect(submitServiceRequest(input)).rejects.toThrow('submission_unconfirmed');
    }
  });

  it('accepts only the matching server reference and sends no direct table mutation', async () => {
    mock.invoke.mockResolvedValue({ data: { ...acknowledgement, replayed: true }, error: null });
    await expect(submitServiceRequest(input)).resolves.toEqual({ ...acknowledgement, replayed: true });
    expect(mock.invoke).toHaveBeenCalledWith('service-request', { body: input, timeout: 25000 });
  });

  it('maps the known server pickup pause to a fixed public error without exposing its response', async () => {
    mock.invoke.mockResolvedValue({ data: null, error: { context: new Response(JSON.stringify({ error: 'booking_closed', internal: 'Never shown' }), { status: 409 }) } });
    await expect(submitServiceRequest({ ...input, service: 'PICKUP' })).rejects.toThrow('pickup_closed');
  });

  it('whitelists status and quotation history and discards internal or contact fields', async () => {
    mock.invoke.mockResolvedValue({ data: { ...tracked, internal_notes: 'Never public', email: 'private@example.com', history: [{ ...tracked.history[0], internal_note: 'Hidden' }], quotes: [{ ...tracked.quotes[0], internal_note: 'Hidden' }] }, error: null });
    const result = await trackServiceRequest(reference, secret);
    expect(result.quotes[0].amount).toBe(1250.5);
    expect(JSON.stringify(result)).not.toMatch(/internal|private@example/);
    expect(mock.invoke).toHaveBeenCalledWith('service-request-track', { body: { reference, secret }, timeout: 25000 });
  });

  it('rejects malformed access and unsafe or mismatched response shapes', async () => {
    await expect(trackServiceRequest(reference, 'short')).rejects.toThrow('invalid_tracking_access');
    expect(mock.invoke).not.toHaveBeenCalled();
    for (const value of [{ ...tracked, reference: 'other' }, { ...tracked, status: 'internal_admin_status' }, { ...tracked, quotes: [{ ...tracked.quotes[0], amount: '-10' }] }]) {
      expect(() => parseTrackedRequest(value, reference)).toThrow('tracking_unconfirmed');
    }
  });
});

describe('bounded private retry metadata', () => {
  const now = 1800000000000;
  const saved = { requestId: input.requestId, receiptSecret: secret, language: 'en' as const, createdAt: now, fingerprintHash: 'b'.repeat(64) };
  it('hashes normalized canonical input and stores only the five allowed metadata fields', async () => {
    const first = canonicalRequestFingerprint({ ...input, details: { requirement: '  Discuss copper material.  ', company: '' } });
    const second = canonicalRequestFingerprint({ ...input, name: ' Example Customer ', details: { company: ' ', requirement: 'Discuss copper material.' } });
    const hash = await requestFingerprintHash(first);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(await requestFingerprintHash(second)).toBe(hash);
    expect(rememberPendingRequestAttempt({ ...saved, fingerprintHash: hash! }, now)).toBe(true);
    const raw = sessionStorage.getItem(pendingRequestStorageKey)!;
    expect(Object.keys(JSON.parse(raw)).sort()).toEqual(['createdAt', 'fingerprintHash', 'language', 'receiptSecret', 'requestId']);
    expect(raw).not.toMatch(/Example Customer|9497871067|Discuss copper|requirement|details|phone|email|name/);
    expect(readPendingRequestAttempt(now + 1)?.requestId).toBe(saved.requestId);
    rememberPendingRequestAttempt({ ...saved, requestId: '00000000-0000-4000-8000-000000000002' }, now);
    expect(sessionStorage.length).toBe(1);
  });

  it('rejects and removes malformed, oversized, expired or future records', () => {
    for (const value of [{ ...saved, createdAt: now - pendingRequestMaxAge }, { ...saved, createdAt: now + 1 }, { ...saved, requestId: 'invalid' }, { ...saved, receiptSecret: 'short' }, { ...saved, language: 'de' }, { ...saved, fingerprintHash: 'not-a-hash' }, { ...saved, name: 'must never be persisted' }, { ...saved, extra: 'x'.repeat(1000) }]) {
      sessionStorage.setItem(pendingRequestStorageKey, JSON.stringify(value));
      expect(readPendingRequestAttempt(now)).toBeNull();
      expect(sessionStorage.getItem(pendingRequestStorageKey)).toBeNull();
    }
    sessionStorage.setItem(pendingRequestStorageKey, '{invalid JSON');
    expect(readPendingRequestAttempt(now)).toBeNull();
  });

  it('does not clear a newer attempt when an older request is acknowledged', () => {
    const newer = { ...saved, requestId: '00000000-0000-4000-8000-000000000002' };
    rememberPendingRequestAttempt(newer, now);
    clearPendingRequestAttempt(saved.requestId);
    expect(readPendingRequestAttempt(now)?.requestId).toBe(newer.requestId);
    clearPendingRequestAttempt(newer.requestId);
    expect(readPendingRequestAttempt(now)).toBeNull();
  });

  it('tolerates unavailable storage or hashing without serializing raw data', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    const remove = vi.spyOn(Storage.prototype, 'removeItem');
    expect(readPendingRequestAttempt(now)).toBeNull();
    expect(remove).not.toHaveBeenCalled();
    expect(rememberPendingRequestAttempt(saved, now)).toBe(false);
    expect(() => clearPendingRequestAttempt(saved.requestId)).not.toThrow();
    vi.stubGlobal('crypto', { subtle: undefined });
    expect(await requestFingerprintHash('private input')).toBeNull();
  });
});

describe('successful-request announcement deduplication', () => {
  it('persists a UUID marker before dispatch and suppresses a replay after module reload', async () => {
    const requestId = '00000000-0000-4000-8000-000000000010';
    const observed = vi.fn((_event: Event) => expect(JSON.parse(sessionStorage.getItem(requestAnnouncementStorageKey)!)).toContain(requestId));
    window.addEventListener('kn:service-request-stored', observed);
    announceStoredRequest('CONTACT', 'en', requestId);
    announceStoredRequest('CONTACT', 'en', requestId);
    vi.resetModules();
    const reloaded = await import('./serviceRequests');
    reloaded.announceStoredRequest('CONTACT', 'en', requestId);
    expect(observed).toHaveBeenCalledOnce();
    expect((observed.mock.calls[0][0] as unknown as CustomEvent).detail).toEqual({ service: 'CONTACT', language: 'en' });
    window.removeEventListener('kn:service-request-stored', observed);
  });

  it('suppresses telemetry when the non-evicting ledger is corrupt, full or blocked', () => {
    const observed = vi.fn(); window.addEventListener('kn:service-request-stored', observed);
    const requestId = '00000000-0000-4000-8000-000000000011';
    sessionStorage.setItem(requestAnnouncementStorageKey, '{}'); announceStoredRequest('CONTACT', 'en', requestId);
    const full = Array.from({ length: 128 }, (_, index) => `00000000-0000-4000-8000-${index.toString(16).padStart(12, '0')}`);
    sessionStorage.setItem(requestAnnouncementStorageKey, JSON.stringify(full)); announceStoredRequest('CONTACT', 'en', '00000000-0000-4000-8000-000000000999');
    expect(JSON.parse(sessionStorage.getItem(requestAnnouncementStorageKey)!)).toEqual(full);
    sessionStorage.removeItem(requestAnnouncementStorageKey);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    announceStoredRequest('CONTACT', 'en', requestId);
    expect(observed).not.toHaveBeenCalled();
    window.removeEventListener('kn:service-request-stored', observed);
  });
});

describe('reference and one-time-code tracking client', () => {
  it('requires configured CAPTCHA and an explicit generic send acknowledgement', async () => {
    vi.stubEnv('VITE_REQUEST_TRACKING_OTP_ENABLED', 'false');
    await expect(sendRequestTrackingCode(reference, 'email', 'token')).rejects.toThrow('tracking_code_unavailable');
    expect(mock.invoke).not.toHaveBeenCalled();
    vi.stubEnv('VITE_REQUEST_TRACKING_OTP_ENABLED', 'true');
    for (const data of [{ sent: true }, { accepted: true, challengeId: 'invalid' }]) {
      mock.invoke.mockResolvedValue({ data, error: null });
      await expect(sendRequestTrackingCode(reference, 'email', 'token')).rejects.toThrow('tracking_code_unavailable');
    }
    const challengeId = '00000000-0000-4000-8000-000000000001';
    mock.invoke.mockResolvedValue({ data: { accepted: true, challengeId }, error: null });
    await expect(sendRequestTrackingCode(reference, 'email', 'token')).resolves.toBe(challengeId);
    expect(mock.invoke).toHaveBeenLastCalledWith('request-tracking-otp', { body: { action: 'send', reference, method: 'email', turnstileToken: 'token', language: 'en' }, timeout: 25000 });
  });
  it('keeps the code in the verification body and parses only the safe customer projection', async () => {
    vi.stubEnv('VITE_REQUEST_TRACKING_OTP_ENABLED', 'true');
    const challengeId = '00000000-0000-4000-8000-000000000001';
    await expect(verifyRequestTrackingCode(reference, challengeId, 'short')).rejects.toThrow('tracking_code_invalid');
    expect(mock.invoke).not.toHaveBeenCalled();
    mock.invoke.mockResolvedValue({ data: { request: { ...tracked, internal_notes: 'Never public' } }, error: null });
    const result = await verifyRequestTrackingCode(reference, challengeId, '123456');
    expect(result).not.toHaveProperty('internal_notes');
    expect(mock.invoke).toHaveBeenCalledWith('request-tracking-otp', { body: { action: 'verify', reference, challengeId, code: '123456' }, timeout: 25000 });
    expect(sessionStorage.length).toBe(0);
  });
});
