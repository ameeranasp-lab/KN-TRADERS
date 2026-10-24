export interface Tariff { base: number; perKm: number; minimum: number; freeKm: number; multiplier: number }
export function readTariff(get: (key: string) => string | undefined): Tariff | null {
  const names = ['BASE_INR', 'PER_KM_INR', 'MINIMUM_INR', 'FREE_KM', 'DISTANCE_MULTIPLIER'];
  const values = names.map(name => { const v = get(`TRANSPORT_${name}`); return v?.trim() ? Number(v) : NaN; });
  if (values.some(v => !Number.isFinite(v) || v < 0) || ![1, 2].includes(values[4]) || values[1] === 0) return null;
  const [base, perKm, minimum, freeKm, multiplier] = values;
  return { base, perKm, minimum, freeKm, multiplier };
}
export function calculateFare(distanceMeters: number, tariff: Tariff) {
  if (!Number.isFinite(distanceMeters) || distanceMeters < 0) throw new Error('Invalid route distance');
  const billedKm = Math.max(0, distanceMeters / 1000 * tariff.multiplier - tariff.freeKm);
  return Math.round(Math.max(tariff.minimum, tariff.base + billedKm * tariff.perKm) * 100) / 100;
}
