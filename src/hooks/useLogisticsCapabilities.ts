import { useCallback, useEffect, useRef, useState } from 'react';
import { logisticsCapabilitiesSchema, type LogisticsCapabilities } from '@/lib/logisticsCapabilities';
export type LogisticsDataState={data:LogisticsCapabilities|null;loading:boolean;error:string|null;refresh:()=>Promise<void>};
export function useLogisticsCapabilities():LogisticsDataState {
 const [data,setData]=useState<LogisticsCapabilities|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState<string|null>(null);
 const active=useRef(false),version=useRef(0),request=useRef<AbortController|null>(null);
 const refresh=useCallback(async()=>{
  const current=++version.current;
  if(!active.current)return;
  request.current?.abort();const controller=new AbortController();request.current=controller;
  setLoading(true);setError(null);
  const timer=window.setTimeout(()=>controller.abort(),7000);
  try {
   // Approved public data only. No customer information or private carrier keys in this URL.
   const response=await fetch('/data/logistics-capabilities.json',{cache:'no-store',signal:controller.signal});
   if(!response.ok)throw new Error('unavailable');
   const text=await response.text();
   if(text.length>2_000_000)throw new Error('oversized');
   const parsed=logisticsCapabilitiesSchema.parse(JSON.parse(text));
   if(active.current&&current===version.current)setData(parsed);
  }catch{
   if(active.current&&current===version.current){setData(null);setError('Route information could not be loaded. Ask our team to check the journey.');}
  }finally{
   window.clearTimeout(timer);
   if(active.current&&current===version.current)setLoading(false);
  }
 },[]);
 useEffect(()=>{
  active.current=true;void refresh();
  const check=()=>{if(document.visibilityState==='visible')void refresh();};
  const timer=window.setInterval(check,60000);
  document.addEventListener('visibilitychange',check);
  return()=>{active.current=false;version.current++;request.current?.abort();window.clearInterval(timer);document.removeEventListener('visibilitychange',check);};
 },[refresh]);
 return {data,loading,error,refresh};
}
