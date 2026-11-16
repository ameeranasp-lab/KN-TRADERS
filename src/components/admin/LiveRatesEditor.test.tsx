import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mock=vi.hoisted(()=>({save:vi.fn(),success:vi.fn(),error:vi.fn(),rows:[] as Record<string,unknown>[]}));
vi.mock('sonner',()=>({toast:{success:mock.success,error:mock.error}}));
vi.mock('@/lib/publicRatesClient',()=>({publicRatesClient:{from:()=>({
 select:()=>({order:async()=>({data:mock.rows,error:null})}),
 update:(value:unknown)=>({eq:(_field:string,id:string)=>({select:()=>({single:()=>mock.save(value,id)})})}),
})}}));
import LiveRatesEditor, { publicationExpiryInput, validateRatePublication } from './LiveRatesEditor';
const now=Date.parse('2026-11-15T10:00:00Z');
beforeEach(()=>{
 vi.resetAllMocks();vi.spyOn(Date,'now').mockReturnValue(now);
 mock.rows=[{id:'copper',category:'Metal',material:'Copper',grade:'',rate:1300,unit:'kg',description:'',sort_order:1,is_active:true,updated_at:'2026-09-06T00:00:00Z',valid_until:null}];
});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
describe('rate publication validation',()=>{
 it('preserves an unknown grade and null expiry and converts explicit IST expiry accurately',()=>{
  expect(validateRatePublication({rate:'1300',grade:'',validUntil:''},now)).toEqual({rate:1300,grade:'',valid_until:null});
  expect(validateRatePublication({rate:'1300',grade:' Bare bright ',validUntil:'2026-11-16T20:00'},now)).toEqual({rate:1300,grade:'Bare bright',valid_until:'2026-11-16T14:30:00.000Z'});
  expect(publicationExpiryInput('2026-11-16T14:30:45Z')).toBe('2026-11-16T20:00');
  expect(validateRatePublication({rate:'1300',grade:'',validUntil:'2026-11-16T20:00'},now,'2026-11-16T14:30:45Z').valid_until).toBe('2026-11-16T14:30:45Z');
 });
 it('rejects invalid or expired publication values without rewriting dates',()=>{
  for(const rate of ['', '-1','NaN','Infinity','1e3','1.0000001'])expect(()=>validateRatePublication({rate,grade:'',validUntil:''},now)).toThrow(/price/);
  for(const validUntil of ['2026-02-30T10:00','2026-11-14T10:00','not-a-date'])expect(()=>validateRatePublication({rate:'1300',grade:'',validUntil},now)).toThrow(/expiry/);
  expect(validateRatePublication({rate:'0',grade:'',validUntil:''},now).rate).toBe(0);
 });
});
describe('confirmed administrator publications',()=>{
 it('republishes the same amount through a deliberate expiry change and leaves timestamps to the server',async()=>{
  mock.save.mockImplementation(async(value:Record<string,unknown>,id:string)=>({data:{...mock.rows[0],...value,id,updated_at:new Date(now).toISOString()},error:null}));
  render(<LiveRatesEditor />);
  const expiry=await screen.findByLabelText('Expiry in IST for Copper · grade unspecified');
  expect(screen.getByRole('button',{name:'Save changes'})).toBeDisabled();
  fireEvent.change(expiry,{target:{value:'2026-11-16T20:00'}});
  fireEvent.click(screen.getByRole('button',{name:'Save 1 change'}));
  await waitFor(()=>expect(mock.success).toHaveBeenCalled());
  expect(mock.save.mock.calls[0]).toEqual([{rate:1300,grade:'',valid_until:'2026-11-16T14:30:00.000Z'},'copper']);
  expect(mock.save.mock.calls[0][0]).not.toHaveProperty('updated_at');
  expect(screen.getByRole('button',{name:'Save changes'})).toBeDisabled();
 });
 it('keeps unsaved edits when the server does not acknowledge a changed row',async()=>{
  mock.save.mockResolvedValue({data:null,error:null});
  render(<LiveRatesEditor />);
  const price=await screen.findByLabelText('Price for Copper · grade unspecified');
  fireEvent.change(price,{target:{value:'1200'}});
  fireEvent.click(screen.getByRole('button',{name:'Save 1 change'}));
  await waitFor(()=>expect(mock.error).toHaveBeenCalledWith(expect.stringContaining('Saved 0 of 1')));
  expect(price).toHaveValue(1200);
  expect(mock.success).not.toHaveBeenCalled();
  expect(screen.getByRole('button',{name:'Save 1 change'})).not.toBeDisabled();
 });
});
