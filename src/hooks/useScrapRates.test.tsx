import { StrictMode } from 'react';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mocks=vi.hoisted(()=>({fetch:vi.fn(),selected:[] as string[],topics:[] as string[],callbacks:[] as (()=>void)[]}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{
 from:()=>({select:(columns:string)=>{mocks.selected.push(columns);return {eq:()=>({order:()=>mocks.fetch()})};}}),
 channel:(topic:string)=>{
  if(mocks.topics.includes(topic))throw new Error('duplicate subscription lifetime');
  mocks.topics.push(topic);
  const channel={on:(_a:unknown,_b:unknown,callback:()=>void)=>{mocks.callbacks.push(callback);return channel;},subscribe:()=>channel};
  return channel;
 },
 removeChannel:()=>Promise.resolve('ok'),
}}));
import {useScrapRates} from './useScrapRates';
import {scrapRates,setLiveRates} from '../utils/pricingCalculator';
const row={id:'c',category:'Metal',material:'Copper',rate:200,unit:'kg',description:'',trend:'stable',updated_at:new Date().toISOString()};
beforeEach(()=>{vi.resetAllMocks();vi.stubEnv('VITE_GRADE_RATE_PUBLICATIONS_ENABLED',undefined);mocks.selected.length=0;mocks.topics.length=0;mocks.callbacks.length=0;localStorage.clear();mocks.fetch.mockResolvedValue({data:[row],error:null});});
afterEach(()=>{cleanup();setLiveRates([]);vi.restoreAllMocks();vi.unstubAllEnvs();});
describe('database rate lifecycle',()=>{
 it('starts without seed prices, then uses active records and handles StrictMode replay',async()=>{
  const {result}=renderHook(()=>useScrapRates(),{wrapper:StrictMode});
  expect(result.current.rates).toEqual([]);
  await waitFor(()=>expect(result.current.isLoading).toBe(false));
  expect(result.current.rates[0].rate).toBe(200);
  expect(scrapRates.Metal.Copper).toBe(200);
  expect(new Set(mocks.topics).size).toBe(mocks.topics.length);
 });
 it('clears stale prices on empty results and thrown failures, allowing a real retry',async()=>{
  const {result}=renderHook(()=>useScrapRates());
  await waitFor(()=>expect(result.current.isLoading).toBe(false));
  mocks.fetch.mockResolvedValue({data:[],error:null});
  await act(async()=>{await result.current.refresh();});
  expect(result.current.rates).toEqual([]);expect(scrapRates).toEqual({});
  mocks.fetch.mockRejectedValue(new Error('offline'));
  await act(async()=>{await result.current.refresh();});
  expect(result.current.error).toMatch(/could not be loaded/);
  expect(result.current.lastUpdated).toBeNull();
  mocks.fetch.mockResolvedValue({data:[row],error:null});
  await act(async()=>{await result.current.refresh();});
  expect(result.current.rates[0].rate).toBe(200);expect(result.current.error).toBeNull();
 });
 it('uses only deployed legacy columns by default and preserves a stale source rate/date without inventing grade',async()=>{
  const recorded={...row,updated_at:'2026-09-06T00:00:00Z'};
  mocks.fetch.mockResolvedValue({data:[recorded],error:null});
  const {result}=renderHook(()=>useScrapRates());
  await waitFor(()=>expect(result.current.isLoading).toBe(false));
  expect(mocks.selected).toEqual(['id,category,material,rate,unit,description,trend,updated_at']);
  expect(result.current.rates[0]).toMatchObject({id:recorded.id,material:recorded.material,unit:recorded.unit,rate:recorded.rate,lastUpdated:recorded.updated_at});
  expect(result.current.rates[0]).not.toHaveProperty('grade');expect(result.current.rates[0]).not.toHaveProperty('validUntil');
  expect(result.current.error).toBeNull();expect(scrapRates.Metal.Copper).toBe(0);
 });
 it('reads grade/expiry only when the schema switch is explicitly true',async()=>{
  vi.stubEnv('VITE_GRADE_RATE_PUBLICATIONS_ENABLED','true');
  const expiry=new Date(Date.now()+3600000).toISOString();
  mocks.fetch.mockResolvedValue({data:[{...row,grade:'Bare bright',valid_until:expiry}],error:null});
  const {result}=renderHook(()=>useScrapRates());
  await waitFor(()=>expect(result.current.isLoading).toBe(false));
  expect(mocks.selected[0]).toBe('id,category,material,grade,rate,unit,description,trend,updated_at,valid_until');
  expect(result.current.rates[0]).toMatchObject({grade:'Bare bright',validUntil:expiry,rate:row.rate,lastUpdated:row.updated_at});
 });
 it('does not switch schemas after a canonical query fails',async()=>{
  vi.stubEnv('VITE_GRADE_RATE_PUBLICATIONS_ENABLED','true');
  mocks.fetch.mockResolvedValue({data:null,error:{code:'42703',message:'column not deployed'}});
  const {result}=renderHook(()=>useScrapRates());
  await waitFor(()=>expect(result.current.isLoading).toBe(false));
  expect(result.current.rates).toEqual([]);expect(result.current.error).toMatch(/could not be loaded/);
  expect(mocks.selected).toHaveLength(1);expect(mocks.selected[0]).toContain('valid_until');
 });
 it('keeps the latest response when an earlier request resolves late',async()=>{
  let resolve:(value:unknown)=>void=()=>{};
  mocks.fetch.mockImplementationOnce(()=>new Promise(done=>{resolve=done;})).mockResolvedValue({data:[{...row,rate:220}],error:null});
  const {result}=renderHook(()=>useScrapRates());
  await act(async()=>{await result.current.refresh();});
  await act(async()=>{resolve({data:[row],error:null});});
  expect(result.current.rates[0].rate).toBe(220);
 });
 it('re-evaluates expiry when an open tab returns without changing the stored rate or date',async()=>{
  const clock=vi.spyOn(Date,'now').mockReturnValue(Date.parse(row.updated_at)+1000);
  vi.spyOn(document,'visibilityState','get').mockReturnValue('visible');
  const {result}=renderHook(()=>useScrapRates());
  await waitFor(()=>expect(result.current.isLoading).toBe(false));
  expect(scrapRates.Metal.Copper).toBe(200);
  clock.mockReturnValue(Date.parse(row.updated_at)+24*60*60*1000);
  await act(async()=>{document.dispatchEvent(new Event('visibilitychange'));});
  expect(result.current.rates[0]).toMatchObject({rate:200,lastUpdated:row.updated_at});
  expect(scrapRates.Metal.Copper).toBe(0);
 });
 it('refreshes a visible page when realtime does not deliver an update', async () => {
  vi.useFakeTimers();
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  try {
   const { result } = renderHook(() => useScrapRates());
   await act(async () => { await vi.advanceTimersByTimeAsync(0); });
   mocks.fetch.mockResolvedValue({ data: [{ ...row, rate: 275 }], error: null });
   visibility.mockReturnValue('hidden');
   await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
   expect(result.current.rates[0].rate).toBe(200);
   visibility.mockReturnValue('visible');
   await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
   expect(result.current.rates[0].rate).toBe(275);
  } finally {
   vi.useRealTimers();
  }
 });
});
