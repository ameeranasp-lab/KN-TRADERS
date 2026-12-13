import { expect, it } from 'vitest';
import { comparisonLink, loadMaterialShortlist, materialKey, sharedMaterialKeys, validMaterialKeys } from './materialShortlist';
const row={material:'Copper',grade:'Bare bright',unit:'kg'};
it('keeps a stable identity when a catalogue entry becomes a published database record',()=>{
 expect(materialKey(row)).toBe(materialKey({...row,material:' COPPER ',grade:'bare bright'}));
 const keys=[materialKey(row)];const now=Date.now();const saved=JSON.stringify({version:1,savedAt:now,keys});expect(loadMaterialShortlist(saved,now)).toEqual(keys);expect(loadMaterialShortlist(saved,now+30*86400000)).toEqual([]);expect(loadMaterialShortlist(saved,now-1)).toEqual([]);
});
it('bounds malformed storage and link payloads and stores only material identities',()=>{
 for(const raw of ['bad','null','[]','x'.repeat(6000)])expect(loadMaterialShortlist(raw)).toEqual([]);
 expect(validMaterialKeys(Array(7).fill(materialKey(row)))).toEqual([]);expect(validMaterialKeys(['{}','["Copper", 12, "kg"]',materialKey(row),materialKey(row)])).toEqual([materialKey(row)]);
 const link=comparisonLink('https://kntraders.com',[materialKey(row)],'ml');expect(sharedMaterialKeys(new URL(link).search)).toEqual([materialKey(row)]);expect(link).not.toMatch(/price|rate=|phone|email/);expect(sharedMaterialKeys('?compare=not-json')).toBeNull();
});
