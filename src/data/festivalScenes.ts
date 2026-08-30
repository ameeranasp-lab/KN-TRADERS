/**
 * Per-festival scene design — each festival gets its own particle glyphs,
 * motion language and background artwork so no two festivals look alike.
 */

export type SceneMotion = "fall" | "rise" | "drift" | "burst" | "twinkle";

export interface FestivalScene {
  /** How particles travel across the screen */
  motion: SceneMotion;
  glyphs: string[];
  count: number;
  /** Full-screen decorative background layer (CSS background value) */
  background: string;
  /** Optional second layer painted on top of the background */
  overlay?: string;
  /** Particles rotate while travelling */
  spin?: boolean;
  /** Base particle size in px */
  size?: number;
}

export const DEFAULT_SCENE: FestivalScene = {
  motion: "fall",
  glyphs: ["✨"],
  count: 14,
  background:
    "radial-gradient(65% 45% at 50% 0%, hsl(var(--primary-glow) / 0.14), transparent 70%)",
};

export const FESTIVAL_SCENES: Record<string, FestivalScene> = {
  // Oil lamps drifting upward with a warm floor glow
  diwali: {
    motion: "rise",
    glyphs: ["🪔", "✨", "🎆", "🟡"],
    count: 20,
    size: 20,
    background:
      "radial-gradient(70% 45% at 50% 100%, hsl(32 95% 52% / 0.22), transparent 72%)",
    overlay:
      "radial-gradient(45% 30% at 15% 85%, hsl(45 100% 62% / 0.18), transparent 70%), radial-gradient(45% 30% at 85% 90%, hsl(45 100% 62% / 0.16), transparent 70%)",
  },
  // Pookalam petals falling gently, harvest green wash
  onam: {
    motion: "drift",
    glyphs: ["🌺", "🌼", "🌸", "🍃"],
    count: 22,
    size: 18,
    background:
      "radial-gradient(60% 40% at 50% 0%, hsl(150 60% 38% / 0.16), transparent 70%)",
    overlay:
      "conic-gradient(from 0deg at 50% 115%, hsl(45 95% 60% / 0.16), hsl(150 60% 38% / 0.12), hsl(0 75% 55% / 0.12), hsl(45 95% 60% / 0.16))",
    spin: true,
  },
  // Colour powder bursting outward from the centre
  holi: {
    motion: "burst",
    glyphs: ["🎨", "💜", "💚", "💙", "🧡", "🎊"],
    count: 26,
    size: 20,
    background:
      "radial-gradient(50% 50% at 50% 50%, hsl(320 75% 55% / 0.14), transparent 68%)",
    overlay:
      "radial-gradient(35% 30% at 20% 30%, hsl(180 70% 55% / 0.18), transparent 70%), radial-gradient(35% 30% at 80% 65%, hsl(50 100% 62% / 0.18), transparent 70%)",
    spin: true,
  },
  // Lanterns floating up under a crescent sky
  eid: {
    motion: "rise",
    glyphs: ["🏮", "🌙", "⭐", "✨"],
    count: 16,
    size: 20,
    background:
      "linear-gradient(180deg, hsl(168 65% 20% / 0.20), transparent 55%)",
    overlay:
      "radial-gradient(35% 25% at 82% 12%, hsl(48 90% 60% / 0.22), transparent 70%)",
  },
  // Golden konna flowers twinkling in place
  vishu: {
    motion: "twinkle",
    glyphs: ["🌻", "✨", "🟡", "🌟"],
    count: 24,
    size: 18,
    background:
      "radial-gradient(70% 50% at 50% 15%, hsl(45 95% 55% / 0.20), transparent 72%)",
    overlay:
      "radial-gradient(40% 30% at 15% 90%, hsl(90 55% 50% / 0.16), transparent 70%)",
  },
  // Snow falling straight down over a cool blue night
  christmas: {
    motion: "fall",
    glyphs: ["❄️", "🎄", "❅", "🎁"],
    count: 30,
    size: 16,
    background:
      "linear-gradient(180deg, hsl(210 60% 92% / 0.35), transparent 60%)",
    overlay:
      "radial-gradient(40% 30% at 20% 100%, hsl(145 50% 35% / 0.16), transparent 70%), radial-gradient(40% 30% at 80% 100%, hsl(355 70% 45% / 0.14), transparent 70%)",
  },
  // Fireworks bursting from the bottom of the screen
  newyear: {
    motion: "burst",
    glyphs: ["🎆", "🎉", "🎊", "✨", "🥂"],
    count: 28,
    size: 22,
    background:
      "radial-gradient(60% 50% at 50% 100%, hsl(265 75% 58% / 0.22), transparent 72%)",
    overlay:
      "radial-gradient(30% 25% at 25% 20%, hsl(45 100% 65% / 0.20), transparent 70%), radial-gradient(30% 25% at 75% 25%, hsl(210 90% 60% / 0.20), transparent 70%)",
    spin: true,
  },
  // Tricolour ribbons drifting down
  independence: {
    motion: "drift",
    glyphs: ["🇮🇳", "🎊", "🧡", "💚"],
    count: 20,
    size: 20,
    background:
      "linear-gradient(180deg, hsl(28 95% 52% / 0.18), hsl(0 0% 100% / 0.10) 45%, hsl(145 55% 38% / 0.18))",
  },
  // Same colours, calmer parade sparkle
  republic: {
    motion: "twinkle",
    glyphs: ["🇮🇳", "⭐", "✨"],
    count: 18,
    size: 20,
    background:
      "linear-gradient(180deg, hsl(28 95% 52% / 0.16), transparent 50%, hsl(145 55% 38% / 0.16))",
  },
  // Leaves swirling with an earthy horizon
  earthday: {
    motion: "drift",
    glyphs: ["🍃", "🌿", "♻️", "🌍"],
    count: 22,
    size: 18,
    background:
      "radial-gradient(70% 45% at 50% 100%, hsl(150 65% 36% / 0.20), transparent 72%)",
    overlay:
      "radial-gradient(45% 30% at 50% 0%, hsl(190 70% 45% / 0.16), transparent 70%)",
    spin: true,
  },
  // Hearts rising softly
  valentines: {
    motion: "rise",
    glyphs: ["❤️", "💗", "💞", "✨"],
    count: 22,
    size: 18,
    background:
      "radial-gradient(65% 45% at 50% 100%, hsl(340 75% 55% / 0.18), transparent 72%)",
    overlay:
      "radial-gradient(40% 30% at 50% 0%, hsl(350 90% 68% / 0.16), transparent 70%)",
  },
};

export const getFestivalScene = (id: string): FestivalScene =>
  FESTIVAL_SCENES[id] ?? DEFAULT_SCENE;
