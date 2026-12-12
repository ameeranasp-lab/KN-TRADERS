import { expect, it } from 'vitest';
import { photoRateMatches, photoWhatsAppMessage } from './photoRateMatches';
import type { ScrapRate } from '../data/scrapRates';
const now=Date.now();
const row:ScrapRate={id:'one',category:'Metal',material:'Aluminium',grade:'Heatsink',unit:'kg',rate:200,description:'',trend:'stable',lastUpdated:new Date(now-1000).toISOString()};
it('matches a family without claiming to confirm its grade and preserves separate grade references',()=>{
 const other={...row,id:'two',grade:'Section',rate:210};
 expect(photoRateMatches({material:'Aluminum',confidence:'medium'},[row,other],now)).toHaveLength(2);
 expect(photoRateMatches({material:'Aluminium Heatsink',confidence:'high'},[row,other],now)).toEqual([row]);
});
it('rejects low confidence, missing prices, future observations and ambiguous grade-only matches',()=>{
 expect(photoRateMatches({material:'Aluminium',confidence:'low'},[row],now)).toEqual([]);
 expect(photoRateMatches({material:'Aluminium',confidence:'high'},[{...row,rate:0}],now)).toEqual([]);
 expect(photoRateMatches({material:'Aluminium',confidence:'high'},[{...row,lastUpdated:new Date(now+1000).toISOString()}],now)).toEqual([]);
 expect(photoRateMatches({material:'Heatsink',confidence:'medium'},[row,{...row,id:'copper',material:'Copper'}],now)).toEqual([]);
});
it('keeps a dated historical reference and builds an explicit human handoff without photo URLs',()=>{
 const old={...row,lastUpdated:new Date(now-10*86400000).toISOString()};
 expect(photoRateMatches({material:'Aluminium',confidence:'high'},[old],now)).toEqual([old]);
 const url=new URL(photoWhatsAppMessage([]));
 expect(url.pathname).toBe('/919497871067');
 expect(url.searchParams.get('text')).toContain('No reliable material match');
 expect(url.searchParams.get('text')).not.toContain('https://');
});
