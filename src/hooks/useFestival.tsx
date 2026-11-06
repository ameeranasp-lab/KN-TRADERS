import { createContext, useContext, useEffect, useId, useMemo, useState } from "react";
import {
  getActiveFestival, getFestivalById, getFestivalYear, festivalDismissalKey,
  msUntilFestivalMidnight, type Festival,
} from "@/data/festivals";
import { supabase } from "@/integrations/supabase/client";

export type FestivalMode = "auto" | "forced" | "off";
export interface FestivalSettings { mode: FestivalMode; forced_festival_id: string | null; }
interface FestivalContextValue {
  festival: Festival | null;
  isLoading: boolean;
  year: number;
  dismissed: boolean;
  dismissBanner: () => void;
  settings: FestivalSettings;
}
const FestivalContext = createContext<FestivalContextValue>({
  festival: null, isLoading: true, year: new Date().getFullYear(), dismissed: false, dismissBanner: () => {},
  settings: { mode: "auto", forced_festival_id: null },
});

/** An explicit preview is local to this browser session; it does not save a campaign. */
function getOverride(): Festival | null {
  if (typeof window === "undefined") return null;
  return getFestivalById(new URLSearchParams(window.location.search).get("festival"));
}
function resolve(settings: FestivalSettings, override: Festival | null, now: Date): Festival | null {
  if (override) return override;
  if (settings.mode === "off") return null;
  if (settings.mode === "forced") return getFestivalById(settings.forced_festival_id);
  return getActiveFestival(now);
}
function readDismissal(key: string): boolean {
  try { return window.localStorage.getItem(key) === "1"; } catch { return false; }
}

export function FestivalProvider({ children }: { children: React.ReactNode }) {
  const [override] = useState(getOverride);
  const [settings, setSettings] = useState<FestivalSettings>({ mode: "auto", forced_festival_id: null });
  const [isLoading, setIsLoading] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const channelId = useId();
  const festival = useMemo(() => resolve(settings, override, now), [settings, override, now]);
  const key = festival ? festivalDismissalKey(festival.id, now) : "";
  const dismissed = !!key && (dismissedKey === key || readDismissal(key));

  useEffect(() => {
    let active = true, version = 0;
    const load = async () => {
      const request = ++version;
      try {
        const { data, error } = await supabase.from("festival_settings").select("mode, forced_festival_id").maybeSingle();
        if (!active || request !== version || error || !data) return;
        setSettings({
          mode: ["auto", "forced", "off"].includes(data.mode) ? data.mode as FestivalMode : "auto",
          forced_festival_id: getFestivalById(data.forced_festival_id)?.id ?? null,
        });
      } catch { /* Calendar fallback remains usable when settings cannot be read. */ }
      finally { if (active && request === version) setIsLoading(false); }
    };
    void load();
    const channel = supabase.channel("festival-settings-" + channelId)
      .on("postgres_changes", { event: "*", schema: "public", table: "festival_settings" }, () => void load())
      .subscribe();
    return () => { active = false; void supabase.removeChannel(channel); };
  }, [channelId]);

  useEffect(() => {
    let timeout: number | undefined;
    const schedule = () => {
      timeout = window.setTimeout(() => { setNow(new Date()); schedule(); }, msUntilFestivalMidnight());
    };
    const recheck = () => { setNow(new Date()); };
    schedule();
    window.addEventListener("focus", recheck);
    document.addEventListener("visibilitychange", recheck);
    return () => {
      if (timeout !== undefined) window.clearTimeout(timeout);
      window.removeEventListener("focus", recheck);
      document.removeEventListener("visibilitychange", recheck);
    };
  }, []);

  // Art has local palettes. Never recolour the logo, forms, prices or navigation.
  useEffect(() => {
    const root = document.documentElement;
    if (festival) root.setAttribute("data-festival", festival.id);
    else root.removeAttribute("data-festival");
    return () => { root.removeAttribute("data-festival"); };
  }, [festival]);

  const value = useMemo<FestivalContextValue>(() => ({
    festival, isLoading, year: getFestivalYear(festival?.id ?? "", now), dismissed, settings,
    dismissBanner: () => {
      if (!key) return;
      try { window.localStorage.setItem(key, "1"); } catch { /* In-memory dismissal still works. */ }
      setDismissedKey(key);
    },
  }), [festival, isLoading, now, dismissed, settings, key]);
  return <FestivalContext.Provider value={value}>{children}</FestivalContext.Provider>;
}
export const useFestival = () => useContext(FestivalContext);
