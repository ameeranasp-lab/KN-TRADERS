import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play, X } from "lucide-react";
import { useFestival } from "@/hooks/useFestival";
import { useFeature, useSiteSettings } from "@/hooks/useSiteSettings";
import { getFestivalScene } from "@/data/festivalScenes";
import type { Festival } from "@/data/festivals";
import FestivalArtwork from "./FestivalOverlay";
import "./festival.css";

export type FestivalMotion = "playing" | "paused" | "static";
const MOTION_KEY = "kntraders.festival.motion-paused";

export function FestivalGreeting({ festival, year, motion = "static", onToggleMotion, onDismiss }: {
  festival: Festival; year: number; motion?: FestivalMotion;
  onToggleMotion?: () => void; onDismiss?: () => void;
}) {
  const descriptionId = useId();
  const scene = getFestivalScene(festival.id);
  if (!scene) return null;
  const style = {
    "--festival-surface": scene.surface, "--festival-ink": scene.ink,
    "--festival-muted": scene.muted, "--festival-highlight": scene.highlight,
  } as CSSProperties;
  return <section className={"festival-greeting festival--" + festival.id} style={style}
    role="region" aria-label={festival.name + " greeting"} aria-describedby={descriptionId}
    data-festival-scene={scene.kind} data-motion={motion}>
    <div className="festival-inner">
      <div className="festival-stage" aria-hidden="true"><FestivalArtwork festivalId={festival.id} year={year} /></div>
      <div className="festival-copy">
        <p className="festival-eyebrow">KN TRADERS <span aria-hidden="true"> / </span> {festival.name}</p>
        <p className="festival-headline">{scene.headline}</p>
        <p className="festival-caption" id={descriptionId}>{festival.greeting}</p>
      </div>
      <div className="festival-controls">
        {motion !== "static" && onToggleMotion && <button type="button" className="festival-control"
          aria-label={(motion === "playing" ? "Pause " : "Resume ") + festival.name + " animation"} onClick={onToggleMotion}>
          {motion === "playing" ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          <span>{motion === "playing" ? "Pause" : "Play"}</span>
        </button>}
        {onDismiss && <button type="button" className="festival-control" onClick={onDismiss}
          aria-label="Dismiss festival greeting"><X aria-hidden="true" /></button>}
      </div>
    </div>
  </section>;
}

function savedPause(): boolean {
  try { return window.sessionStorage.getItem(MOTION_KEY) === "1"; } catch { return false; }
}

/** One greeting per public layout. No viewport particles, audio, popup or blocked task. */
export default function FestivalBanner() {
  const { festival, year, dismissed, dismissBanner, isLoading: festivalLoading } = useFestival();
  const { isLoading } = useSiteSettings();
  const enabled = useFeature("festivalTheme");
  const cinematic = useFeature("cinematicAnimations");
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(savedPause);
  const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  const [inView, setInView] = useState(true);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    const target = host.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "80px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [festival, dismissed, enabled, isLoading, festivalLoading]);

  if (!festival || !enabled || dismissed || isLoading || festivalLoading) return null;
  const motion: FestivalMotion = reduced || !cinematic ? "static" : paused || !visible || !inView ? "paused" : "playing";
  const toggle = () => {
    setPaused(value => {
      const next = !value;
      try { window.sessionStorage.setItem(MOTION_KEY, next ? "1" : "0"); } catch { /* Session preference is optional. */ }
      return next;
    });
  };
  const dismiss = () => {
    const keyboardFocusInside = !!host.current?.contains(document.activeElement);
    dismissBanner();
    if (keyboardFocusInside) window.requestAnimationFrame(() => {
      const main = document.querySelector<HTMLElement>("main");
      if (!main) return;
      const existing = main.getAttribute("tabindex");
      if (existing === null) main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
      if (existing === null) main.addEventListener("blur", () => main.removeAttribute("tabindex"), { once: true });
    });
  };
  return <div ref={host}><FestivalGreeting festival={festival} year={year} motion={motion}
    onToggleMotion={toggle} onDismiss={dismiss} /></div>;
}
