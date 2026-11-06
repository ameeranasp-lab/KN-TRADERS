import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";
import { useFeature } from "@/hooks/useSiteSettings";

/**
 * Site-wide industrial steel effects for public pages:
 * steel scroll-progress bar, scroll reveals for sections/cards,
 * pointer-tracked metallic sheen on cards.
 */
const SteelFX = () => {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const cinematic = useFeature("cinematicAnimations");
  const isAdmin = pathname.startsWith("/admin");
  const enabled = !reduced && cinematic && !isAdmin;
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  // Scroll reveal for sections and cards
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return;
    const observed = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("steel-in"); io.unobserve(e.target); }
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    const t = window.setTimeout(() => {
      document.querySelectorAll("main section, main .rounded-lg.border, main [class*='rounded-xl'], main article")
        .forEach((el) => {
          if (el.getBoundingClientRect().top > window.innerHeight * 0.9) {
            observed.add(el);
            el.classList.add("steel-reveal");
            io.observe(el);
          }
        });
    }, 150);
    return () => { window.clearTimeout(t); io.disconnect(); observed.forEach(el=>el.classList.remove('steel-reveal','steel-in')); };
  }, [pathname, enabled]);

  // Pointer sheen on cards
  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      const card = (e.target as HTMLElement)?.closest?.("main .rounded-lg, main [class*='rounded-xl'], main article") as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      card.classList.add("steel-sheen");
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <motion.div aria-hidden className="steel-progress fixed left-0 right-0 top-0 z-[60] h-1 origin-left" style={{ scaleX }} />
    </>
  );
};

export default SteelFX;
