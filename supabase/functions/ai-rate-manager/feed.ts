export const MAX_OBSERVATION_AGE_MS = 60 * 60 * 1000;
const MAX_FEED_SIZE = 256 * 1024;
const units = new Set(['kg', 'piece', 'tonne']);
const utcTimestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;

type FeedObservation = {
  material: string;
  grade: string;
  unit: string;
  marketRate: number;
  observedAt: string;
};

export type LiveMaterial = {
  id: string;
  category: string;
  material: string;
  grade?: string | null;
  unit: string;
  rate: number;
  updated_at: string;
};

const identity = ({ material, grade, unit }: Pick<LiveMaterial, 'material' | 'grade' | 'unit'>) =>
  JSON.stringify([material.trim().toLowerCase(), grade?.trim().toLowerCase() ?? '', unit.trim().toLowerCase()]);

export function parseFeed(value: unknown, now = Date.now()): FeedObservation[] {
  if (!value || typeof value !== 'object' || !('currency' in value) || value.currency !== 'INR'
    || !('rates' in value) || !Array.isArray(value.rates)) throw new Error('Invalid market feed.');

  return value.rates.flatMap((row: Partial<FeedObservation> | null) => {
    if (!row || typeof row.material !== 'string' || !row.material.trim()
      || typeof row.grade !== 'string' || typeof row.unit !== 'string' || !units.has(row.unit)
      || typeof row.marketRate !== 'number' || !Number.isFinite(row.marketRate) || row.marketRate <= 0
      || typeof row.observedAt !== 'string' || !utcTimestamp.test(row.observedAt)) return [];
    const observedAt = Date.parse(row.observedAt);
    if (!Number.isFinite(observedAt) || observedAt > now || now - observedAt >= MAX_OBSERVATION_AGE_MS) return [];
    const canonical = new Date(observedAt).toISOString();
    if (canonical !== row.observedAt.replace(/(?<=\d{2}:\d{2}:\d{2})Z$/, '.000Z')) return [];
    return [{ material: row.material.trim(), grade: row.grade.trim(), unit: row.unit, marketRate: row.marketRate,
      observedAt: canonical }];
  });
}

export async function loadFeed(url: URL, token?: string) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok || !response.body) throw new Error('Market feed unavailable.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_FEED_SIZE) throw new Error('Market feed is too large.');
      text += decoder.decode(value, { stream: true });
    }
    return parseFeed(JSON.parse(text + decoder.decode()));
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export function proposeRates(live: LiveMaterial[], feed: FeedObservation[], margin: number, source: string) {
  const seen = new Map<string, FeedObservation | null>();
  for (const observation of feed) {
    const key = identity(observation);
    seen.set(key, seen.has(key) ? null : observation);
  }
  const identityCounts = new Map<string, number>();
  for (const material of live) {
    const key = identity(material);
    identityCounts.set(key, (identityCounts.get(key) ?? 0) + 1);
  }

  const batch = crypto.randomUUID();
  return live.flatMap(rate => {
    const key = identity(rate);
    const observation = seen.get(key);
    if (!observation || identityCounts.get(key) !== 1) return [];
    const current = Number(rate.rate);
    const suggested = Math.round(observation.marketRate * (1 - margin / 100) * 100) / 100;
    // Large moves need a manual decision rather than a price that erodes the target margin.
    if (!Number.isFinite(current) || current < 0 || !Number.isFinite(suggested) || suggested <= 0
      || current > 0 && (suggested < current * 0.8 - 0.000001 || suggested > current * 1.2 + 0.000001)) return [];
    return [{
      batch_id: batch,
      rate_id: rate.id,
      category: rate.category,
      material: rate.material,
      grade: rate.grade ?? '',
      unit: rate.unit,
      current_rate: current,
      market_rate: observation.marketRate,
      suggested_rate: suggested,
      margin_percent: margin,
      source_url: source,
      source_observed_at: observation.observedAt,
      based_on_updated_at: rate.updated_at,
      reasoning: `Verified feed observation from ${observation.observedAt}.`,
    }];
  });
}
