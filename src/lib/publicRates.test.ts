import { describe, expect, it } from 'vitest';
import { normalizePublishedRates, type RateRow } from './publicRates';
const copper:RateRow={id:'c',category:' metal ',material:'Copper',rate:200,unit:'kg',description:'Wire',updated_at:'2026-10-30T10:00:00Z'};
describe('public rate integrity',()=>{
 it('normalizes categories and exact duplicates without manufacturing prices',()=>{
  const result=normalizePublishedRates([copper,{...copper,id:'c2'}]);
  expect(result.conflicts).toEqual([]);expect(result.rates).toHaveLength(1);
  expect(result.rates[0]).toMatchObject({category:'Metal',rate:200,lastUpdated:copper.updated_at});
 });
 it('removes conflicting prices/units from estimates and flags review',()=>{
  for(const conflict of [{rate:201},{unit:'piece'},{category:'Industrial'}]){
   const result=normalizePublishedRates([copper,{...copper,id:'other',...conflict}]);
   expect(result.rates).toEqual([]);expect(result.conflicts).toContain('copper');
  }
 });
 it('treats an absent rate as quote-only and rejects invalid rates or units',()=>{
  expect(normalizePublishedRates([{...copper,rate:null}]).rates[0].rate).toBe(0);
  for(const change of [{rate:-1},{rate:'NaN'},{unit:'unknown'}])expect(normalizePublishedRates([{...copper,...change}]).rates).toEqual([]);
 });
 it('does not permit one material ID to stand for multiple materials',()=>{
  const result=normalizePublishedRates([copper,{...copper,material:'Brass'}]);
  expect(result.rates).toEqual([]);expect(result.conflicts).toHaveLength(2);
 });
});
