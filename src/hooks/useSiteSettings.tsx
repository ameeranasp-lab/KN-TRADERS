import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export type FeatureKey =
  | "priceChat"
  | "whatsappButton"
  | "festivalTheme"
  | "photoUpload"
  | "rateHistoryChart"
  | "showRates"
  | "cinematicAnimations"
  | "bookingsOpen";

export type Features = Record<FeatureKey, boolean>;

export const DEFAULT_FEATURES: Features = {
  priceChat: true,
  whatsappButton: true,
  festivalTheme: true,
  photoUpload: true,
  rateHistoryChart: true,
  showRates: true,
  cinematicAnimations: true,
  bookingsOpen: true,
};

export const FEATURE_LABELS: Record<FeatureKey, { title: string; description: string }> = {
  showRates: {
    title: "Live rates section",
    description: "Show the scrap rate cards and rates page to customers.",
  },
  bookingsOpen: {
    title: "Accept new pickups",
    description: "Turn off to pause the Sell Now form (holidays, full schedule).",
  },
  priceChat: {
    title: "AI price assistant",
    description: "Floating chat that gives customers instant quotes.",
  },
  whatsappButton: {
    title: "WhatsApp button",
    description: "Floating WhatsApp shortcut on every page.",
  },
  photoUpload: {
    title: "Photo upload & AI estimate",
    description: "Let customers add scrap photos for an AI weight estimate.",
  },
  rateHistoryChart: {
    title: "Price history charts",
    description: "7-day price trend charts on the rates page.",
  },
  festivalTheme: {
    title: "Festival theming",
    description: "Individual festival artwork and greetings with pause and dismiss controls.",
  },
  cinematicAnimations: {
    title: "Cinematic animations",
    description: "Aurora glow, floating logo and page transitions.",
  },
};

interface SiteSettingsValue {
  features: Features;
  isLoading: boolean;
  refresh: () => Promise<void>;
  setFeature: (key: FeatureKey, value: boolean) => Promise<boolean>;
}

const SiteSettingsContext = createContext<SiteSettingsValue>({
  features: DEFAULT_FEATURES,
  isLoading: true,
  refresh: async () => {},
  setFeature: async () => false,
});

/* eslint-disable @typescript-eslint/no-explicit-any */
const table = () => (supabase as any).from("site_settings");

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [features, setFeatures] = useState<Features>(DEFAULT_FEATURES);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data } = await table().select("features").eq("id", 1).maybeSingle();
    if (data?.features) {
      setFeatures({ ...DEFAULT_FEATURES, ...(data.features as Partial<Features>) });
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const channel = supabase
      .channel("site-settings")
      .on("postgres_changes", { event: "*", schema: "public", table: "site_settings" }, () => refresh())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  const setFeature = useCallback(
    async (key: FeatureKey, value: boolean) => {
      const next = { ...features, [key]: value };
      setFeatures(next);
      const { error } = await table().update({ features: next }).eq("id", 1);
      if (error) {
        setFeatures(features);
        return false;
      }
      return true;
    },
    [features],
  );

  return (
    <SiteSettingsContext.Provider value={{ features, isLoading, refresh, setFeature }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export function useFeature(key: FeatureKey) {
  return useSiteSettings().features[key];
}
