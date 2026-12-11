import { describe, expect, it, vi, afterEach } from 'vitest';
import { canDisplayRecordedRate, canEstimateRate, rateFreshness, rateEstimateExpiry, RATE_ESTIMATE_MAX_AGE_MS } from './rateFreshness';
import { normalizePublishedRates } from './publicRates';
import { selectionTotal } from './scrapUx';
import { setLiveRates, calculateItemValue } from '@/utils/pricingCalculator';
import { serializeBookingItems } from './bookingItems';
import type { ScrapRate } from '@/data/scrapRates';
const now=Date.parse('2026-11-14T10:00:00Z');
const rate:ScrapRate={id:'c',category:'Metal',material:'Copper',rate:1300,unit:'kg',description:'Recorded material',trend:'stable',lastUpdated:new Date(now-1000).toISOString()};
afterEach(()=>{vi.restoreAllMocks();setLiveRates([]);});
describe('item-specific rate freshness',()=>{
 it('preserves source money/timestamp while excluding expired, undated and future records',()=>{
  const stale={...rate,lastUpdated:'2026-09-06T10:00:00Z'};
  const row=normalizePublishedRates([{id:stale.id,category:stale.category,material:stale.material,rate:stale.rate,unit:stale.unit,updated_at:stale.lastUpdated}]).rates[0];
  expect(row).toMatchObject({rate:1300,lastUpdated:stale.lastUpdated});
  expect(rateFreshness(row,now)).toBe('expired');
  expect(rateFreshness({...rate,lastUpdated:undefined},now)).toBe('undated');
  expect(rateFreshness({...rate,lastUpdated:new Date(now+1).toISOString()},now)).toBe('future-dated');
  expect(canEstimateRate({...rate,rate:0},now)).toBe(false);
 });
 it('expires the legacy calculator reference at exactly 24 hours and respects explicit source expiry',()=>{
  const updated=Date.parse(rate.lastUpdated!);
  expect(canEstimateRate(rate,updated+RATE_ESTIMATE_MAX_AGE_MS-1)).toBe(true);
  expect(canEstimateRate(rate,updated+RATE_ESTIMATE_MAX_AGE_MS)).toBe(false);
  expect(rateEstimateExpiry(rate)).toBe(new Date(updated+RATE_ESTIMATE_MAX_AGE_MS).toISOString());
  expect(canEstimateRate({...rate,validUntil:new Date(now).toISOString()},now)).toBe(false);
  expect(canEstimateRate({...rate,validUntil:'invalid'},now)).toBe(false);
 });
 it('keeps current mixed-unit arithmetic and rechecks expiry at booking serialization',()=>{
  const clock=vi.spyOn(Date,'now').mockReturnValue(now);
  const piece={...rate,id:'l',category:'Electronics',material:'Laptop',rate:1000,unit:'piece'};
  setLiveRates([rate,piece]);
  expect(selectionTotal([rate,piece],{c:'10',l:'2'})).toBe(15000);
  expect(calculateItemValue('Metal','Copper','10')).toBe(13000);
  clock.mockReturnValue(now+RATE_ESTIMATE_MAX_AGE_MS);
  expect(calculateItemValue('Metal','Copper','10')).toBe(0);
  expect(serializeBookingItems([{category:'Metal',material:'Copper',quantity:'10'}])[0]).toMatchObject({rate:null,estimatedValue:0,quote_required:true});
 });
 it('retains separate per-item ages and rejects duplicate records that disagree on grade/date',()=>{
  const rows=[{id:'c',category:'Metal',material:'Copper',rate:1300,unit:'kg',updated_at:rate.lastUpdated}];
  for(const changes of [{updated_at:'2026-09-06T00:00:00Z'}]){
   const result=normalizePublishedRates([...rows,{...rows[0],id:'other',...changes}]);
   expect(result.rates).toEqual([]);expect(result.conflicts).toContain('copper');
  }
 });
 it('never chooses a grade by material name when multiple published grades exist',()=>{
  vi.spyOn(Date,'now').mockReturnValue(now);
  const cable={...rate,id:'cable',grade:'Insulated cable',rate:400};
  const bright={...rate,id:'bright',grade:'Bare bright'};
  setLiveRates([cable,bright]);
  expect(calculateItemValue('Metal','Copper','10')).toBe(0);
  expect(()=>serializeBookingItems([{category:'Metal',material:'Copper',quantity:'10'}])).toThrow(/grade/);
  expect(serializeBookingItems([{category:'Metal',material:'bright',quantity:'10'}])[0]).toMatchObject({rate_id:'bright',grade:'Bare bright',material:'Copper',rate:1300,estimatedValue:13000});
  expect(serializeBookingItems([{category:'Metal',material:'Copper',rateId:'cable',grade:'Insulated cable',quantity:'10'}])[0]).toMatchObject({rate_id:'cable',grade:'Insulated cable',rate:400,estimatedValue:4000});
  setLiveRates([bright,{...cable,id:'assembly',grade:'Assembly',unit:'piece'}]);
  expect(calculateItemValue('Metal','assembly','1.5')).toBe(0);
  expect(calculateItemValue('Metal','assembly','2')).toBe(800);
 });
});


it('keeps dated historical prices readable while excluding them from current calculations', () => {
  const old = { ...rate, lastUpdated: '2026-09-06T10:00:00Z' };
  expect(canDisplayRecordedRate(old, now)).toBe(true);
  expect(canEstimateRate(old, now)).toBe(false);
  expect(canDisplayRecordedRate({ ...rate, lastUpdated: undefined }, now)).toBe(false);
  expect(canDisplayRecordedRate({ ...rate, lastUpdated: new Date(now + 1).toISOString() }, now)).toBe(false);
  expect(canDisplayRecordedRate({ ...old, rate: NaN }, now)).toBe(false);
});
