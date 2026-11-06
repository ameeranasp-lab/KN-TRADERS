/** Individual art direction. Colours are local to the celebration, never the site brand. */
export type FestivalDesignId =
  | "diwali" | "onam" | "holi" | "eid" | "vishu" | "christmas"
  | "newyear" | "independence" | "republic" | "earthday" | "valentines";

export interface FestivalScene {
  kind: string;
  headline: string;
  description: string;
  surface: string;
  ink: string;
  muted: string;
  highlight: string;
}

export const FESTIVAL_SCENES: Record<FestivalDesignId, FestivalScene> = {
  diwali: {
    kind: "lamplit-courtyard",
    headline: "A thousand lights. One warm wish.",
    description: "Brass diyas, a rangoli arch and slow golden light blooms.",
    surface: "#101e35", ink: "#fff3d6", muted: "#d1c5ad", highlight: "#e9b45c",
  },
  onam: {
    kind: "pookalam-garden",
    headline: "A season in bloom.",
    description: "A layered floral pookalam, kasavu borders and a Kerala boat silhouette.",
    surface: "#f3f0df", ink: "#183f34", muted: "#3e5749", highlight: "#8b5e16",
  },
  holi: {
    kind: "pigment-studio",
    headline: "More colour. More possibility.",
    description: "Overlapping pigment fans and sweeping colour on a warm paper canvas.",
    surface: "#f9f2ec", ink: "#2f2047", muted: "#5e4863", highlight: "#9b2772",
  },
  eid: {
    kind: "crescent-courtyard",
    headline: "Peace, light and togetherness.",
    description: "A crescent, geometric arches and three gently suspended lanterns.",
    surface: "#0d3035", ink: "#f7e8c7", muted: "#d0d9cc", highlight: "#edcc8b",
  },
  vishu: {
    kind: "golden-konna",
    headline: "A golden beginning.",
    description: "Cascading konna blossoms, green leaves and a brass kani bowl.",
    surface: "#fbf1d1", ink: "#403813", muted: "#645521", highlight: "#815d16",
  },
  christmas: {
    kind: "winter-evergreens",
    headline: "Warm wishes. A little wonder.",
    description: "Layered evergreens, hand-drawn ornaments and gentle winter snowfall.",
    surface: "#102e2c", ink: "#fff2de", muted: "#d3e1d5", highlight: "#eccb8a",
  },
  newyear: {
    kind: "midnight-clock",
    headline: "Here's to what comes next.",
    description: "An ornamental midnight clock, the celebration year and gold ribbon arcs.",
    surface: "#13213a", ink: "#f3e6c5", muted: "#cbd4e2", highlight: "#e2bc6a",
  },
  independence: {
    kind: "tricolour-flight",
    headline: "Freedom to move forward.",
    description: "Tricolour wind trails, soaring kites and an open-sky composition.",
    surface: "#edf4f6", ink: "#143341", muted: "#415d68", highlight: "#a35114",
  },
  republic: {
    kind: "chakra-pavilion",
    headline: "Many voices. One republic.",
    description: "A 24-spoke Ashoka Chakra, a ceremonial pavilion and tricolour panels.",
    surface: "#f4f0e6", ink: "#193851", muted: "#465869", highlight: "#185a60",
  },
  earthday: {
    kind: "living-orbit",
    headline: "A little care goes a long way.",
    description: "A living globe, a growing sapling and three circular-recovery arrows.",
    surface: "#e5f0e6", ink: "#173f33", muted: "#375f50", highlight: "#2c614e",
  },
  valentines: {
    kind: "woven-kindness",
    headline: "Made better by kindness.",
    description: "Two interlaced heart ribbons and delicate botanical linework.",
    surface: "#f8eaeb", ink: "#522439", muted: "#6c4354", highlight: "#95375b",
  },
};

export function getFestivalScene(id: string): FestivalScene | null {
  return Object.prototype.hasOwnProperty.call(FESTIVAL_SCENES, id)
    ? FESTIVAL_SCENES[id as FestivalDesignId]
    : null;
}

/** Keep task, account, confirmation and unknown routes free of seasonal decoration. */
export function isFestivalGreetingPath(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  return ["/", "/services", "/scrap-trading", "/logistics", "/real-estate", "/rates",
    "/bulk-industrial-scrap", "/contact", "/about", "/blog"].includes(path) ||
    /^\/blog\/[^/]+$/.test(path);
}
