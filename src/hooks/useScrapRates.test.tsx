import { StrictMode } from 'react';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mocks=vi.hoisted(()=>({fetch:vi.fn(),topics:[] as string[],callbacks:[] as (()=>void)[]}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{
 from:()=>({select:()=>({eq:()=>({order:()=>mocks.fetch()})})}),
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
const row={id:'c',category:'Metal',material:'Copper',rate:200,unit:'kg',description:'',trend:'stable',updated_at:'2026-10-30T10:00:00Z'};
beforeEach(()=>{vi.resetAllMocks();mocks.topics.length=0;mocks.callbacks.length=0;localStorage.clear();mocks.fetch.mockResolvedValue({data:[row],error:null});});
afterEach(()=>{cleanup();setLiveRates([]);});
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
 it('keeps the latest response when an earlier request resolves late',async()=>{
  let resolve:(value:unknown)=>void=()=>{};
  mocks.fetch.mockImplementationOnce(()=>new Promise(done=>{resolve=done;})).mockResolvedValue({data:[{...row,rate:220}],error:null});
  const {result}=renderHook(()=>useScrapRates());
  await act(async()=>{await result.current.refresh();});
  await act(async()=>{resolve({data:[row],error:null});});
  expect(result.current.rates[0].rate).toBe(220);
 });
});
