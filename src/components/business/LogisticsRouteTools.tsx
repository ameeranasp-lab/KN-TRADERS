import { useEffect, useId, useState } from 'react';
import { CheckCircle2, Clock, MapPin, MessageCircle, Truck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import type { LogisticsDataState } from '@/hooks/useLogisticsCapabilities';
import { estimateFreight, routeCoverage, validLogisticsPin, type LogisticsCapabilities } from '@/lib/logisticsCapabilities';

const money=(value:number)=>value.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2});
const whatsapp=(message:string)=>'https://wa.me/919497871067?text='+encodeURIComponent(message);
function useReviewClock(data:LogisticsCapabilities|null) {
 const [now,setNow]=useState(Date.now);
 useEffect(()=>{setNow(Date.now());},[data]);
 useEffect(()=>{
  if(!data)return;
  const dates=[...data.lanes.flatMap(l=>[l.verifiedAt,l.validUntil]),...data.rates.flatMap(r=>[r.verifiedAt,r.validFrom,r.validUntil])].map(Date.parse).filter(value=>value>now);
  if(!dates.length)return;
  const timer=window.setTimeout(()=>setNow(Date.now()),Math.min(86400000,Math.max(1,Math.min(...dates)-now+1)));
  return()=>window.clearTimeout(timer);
 },[data,now]);
 return now;
}
type Pins={originPin:string;destinationPin:string};
export function LogisticsRouteChecker({source,originPin,destinationPin,onChange}:{source:LogisticsDataState;onChange:(field:keyof Pins,value:string)=>void}&Pins) {
 const id=useId(),now=useReviewClock(source.data);
 const result=routeCoverage(source.data,originPin,destinationPin,now);
 const complete=validLogisticsPin(originPin)&&validLogisticsPin(destinationPin);
 const message='Hello KN TRADERS, please check transport availability from PIN '+(originPin||'to discuss')+' to PIN '+(destinationPin||'to discuss')+'. Please confirm the vehicle options, transit estimate and commercial terms.';
 return <div className="rounded-lg border border-border bg-background p-4 sm:p-5 space-y-4 min-w-0 break-words" aria-labelledby={id+'-title'}>
  <div className="flex items-start gap-3"><MapPin className="h-5 w-5 text-accent-foreground shrink-0 mt-1" aria-hidden="true"/><div><h4 id={id+'-title'} className="font-semibold">Check your route by PIN code</h4><p className="text-xs text-muted-foreground mt-1">Published partner coverage is checked as you type. A listed route still needs vehicle and booking confirmation.</p></div></div>
  <div className="grid sm:grid-cols-2 gap-4">
   {([['originPin','Origin PIN code',originPin],['destinationPin','Destination PIN code',destinationPin]] as const).map(([field,label,value])=><div key={field} className="space-y-2">
    <Label htmlFor={id+'-'+field}>{label}</Label>
    <Input id={id+'-'+field} name={field} inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} autoComplete={'section-'+field+' postal-code'} value={value} onChange={e=>onChange(field,e.target.value.replace(/\D/g,'').slice(0,6))} aria-invalid={value.length===6&&!validLogisticsPin(value)} aria-describedby={id+'-help'}/>
   </div>)}
  </div>
  <p id={id+'-help'} className="text-xs text-muted-foreground">Use six-digit Indian PIN codes starting with 1–9. PIN areas do not identify an exact collection address.</p>
  <div role="status" aria-live="polite" className="text-sm rounded-md bg-accent/40 p-4 space-y-3">
   {!complete?<p>Enter both PIN codes to check the published route information.</p>:source.loading&&!source.data?<p>Checking published route information…</p>:result.status==='listed'?<>
    <p className="font-semibold flex items-center gap-2"><CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true"/>Route listed in partner coverage</p>
    <p className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0" aria-hidden="true"/>Estimated transit: {result.lane.transitMinDays}–{result.lane.transitMaxDays} days</p>
    <ul className="space-y-2">{result.tiers.map(tier=><li key={tier.id} className="flex gap-2"><Truck className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true"/><span>{tier.name} · up to {tier.payloadKg.toLocaleString('en-IN')} kg declared payload</span></li>)}</ul>
    <p className="text-xs text-muted-foreground">{result.lane.sourceLabel} · checked <time dateTime={result.lane.verifiedAt}>{new Date(result.lane.verifiedAt).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})}</time>. Transit is indicative; cargo, access and the actual vehicle require confirmation.</p>
   </>:<p>{source.error|| (result.status==='conflict'?'The published route records need review. Our team will confirm the available options.':result.status==='paused'?'This published route is currently paused. Ask our team about alternatives.':'This route needs a team check. No current partner coverage record is published for this PIN pair.')}</p>}
  </div>
  {source.error&&<Button type="button" size="sm" variant="outline" onClick={()=>void source.refresh()}>Retry route information</Button>}
  <a className="business-text-link" href={whatsapp(message)} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" aria-hidden="true"/>Ask a person about this route</a>
 </div>;
}
export function LogisticsFreightEstimator({source,originPin,destinationPin,vehicle,weight,unit,onVehicle}:{source:LogisticsDataState;vehicle:string;weight:string;unit:'kg'|'tonnes';onVehicle:(value:string)=>void}&Pins) {
 const id=useId(),now=useReviewClock(source.data);
 const coverage=routeCoverage(source.data,originPin,destinationPin,now);
 if(coverage.status!=='listed')return null;
 const result=estimateFreight(source.data,originPin,destinationPin,vehicle,weight,unit,now);
 const request=result.status==='estimated'?
  ['Hello KN TRADERS, please review this indicative freight estimate.','Origin PIN: '+originPin,'Destination PIN: '+destinationPin,'Vehicle preference: '+result.tier.name,'Cargo weight: '+weight+' '+unit,'Published route distance: '+result.distanceKm+' km','Indicative range: '+money(result.minINR)+' – '+money(result.maxINR),'Rate card: '+result.rate.id,'Please confirm availability, cargo suitability, extra charges and the final price.'].join('\n'):
  'Hello KN TRADERS, please assess freight from PIN '+originPin+' to PIN '+destinationPin+'. Vehicle preference: '+vehicle+'. Cargo weight: '+(weight?weight+' '+unit:'to discuss')+'. Please confirm availability and pricing.';
 return <div className="rounded-lg border border-primary/20 bg-accent/30 p-4 sm:p-5 space-y-4 min-w-0 break-words">
  <h4 className="font-semibold">Indicative freight estimate</h4>
  <p className="text-xs text-muted-foreground">Uses the published route distance and approved weight bracket. Size, packaging, access and special cargo can change suitability and charges.</p>
  <div className="space-y-2"><Label htmlFor={id+'-vehicle'}>Published vehicle option for estimate</Label><select id={id+'-vehicle'} className="logistics-select min-w-0 max-w-full" value={coverage.tiers.some(t=>t.name===vehicle)?vehicle:''} onChange={e=>onVehicle(e.target.value)}><option value="">Choose a listed vehicle option</option>{coverage.tiers.map(tier=><option key={tier.id} value={tier.name}>{tier.name}</option>)}</select></div>
  <div role="status" aria-live="polite" className="space-y-3 text-sm">
   {result.status==='estimated'?<>
    <p className="text-2xl font-bold" data-freight-estimate>{money(result.minINR)} – {money(result.maxINR)}</p>
    <p>{result.distanceKm.toLocaleString('en-IN')} km between PIN areas · {result.weightKg.toLocaleString('en-IN')} kg</p>
    <p className="text-xs text-muted-foreground">Distance source: {result.lane.distanceSource}</p>
    <p><strong>Includes:</strong> {result.rate.inclusions}</p><p><strong>Extra or excluded:</strong> {result.rate.exclusions}</p>
    <p className="text-xs text-muted-foreground">Rate card {result.rate.id}, valid until <time dateTime={result.rate.validUntil}>{new Date(result.rate.validUntil).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</time>. This is an estimate, not a booking, guaranteed vehicle or binding quotation.</p>
   </>:<p>{result.status==='enter-weight'?'Enter a positive cargo weight above to calculate a published estimate.':result.status==='choose-tier'?'Choose a listed vehicle option to check its weight bracket.':result.status==='capacity-review'?'This weight exceeds the declared payload of the selected option. Ask the team about a suitable arrangement; no automatic multi-vehicle price is assumed.':result.status==='conflict'?'The published rate brackets need review. Discuss the transport cost with our team.':'No approved price bracket and road distance are available for these details. Discuss the transport cost with our team.'}</p>}
  </div>
  <Button type="button" variant="outline" className="h-auto min-h-11 w-full sm:w-auto max-w-full whitespace-normal text-center" asChild><a href={whatsapp(request)} target="_blank" rel="noopener noreferrer">Discuss transport on WhatsApp</a></Button>
 </div>;
}
