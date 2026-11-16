import { afterEach, describe, expect, it, vi } from 'vitest';
const mock=vi.hoisted(()=>({invoke:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke:mock.invoke}}}));
import { lookupPostalPin, parsePostalPinResult } from './postalPin';
const now=Date.parse('2026-11-14T10:00:00Z');
const verified={status:'verified',pin:'679303',sourceUrl:'https://www.indiapost.gov.in/',checkedAt:new Date(now).toISOString(),postOffices:[{name:'Pattambi',district:'Palakkad',state:'Kerala'}]};
afterEach(()=>{vi.restoreAllMocks();vi.resetAllMocks();});
describe('authoritative postal lookup contract',()=>{
 it('does not equate a formatted six-digit number with a postal match',async()=>{
  mock.invoke.mockResolvedValue({data:{status:'not-found',pin:'999999',sourceUrl:'https://www.indiapost.gov.in/',checkedAt:new Date(now).toISOString()}});
  vi.spyOn(Date,'now').mockReturnValue(now);
  expect(await lookupPostalPin('999999')).toMatchObject({status:'not-found',pin:'999999'});
  expect(mock.invoke).toHaveBeenCalledWith('postal-pin-lookup',{body:{pin:'999999'}});
  expect(await lookupPostalPin('012345')).toMatchObject({status:'invalid-format'});
  expect(mock.invoke).toHaveBeenCalledTimes(1);
 });
 it('requires a matching PIN, bounded office details, fresh check and official source',()=>{
  expect(parsePostalPinResult(verified,'679303',now).status).toBe('verified');
  for(const change of [{pin:'999999'},{sourceUrl:'https://api.postalpincode.in/'},{sourceUrl:'https://indiapost.gov.in.example.com/'},{checkedAt:'bad'},{postOffices:[]},{postOffices:[{name:'Pattambi'}]}])
   expect(parsePostalPinResult({...verified,...change},'679303',now).status).toBe('unavailable');
 });
 it('falls back to manual review on endpoint failure instead of inventing validity',async()=>{
  mock.invoke.mockRejectedValue(new Error('offline'));
  expect(await lookupPostalPin('679303')).toMatchObject({status:'unavailable'});
 });
});
