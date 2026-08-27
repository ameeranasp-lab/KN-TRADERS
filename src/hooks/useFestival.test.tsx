import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { FestivalProvider } from "@/hooks/useFestival";
import FestivalBanner from "@/components/FestivalBanner";
import FestivalOverlay from "@/components/FestivalOverlay";

/**
 * End-to-end festival boundary test: renders the real festival shell on the
 * last day of Onam 2026, crosses midnight into the day after, and asserts the
 * UI is fully back to the default KN Traders theme.
 */

const FESTIVAL_TOKENS = [
  "--primary",
  "--primary-glow",
  "--accent",
  "--accent-foreground",
  "--ring",
  "--hero-gradient",
  "--accent-gradient",
];

function Shell() {
  return (
    <FestivalProvider>
      <FestivalBanner />
      <FestivalOverlay />
    </FestivalProvider>
  );
}

const root = () => document.documentElement;
const particles = () =>
  document.querySelectorAll('[aria-hidden="true"] span, [aria-hidden] span');

describe("festival boundary reverts the UI to the default theme", () => {
  beforeEach(() => {
    localStorage.clear();
    FESTIVAL_TOKENS.forEach((t) => root().style.removeProperty(t));
    root().removeAttribute("data-festival");
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows Onam on the last day, then clears everything after midnight", async () => {
    // Last day of the Onam 2026 window, late evening local time
    vi.setSystemTime(new Date(2026, 7, 29, 23, 30, 0));

    render(<Shell />);

    // --- Festival active ---
    expect(root().getAttribute("data-festival")).toBe("onam");
    expect(root().style.getPropertyValue("--primary")).toBe("150 60% 38%");
    expect(root().style.getPropertyValue("--hero-gradient")).not.toBe("");
    expect(screen.getByRole("region", { name: /onam greeting/i })).toBeInTheDocument();
    expect(particles().length).toBeGreaterThan(0);

    // --- Cross midnight into 2026-08-30 (no festival) ---
    await act(async () => {
      vi.setSystemTime(new Date(2026, 7, 30, 0, 0, 1));
      // fires the scheduled midnight re-check
      await vi.advanceTimersByTimeAsync(31 * 60 * 1000);
    });

    // Data attribute gone
    expect(root().hasAttribute("data-festival")).toBe(false);

    // All festival design tokens removed -> default CSS values apply again
    FESTIVAL_TOKENS.forEach((token) => {
      expect(root().style.getPropertyValue(token)).toBe("");
    });

    // Banner gone (allow exit animation to settle)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(screen.queryByRole("region", { name: /greeting/i })).toBeNull();

    // Particle overlay gone
    expect(particles().length).toBe(0);
  });

  it("does not resurrect a ?festival= preview override after midnight", async () => {
    const original = window.location.search;
    Object.defineProperty(window, "location", {
      writable: true,
      value: { ...window.location, search: "?festival=diwali" },
    });
    vi.setSystemTime(new Date(2026, 6, 10, 23, 59, 0)); // ordinary day

    render(<Shell />);
    expect(root().getAttribute("data-festival")).toBe("diwali");

    await act(async () => {
      vi.setSystemTime(new Date(2026, 6, 11, 0, 0, 1));
      await vi.advanceTimersByTimeAsync(5 * 60 * 1000);
    });

    // Pinned for the session: still diwali, and never mixed with the calendar
    expect(root().getAttribute("data-festival")).toBe("diwali");

    Object.defineProperty(window, "location", {
      writable: true,
      value: { ...window.location, search: original },
    });
  });
});
