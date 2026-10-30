import { describe,it,expect } from 'vitest';
import type { ScrapRate } from '@/data/scrapRates';
import {filterCatalog,readQuoteCart,cartLines} from './scrapCatalog';
const rates=[
 {id:'c',category:'Metal',material:'Copper',rate:200,unit:'kg',description:'Wire'},
 {id:'i',category:'Metal',material:'Iron',rate:35,unit:'kg',description:'Gates'},
 {id:'p',category:'Electronics',material:'Laptop',rate:1000,unit:'piece',description:'Computer'},
 {id:'x',category:' plastic ',material:'PET',rate:20,unit:'kg',description:'Bottles'}
] as ScrapRate[];
const filter={search:'',category:'All',unit:'all',sort:'category' as const};
describe('quote catalogue',()=>{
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
