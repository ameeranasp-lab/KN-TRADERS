/** Physical conversions only. These do not determine price, vehicle fit or acceptance. */
export type WeightUnit = "kg" | "tonne";
export type AreaUnit = "sqft" | "sqm" | "cent" | "acre";
export const squareMetresPerUnit: Record<AreaUnit, number> = {
  sqft: 0.09290304,
  sqm: 1,
  cent: 40.468564224,
  acre: 4046.8564224,
};
export function positiveNumber(
  value: string,
  maximum = 1_000_000,
): number | null {
  if (!/^(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 && number <= maximum
    ? number
    : null;
}
export function lotWeight(lots: { quantity: string; unit: WeightUnit }[]) {
  if (!lots.length || lots.length > 6) return null;
  const weights = lots.map((lot) => {
    const value = positiveNumber(lot.quantity);
    return value !== null && (lot.unit === "kg" || lot.unit === "tonne")
      ? value * (lot.unit === "tonne" ? 1000 : 1)
      : null;
  });
  return weights.some((value) => value === null)
    ? null
    : weights.reduce<number>((sum, value) => sum + (value ?? 0), 0);
}
export function cargoVolume(
  length: string,
  width: string,
  height: string,
  count: string,
  unit: "cm" | "m",
) {
  const dimensions = [length, width, height].map((value) =>
    positiveNumber(value, unit === "cm" ? 10000 : 100),
  );
  const packages = positiveNumber(count, 10000);
  if (
    dimensions.some((value) => value === null) ||
    packages === null ||
    !Number.isInteger(packages) ||
    !["cm", "m"].includes(unit)
  )
    return null;
  const [l, w, h] = dimensions as number[];
  const each = (l * w * h) / (unit === "cm" ? 1_000_000 : 1);
  return { each, total: each * packages, packages };
}
export function convertArea(value: string, unit: AreaUnit) {
  const input = positiveNumber(value);
  if (
    input === null ||
    !Object.prototype.hasOwnProperty.call(squareMetresPerUnit, unit)
  )
    return null;
  const sqm = input * squareMetresPerUnit[unit];
  return Object.fromEntries(
    Object.entries(squareMetresPerUnit).map(([key, factor]) => [
      key,
      sqm / factor,
    ]),
  ) as Record<AreaUnit, number>;
}
