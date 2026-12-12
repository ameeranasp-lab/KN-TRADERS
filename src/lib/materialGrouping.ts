import type { ScrapRate } from '../data/scrapRates';
import catalogue from '../../config/approved-material-rates.json';
const key = (value: string) => value.trim().toLowerCase();
const families = new Map(catalogue.rows.map(row => [key(row.material), row.material]));
const grades = new Map<string, Set<string>>();
for (const row of catalogue.rows) {
 const names = grades.get(key(row.grade)) || new Set<string>(); names.add(row.material); grades.set(key(row.grade), names);
}
export function materialFamily(row: ScrapRate) {
 const name = key(row.material);
 if (families.has(name)) return families.get(name)!;
 if (name === 'aluminum') return 'Aluminium';
 const candidates = grades.get(name);
 return candidates?.size === 1 ? [...candidates][0] : row.material.trim();
}
/** Preserve the selected sort inside families without mixing grades from different materials. */
export function groupMaterialRates(rows: ScrapRate[]) {
 const groups = new Map<string, { name: string; id: string; rates: ScrapRate[] }>();
 for (const row of rows) {
  const name = materialFamily(row), normalized = key(name);
  if (!groups.has(normalized)) groups.set(normalized, { name, id: `rates-family-${encodeURIComponent(normalized).replace(/%/g, '_')}`, rates: [] });
  groups.get(normalized)!.rates.push(row);
 }
 return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name,'en'));
}
