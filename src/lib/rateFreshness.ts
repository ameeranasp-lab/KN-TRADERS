import type { ScrapRate } from '../data/scrapRates';

/** A display/calculator safeguard, not a guarantee that a price remains available. */
export const RATE_ESTIMATE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export type RateFreshness = 'current' | 'expired' | 'undated' | 'future-dated' | 'unavailable';
export function rateFreshness(rate: Pick<ScrapRate, 'rate' | 'lastUpdated' | 'validUntil'>, now = Date.now()): RateFreshness {
  if (!Number.isFinite(rate.rate) || rate.rate <= 0) return 'unavailable';
  const updated = Date.parse(rate.lastUpdated ?? '');
  if (!Number.isFinite(updated)) return 'undated';
  if (updated > now) return 'future-dated';
  const expires = rate.validUntil === undefined ? updated + RATE_ESTIMATE_MAX_AGE_MS : Date.parse(rate.validUntil);
  if (!Number.isFinite(expires) || expires <= updated) return 'unavailable';
  return now < expires ? 'current' : 'expired';
}
export function canEstimateRate(rate: Pick<ScrapRate, 'rate' | 'lastUpdated' | 'validUntil'>, now = Date.now()) {
  return rateFreshness(rate, now) === 'current';
}
export function rateEstimateExpiry(rate: Pick<ScrapRate, 'lastUpdated' | 'validUntil'>) {
  const updated = Date.parse(rate.lastUpdated ?? '');
  if (!Number.isFinite(updated)) return null;
  const expiry = rate.validUntil === undefined ? updated + RATE_ESTIMATE_MAX_AGE_MS : Date.parse(rate.validUntil);
  return Number.isFinite(expiry) && expiry > updated ? new Date(expiry).toISOString() : null;
}


/** Published amounts remain readable with their date after calculator expiry. */
export function canDisplayRecordedRate(rate: Pick<ScrapRate, 'rate' | 'lastUpdated' | 'validUntil'>, now = Date.now()) {
  const status = rateFreshness(rate, now);
  return status === 'current' || status === 'expired';
}
