import { describe,it,expect } from 'vitest';
import type { ScrapRate } from '@/data/scrapRates';
import {selectionTotal} from './scrapUx';
import {filterCatalog,readQuoteCart,cartLines} from './scrapCatalog';
const rates=[
 {id:'c',category:'Metal',material:'Copper',rate:200,unit:'kg',lastUpdated:new Date().toISOString(),description:'Wire'},
 {id:'i',category:'Metal',material:'Iron',rate:35,unit:'kg',lastUpdated:new Date().toISOString(),description:'Gates'},
 {id:'p',category:'Electronics',material:'Laptop',rate:1000,unit:'piece',lastUpdated:new Date().toISOString(),description:'Computer'},
 {id:'x',category:' plastic ',material:'PET',rate:20,unit:'kg',lastUpdated:new Date().toISOString(),description:'Bottles'}
] as ScrapRate[];
const filter={search:'',category:'All',unit:'all',sort:'category' as const};
describe('quote catalogue',()=>{
 it('keeps fractional-kg line totals and the combined cart consistent to paise',()=>{
   const small=[{...rates[0],id:'a',rate:35},{...rates[1],id:'b',rate:35}];
   const quantities={a:'0.001',b:'0.001'};
   expect(cartLines(small,quantities).map(r=>r.estimatedValue)).toEqual([0.04,0.04]);
   expect(selectionTotal(small,quantities)).toBe(0.08);
 });
 it('combines search, normalized category and explicit unit filters',()=>{
   expect(filterCatalog(rates,{...filter,category:'Plastic'}).map(r=>r.id)).toEqual(['x']);
   expect(filterCatalog(rates,{...filter,unit:'piece'}).map(r=>r.id)).toEqual(['p']);
   expect(filterCatalog(rates,{...filter,search:'താമ്രം'},n=>n==='Copper'?'താമ്രം':'').map(r=>r.id)).toEqual(['c']);
 });
 it('sorts prices within units without mutating the source catalogue',()=>{
   expect(filterCatalog(rates,{...filter,sort:'high'}).map(r=>r.id)).toEqual(['c','i','x','p']);
   expect(rates[0].id).toBe('c');
 });
 it('restores only bounded quantities and recalculates from current prices',()=>{
   expect(readQuoteCart('bad json')).toEqual({});
   expect(readQuoteCart('["50"]')).toEqual({});
   expect(readQuoteCart('{"c":"50","p":"2","x":"Infinity","bad":20}')).toEqual({c:'50',p:'2'});
   expect(cartLines(rates,{c:'50',p:'2',x:'-2'}).map(r=>r.estimatedValue)).toEqual([10000,2000]);
 });
});

it('searches material synonyms/categories and filters quote-only items without mixing price units',()=>{
 expect(filterCatalog(rates,{...filter,search:'Plastic'}).map(r=>r.id)).toEqual(['x']);
 const more=[...rates,{...rates[0],id:'al',material:'Aluminium',rate:0,lastUpdated:new Date(Date.now()+1000).toISOString()}];
 expect(filterCatalog(more,{...filter,search:'aluminum'}).map(r=>r.id)).toEqual(['al']);
 expect(filterCatalog(more,{...filter,priceAvailability:'quote'}).map(r=>r.id)).toEqual(['al']);
 expect(filterCatalog(more,{...filter,sort:'recent'})[0].id).toBe('al');
});
