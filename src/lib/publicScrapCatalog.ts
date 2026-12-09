import type { ScrapRate } from '@/data/scrapRates';
import { rateIdentityKey } from './rateIdentity';

type MaterialDetails = Pick<ScrapRate, 'material' | 'category' | 'unit' | 'description'>;

export type PublicScrapCatalogEntry =
  | (ScrapRate & { kind: 'published'; key: string })
  | (MaterialDetails & { kind: 'unpriced'; key: string; grade?: never });

// Established material names and descriptions, independent of price publications.
const materials: readonly MaterialDetails[] = [
  { category: 'Metal', material: 'Aluminium', unit: 'kg', description: 'Cans, foils, utensils' },
  { category: 'Metal', material: 'Copper', unit: 'kg', description: 'Wires, pipes, coins' },
  { category: 'Metal', material: 'Brass', unit: 'kg', description: 'Taps, decorative items' },
  { category: 'Metal', material: 'Steel', unit: 'kg', description: 'Appliances, furniture' },
  { category: 'Metal', material: 'Iron', unit: 'kg', description: 'Cast iron, gates, grills' },
  { category: 'Industrial', material: 'MS Scrap', unit: 'kg', description: 'Mild steel sheets, bars, angles' },
  { category: 'Industrial', material: 'Transformers', unit: 'kg', description: 'Electrical transformers, cores' },
  { category: 'Industrial', material: 'Machinery Scrap', unit: 'kg', description: 'Old machines, parts, motors' },
  { category: 'Industrial', material: 'Industrial Cables', unit: 'kg', description: 'Power cables, armoured cables' },
  { category: 'Industrial', material: 'Motors', unit: 'kg', description: 'Electric motors, pumps' },
  { category: 'Industrial', material: 'Radiators', unit: 'kg', description: 'AC radiators, auto radiators' },
  { category: 'Industrial', material: 'Lead Batteries', unit: 'kg', description: 'UPS batteries, auto batteries' },
  { category: 'Paper', material: 'Newspaper', unit: 'kg', description: 'Old newspapers, magazines' },
  { category: 'Paper', material: 'Cardboard', unit: 'kg', description: 'Boxes, packaging' },
  { category: 'Paper', material: 'Books', unit: 'kg', description: 'Old books, notebooks' },
  { category: 'Paper', material: 'Office Paper', unit: 'kg', description: 'A4 sheets, documents' },
  { category: 'Plastic', material: 'PET Bottles', unit: 'kg', description: 'Water bottles, containers' },
  { category: 'Plastic', material: 'HDPE', unit: 'kg', description: 'Drums, pipes, containers' },
  { category: 'Plastic', material: 'PVC', unit: 'kg', description: 'Pipes, cables, profiles' },
  { category: 'Electronics', material: 'Mobile Phones', unit: 'piece', description: 'Old smartphones, tablets' },
  { category: 'Electronics', material: 'Laptops', unit: 'piece', description: 'Old laptops, notebooks' },
  { category: 'Electronics', material: 'Computer Scrap', unit: 'kg', description: 'CPUs, monitors, keyboards' },
  { category: 'Electronics', material: 'PCB Boards', unit: 'kg', description: 'Circuit boards, motherboards' },
];

function materialAndUnit({ material, unit }: MaterialDetails) {
  return rateIdentityKey(material, '', unit);
}

/** Keep all publications. A grade-specific row covers its material and unit in the catalogue. */
export function buildPublicScrapCatalog(rates: readonly ScrapRate[]): PublicScrapCatalogEntry[] {
  const published = new Set(rates.map(materialAndUnit));
  return [
    ...rates.map(rate => ({ ...rate, kind: 'published' as const, key: `rate:${rate.id}` })),
    ...materials
      .filter(material => !published.has(materialAndUnit(material)))
      .map(material => ({ ...material, kind: 'unpriced' as const, key: `material:${materialAndUnit(material)}` })),
  ];
}
