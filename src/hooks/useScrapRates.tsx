import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ScrapRate {
  id: string;
  category: string;
  material: string;
  rate: number;
  unit: string;
  trend: "up" | "down" | "stable";
  description: string;
  lastUpdated?: string;
}

// Premium Top Quality Default Rates
const defaultScrapRates: ScrapRate[] = [
  // Metal - Premium Top Quality Rates
  { id: "1", category: "Metal", material: "Aluminium", rate: 195, unit: "kg", trend: "up", description: "Cans, foils, utensils" },
  { id: "2", category: "Metal", material: "Copper", rate: 720, unit: "kg", trend: "up", description: "Wires, pipes, coins" },
  { id: "3", category: "Metal", material: "Brass", rate: 450, unit: "kg", trend: "up", description: "Taps, decorative items" },
  { id: "4", category: "Metal", material: "Steel", rate: 48, unit: "kg", trend: "up", description: "Appliances, furniture" },
  { id: "5", category: "Metal", material: "Iron", rate: 32, unit: "kg", trend: "up", description: "Cast iron, gates, grills" },
  // Industrial - Premium Top Quality Rates
  { id: "6", category: "Industrial", material: "MS Scrap", rate: 38, unit: "kg", trend: "up", description: "Mild steel sheets, bars, angles" },
  { id: "7", category: "Industrial", material: "Transformers", rate: 65, unit: "kg", trend: "up", description: "Electrical transformers, cores" },
  { id: "8", category: "Industrial", material: "Machinery Scrap", rate: 48, unit: "kg", trend: "up", description: "Old machines, parts, motors" },
  { id: "9", category: "Industrial", material: "Industrial Cables", rate: 280, unit: "kg", trend: "up", description: "Power cables, armoured cables" },
  { id: "10", category: "Industrial", material: "Motors", rate: 85, unit: "kg", trend: "up", description: "Electric motors, pumps" },
  { id: "11", category: "Industrial", material: "Radiators", rate: 125, unit: "kg", trend: "up", description: "AC radiators, auto radiators" },
  { id: "12", category: "Industrial", material: "Lead Batteries", rate: 95, unit: "kg", trend: "up", description: "UPS batteries, auto batteries" },
  // Paper - Premium Top Quality Rates
  { id: "13", category: "Paper", material: "Newspaper", rate: 18, unit: "kg", trend: "up", description: "Old newspapers, magazines" },
  { id: "14", category: "Paper", material: "Cardboard", rate: 14, unit: "kg", trend: "up", description: "Boxes, packaging" },
  { id: "15", category: "Paper", material: "Books", rate: 16, unit: "kg", trend: "up", description: "Old books, notebooks" },
  { id: "16", category: "Paper", material: "Office Paper", rate: 22, unit: "kg", trend: "up", description: "A4 sheets, documents" },
  // Plastic - Premium Top Quality Rates
  { id: "17", category: "Plastic", material: "PET Bottles", rate: 28, unit: "kg", trend: "up", description: "Water bottles, containers" },
  { id: "18", category: "Plastic", material: "HDPE", rate: 35, unit: "kg", trend: "up", description: "Drums, pipes, containers" },
  { id: "19", category: "Plastic", material: "PVC", rate: 25, unit: "kg", trend: "up", description: "Pipes, cables, profiles" },
  // Electronics - Premium Top Quality Rates
  { id: "20", category: "Electronics", material: "Mobile Phones", rate: 599, unit: "piece", trend: "up", description: "Old smartphones, tablets" },
  { id: "21", category: "Electronics", material: "Laptops", rate: 1200, unit: "piece", trend: "up", description: "Old laptops, notebooks" },
  { id: "22", category: "Electronics", material: "Computer Scrap", rate: 65, unit: "kg", trend: "up", description: "CPUs, monitors, keyboards" },
  { id: "23", category: "Electronics", material: "PCB Boards", rate: 180, unit: "kg", trend: "up", description: "Circuit boards, motherboards" },
];

const CACHE_KEY = 'ai_scrap_rates';
const CACHE_TIME_KEY = 'ai_scrap_rates_updated';
const AUTO_UPDATE_INTERVAL = 30 * 60 * 1000; // 30 minutes

export function useScrapRates() {
  const [rates, setRates] = useState<ScrapRate[]>(defaultScrapRates);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isAutoUpdating, setIsAutoUpdating] = useState(false);

  // Load cached rates on mount
  useEffect(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    const cachedTime = localStorage.getItem(CACHE_TIME_KEY);
    if (cached && cachedTime) {
      try {
        const parsedRates = JSON.parse(cached);
        const parsedTime = new Date(cachedTime);
        setRates(parsedRates);
        setLastUpdated(parsedTime);
        
        // Check if cache is older than 5 minutes
        const now = new Date();
        const timeDiff = now.getTime() - parsedTime.getTime();
        if (timeDiff > AUTO_UPDATE_INTERVAL) {
          // Auto-update if cache is stale
          updateRatesWithAI(true);
        }
      } catch (e) {
        console.error('Failed to parse cached rates', e);
        // Update if cache is invalid
        updateRatesWithAI(true);
      }
    } else {
      // No cache, auto-update
      updateRatesWithAI(true);
    }
  }, []);

  // Auto-update rates periodically
  useEffect(() => {
    const interval = setInterval(() => {
      updateRatesWithAI(true);
    }, AUTO_UPDATE_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  const updateRatesWithAI = useCallback(async (silent = false) => {
    if (silent) {
      setIsAutoUpdating(true);
    } else {
      setIsLoading(true);
    }

    try {
      // Use a ref-like pattern to get current rates from localStorage or defaults
      const cachedRates = localStorage.getItem(CACHE_KEY);
      const currentRates = cachedRates ? JSON.parse(cachedRates) : defaultScrapRates;
      
      const { data, error } = await supabase.functions.invoke('update-scrap-rates', {
        body: { currentRates }
      });

      if (error) {
        console.error('AI rate update error:', error);
        if (!silent) {
          toast.error('Failed to update rates. Please try again.');
        }
        return;
      }

      if (data?.rates) {
        const updatedRates = data.rates.map((rate: ScrapRate) => ({
          ...rate,
          lastUpdated: 'Just now'
        }));
        
        setRates(updatedRates);
        const now = new Date();
        setLastUpdated(now);
        localStorage.setItem(CACHE_KEY, JSON.stringify(updatedRates));
        localStorage.setItem(CACHE_TIME_KEY, now.toISOString());
        
        // Only show success toast if rates were actually updated by AI
        if (!silent && !data.creditsExhausted && !data.rateLimited) {
          toast.success('Rates updated with AI market analysis!', {
            description: 'Premium rates refreshed'
          });
        }
        console.log('Rates updated successfully:', updatedRates.length, 'items');
      }
    } catch (err) {
      console.error('Error updating rates:', err);
      if (!silent) {
        toast.error('Failed to update rates');
      }
    } finally {
      setIsLoading(false);
      setIsAutoUpdating(false);
    }
  }, []);

  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins === 1) return '1 min ago';
    if (diffMins < 60) return `${diffMins} mins ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    return 'Over a day ago';
  };

  return {
    rates,
    isLoading,
    isAutoUpdating,
    lastUpdated,
    updateRatesWithAI: () => updateRatesWithAI(false),
    getTimeAgo,
    defaultRates: defaultScrapRates
  };
}
