import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setLiveRates } from '../utils/pricingCalculator';
import { serializeBookingItems } from './bookingItems';
import { bookingFormSchema } from './validationSchemas';
import { validRequestedDate, indiaDateKey, localDateKey } from './businessDetails';
const item={category:'Metal',material:'Copper',quantity:'50',estimatedValue:999999};
beforeEach(()=>setLiveRates([
 {id:'c',category:'Metal',material:'Copper',rate:200,unit:'kg',trend:'stable',lastUpdated:new Date().toISOString(),description:''},
 {id:'l',category:'Electronics',material:'Laptop',rate:1000,unit:'piece',trend:'stable',lastUpdated:new Date().toISOString(),description:''},
 {id:'q',category:'Industrial',material:'Machinery',rate:0,unit:'tonne',trend:'stable',lastUpdated:new Date().toISOString(),description:''},
]));
afterEach(()=>setLiveRates([]));
describe('booking data integrity',()=>{
 it('preserves material, quantity and price unit and recalculates from the shared rate snapshot',()=>{
  expect(serializeBookingItems([item,{category:'Electronics',material:'Laptop',quantity:'2'}])).toEqual([
   {rate_id:'c',grade:'',category:'Metal',material:'Copper',unit:'kg',quantity:50,weight:50,rate:200,estimatedValue:10000,quote_required:false},
   {rate_id:'l',grade:'',category:'Electronics',material:'Laptop',unit:'piece',quantity:2,weight:2,rate:1000,estimatedValue:2000,quote_required:false},
  ]);
 });
 it.each(['-1','0','NaN','Infinity','1e3','1000001','1.0001'])('rejects invalid kg quantity %s',quantity=>{
  expect(()=>serializeBookingItems([{...item,quantity}])).toThrow();
 });
 it('rejects unknown or mismatched materials and fractional pieces',()=>{
  expect(()=>serializeBookingItems([{...item,material:'Unknown'}])).toThrow();
  expect(()=>serializeBookingItems([{...item,category:'Paper'}])).toThrow();
  expect(()=>serializeBookingItems([{category:'Electronics',material:'Laptop',quantity:'1.5'}])).toThrow();
 });
 it('retains quote-only items without assigning a fictional price',()=>{
  expect(serializeBookingItems([{category:'Industrial',material:'Machinery',quantity:'1.25'}])[0]).toMatchObject({unit:'tonne',quantity:1.25,rate:null,estimatedValue:0,quote_required:true});
 });
 it('does not keep the old rate snapshot when the public source becomes unavailable',()=>{
  setLiveRates([]);expect(()=>serializeBookingItems([item])).toThrow();
 });
});
describe('regional customer validation and preferred dates',()=>{
 const base={name:'Test Seller',phone:'9497871067',email:'TEST@EXAMPLE.TEST',address:'Pattambi yard road',pincode:'679303'};
 it.each(['അമീർ അഫ്താബ്','अमीर अफ़ताब','Ameer O’Neil'])('accepts the customer name %s',name=>{
  expect(bookingFormSchema.safeParse({...base,name}).success).toBe(true);
 });
 it('normalizes email/Indian country code and rejects invalid PINs or markup names',()=>{
  expect(bookingFormSchema.parse({...base,phone:'+91 94978 71067'})).toMatchObject({phone:'9497871067',email:'test@example.test'});
  expect(bookingFormSchema.safeParse({...base,pincode:'012345'}).success).toBe(false);
  expect(bookingFormSchema.safeParse({...base,name:'<script>'}).success).toBe(false);
 });
 it('compares preferred calendar dates against India time without treating today as past',()=>{
  const now=new Date('2026-10-30T20:00:00Z');
  expect(indiaDateKey(now)).toBe('2026-10-31');
  expect(validRequestedDate(new Date(2026,9,30),now)).toBe(false);
  expect(validRequestedDate(new Date(2026,9,31),now)).toBe(true);
  expect(validRequestedDate(new Date('invalid'),now)).toBe(false);
  expect(localDateKey(new Date(2026,9,31))).toBe('2026-10-31');
 });
});
