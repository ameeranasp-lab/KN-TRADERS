/**
 * Festival calendar — drives automatic seasonal theming across the app.
 * Fixed-date windows repeat yearly; dated windows are mapped through 2031.
 * Keep future lunar/region-specific observance dates under business review.
 */

export type FestivalEffect =
  | "diya"
  | "confetti"
  | "snow"
  | "petals"
  | "sparkle"
  | "lantern"
  | "hearts"
  | "leaves";

export interface Festival {
  id: string;
  name: string;
  greeting: string;
  /** CSS token overrides applied while the festival is active (HSL triplets) */
  theme: {
    primary: string;
    primaryGlow: string;
    accent: string;
    accentForeground: string;
    heroGradient: string;
  };
  effect: FestivalEffect;
  emoji: string;
}

/** Fixed-date festivals: MM-DD ranges repeated yearly */
interface FixedWindow {
  festival: string;
  from: string; // MM-DD
  to: string; // MM-DD
}

/** Lunar / variable-date festivals: exact YYYY-MM-DD ranges */
interface DatedWindow {
  festival: string;
  from: string; // YYYY-MM-DD
  to: string; // YYYY-MM-DD
}

export const FESTIVALS: Record<string, Festival> = {
  diwali: {
    id: "diwali",
    name: "Diwali",
    greeting: "Wishing you light, possibility and a wonderful Diwali.",
    theme: {
      primary: "32 95% 52%",
      primaryGlow: "45 100% 62%",
      accent: "36 100% 95%",
      accentForeground: "24 85% 38%",
      heroGradient: "linear-gradient(135deg, hsl(24 90% 45%), hsl(45 100% 60%))",
    },
    effect: "diya",
    emoji: "🪔",
  },
  onam: {
    id: "onam",
    name: "Onam",
    greeting: "Warm Onam wishes from all of us at KN TRADERS.",
    theme: {
      primary: "150 60% 38%",
      primaryGlow: "45 95% 60%",
      accent: "150 55% 95%",
      accentForeground: "150 60% 28%",
      heroGradient: "linear-gradient(135deg, hsl(150 60% 35%), hsl(45 95% 58%))",
    },
    effect: "petals",
    emoji: "🌺",
  },
  holi: {
    id: "holi",
    name: "Holi",
    greeting: "Wishing you a joyful Holi, full of colour and connection.",
    theme: {
      primary: "320 75% 55%",
      primaryGlow: "50 100% 62%",
      accent: "320 70% 96%",
      accentForeground: "320 70% 42%",
      heroGradient: "linear-gradient(135deg, hsl(320 75% 55%), hsl(180 70% 55%), hsl(50 100% 62%))",
    },
    effect: "confetti",
    emoji: "🎨",
  },
  eid: {
    id: "eid",
    name: "Eid",
    greeting: "Eid Mubarak. Wishing you and your family peace and togetherness.",
    theme: {
      primary: "165 60% 35%",
      primaryGlow: "48 90% 60%",
      accent: "165 50% 95%",
      accentForeground: "165 60% 26%",
      heroGradient: "linear-gradient(135deg, hsl(168 65% 28%), hsl(48 90% 58%))",
    },
    effect: "lantern",
    emoji: "🌙",
  },
  vishu: {
    id: "vishu",
    name: "Vishu",
    greeting: "Vishu Ashamsakal. Wishing you a bright and hopeful year ahead.",
    theme: {
      primary: "45 95% 48%",
      primaryGlow: "40 100% 62%",
      accent: "48 100% 95%",
      accentForeground: "36 90% 36%",
      heroGradient: "linear-gradient(135deg, hsl(45 95% 48%), hsl(90 55% 50%))",
    },
    effect: "sparkle",
    emoji: "🌻",
  },
  christmas: {
    id: "christmas",
    name: "Christmas",
    greeting: "Merry Christmas. Wishing you warmth, joy and good company.",
    theme: {
      primary: "355 70% 45%",
      primaryGlow: "145 55% 45%",
      accent: "355 60% 96%",
      accentForeground: "355 70% 35%",
      heroGradient: "linear-gradient(135deg, hsl(355 70% 42%), hsl(145 50% 35%))",
    },
    effect: "snow",
    emoji: "🎄",
  },
  newyear: {
    id: "newyear",
    name: "New Year",
    greeting: "New beginnings, shared possibilities. Happy New Year from KN TRADERS.",
    theme: {
      primary: "265 75% 58%",
      primaryGlow: "45 100% 65%",
      accent: "265 70% 96%",
      accentForeground: "265 70% 45%",
      heroGradient: "linear-gradient(135deg, hsl(265 75% 50%), hsl(210 90% 60%), hsl(45 100% 65%))",
    },
    effect: "confetti",
    emoji: "🎉",
  },
  independence: {
    id: "independence",
    name: "Independence Day",
    greeting: "Celebrating India's independence with pride and hope. Jai Hind.",
    theme: {
      primary: "28 95% 52%",
      primaryGlow: "145 55% 42%",
      accent: "28 90% 96%",
      accentForeground: "145 55% 30%",
      heroGradient: "linear-gradient(135deg, hsl(28 95% 52%), hsl(0 0% 100%), hsl(145 55% 38%))",
    },
    effect: "confetti",
    emoji: "🇮🇳",
  },
  republic: {
    id: "republic",
    name: "Republic Day",
    greeting: "Celebrating the values that bring us together. Happy Republic Day.",
    theme: {
      primary: "28 95% 52%",
      primaryGlow: "145 55% 42%",
      accent: "28 90% 96%",
      accentForeground: "145 55% 30%",
      heroGradient: "linear-gradient(135deg, hsl(28 95% 52%), hsl(0 0% 100%), hsl(145 55% 38%))",
    },
    effect: "confetti",
    emoji: "🇮🇳",
  },
  earthday: {
    id: "earthday",
    name: "Earth Day",
    greeting: "Thoughtful choices today, a healthier planet tomorrow. Happy Earth Day.",
    theme: {
      primary: "150 65% 36%",
      primaryGlow: "170 70% 45%",
      accent: "150 55% 95%",
      accentForeground: "150 65% 26%",
      heroGradient: "linear-gradient(135deg, hsl(150 65% 32%), hsl(190 70% 45%))",
    },
    effect: "leaves",
    emoji: "🌍",
  },
  valentines: {
    id: "valentines",
    name: "Valentine's Day",
    greeting: "Wishing you a day of kindness, connection and appreciation.",
    theme: {
      primary: "340 75% 55%",
      primaryGlow: "350 90% 68%",
      accent: "340 70% 96%",
      accentForeground: "340 70% 42%",
      heroGradient: "linear-gradient(135deg, hsl(340 75% 52%), hsl(355 90% 68%))",
    },
    effect: "hearts",
    emoji: "❤️",
  },
};

/** Repeats every year automatically */
export const FIXED_WINDOWS: FixedWindow[] = [
  { festival: "newyear", from: "12-30", to: "01-02" },
  { festival: "republic", from: "01-25", to: "01-26" },
  { festival: "valentines", from: "02-14", to: "02-14" },
  { festival: "earthday", from: "04-22", to: "04-22" },
  { festival: "vishu", from: "04-14", to: "04-15" },
  { festival: "independence", from: "08-14", to: "08-15" },
  { festival: "christmas", from: "12-20", to: "12-26" },
];

/** Lunar-calendar festivals mapped ahead so no manual updates are needed */
export const DATED_WINDOWS: DatedWindow[] = [
  // Holi
  { festival: "holi", from: "2026-03-03", to: "2026-03-04" },
  { festival: "holi", from: "2027-03-22", to: "2027-03-23" },
  { festival: "holi", from: "2028-03-11", to: "2028-03-12" },
  { festival: "holi", from: "2029-03-01", to: "2029-03-02" },
  { festival: "holi", from: "2030-03-20", to: "2030-03-21" },
  { festival: "holi", from: "2031-03-09", to: "2031-03-10" },
  // Eid al-Fitr
  { festival: "eid", from: "2026-03-20", to: "2026-03-22" },
  { festival: "eid", from: "2027-03-09", to: "2027-03-11" },
  { festival: "eid", from: "2028-02-26", to: "2028-02-28" },
  { festival: "eid", from: "2029-02-14", to: "2029-02-16" },
  { festival: "eid", from: "2030-02-04", to: "2030-02-06" },
  { festival: "eid", from: "2031-01-24", to: "2031-01-26" },
  // Onam (Thiruvonam, Kerala)
  { festival: "onam", from: "2026-08-26", to: "2026-08-29" },
  { festival: "onam", from: "2027-09-14", to: "2027-09-17" },
  { festival: "onam", from: "2028-09-02", to: "2028-09-05" },
  { festival: "onam", from: "2029-08-22", to: "2029-08-25" },
  { festival: "onam", from: "2030-09-10", to: "2030-09-13" },
  { festival: "onam", from: "2031-08-30", to: "2031-09-02" },
  // Diwali
  { festival: "diwali", from: "2026-11-06", to: "2026-11-10" },
  { festival: "diwali", from: "2027-10-27", to: "2027-10-31" },
  { festival: "diwali", from: "2028-11-14", to: "2028-11-18" },
  { festival: "diwali", from: "2029-11-03", to: "2029-11-07" },
  { festival: "diwali", from: "2030-10-24", to: "2030-10-28" },
  { festival: "diwali", from: "2031-11-12", to: "2031-11-16" },
];

/** All visitors see the same Indian business calendar, irrespective of device timezone. */
export function getFestivalDateKey(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return part("year") + "-" + part("month") + "-" + part("day");
}

export function getFestivalById(id: string | null): Festival | null {
  return id && Object.prototype.hasOwnProperty.call(FESTIVALS, id) ? FESTIVALS[id] : null;
}

export function getFestivalYear(id: string, now: Date = new Date()): number {
  const [year, month] = getFestivalDateKey(now).split("-").map(Number);
  return id === "newyear" && month === 12 ? year + 1 : year;
}

export function festivalDismissalKey(id: string, now: Date = new Date()): string {
  return "kntraders.festival.dismissed." + id + "." + getFestivalYear(id, now);
}

export function msUntilFestivalMidnight(now: Date = new Date()): number {
  const [year, month, day] = getFestivalDateKey(now).split("-").map(Number);
  const nextIndianMidnight = Date.UTC(year, month - 1, day + 1) - 330 * 60 * 1000;
  return Math.max(100, nextIndianMidnight - now.getTime() + 100);
}

function inFixedWindow(key: string, w: FixedWindow) {
  // Handles year wrap (e.g. 12-30 -> 01-02).
  if (w.from <= w.to) return key >= w.from && key <= w.to;
  return key >= w.from || key <= w.to;
}

/** Returns the active festival for a given date, or null */
export function getActiveFestival(now: Date = new Date()): Festival | null {
  const full = getFestivalDateKey(now);
  const dated = DATED_WINDOWS.find((w) => full >= w.from && full <= w.to);
  if (dated) return getFestivalById(dated.festival);

  const fixed = FIXED_WINDOWS.find((w) => inFixedWindow(full.slice(5), w));
  if (fixed) return getFestivalById(fixed.festival);

  return null;
}
