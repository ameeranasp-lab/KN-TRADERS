import {afterEach,beforeEach,describe,it,expect} from 'vitest';
import {quoteBookingItems} from './quoteBooking';
import {FIXED_SCRAP_RATES} from '@/data/scrapRates';
import {setLiveRates} from '@/utils/pricingCalculator';
beforeEach(()=>setLiveRates(FIXED_SCRAP_RATES));
afterEach(()=>setLiveRates([]));
describe('booking handoff',()=>{
 it('carries each material and quantity and ignores client-supplied money',()=>{
   setLiveRates([{...FIXED_SCRAP_RATES[0],rate:140}]);
   expect(quoteBookingItems([{category:'Metal',material:'Aluminium',quantity:'1.125',unit:'kg',estimatedValue:999999}]))
     .toEqual([{id:'quote-0',category:'Metal',material:'Aluminium',quantity:'1.125',estimatedValue:157.5}]);
 });
 it('rejects unknown items, invalid units, malformed quantities and duplicates',()=>{
   const item={category:'Metal',material:'Copper',quantity:'50',unit:'kg'};
   expect(quoteBookingItems([item,item,{...item,unit:'piece'},{...item,quantity:'Infinity'},{...item,material:'Fake'}])).toHaveLength(1);
   expect(quoteBookingItems(null)).toEqual([]);
 });
});
