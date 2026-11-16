import { useState, useEffect, useCallback, useRef, useId } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DAY, HISTORY_CAP, HISTORY_PAGE, groupHistory, type HistoryPoint, type HistorySeries } from '@/lib/scrapUx';
import { publicRatesClient } from '@/lib/publicRatesClient';
import { gradePublicationsEnabled } from '@/lib/rateSchema';
export type RateHistoryPoint = HistoryPoint;
export type MaterialHistory = HistorySeries;
async function canonicalPage(offset:number,from:string,to:string,materialName?:string) {
  let query=publicRatesClient.from('rate_publications').select('rate_id,material,grade,rate,unit,recorded_at,valid_until')
    .gte('recorded_at',from).lte('recorded_at',to)
    .order('recorded_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+HISTORY_PAGE-1);
  if(materialName)query=query.eq('material',materialName);
  return await query;
}
async function legacyPage(offset:number,from:string,to:string,materialName?:string) {
  let query=supabase.from('scrap_rate_history').select('item_name,rate,unit,recorded_at')
    .gte('recorded_at',from).lte('recorded_at',to)
    .order('recorded_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+HISTORY_PAGE-1);
  if(materialName)query=query.eq('item_name',materialName);
  return await query;
}

export function useRateHistory(materialName?: string) {
  const gradePublications=gradePublicationsEnabled(import.meta.env.VITE_GRADE_RATE_PUBLICATIONS_ENABLED);
  const historyTable=gradePublications?'rate_publications':'scrap_rate_history';
  const [history, setHistory] = useState<MaterialHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTruncated, setIsTruncated] = useState(false);
  const mounted = useRef(false);
  const request = useRef(0);
  const id = useId();
  const subscription = useRef(0);
  const refetch = useCallback(async () => {
    const version = ++request.current;
    const now = Date.now();
    if (!mounted.current) return;
    setIsLoading(true);
    try {
      const rows: Parameters<typeof groupHistory>[0] = [];
      let truncated = false;
      for (let offset = 0; offset < HISTORY_CAP; offset += HISTORY_PAGE) {
        const from=new Date(now-30*DAY).toISOString(),to=new Date(now).toISOString();
        const {data,error}=gradePublications
          ? await canonicalPage(offset,from,to,materialName)
          : await legacyPage(offset,from,to,materialName);
        if (!mounted.current || version !== request.current) return;
        if (error) throw error;
        if(gradePublications)rows.push(...(data ?? []).map(row=>{
          const publication=row as {material:string;grade:string;rate_id:string;rate:number;unit:string;recorded_at:string};
          return {...publication,item_name:publication.material};
        }));
        else rows.push(...(data ?? []).map(row=>{
          const observation=row as {item_name:string;rate:number;unit:string;recorded_at:string};
          // No grade or rate-ID is asserted by the legacy history source.
          return {item_name:observation.item_name,rate:observation.rate,unit:observation.unit,recorded_at:observation.recorded_at};
        }));
        if ((data?.length ?? 0) < HISTORY_PAGE) break;
        if (offset + HISTORY_PAGE === HISTORY_CAP) truncated = true;
      }
      setHistory(groupHistory(rows, now));
      setIsTruncated(truncated);
    } catch {
      if (mounted.current && version === request.current) { setHistory([]); setIsTruncated(false); }
    } finally {
      if (mounted.current && version === request.current) setIsLoading(false);
    }
  }, [materialName,gradePublications]);
  const fetchRef = useRef(refetch);
  fetchRef.current = refetch;
  // A stable instance topic; refetching or changing a filter never re-subscribes.
  useEffect(() => {
    mounted.current = true;
    // StrictMode can start a new effect before async removeChannel finishes.
    // Each subscription lifetime needs its own topic, including effect replays.
    const channel = supabase.channel(`rate-history-changes-${id}-${++subscription.current}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: historyTable }, () => { void fetchRef.current(); })
      .subscribe();
    return () => { mounted.current = false; request.current++; void supabase.removeChannel(channel); };
  }, [id,historyTable]);
  useEffect(() => { void refetch(); return () => { request.current++; }; }, [refetch]);
  return { history, isLoading, isTruncated, refetch };
}
