import { useState, useEffect, useCallback, useId, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { ScrapRate } from "@/data/scrapRates";
import { setLiveRates } from "@/utils/pricingCalculator";
import { normalizePublishedRates } from "@/lib/publicRates";
export type { ScrapRate };

/** Public active database records only; bundled examples are never a price fallback. */
export function useScrapRates() {
 const id=useId(), subscription=useRef(0), request=useRef(0), mounted=useRef(false);
 const [rates,setRates]=useState<ScrapRate[]>([]);
 const [isLoading,setIsLoading]=useState(true);
 const [lastUpdated,setLastUpdated]=useState<Date|null>(null);
 const [error,setError]=useState<string|null>(null);
 const fetchRates=useCallback(async()=>{
  const version=++request.current;
  if(!mounted.current)return;
  setIsLoading(true);
  try {
   const {data,error:failure}=await supabase.from("live_scrap_rates")
    .select("id,category,material,rate,unit,description,trend,updated_at")
    .eq("is_active",true).order("sort_order",{ascending:true});
   if(!mounted.current || version!==request.current)return;
   if(failure || !Array.isArray(data))throw new Error("unavailable");
   const result=normalizePublishedRates(data);
   setRates(result.rates);setLiveRates(result.rates);
   setError(result.conflicts.length?'Some material rates need administrator review. Contact the team for a confirmed quote.':null);
   const newest=result.rates.reduce((max,row)=>Math.max(max,row.lastUpdated?Date.parse(row.lastUpdated):0),0);
   setLastUpdated(newest?new Date(newest):null);
  } catch {
   if(mounted.current && version===request.current) {
    setRates([]);setLiveRates([]);setLastUpdated(null);
    setError('Current rates could not be loaded. Retry or ask our team for a quote.');
   }
  } finally {if(mounted.current && version===request.current)setIsLoading(false);}
 },[]);
 useEffect(()=>{
  mounted.current=true;setLiveRates([]);
  try{localStorage.removeItem("ai_scrap_rates");localStorage.removeItem("ai_scrap_rates_updated");}catch{}
  void fetchRates();
  const channel=supabase.channel('live-scrap-rates-'+id+'-'+(++subscription.current))
   .on("postgres_changes",{event:"*",schema:"public",table:"live_scrap_rates"},()=>{void fetchRates();}).subscribe();
  return()=>{mounted.current=false;request.current++;void supabase.removeChannel(channel);};
 },[id,fetchRates]);
 const getTimeAgo=useCallback((date:Date)=>{
  const mins=Math.max(0,Math.floor((Date.now()-date.getTime())/60000));
  return mins<1?'just now':mins<60?mins+'m ago':mins<1440?Math.floor(mins/60)+'h ago':Math.floor(mins/1440)+'d ago';
 },[]);
 return {rates,isLoading,lastUpdated,error,refresh:fetchRates,isAutoUpdating:false,updateRatesWithAI:fetchRates,getTimeAgo};
}
