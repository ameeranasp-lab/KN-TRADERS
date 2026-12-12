import type { ScrapRate } from '../data/scrapRates';
import { canDisplayRecordedRate } from './rateFreshness';
const normalize=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\baluminum\b/g,'aluminium');
export function photoRateMatches(item:{material:string;confidence:string}, rates:ScrapRate[], now=Date.now()) {
 if(!['high','medium'].includes(item.confidence))return [];
 const name=normalize(item.material);
 if(!name)return [];
 const visible = rates.filter(rate=>canDisplayRecordedRate(rate,now));
 const exact = visible.filter(rate=>[rate.material, `${rate.material} ${rate.grade || ''}`].some(label=>normalize(label)===name));
 if(exact.length)return exact;
 const byGrade=visible.filter(rate=>rate.grade && normalize(rate.grade)===name);
 return new Set(byGrade.map(rate=>normalize(rate.material))).size===1?byGrade:[];
}
export function photoWhatsAppMessage(items:{material:string;confidence:string}[]) {
 return 'https://wa.me/919497871067?text='+encodeURIComponent('Hello KN TRADERS, please help identify my material and confirm its buying rate. AI suggestions require review: '+(items.map(item=>item.material.slice(0,80)+' ('+item.confidence+')').join(', ').slice(0,400)||'No reliable material match.')+' I will attach the photo here.');
}
