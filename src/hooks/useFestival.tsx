import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getActiveFestival, FESTIVALS, type Festival } from "@/data/festivals";

interface FestivalContextValue {
  festival: Festival | null;
  dismissed: boolean;
  dismissBanner: () => void;
}

const FestivalContext = createContext<FestivalContextValue>({
  festival: null,
  dismissed: false,
  dismissBanner: () => {},
});

/** ?festival=diwali lets you preview any theme without waiting for the date */
function getOverride(): Festival | null {
  if (typeof window === "undefined") return null;
  const id = new URLSearchParams(window.location.search).get("festival");
  if (!id) return null;
  return FESTIVALS[id] ?? null;
}

export function FestivalProvider({ children }: { children: React.ReactNode }) {
  const [festival, setFestival] = useState<Festival | null>(
    () => getOverride() ?? getActiveFestival()
  );
  const [dismissed, setDismissed] = useState(false);

  // Re-check periodically so the theme flips at midnight with no deploy needed
  useEffect(() => {
    const tick = () => setFestival(getOverride() ?? getActiveFestival());
    const interval = window.setInterval(tick, 60 * 60 * 1000);
    const onFocus = () => tick();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  // Reset dismissal when the festival changes
  useEffect(() => {
    if (!festival) return;
    const key = `festival_banner_dismissed_${festival.id}`;
    setDismissed(localStorage.getItem(key) === "1");
  }, [festival]);

  // Apply festival design tokens onto the root element
  useEffect(() => {
    const root = document.documentElement;
    const tokens: Array<[string, string]> = festival
      ? [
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
        ]
      : [];

    tokens.forEach(([k, v]) => root.style.setProperty(k, v));
    if (festival) root.setAttribute("data-festival", festival.id);
    else root.removeAttribute("data-festival");

    return () => {
      tokens.forEach(([k]) => root.style.removeProperty(k));
      root.removeAttribute("data-festival");
    };
  }, [festival]);

  const value = useMemo<FestivalContextValue>(
    () => ({
      festival,
      dismissed,
      dismissBanner: () => {
        if (festival) {
          localStorage.setItem(`festival_banner_dismissed_${festival.id}`, "1");
        }
        setDismissed(true);
      },
    }),
    [festival, dismissed]
  );

  return <FestivalContext.Provider value={value}>{children}</FestivalContext.Provider>;
}

export const useFestival = () => useContext(FestivalContext);
