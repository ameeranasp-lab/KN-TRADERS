import { expect, it } from 'vitest';
import { groupMaterialRates } from './materialGrouping';
import { allMaterialListings } from './materialListings';
it('keeps every aluminium grade under a single family without losing other listings',()=>{
 const rows=allMaterialListings([]),groups=groupMaterialRates(rows);
 expect(groups.flatMap(g=>g.rates)).toHaveLength(rows.length);
 const aluminium=groups.find(g=>g.name==='Aluminium')!;
 expect(aluminium.rates.some(r=>r.grade==='Heatsink')).toBe(true);
 expect(groups.filter(g=>g.name==='Aluminium')).toHaveLength(1);
 const heatsink={...aluminium.rates[0],id:'standalone',material:'Heatsink',grade:''};
 expect(groupMaterialRates([...rows,heatsink]).find(g=>g.name==='Aluminium')!.rates).toContain(heatsink);
});
it('preserves per-family sort order and distinct units',()=>{
 const rows=allMaterialListings([]).filter(r=>r.material==='Copper').reverse();
 expect(groupMaterialRates(rows)[0].rates).toEqual(rows);
});
it('does not move ambiguous grades into an arbitrary material family',()=>{
 const base=allMaterialListings([])[0];
 const rows=[{...base,id:'unknown',material:'Unidentified equipment',grade:''}];
 expect(groupMaterialRates(rows)[0].name).toBe('Unidentified equipment');
});
