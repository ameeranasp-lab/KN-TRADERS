import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getActiveFestival, FESTIVALS, type Festival } from "@/data/festivals";
import { supabase } from "@/integrations/supabase/client";

export type FestivalMode = "auto" | "forced" | "off";

export interface FestivalSettings {
  mode: FestivalMode;
  forced_festival_id: string | null;
}

interface FestivalContextValue {
  festival: Festival | null;
  dismissed: boolean;
  dismissBanner: () => void;
  settings: FestivalSettings;
}

const FestivalContext = createContext<FestivalContextValue>({
  festival: null,
  dismissed: false,
  dismissBanner: () => {},
  settings: { mode: "auto", forced_festival_id: null },
});

/** ?festival=diwali lets you preview any theme without waiting for the date */
function getOverride(): Festival | null {
  if (typeof window === "undefined") return null;
  const id = new URLSearchParams(window.location.search).get("festival");
  if (!id) return null;
  return FESTIVALS[id] ?? null;
}

/** Resolve the theme from the admin setting: off wins, forced pins one, auto uses the calendar */
function resolve(
  settings: FestivalSettings,
  override: Festival | null
): Festival | null {
  if (override) return override;
  if (settings.mode === "off") return null;
  if (settings.mode === "forced") {
    return settings.forced_festival_id
      ? FESTIVALS[settings.forced_festival_id] ?? null
      : null;
  }
  return getActiveFestival();
}

export function FestivalProvider({ children }: { children: React.ReactNode }) {
  // Read ?festival= only once: a preview override must never resurrect itself
  // on later re-checks (or after navigation drops the query string).
  const [override] = useState<Festival | null>(() => getOverride());
  const [settings, setSettings] = useState<FestivalSettings>({
    mode: "auto",
    forced_festival_id: null,
  });
  const [festival, setFestival] = useState<Festival | null>(
    () => override ?? getActiveFestival()
  );
  const [dismissed, setDismissed] = useState(false);

  // Admin campaign control, shared by every visitor and live-updated
  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data } = await supabase
        .from("festival_settings")
        .select("mode, forced_festival_id")
        .maybeSingle();
      if (active && data) {
        setSettings({
          mode: (data.mode as FestivalMode) ?? "auto",
          forced_festival_id: data.forced_festival_id ?? null,
        });
      }
    };
    load();

    const channel = supabase
      .channel("festival-settings")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "festival_settings" },
        () => load()
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    setFestival(resolve(settings, override));
  }, [settings, override]);

  // Re-check exactly at the next local midnight so the theme reverts to the
  // default look the moment a festival window ends — no reload needed.
  useEffect(() => {
    let timeout: number | undefined;
    const tick = () => setFestival(resolve(settings, override));


    const scheduleMidnight = () => {
      const now = new Date();
      const next = new Date(now);
      next.setHours(24, 0, 0, 100);
      timeout = window.setTimeout(() => {
        tick();
        scheduleMidnight();
      }, next.getTime() - now.getTime());
    };

    scheduleMidnight();
    // Safety net for devices that suspend timers (phones waking from sleep)
    const onFocus = () => tick();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      if (timeout !== undefined) window.clearTimeout(timeout);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [override, settings]);

  // Reset dismissal when the festival changes
  useEffect(() => {
    if (!festival) {
      setDismissed(false);
      return;
    }
    const key = `festival_banner_dismissed_${festival.id}`;
    setDismissed(localStorage.getItem(key) === "1");
  }, [festival]);


  // Apply festival design tokens onto the root element
  useEffect(() => {
    const root = document.documentElement;
    const KEYS = [
      "--primary",
      "--primary-glow",
      "--accent",
      "--accent-foreground",
      "--ring",
      "--hero-gradient",
      "--accent-gradient",
    ];

    const clear = () => {
      KEYS.forEach((k) => root.style.removeProperty(k));
      root.removeAttribute("data-festival");
    };

    if (!festival) {
      // No festival today: return the site to the default white/blue look
      clear();
      return;
    }

    const tokens: Array<[string, string]> = [
      ["--primary", festival.theme.primary],
      ["--primary-glow", festival.theme.primaryGlow],
      ["--accent", festival.theme.accent],
      ["--accent-foreground", festival.theme.accentForeground],
      ["--ring", festival.theme.primary],
      ["--hero-gradient", festival.theme.heroGradient],
      [
        "--accent-gradient",
        `linear-gradient(135deg, hsl(${festival.theme.primary}), hsl(${festival.theme.primaryGlow}))`,
      ],
    ];
    tokens.forEach(([k, v]) => root.style.setProperty(k, v));
    root.setAttribute("data-festival", festival.id);

    return clear;
  }, [festival]);


  const value = useMemo<FestivalContextValue>(
    () => ({
      festival,
      dismissed,
      settings,
      dismissBanner: () => {
        if (festival) {
          localStorage.setItem(`festival_banner_dismissed_${festival.id}`, "1");
        }
        setDismissed(true);
      },
    }),
    [festival, dismissed, settings]
  );

  return <FestivalContext.Provider value={value}>{children}</FestivalContext.Provider>;
}

export const useFestival = () => useContext(FestivalContext);
