import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface RateHistoryPoint {
  recorded_at: string;
  rate: number;
}

export interface MaterialHistory {
  material: string;
  unit: string;
  data: RateHistoryPoint[];
}

export function useRateHistory(materialName?: string) {
  const [history, setHistory] = useState<MaterialHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
    
    // Subscribe to realtime updates
    const channel = supabase
      .channel('rate-history-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'scrap_rate_history'
        },
        () => {
          // Refetch on new inserts
          fetchHistory();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [materialName]);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      // Get data from the past 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      let query = supabase
        .from('scrap_rate_history')
        .select('item_name, rate, unit, recorded_at')
        .gte('recorded_at', sevenDaysAgo.toISOString())
        .order('recorded_at', { ascending: true });

      if (materialName) {
        query = query.eq('item_name', materialName);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching rate history:', error);
        return;
      }

      // Group by material
      const grouped: Record<string, MaterialHistory> = {};
      
      data?.forEach((record: any) => {
        const name = record.item_name;
        if (!grouped[name]) {
          grouped[name] = {
            material: name,
            unit: record.unit,
            data: []
          };
        }
        grouped[name].data.push({
          recorded_at: record.recorded_at,
          rate: Number(record.rate)
        });
      });

      setHistory(Object.values(grouped));
    } catch (err) {
      console.error('Error in fetchHistory:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return { history, isLoading, refetch: fetchHistory };
}
