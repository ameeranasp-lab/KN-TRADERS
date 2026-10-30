import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ESTIMATE_STORAGE_KEY, ESTIMATE_TTL, loadEstimateCart, saveEstimateCart } from './estimatePersistence';
beforeEach(()=>{localStorage.clear();sessionStorage.clear();});
afterEach(()=>vi.restoreAllMocks());
describe('persistent estimate privacy and expiry',()=>{
 it('survives closing the tab but stores only validated material IDs and quantities',()=>{
  saveEstimateCart({copper:'50',laptop:'2',customerEmail:'private@example.test'},1000);
  sessionStorage.clear();
  expect(loadEstimateCart(2000)).toEqual({copper:'50',laptop:'2'});
  expect(localStorage.getItem(ESTIMATE_STORAGE_KEY)).not.toContain('private@example.test');
 });
 it('expires old drafts, rejects future/malformed drafts and clears on reset',()=>{
  saveEstimateCart({copper:'50'},1000);expect(loadEstimateCart(1000+ESTIMATE_TTL)).toEqual({});
  saveEstimateCart({copper:'50'},5000);expect(loadEstimateCart(4000)).toEqual({});
  localStorage.setItem(ESTIMATE_STORAGE_KEY,'invalid');expect(loadEstimateCart()).toEqual({});
  saveEstimateCart({copper:'50'});saveEstimateCart({});expect(localStorage.getItem(ESTIMATE_STORAGE_KEY)).toBeNull();
 });
 it('migrates a legacy tab cart once and works when persistence is unavailable',()=>{
  sessionStorage.setItem('kn-quote-cart','{"copper":"50"}');
  expect(loadEstimateCart()).toEqual({copper:'50'});expect(sessionStorage.getItem('kn-quote-cart')).toBeNull();
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('blocked');});
  expect(()=>saveEstimateCart({copper:'50'})).not.toThrow();
 });
});
