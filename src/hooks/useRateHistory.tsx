import { useState, useEffect, useCallback, useRef, useId } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DAY, HISTORY_CAP, HISTORY_PAGE, groupHistory, type HistoryPoint, type HistorySeries } from '@/lib/scrapUx';
export type RateHistoryPoint = HistoryPoint;
export type MaterialHistory = HistorySeries;

export function useRateHistory(materialName?: string) {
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
        let query = supabase.from('scrap_rate_history').select('item_name, rate, unit, recorded_at')
          .gte('recorded_at', new Date(now - 30 * DAY).toISOString())
          .lte('recorded_at', new Date(now).toISOString())
          .order('recorded_at', { ascending: false }).order('id', { ascending: false })
          .range(offset, offset + HISTORY_PAGE - 1);
        if (materialName) query = query.eq('item_name', materialName);
        const { data, error } = await query;
        if (!mounted.current || version !== request.current) return;
        if (error) throw error;
        rows.push(...(data ?? []));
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
  }, [materialName]);
  const fetchRef = useRef(refetch);
  fetchRef.current = refetch;
  // A stable instance topic; refetching or changing a filter never re-subscribes.
  useEffect(() => {
    mounted.current = true;
    // StrictMode can start a new effect before async removeChannel finishes.
    // Each subscription lifetime needs its own topic, including effect replays.
    const channel = supabase.channel(`rate-history-changes-${id}-${++subscription.current}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'scrap_rate_history' }, () => { void fetchRef.current(); })
      .subscribe();
    return () => { mounted.current = false; request.current++; void supabase.removeChannel(channel); };
  }, [id]);
  useEffect(() => { void refetch(); return () => { request.current++; }; }, [refetch]);
  return { history, isLoading, isTruncated, refetch };
}
