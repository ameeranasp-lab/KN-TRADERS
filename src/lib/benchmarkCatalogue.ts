export interface BenchmarkRate {
  category: string;
  material: string;
  grade: string;
  unit: 'kg' | 'piece';
  marketRate: number;
  rate: number;
}

/** Round upward to a paise so rounding never reduces the approved premium. */
export function premiumPrice(base: number, premiumPercent = 2) {
  if (!Number.isFinite(base) || base <= 0 || !Number.isFinite(premiumPercent) || premiumPercent < 0) throw new Error('Invalid price or premium.');
  const paise = base * (1 + premiumPercent / 100) * 100;
  if (!Number.isSafeInteger(Math.ceil(paise))) throw new Error('Price exceeds supported precision.');
  return Math.ceil(Number(paise.toFixed(6))) / 100;
}

/** Only explicit public pricing fields are recognized; kg and piece remain independent. */
export function parseBenchmarkCatalogue(value: unknown, premiumPercent = 2): BenchmarkRate[] {
  const source = value as { success?: boolean; data?: { dashboardMaterialPricing?: unknown } };
  if (source?.success !== true || !Array.isArray(source.data?.dashboardMaterialPricing)) throw new Error('Invalid source catalogue.');
  const output = new Map<string, BenchmarkRate>();
  const metals = new Set(['Copper', 'Aluminium', 'Iron', 'Brass']);
  const industrial = new Set(['Wire', 'Compressor', 'Geyser', 'Magnet']);
  for (const rawGroup of source.data.dashboardMaterialPricing) {
    const group = rawGroup as { category_name?: unknown; subcategories?: unknown };
    if (typeof group.category_name !== 'string' || !group.category_name.trim() || !Array.isArray(group.subcategories)) throw new Error('Invalid material family.');
    const material = group.category_name.trim();
    for (const raw of group.subcategories) {
      const item = raw as Record<string, unknown>;
      if (!item || typeof item.subcategory_name !== 'string' || !item.subcategory_name.trim() || item.subcategory_name.length > 120) throw new Error('Invalid material grade.');
      const values: { unit: 'kg' | 'piece'; value: unknown }[] = [];
      for (const [field, unit] of [
        ['has_only_high_price_in_kgs', 'kg'], ['has_only_high_price_in_pcs', 'piece'],
        ['has_high_price_in_kgs', 'kg'], ['has_high_price_in_pcs', 'piece'],
        ['has_only_kgs_unit_high_price', 'kg'], ['has_only_pcs_unit_high_price', 'piece'],
      ] as const) if (Object.prototype.hasOwnProperty.call(item, field)) values.push({ unit, value: item[field] });
      if (!values.length) throw new Error(`No supported price for ${material}.`);
      for (const candidate of values) {
        if (typeof candidate.value !== 'number' || !Number.isFinite(candidate.value) || candidate.value <= 0) throw new Error(`Invalid price for ${material}.`);
        const grade = item.subcategory_name.trim();
        const row: BenchmarkRate = {
          category: metals.has(material) ? 'Metal' : industrial.has(material) ? 'Industrial' : 'Electronics',
          material, grade, unit: candidate.unit, marketRate: candidate.value,
          rate: premiumPrice(candidate.value, premiumPercent),
        };
        const key = JSON.stringify([material.toLowerCase(), grade.toLowerCase(), candidate.unit]);
        const existing = output.get(key);
        if (existing && existing.marketRate !== row.marketRate) throw new Error(`Conflicting grade/unit prices for ${material} ${grade}.`);
        output.set(key, row);
      }
    }
  }
  if (!output.size) throw new Error('The source catalogue is empty.');
  return [...output.values()];
}

export function benchmarkSnapshotFresh(snapshot: { observedAt: string; validUntil: string }, now = Date.now()) {
  const observed = Date.parse(snapshot.observedAt), expiry = Date.parse(snapshot.validUntil);
  return Number.isFinite(observed) && Number.isFinite(expiry) && observed <= now && expiry > now && expiry > observed && expiry - observed <= 86_400_000;
}
