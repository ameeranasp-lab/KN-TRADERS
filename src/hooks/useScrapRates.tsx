import { useState, useEffect, useCallback, useId, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { ScrapRate } from "@/data/scrapRates";
import { setLiveRates } from "@/utils/pricingCalculator";
import { normalizePublishedRates } from "@/lib/publicRates";
import { publicRatesClient } from '@/lib/publicRatesClient';
import { gradePublicationsEnabled, gradeRateColumns, legacyRateColumns } from '@/lib/rateSchema';
export type { ScrapRate };

/** Public active database records only; bundled examples are never a price fallback. */
export function useScrapRates() {
 const gradePublications=gradePublicationsEnabled(import.meta.env.VITE_GRADE_RATE_PUBLICATIONS_ENABLED);
 const id=useId(), subscription=useRef(0), request=useRef(0), mounted=useRef(false);
 const [rates,setRates]=useState<ScrapRate[]>([]);
 const [isLoading,setIsLoading]=useState(true);
 const [lastUpdated,setLastUpdated]=useState<Date|null>(null);
 const [error,setError]=useState<string|null>(null);
 const snapshot=useRef<ScrapRate[]>([]);
 const fetchRates=useCallback(async(background=false)=>{
  const version=++request.current;
  if(!mounted.current)return;
  if(!background)setIsLoading(true);
  try {
   const {data,error:failure}=gradePublications
    ? await publicRatesClient.from('live_scrap_rates').select(gradeRateColumns).eq('is_active',true).order('sort_order',{ascending:true})
    : await publicRatesClient.from('live_scrap_rates').select(legacyRateColumns).eq('is_active',true).order('sort_order',{ascending:true});
   if(!mounted.current || version!==request.current)return;
   if(failure || !Array.isArray(data))throw new Error("unavailable");
   const result=normalizePublishedRates(data);
   snapshot.current=result.rates;setRates(result.rates);setLiveRates(result.rates);
   setError(result.conflicts.length?'Some material rates are temporarily unavailable while their records are reviewed.':null);
   const newest=result.rates.reduce((max,row)=>Math.max(max,row.lastUpdated?Date.parse(row.lastUpdated):0),0);
   setLastUpdated(newest?new Date(newest):null);
  } catch {
   if(mounted.current && version===request.current) {
    snapshot.current=[];setRates([]);setLiveRates([]);setLastUpdated(null);
    setError('Current rates could not be loaded. Try refreshing the feed.');
   }
  } finally {if(mounted.current && version===request.current)setIsLoading(false);}
 },[gradePublications]);
 useEffect(()=>{
  mounted.current=true;setLiveRates([]);
  try{localStorage.removeItem("ai_scrap_rates");localStorage.removeItem("ai_scrap_rates_updated");}catch{}
  void fetchRates();
  const channel=supabase.channel('live-scrap-rates-'+id+'-'+(++subscription.current))
   .on("postgres_changes",{event:"*",schema:"public",table:"live_scrap_rates"},()=>{void fetchRates(true);}).subscribe();
  // Keep visible tabs current if realtime delivery drops or is unavailable.
  const poll=setInterval(()=>{if(document.visibilityState==='visible')void fetchRates(true);},60_000);
  return()=>{clearInterval(poll);mounted.current=false;request.current++;void supabase.removeChannel(channel);};
 },[id,fetchRates]);
 useEffect(()=>{
  // Expiry is re-evaluated without rewriting the source date or requesting new prices.
  const tick=()=>{setLiveRates(snapshot.current);setRates([...snapshot.current]);};
  const interval=setInterval(tick,30_000);
  const visible=()=>{if(document.visibilityState==='visible')tick();};
  document.addEventListener('visibilitychange',visible);
  return()=>{clearInterval(interval);document.removeEventListener('visibilitychange',visible);};
 },[]);
 const getTimeAgo=useCallback((date:Date)=>{
  const mins=Math.max(0,Math.floor((Date.now()-date.getTime())/60000));
  return mins<1?'just now':mins<60?mins+'m ago':mins<1440?Math.floor(mins/60)+'h ago':Math.floor(mins/1440)+'d ago';
 },[]);
 return {rates,isLoading,lastUpdated,error,refresh:fetchRates,getTimeAgo};
}
