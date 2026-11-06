import { describe, expect, it } from 'vitest';
import { emptyCapabilities, logisticsCapabilitiesSchema, routeCoverage, freightWeightKg, estimateFreight } from './logisticsCapabilities';
import { logisticsFixture } from '../test/logisticsFixture';
const now=Date.parse('2026-11-01T12:00:00Z'),pins=['679303','682001'] as const;
describe('truthful route coverage',()=>{
 it('never infers coverage from PIN format, a missing record or the reverse direction',()=>{
  expect(routeCoverage(emptyCapabilities,...pins,now).status).toBe('unknown');
  expect(routeCoverage(null,...pins,now).status).toBe('unavailable');
  expect(routeCoverage(logisticsFixture(now),'012345',pins[1],now).status).toBe('incomplete');
  expect(routeCoverage(logisticsFixture(now),pins[1],pins[0],now).status).toBe('unknown');
 });
 it('uses approved unexpired lane/tier records and their recorded transit range only',()=>{
  const data=logisticsFixture(now),result=routeCoverage(data,...pins,now);
  expect(result.status).toBe('listed');
  if(result.status==='listed'){expect(result.lane.transitMaxDays).toBe(4);expect(result.tiers[0].name).toContain('test only');}
  data.lanes[0].validUntil=new Date(now-1).toISOString();
  expect(routeCoverage(data,...pins,now).status).toBe('unknown');
 });
 it('does not silently choose between overlapping route records or activate a paused lane',()=>{
  const data=logisticsFixture(now);data.lanes.push({...data.lanes[0],id:'second'});
  expect(routeCoverage(data,...pins,now).status).toBe('conflict');
  data.lanes.pop();data.lanes[0].status='paused';expect(routeCoverage(data,...pins,now).status).toBe('paused');
 });
});
describe('approved freight brackets',()=>{
 it('uses the route distance and approved tariff and converts tonnes to kilograms',()=>{
  const data=logisticsFixture(now);
  expect(estimateFreight(data,...pins,data.tiers[0].name,'1','tonnes',now)).toMatchObject({status:'estimated',minINR:3000,maxINR:3600,weightKg:1000,distanceKm:200});
 });
 it('does not invent a cost for missing distances, expired prices, overlaps or excessive payload',()=>{
  const data=logisticsFixture(now),vehicle=data.tiers[0].name;
  expect(estimateFreight(data,...pins,vehicle,'2000','kg',now).status).toBe('capacity-review');
  expect(estimateFreight(data,...pins,'Other requirement','1','tonnes',now).status).toBe('choose-tier');
  data.rates.push({...data.rates[0],id:'duplicate-price'});expect(estimateFreight(data,...pins,vehicle,'500','kg',now).status).toBe('conflict');
  data.rates.pop();delete data.lanes[0].distanceKm;expect(estimateFreight(data,...pins,vehicle,'500','kg',now).status).toBe('requires-review');
  data.lanes[0].distanceKm=200;data.rates[0].validUntil=new Date(now-1).toISOString();
  expect(estimateFreight(data,...pins,vehicle,'500','kg',now).status).toBe('requires-review');
 });
 it.each(['-1','0','Infinity','NaN','1e3','0.0001'])('rejects invalid weight %s',raw=>expect(freightWeightKg(raw,'kg')).toBeNull());
 it('keeps bracket boundaries explicit and refuses zero or unsafe prices',()=>{
  const data=logisticsFixture(now),vehicle=data.tiers[0].name;
  data.rates[0].maxWeightKgInclusive=1000;
  data.rates.push({...data.rates[0],id:'second',minWeightKgExclusive:1000,maxWeightKgInclusive:1500,baseMinINR:2000});
  expect(estimateFreight(data,...pins,vehicle,'1000','kg',now).status).toBe('estimated');
  // The second record has reversed base bounds, so it is rejected before publication.
  expect(logisticsCapabilitiesSchema.safeParse(data).success).toBe(false);
  data.rates.pop();data.rates[0].baseMinINR=0;data.rates[0].baseMaxINR=0;data.rates[0].perKmMinINR=0;data.rates[0].perKmMaxINR=0;data.rates[0].minimumChargeINR=0;
  expect(estimateFreight(data,...pins,vehicle,'500','kg',now).status).toBe('requires-review');
 });
});
describe('publication schema',()=>{
 it('accepts empty configuration, but not unapproved records, unknown fields or broken references',()=>{
  expect(logisticsCapabilitiesSchema.parse(emptyCapabilities)).toEqual(emptyCapabilities);
  const data=logisticsFixture(now);expect(logisticsCapabilitiesSchema.safeParse(data).success).toBe(true);
  expect(logisticsCapabilitiesSchema.safeParse({...data,privateMargin:20}).success).toBe(false);
  expect(logisticsCapabilitiesSchema.safeParse({...data,tiers:[{...data.tiers[0],approved:false}]}).success).toBe(false);
  data.lanes[0].tierIds=['unknown'];expect(logisticsCapabilitiesSchema.safeParse(data).success).toBe(false);
 });
});

it('rejects ambiguous vehicle class names instead of choosing a rate or payload silently',()=>{
 const data=logisticsFixture(now);
 data.tiers.push({...data.tiers[0],id:'second-tier'});
 data.lanes[0].tierIds.push('second-tier');
 expect(logisticsCapabilitiesSchema.safeParse(data).success).toBe(false);
 expect(estimateFreight(data,...pins,data.tiers[0].name,'500','kg',now).status).toBe('conflict');
});
