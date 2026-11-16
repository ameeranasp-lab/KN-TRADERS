import { supabase } from '@/integrations/supabase/client';

export const requestServices = ['CONTACT', 'SCRAP_QUOTE', 'PICKUP', 'BULK', 'LOGISTICS', 'PROPERTY', 'INTERNATIONAL'] as const;
export type RequestService = typeof requestServices[number];
export type RequestLanguage = 'en' | 'hi' | 'ml';
export const requestStatuses = ['received', 'reviewing', 'quoted', 'scheduled', 'in_progress', 'completed', 'cancelled'] as const;
export type RequestStatus = typeof requestStatuses[number];
export interface RequestIdentity { requestId: string; receiptSecret: string }
export interface PendingRequestAttempt extends RequestIdentity { language: RequestLanguage; createdAt: number; fingerprintHash: string }
export interface ServiceRequestInput extends RequestIdentity {
  service: RequestService; language: RequestLanguage; name: string; phone: string; email?: string;
  consent: true; details: Record<string, string>; turnstileToken: string;
}
export interface StoredServiceRequest { stored: true; reference: string; requestId: string; createdAt: string; replayed: boolean }
export interface RequestReceipt extends StoredServiceRequest { secret: string; service: RequestService; language: RequestLanguage }
export interface PublicRequestHistory { event: string; public_message: string; created_at: string }
export interface PublicRequestQuote { revision: number; amount: number | null; currency: string; text: string; created_at: string }
export interface TrackedServiceRequest {
  reference: string; service: RequestService; status: RequestStatus; createdAt: string; updatedAt: string;
  history: PublicRequestHistory[]; quotes: PublicRequestQuote[];
}

const referencePattern = /^KN-[A-F0-9]{20}$/;
const secretPattern = /^[a-f0-9]{64}$/i;
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
export const pendingRequestStorageKey = 'kn:pending-service-request:v1';
export const pendingRequestMaxAge = 24 * 60 * 60 * 1000;
export const requestAnnouncementStorageKey = 'kn:request-announcements:v1';
const announcementLimit = 128;
const announcedRequests = new Set<string>();
const isDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value));
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
export function isRequestService(value: unknown): value is RequestService { return requestServices.includes(value as RequestService); }
export function isRequestLanguage(value: unknown): value is RequestLanguage { return value === 'en' || value === 'hi' || value === 'ml'; }
export function requestLanguagePreference(explicit?: unknown): RequestLanguage {
  if (isRequestLanguage(explicit)) return explicit;
  try { const value = window.localStorage.getItem('kn-scrap-language'); return isRequestLanguage(value) ? value : 'en'; }
  catch { return 'en'; }
}
export function rememberRequestLanguagePreference(language: RequestLanguage) {
  try { window.localStorage.setItem('kn-scrap-language', language); } catch { /* Language still works in memory. */ }
}
export function serviceRequestsEnabled() {
  return import.meta.env.VITE_SERVICE_REQUESTS_ENABLED === 'true' && Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);
}
export function createRequestIdentity(): RequestIdentity {
  if (!globalThis.crypto?.randomUUID || !globalThis.crypto?.getRandomValues) throw new Error('secure_browser_required');
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return { requestId: crypto.randomUUID(), receiptSecret: Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('') };
}

/** Canonical text is used in memory for hashing only, never written to browser storage. */
export function canonicalRequestFingerprint(input: { service: RequestService; name: string; phone: string; email?: string; details: Record<string, string> }) {
  const details = Object.fromEntries(Object.keys(input.details).sort().filter(key => input.details[key].trim()).map(key => [key, input.details[key].trim()]));
  return JSON.stringify({ service: input.service, name: input.name.trim(), phone: input.phone.trim(), email: (input.email || '').trim(), details });
}
export async function requestFingerprintHash(canonical: string): Promise<string | null> {
  try {
    if (!globalThis.crypto?.subtle?.digest) return null;
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  } catch { return null; }
}
function validPendingAttempt(value: unknown, now: number): value is PendingRequestAttempt {
  return isRecord(value) && Object.keys(value).length === 5
    && Object.keys(value).every(key => ['requestId', 'receiptSecret', 'language', 'createdAt', 'fingerprintHash'].includes(key))
    && typeof value.requestId === 'string' && uuidPattern.test(value.requestId)
    && typeof value.receiptSecret === 'string' && secretPattern.test(value.receiptSecret)
    && isRequestLanguage(value.language) && Number.isSafeInteger(value.createdAt) && Number(value.createdAt) >= 0
    && Number(value.createdAt) <= now && now - Number(value.createdAt) < pendingRequestMaxAge
    && typeof value.fingerprintHash === 'string' && /^[a-f0-9]{64}$/.test(value.fingerprintHash);
}
/** One bounded retry record; no name, phone, email, requirement or raw fingerprint. */
export function readPendingRequestAttempt(now = Date.now()): PendingRequestAttempt | null {
  let raw: string | null;
  try { raw = window.sessionStorage.getItem(pendingRequestStorageKey); }
  catch { return null; }
  if (!raw) return null;
  try {
    if (raw.length > 512) { window.sessionStorage.removeItem(pendingRequestStorageKey); return null; }
    const value: unknown = JSON.parse(raw);
    if (!validPendingAttempt(value, now)) { window.sessionStorage.removeItem(pendingRequestStorageKey); return null; }
    return value;
  } catch {
    try { window.sessionStorage.removeItem(pendingRequestStorageKey); } catch { /* Browser storage may be blocked. */ }
    return null;
  }
}
export function rememberPendingRequestAttempt(attempt: PendingRequestAttempt, now = Date.now()): boolean {
  if (!validPendingAttempt(attempt, now)) return false;
  try {
    const { requestId, receiptSecret, language, createdAt, fingerprintHash } = attempt;
    window.sessionStorage.setItem(pendingRequestStorageKey, JSON.stringify({ requestId, receiptSecret, language, createdAt, fingerprintHash }));
    return true;
  } catch { return false; }
}
/** An older acknowledgement must not erase another form's newer attempt. */
export function clearPendingRequestAttempt(requestId?: string) {
  try {
    const raw = window.sessionStorage.getItem(pendingRequestStorageKey);
    if (!raw) return;
    if (!requestId || (JSON.parse(raw) as { requestId?: unknown }).requestId === requestId) window.sessionStorage.removeItem(pendingRequestStorageKey);
  } catch { /* Keep in-memory retry behavior when storage is unavailable. */ }
}
export function validTrackingAccess(reference: string, secret: string) { return referencePattern.test(reference) && secretPattern.test(secret); }
export function validRequestReference(reference: string) { return referencePattern.test(reference); }
export type TrackingDelivery = 'email' | 'sms';
export function requestTrackingOtpEnabled() { return import.meta.env.VITE_REQUEST_TRACKING_OTP_ENABLED === 'true' && Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY); }
export async function sendRequestTrackingCode(reference: string, method: TrackingDelivery, turnstileToken: string, language: RequestLanguage = 'en'): Promise<string> {
  if (!requestTrackingOtpEnabled() || !validRequestReference(reference) || !['email', 'sms'].includes(method) || !turnstileToken) throw new Error('tracking_code_unavailable');
  const { data, error } = await supabase.functions.invoke('request-tracking-otp', { body: { action: 'send', reference, method, turnstileToken, language }, timeout: 25000 });
  if (error || !isRecord(data) || data.accepted !== true || typeof data.challengeId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(data.challengeId)) throw new Error('tracking_code_unavailable');
  return data.challengeId;
}
export async function verifyRequestTrackingCode(reference: string, challengeId: string, code: string): Promise<TrackedServiceRequest> {
  if (!requestTrackingOtpEnabled() || !validRequestReference(reference) || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(challengeId) || !/^\d{6}$/.test(code)) throw new Error('tracking_code_invalid');
  const { data, error } = await supabase.functions.invoke('request-tracking-otp', { body: { action: 'verify', reference, challengeId, code }, timeout: 25000 });
  if (error || !isRecord(data)) throw new Error('tracking_code_invalid');
  return parseTrackedRequest(data.request, reference);
}
export function trackingPath(receipt: Pick<RequestReceipt, 'reference' | 'secret' | 'language'>) {
  if (!validTrackingAccess(receipt.reference, receipt.secret)) throw new Error('invalid_tracking_access');
  return `/track-request#${new URLSearchParams({ reference: receipt.reference, secret: receipt.secret, language: receipt.language })}`;
}
export function trackingAccessFromHash(hash: string) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const reference = (params.get('reference') || '').toUpperCase();
  const secret = params.get('secret') || '';
  const language = params.get('language');
  return { reference: referencePattern.test(reference) ? reference : '', secret: secretPattern.test(secret) ? secret : '', language: isRequestLanguage(language) ? language : 'en' as RequestLanguage };
}

/** A reference is shown only after a matching, explicit acknowledgement from the server. */
export async function submitServiceRequest(input: ServiceRequestInput): Promise<StoredServiceRequest> {
  if (!serviceRequestsEnabled()) throw new Error('requests_disabled');
  if (!uuidPattern.test(input.requestId) || !secretPattern.test(input.receiptSecret) || !input.turnstileToken || input.consent !== true) throw new Error('invalid_request');
  const { data, error } = await supabase.functions.invoke('service-request', { body: input, timeout: 25000 });
  if (input.service === 'PICKUP') {
    let closed = isRecord(data) && data.error === 'booking_closed';
    if (error && !closed) {
      try {
        const context = (error as { context?: Response }).context;
        if (context && typeof context.clone === 'function') {
          const failure: unknown = await context.clone().json();
          closed = isRecord(failure) && failure.error === 'booking_closed';
        }
      } catch { /* Unrecognized failure stays generic and never exposes response text. */ }
    }
    if (closed) throw new Error('pickup_closed');
  }
  if (error || !isRecord(data) || data.stored !== true || data.requestId !== input.requestId
    || typeof data.reference !== 'string' || !referencePattern.test(data.reference) || !isDate(data.createdAt)) throw new Error('submission_unconfirmed');
  return { stored: true, reference: data.reference, requestId: input.requestId, createdAt: data.createdAt, replayed: data.replayed === true };
}

/** Whitelist the public projection; never render unknown response fields or internal notes. */
export function parseTrackedRequest(value: unknown, reference: string): TrackedServiceRequest {
  if (!isRecord(value) || value.reference !== reference || !isRequestService(value.service)
    || !requestStatuses.includes(value.status as RequestStatus) || !isDate(value.createdAt) || !isDate(value.updatedAt)
    || !Array.isArray(value.history) || !Array.isArray(value.quotes)) throw new Error('tracking_unconfirmed');
  const history = value.history.slice(0, 100).map(item => {
    if (!isRecord(item) || typeof item.event !== 'string' || item.event.length > 100 || !isDate(item.created_at)
      || (item.public_message !== null && typeof item.public_message !== 'string')) throw new Error('tracking_unconfirmed');
    return { event: item.event, public_message: String(item.public_message || '').slice(0, 10000), created_at: item.created_at };
  });
  const quotes = value.quotes.slice(0, 100).map(item => {
    if (!isRecord(item) || !Number.isInteger(item.revision) || Number(item.revision) < 1 || typeof item.currency !== 'string'
      || !/^[A-Z]{3}$/.test(item.currency) || typeof item.text !== 'string' || item.text.length > 10000 || !isDate(item.created_at)) throw new Error('tracking_unconfirmed');
    const amount = item.amount === null ? null : typeof item.amount === 'number' || typeof item.amount === 'string' && /^\d+(\.\d+)?$/.test(item.amount) ? Number(item.amount) : NaN;
    if (amount !== null && (!Number.isFinite(amount) || amount < 0)) throw new Error('tracking_unconfirmed');
    return { revision: Number(item.revision), amount, currency: item.currency, text: item.text, created_at: item.created_at };
  });
  return { reference, service: value.service, status: value.status as RequestStatus, createdAt: value.createdAt, updatedAt: value.updatedAt, history, quotes };
}

export async function trackServiceRequest(reference: string, secret: string): Promise<TrackedServiceRequest> {
  if (!validTrackingAccess(reference, secret)) throw new Error('invalid_tracking_access');
  const { data, error } = await supabase.functions.invoke('service-request-track', { body: { reference, secret }, timeout: 25000 });
  if (error) throw new Error('tracking_unconfirmed');
  return parseTrackedRequest(data, reference);
}

/** Non-identifying local event; analytics subscribers must apply their own consent rules. */
export function announceStoredRequest(service: RequestService, language: RequestLanguage, requestId: string) {
  if (!uuidPattern.test(requestId) || announcedRequests.has(requestId) || announcedRequests.size >= announcementLimit) return;
  try {
    const raw = window.sessionStorage.getItem(requestAnnouncementStorageKey);
    if (raw && raw.length > 6000) return;
    const ledger: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(ledger) || ledger.length > announcementLimit || ledger.some(id => typeof id !== 'string' || !uuidPattern.test(id))) return;
    if (ledger.includes(requestId)) { announcedRequests.add(requestId); return; }
    // Never evict markers: a full, invalid or unavailable ledger suppresses telemetry.
    if (ledger.length === announcementLimit) return;
    window.sessionStorage.setItem(requestAnnouncementStorageKey, JSON.stringify([...ledger, requestId]));
    announcedRequests.add(requestId);
  } catch { return; }
  try { window.dispatchEvent(new CustomEvent('kn:service-request-stored', { detail: { service, language } })); }
  catch { /* Telemetry must never change an acknowledged submission result. */ }
}
