import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useFestival } from "@/hooks/useFestival";
import type { FestivalEffect } from "@/data/festivals";

const GLYPHS: Record<FestivalEffect, string[]> = {
  diya: ["🪔", "✨", "🎆"],
  confetti: ["🎉", "🎊", "✨"],
  snow: ["❄️", "✽", "❅"],
  petals: ["🌺", "🌼", "🌸"],
  sparkle: ["✨", "🌟", "🌻"],
  lantern: ["🌙", "🏮", "✨"],
  hearts: ["❤️", "💗", "✨"],
  leaves: ["🍃", "🌿", "♻️"],
};

const COUNT = 18;

/** Full-screen, non-interactive festive particle layer */
export default function FestivalOverlay() {
  const { festival } = useFestival();
  const reduceMotion = useReducedMotion();

  const particles = useMemo(() => {
    if (!festival) return [];
    const glyphs = GLYPHS[festival.effect];
    return Array.from({ length: COUNT }, (_, i) => ({
      id: i,
      glyph: glyphs[i % glyphs.length],
      left: (i * 100) / COUNT + (i % 3) * 1.6,
      delay: (i % 9) * 0.9,
      duration: 9 + (i % 5) * 2.4,
      size: 14 + (i % 4) * 6,
      drift: i % 2 === 0 ? 28 : -28,
    }));
  }, [festival]);

  if (!festival) return null;

  // Reduced motion: a calm static tint only, no falling particles
  if (reduceMotion) {
    return (
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[5]"
        style={{
          background: `radial-gradient(60% 40% at 50% 0%, hsl(var(--primary-glow) / 0.10), transparent 70%)`,
        }}
      />
    );
  }

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[5] overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(65% 45% at 50% 0%, hsl(var(--primary-glow) / 0.14), transparent 70%)",
        }}
      />
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute select-none"
          style={{ left: `${p.left}%`, fontSize: p.size, top: "-8%" }}
          initial={{ y: "-10vh", opacity: 0, rotate: 0 }}
          animate={{
            y: "110vh",
            x: [0, p.drift, 0],
            opacity: [0, 0.85, 0.85, 0],
            rotate: [0, p.drift > 0 ? 180 : -180],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {p.glyph}
        </motion.span>
      ))}
    </div>
  );
}
