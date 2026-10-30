import { describe, expect, it } from 'vitest';
import { categoriesFor, parseQuantity, selectionTotal, validPin, photoError, groupHistory, weekTrend, DAY } from './scrapUx';
import type { ScrapRate } from '@/data/scrapRates';
describe('scrap enquiries and estimates', () => {
  it('deduplicates aliases while preserving legitimate categories', () => {
    expect(categoriesFor(['plastic',' Plastic ','PLASTICS','metal','industrial scrap','Marine'].map(category => ({category})))).toEqual(['All','Metal','Industrial','Plastic','Marine']);
  });
  it('validates quantities by unit and calculates actual reference totals', () => {
    expect(parseQuantity('50.125','kg')).toBe(50.125);
    for (const raw of ['-1','Infinity','1e9','1000001','1.1234']) expect(parseQuantity(raw,'kg')).toBeNull();
    expect(parseQuantity('1.5','piece')).toBeNull();
    expect(parseQuantity('0','pcs')).toBe(0);
    const rates = [{id:'c',rate:200,unit:'kg'}, {id:'p',rate:0,unit:'piece'}] as ScrapRate[];
    expect(selectionTotal(rates,{c:'50',p:'2'})).toBe(10000);
  });
  it('validates PINs and local photos without claiming coverage or upload', () => {
    expect(validPin('679303')).toBe(true);
    for (const pin of ['012345','12345','abcdef']) expect(validPin(pin)).toBe(false);
    expect(photoError({type:'image/png',size:100})).toBeNull();
    expect(photoError({type:'image/svg+xml',size:100})).toBe('photoType');
    expect(photoError({type:'image/jpeg',size:6*1024*1024})).toBe('photoSize');
  });
  it('separates units and hides stale or insufficient trends', () => {
    const now=Date.parse('2026-10-30T00:00:00Z');
    const at=(days:number)=>new Date(now-days*DAY).toISOString();
    const series=groupHistory([
      {item_name:'Copper',unit:'kg',rate:180,recorded_at:at(7)},
      {item_name:'Copper',unit:'kg',rate:200,recorded_at:at(0)},
      {item_name:'Copper',unit:'piece',rate:50,recorded_at:at(0)},
      {item_name:'Copper',unit:'kg',rate:900,recorded_at:at(-1)}
    ],now);
    expect(series).toHaveLength(2);
    const current={material:'Copper',unit:'kg',rate:200,lastUpdated:at(0)};
    expect(weekTrend(series[0],current,now)?.delta).toBe(20);
    expect(weekTrend(series[0],{...current,lastUpdated:at(2)},now)).toBeNull();
    expect(weekTrend(series[1],current,now)).toBeNull();
  });
});
