import { supabase } from '@/integrations/supabase/client';

export interface PostalOffice { name:string; district:string; state:string }
export type PostalPinResult =
 | {status:'verified';pin:string;postOffices:PostalOffice[];sourceUrl:string;checkedAt:string}
 | {status:'not-found';pin:string;sourceUrl:string;checkedAt:string}
 | {status:'invalid-format'|'unavailable';pin:string};
export const validPinFormat = (pin:string) => /^[1-9]\d{5}$/.test(pin);
function officialSource(value:unknown):value is string {
 if(typeof value!=='string' || value.length>1000)return false;
 try {const url=new URL(value);return url.protocol==='https:' && /(^|\.)(indiapost\.gov\.in|data\.gov\.in)$/.test(url.hostname);}catch{return false;}
}
/** A six-digit format alone never verifies a postal location or pickup coverage. */
export function parsePostalPinResult(raw:unknown,pin:string,now=Date.now()):PostalPinResult {
 const unavailable:PostalPinResult={status:'unavailable',pin};
 if(!raw || typeof raw!=='object')return unavailable;
 const value=raw as Record<string,unknown>;
 const checked=typeof value.checkedAt==='string'?Date.parse(value.checkedAt):NaN;
 if(value.pin!==pin || !officialSource(value.sourceUrl) || !Number.isFinite(checked) || checked>now+60_000 || checked<now-10*60_000)return unavailable;
 if(value.status==='not-found')return {status:'not-found',pin,sourceUrl:value.sourceUrl,checkedAt:value.checkedAt as string};
 if(value.status!=='verified' || !Array.isArray(value.postOffices) || !value.postOffices.length || value.postOffices.length>100)return unavailable;
 const offices=value.postOffices.filter((office):office is PostalOffice=>!!office && typeof office==='object' && ['name','district','state'].every(key=>typeof office[key]==='string' && office[key].trim().length>0 && office[key].length<=160));
 if(offices.length!==value.postOffices.length)return unavailable;
 return {status:'verified',pin,postOffices:offices,sourceUrl:value.sourceUrl,checkedAt:value.checkedAt as string};
}
export async function lookupPostalPin(input:string):Promise<PostalPinResult> {
 const pin=input.trim();
 if(!validPinFormat(pin))return {status:'invalid-format',pin};
 let timer:ReturnType<typeof setTimeout>|undefined;
 try {
  const response=await Promise.race([
   supabase.functions.invoke('postal-pin-lookup',{body:{pin}}),
   new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error('timeout')),8000);}),
  ]);
  return response.error ? {status:'unavailable',pin} : parsePostalPinResult(response.data,pin);
 }catch{return {status:'unavailable',pin};}
 finally{if(timer)clearTimeout(timer);}
}
