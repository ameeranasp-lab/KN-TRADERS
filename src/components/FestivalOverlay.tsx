import { useMemo } from "react";
import { motion, useReducedMotion, type Transition, type TargetAndTransition } from "framer-motion";
import { useFestival } from "@/hooks/useFestival";
import { useFeature } from "@/hooks/useSiteSettings";
import { getFestivalScene, type FestivalScene } from "@/data/festivalScenes";

interface Particle {
  id: number;
  glyph: string;
  left: number;
  top: number;
  delay: number;
  duration: number;
  size: number;
  drift: number;
  angle: number;
  distance: number;
}

function buildParticles(scene: FestivalScene): Particle[] {
  const base = scene.size ?? 18;
  return Array.from({ length: scene.count }, (_, i) => ({
    id: i,
    glyph: scene.glyphs[i % scene.glyphs.length],
    left: (i * 100) / scene.count + ((i % 3) - 1) * 1.8,
    top: (i * 83) % 100,
    delay: (i % 9) * 0.7,
    duration: 8 + (i % 5) * 2.2,
    size: base + (i % 4) * 4,
    drift: i % 2 === 0 ? 30 : -30,
    angle: (i * 360) / scene.count,
    distance: 30 + (i % 4) * 12,
  }));
}

/** Motion language per festival — each scene animates in its own way */
function animationFor(
  scene: FestivalScene,
  p: Particle,
): { initial: TargetAndTransition; animate: TargetAndTransition; transition: Transition; style: React.CSSProperties } {
  const spin = scene.spin ? [0, p.drift > 0 ? 220 : -220] : [0, 0];
  const common: Transition = {
    duration: p.duration,
    delay: p.delay,
    repeat: Infinity,
    ease: "linear",
  };

  switch (scene.motion) {
    case "rise":
      return {
        style: { left: `${p.left}%`, bottom: "-8%", fontSize: p.size },
        initial: { y: 0, opacity: 0 },
        animate: {
          y: ["0vh", "-115vh"],
          x: [0, p.drift, -p.drift / 2, 0],
          opacity: [0, 0.9, 0.9, 0],
          rotate: spin,
        },
        transition: { ...common, ease: "easeOut" },
      };
    case "drift":
      return {
        style: { left: `${p.left}%`, top: "-8%", fontSize: p.size },
        initial: { y: 0, opacity: 0 },
        animate: {
          y: ["-10vh", "112vh"],
          x: [0, p.drift * 1.6, -p.drift, p.drift, 0],
          opacity: [0, 0.9, 0.9, 0],
          rotate: scene.spin ? [0, 360] : [0, p.drift],
        },
        transition: { ...common, ease: "easeInOut" },
      };
    case "burst": {
      const rad = (p.angle * Math.PI) / 180;
      return {
        style: { left: "50%", top: "60%", fontSize: p.size },
        initial: { x: 0, y: 0, opacity: 0, scale: 0.3 },
        animate: {
          x: [0, Math.cos(rad) * p.distance * 12],
          y: [0, Math.sin(rad) * p.distance * 8],
          opacity: [0, 1, 0],
          scale: [0.3, 1.1, 0.6],
          rotate: spin,
        },
        transition: {
          duration: 2.6 + (p.id % 4) * 0.5,
          delay: (p.id % 7) * 0.45,
          repeat: Infinity,
          repeatDelay: 0.6,
          ease: "easeOut",
        },
      };
    }
    case "twinkle":
      return {
        style: { left: `${p.left}%`, top: `${p.top}%`, fontSize: p.size },
        initial: { opacity: 0, scale: 0.6 },
        animate: {
          opacity: [0, 0.95, 0],
          scale: [0.6, 1.15, 0.6],
          rotate: spin,
        },
        transition: {
          duration: 2.2 + (p.id % 5) * 0.4,
          delay: (p.id % 11) * 0.35,
          repeat: Infinity,
          ease: "easeInOut",
        },
      };
    case "fall":
    default:
      return {
        style: { left: `${p.left}%`, top: "-8%", fontSize: p.size },
        initial: { y: 0, opacity: 0 },
        animate: {
          y: ["-10vh", "112vh"],
          x: [0, p.drift / 2, 0],
          opacity: [0, 0.9, 0.9, 0],
          rotate: spin,
        },
        transition: common,
      };
  }
}

/** Full-screen, non-interactive festive scene — unique per festival */
export default function FestivalOverlay() {
  const { festival } = useFestival();
  const festivalEnabled = useFeature("festivalTheme");
  const reduceMotion = useReducedMotion();

  const scene = useMemo(
    () => (festival ? getFestivalScene(festival.id) : null),
    [festival],
  );
  const particles = useMemo(() => (scene ? buildParticles(scene) : []), [scene]);

  if (!festival || !scene || !festivalEnabled) return null;

  // Keep seasonal artwork static for reduced motion and former spark/firework scenes.
  if (reduceMotion || scene.motion === "burst" || scene.motion === "twinkle") {
    return (
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[5]">
        <div className="absolute inset-0" style={{ background: scene.background }} />
        {scene.overlay && (
          <div className="absolute inset-0" style={{ background: scene.overlay }} />
        )}
      </div>
    );
  }

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[5] overflow-hidden">
      <motion.div
        className="absolute inset-0"
        style={{ background: scene.background }}
        animate={{ opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      {scene.overlay && (
        <motion.div
          className="absolute inset-0"
          style={{ background: scene.overlay }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      {particles.map((p) => {
        const a = animationFor(scene, p);
        return (
          <motion.span
            key={p.id}
            className="absolute select-none"
            style={a.style}
            initial={a.initial}
            animate={a.animate}
            transition={a.transition}
          >
            {p.glyph}
          </motion.span>
        );
      })}
    </div>
  );
}
