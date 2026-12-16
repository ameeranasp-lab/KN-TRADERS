import { useId } from 'react';
import { Localized } from '../lib/siteLanguage';
import type { AnalyzedItem } from './PhotoUpload';
import { useScrapRates } from '../hooks/useScrapRates';
import { photoRateMatches, photoWhatsAppMessage } from '../lib/photoRateMatches';
import { canEstimateRate } from '../lib/rateFreshness';
export default function PhotoResultPrices({items}:{items:AnalyzedItem[]}) {
 const titleId=useId();
 const {rates,isLoading,error}=useScrapRates();
 return <Localized>{<section className="rounded-xl border p-4 space-y-3" aria-labelledby={titleId}><h3 id={titleId} className="font-semibold">Published prices related to your photo</h3>
 <p className="text-xs text-muted-foreground">These are catalogue references, not confirmed photo grades or a valuation. Compare the exact grade and unit with the team.</p>
 {isLoading?<p role="status" className="text-sm">Checking published catalogue prices…</p>:error?<p role="alert" className="text-sm">Published prices could not be verified. Ask our team for a current quotation.</p>:items.map((item,index)=>{
  const matches=photoRateMatches(item,rates);
  return <div key={index} className="space-y-2"><h4 className="font-medium">{item.material}</h4>{matches.length?<ul className="divide-y">{matches.map(rate=><li key={rate.id} className="py-3 text-sm flex flex-wrap justify-between gap-2"><span>{rate.material}{rate.grade?' · '+rate.grade:''}</span><span><strong>{rate.rate.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2})}/{rate.unit}</strong><small className="block text-muted-foreground">{canEstimateRate(rate)?'Updated':'Historical reference · confirm current rate'} {new Date(rate.lastUpdated!).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})}</small></span></li>)}</ul>:<p className="text-sm text-muted-foreground">{item.confidence==='low'?'This suggestion is uncertain. Please ask our team to identify it.':'No verified published price matches this suggestion. Please request a current quote.'}</p>}</div>;
 })}
 {!items.length&&<p className="text-sm">The AI could not reliably identify your material. Our team can review it on WhatsApp.</p>}
 <a href={photoWhatsAppMessage(items)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 rounded-full bg-[#0b713b] px-4 py-2 items-center text-sm font-semibold text-white">Ask KN TRADERS on WhatsApp</a><p className="text-xs text-muted-foreground">Review the message before sending. Attach your photo in WhatsApp; it is not sent automatically.</p>
 </section>}</Localized>;
}
