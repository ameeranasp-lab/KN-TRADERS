import { z } from 'zod';

const id=z.string().regex(/^[a-z0-9][a-z0-9_-]{0,63}$/);
const text=z.string().trim().min(1).max(500);
const pin=z.string().regex(/^[1-9]\d{5}$/);
const timestamp=z.string().datetime({offset:true});
const number=z.number().finite().nonnegative();
const approval={approved:z.literal(true),verifiedAt:timestamp,evidence:text};
const tier=z.object({
 id,name:text,payloadKg:number.positive(),...approval,
}).strict();
const lane=z.object({
 id,originPin:pin,destinationPin:pin,tierIds:z.array(id).min(1).max(20),
 transitMinDays:number.int(),transitMaxDays:number.int(),
 distanceKm:number.positive().optional(),distanceSource:text.optional(),
 status:z.enum(['listed','paused']),validUntil:timestamp,sourceLabel:text,...approval,
}).strict().refine(v=>v.transitMinDays<=v.transitMaxDays,'Transit range is reversed')
 .refine(v=>v.distanceKm===undefined || !!v.distanceSource,'A road-distance source is required');
const rate=z.object({
 id,laneId:id,tierId:id,minWeightKgExclusive:number,maxWeightKgInclusive:number.positive(),
 baseMinINR:number,baseMaxINR:number,perKmMinINR:number,perKmMaxINR:number,minimumChargeINR:number,
 validFrom:timestamp,validUntil:timestamp,inclusions:text,exclusions:text,...approval,
}).strict().refine(v=>v.minWeightKgExclusive<v.maxWeightKgInclusive,'Weight range is reversed')
 .refine(v=>v.baseMinINR<=v.baseMaxINR && v.perKmMinINR<=v.perKmMaxINR,'Price range is reversed')
 .refine(v=>Date.parse(v.validFrom)<Date.parse(v.validUntil),'Rate validity is reversed');
const image=z.string().refine(v=>/^\/(?!\/)[^?#]+$/.test(v)||/^https:\/\/[^\s]+$/.test(v),'Use an approved local or HTTPS photo');
const fleet=z.object({
 id,tierId:id,name:text,photo:image,photoAlt:text,photoPermission:z.literal(true),
 cargoLengthM:number.positive(),cargoWidthM:number.positive(),cargoHeightM:number.positive(),
 payloadKg:number.positive(),usableVolumeM3:number.positive(),specificationSource:text,...approval,
}).strict();
const testimonial=z.object({
 id,quote:z.string().trim().min(10).max(500),attribution:text,permission:z.literal(true),
 sourceUrl:z.string().url().startsWith('https://').optional(),...approval,
}).strict();
const metric=z.object({id,value:number.positive(),label:text,asOf:timestamp,...approval}).strict();

export const logisticsCapabilitiesSchema=z.object({
 schemaVersion:z.literal(1),revision:text,publishedAt:timestamp.nullable(),
 tiers:z.array(tier).max(40),lanes:z.array(lane).max(2000),rates:z.array(rate).max(5000),
 fleet:z.array(fleet).max(40),testimonials:z.array(testimonial).max(20),metrics:z.array(metric).max(12),
}).strict().superRefine((v,ctx)=>{
 const add=(message:string)=>ctx.addIssue({code:z.ZodIssueCode.custom,message});
 for(const key of ['tiers','lanes','rates','fleet','testimonials','metrics'] as const)
  if(new Set(v[key].map(row=>row.id)).size!==v[key].length)add('Duplicate '+key+' IDs');
 if(Object.values(v).some(value=>Array.isArray(value)&&value.length) && !v.publishedAt)add('Published data needs a publication date');
 if(new Set(v.tiers.map(t=>t.name.trim().replace(/\s+/g,' ').toLowerCase())).size!==v.tiers.length)add('Vehicle tier names must distinguish their variants');
 const tierIds=new Set(v.tiers.map(t=>t.id)),laneIds=new Set(v.lanes.map(l=>l.id));
 for(const row of v.lanes)if(row.tierIds.some(id=>!tierIds.has(id)))add('Lane references an unknown tier');
 for(const row of v.rates) {
  const linkedLane=v.lanes.find(l=>l.id===row.laneId),linkedTier=v.tiers.find(t=>t.id===row.tierId);
  if(!laneIds.has(row.laneId)||!tierIds.has(row.tierId)||!linkedLane?.tierIds.includes(row.tierId))add('Rate references an unsupported lane/tier');
  if(linkedTier && row.maxWeightKgInclusive>linkedTier.payloadKg)add('Rate weight exceeds declared tier payload');
 }
 for(const row of v.fleet)if(!tierIds.has(row.tierId))add('Fleet entry references an unknown tier');
 const laneGroups=new Map<string,typeof v.lanes>();
 for(const row of v.lanes){const key=row.originPin+':'+row.destinationPin;laneGroups.set(key,[...(laneGroups.get(key)||[]),row]);}
 for(const group of laneGroups.values())for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++)
  if(Math.max(Date.parse(group[i].verifiedAt),Date.parse(group[j].verifiedAt))<Math.min(Date.parse(group[i].validUntil),Date.parse(group[j].validUntil)))add('Overlapping approved route records');
 const rateGroups=new Map<string,typeof v.rates>();
 for(const row of v.rates){const key=row.laneId+':'+row.tierId;rateGroups.set(key,[...(rateGroups.get(key)||[]),row]);}
 for(const group of rateGroups.values())for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
  const a=group[i],b=group[j];
  if(Math.max(Date.parse(a.validFrom),Date.parse(b.validFrom))<Math.min(Date.parse(a.validUntil),Date.parse(b.validUntil)) &&
   Math.max(a.minWeightKgExclusive,b.minWeightKgExclusive)<Math.min(a.maxWeightKgInclusive,b.maxWeightKgInclusive))add('Overlapping approved rate brackets');
 }
});
export type LogisticsCapabilities=z.infer<typeof logisticsCapabilitiesSchema>;
export const emptyCapabilities:LogisticsCapabilities={
 schemaVersion:1,revision:'awaiting-approved-partner-data',publishedAt:null,tiers:[],lanes:[],rates:[],fleet:[],testimonials:[],metrics:[],
};
export const validLogisticsPin=(value:string)=>/^[1-9]\d{5}$/.test(value);
function reviewed(row:{approved?:boolean;verifiedAt?:string},now:number){return row.approved===true && typeof row.verifiedAt==='string' && Date.parse(row.verifiedAt)<=now;}
export function routeCoverage(data:LogisticsCapabilities|null,originPin:string,destinationPin:string,now=Date.now()){
 if(!validLogisticsPin(originPin)||!validLogisticsPin(destinationPin))return {status:'incomplete' as const,tiers:[]};
 if(!data)return {status:'unavailable' as const,tiers:[]};
 const matches=data.lanes.filter(l=>l.originPin===originPin && l.destinationPin===destinationPin && reviewed(l,now) && Date.parse(l.validUntil)>now);
 if(matches.length>1)return {status:'conflict' as const,tiers:[]};
 const lane=matches[0];
 if(!lane)return {status:'unknown' as const,tiers:[]};
 if(lane.status==='paused')return {status:'paused' as const,lane,tiers:[]};
 const tiers=data.tiers.filter(t=>lane.tierIds.includes(t.id)&&reviewed(t,now));
 return tiers.length?{status:'listed' as const,lane,tiers}:{status:'unknown' as const,tiers:[]};
}
export function freightWeightKg(raw:string,unit:'kg'|'tonnes'){
 const text=raw.trim();
 if(!/^\d+(?:\.\d{1,3})?$/.test(text))return null;
 const value=Number(text)*(unit==='tonnes'?1000:1);
 return Number.isFinite(value)&&value>0&&value<=1_000_000_000?value:null;
}
export function estimateFreight(data:LogisticsCapabilities|null,originPin:string,destinationPin:string,vehicle:string,weight:string,unit:'kg'|'tonnes',now=Date.now()){
 const coverage=routeCoverage(data,originPin,destinationPin,now);
 if(coverage.status!=='listed'||!data)return {status:'requires-review' as const};
 const choices=coverage.tiers.filter(t=>t.name===vehicle);
 if(choices.length!==1)return {status:choices.length>1?'conflict' as const:'choose-tier' as const};
 const tier=choices[0];
 const kg=freightWeightKg(weight,unit);
 if(kg===null)return {status:'enter-weight' as const};
 if(kg>tier.payloadKg)return {status:'capacity-review' as const};
 const matches=data.rates.filter(r=>r.laneId===coverage.lane.id&&r.tierId===tier.id&&reviewed(r,now)&&Date.parse(r.validFrom)<=now&&Date.parse(r.validUntil)>now&&kg>r.minWeightKgExclusive&&kg<=r.maxWeightKgInclusive);
 if(matches.length!==1)return {status:matches.length>1?'conflict' as const:'requires-review' as const};
 const rate=matches[0],distance=coverage.lane.distanceKm;
 if(!distance)return {status:'requires-review' as const};
 const min=Math.max(rate.minimumChargeINR,rate.baseMinINR+distance*rate.perKmMinINR);
 const max=Math.max(rate.minimumChargeINR,rate.baseMaxINR+distance*rate.perKmMaxINR);
 if(min<=0||max<min||![min,max].every(n=>Number.isSafeInteger(Math.round(n*100))))return {status:'requires-review' as const};
 return {status:'estimated' as const,minINR:Math.round(min*100)/100,maxINR:Math.round(max*100)/100,
  weightKg:kg,distanceKm:distance,rate,tier,lane:coverage.lane};
}
