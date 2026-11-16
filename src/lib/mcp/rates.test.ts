import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
const mock=vi.hoisted(()=>({fetch:vi.fn(),selected:[] as string[]}));
vi.mock('@supabase/supabase-js',()=>({createClient:()=>({from:()=>({select:(columns:string)=>{mock.selected.push(columns);return {eq:()=>({order:()=>mock.fetch()})};}})})}));
import {getLiveRates} from './rates';
const row={id:'10000000-0000-4000-8000-000000000001',category:'Metal',material:'Copper',rate:1300,unit:'kg',description:'Recorded reference',updated_at:'2026-09-06T00:00:00Z'};
beforeEach(()=>{vi.stubEnv('GRADE_RATE_PUBLICATIONS_ENABLED',undefined);mock.fetch.mockReset();mock.selected.length=0;mock.fetch.mockResolvedValue({data:[row],error:null});});
afterEach(()=>vi.unstubAllEnvs());
describe('MCP rate schema rollout',()=>{
 it('defaults to legacy public columns and preserves recorded values without synthetic grade/expiry',async()=>{
  const rates=await getLiveRates();
  expect(mock.selected).toEqual(['id,category,material,rate,unit,description,trend,updated_at']);
  expect(rates[0]).toMatchObject({id:row.id,rate:1300,lastUpdated:row.updated_at,unit:'kg'});
  expect(rates[0]).not.toHaveProperty('grade');expect(rates[0]).not.toHaveProperty('validUntil');
 });
 it('requires the explicit server switch for grade/expiry and never retries another schema on failure',async()=>{
  vi.stubEnv('GRADE_RATE_PUBLICATIONS_ENABLED','true');mock.fetch.mockResolvedValue({data:[{...row,grade:'Bare bright',valid_until:null}],error:null});
  expect((await getLiveRates())[0].grade).toBe('Bare bright');expect(mock.selected[0]).toContain('valid_until');
  mock.selected.length=0;mock.fetch.mockResolvedValue({data:null,error:{code:'42703'}});
  await expect(getLiveRates()).rejects.toThrow(/unavailable/);expect(mock.selected).toHaveLength(1);expect(mock.selected[0]).toContain('grade');
 });
});
