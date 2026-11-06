import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import FestivalBanner, { FestivalGreeting } from "./FestivalBanner";
import { FESTIVALS } from "@/data/festivals";
const state = vi.hoisted(() => ({
  reduced: false, enabled: true, cinematic: true, dismissed: false, loading: false,
  festivalId: "diwali", dismiss: vi.fn(),
}));
vi.mock("framer-motion", () => ({ useReducedMotion: () => state.reduced }));
vi.mock("@/hooks/useFestival", async () => {
  const { FESTIVALS } = await import("@/data/festivals");
  return { useFestival: () => ({
    festival: FESTIVALS[state.festivalId] ?? null, year: 2026, dismissed: state.dismissed,
    dismissBanner: state.dismiss, isLoading: state.loading,
  }) };
});
vi.mock("@/hooks/useSiteSettings", () => ({
  useFeature: (key: string) => key === "festivalTheme" ? state.enabled : state.cinematic,
  useSiteSettings: () => ({ isLoading: false }),
}));
beforeEach(() => {
  Object.assign(state, { reduced: false, enabled: true, cinematic: true, dismissed: false, loading: false, festivalId: "diwali" });
  state.dismiss.mockReset();
  sessionStorage.clear();
  Object.defineProperty(document, "hidden", { configurable: true, value: false });
});
afterEach(cleanup);

describe("individual festival greetings", () => {
  it.each(Object.keys(FESTIVALS))("renders the designed %s artwork with an accessible greeting", id => {
    render(<FestivalGreeting festival={FESTIVALS[id]} year={2027} />);
    const region = screen.getByRole("region", { name: FESTIVALS[id].name + " greeting" });
    expect(region).toHaveTextContent(FESTIVALS[id].greeting);
    expect(region.querySelector("[data-festival-composition]")).toHaveAttribute("data-festival-composition", id);
    expect(region.querySelectorAll(".festival-animated").length).toBeGreaterThan(0);
    expect(region.querySelectorAll("svg [role='img']").length).toBe(0);
    expect(region).toHaveAttribute("data-motion", "static");
  });
  it("pauses/resumes real scene motion and remembers the customer's session preference", () => {
    const view = render(<FestivalBanner />);
    expect(screen.getByRole("region")).toHaveAttribute("data-motion", "playing");
    fireEvent.click(screen.getByRole("button", { name: "Pause Diwali animation" }));
    expect(screen.getByRole("region")).toHaveAttribute("data-motion", "paused");
    view.unmount();
    render(<FestivalBanner />);
    expect(screen.getByRole("region")).toHaveAttribute("data-motion", "paused");
    fireEvent.click(screen.getByRole("button", { name: "Resume Diwali animation" }));
    expect(screen.getByRole("region")).toHaveAttribute("data-motion", "playing");
  });
  it("uses complete static artwork for reduced motion and for the animation feature switch", () => {
    state.reduced = true;
    const view = render(<FestivalBanner />);
    expect(screen.getByRole("region")).toHaveAttribute("data-motion", "static");
    expect(screen.queryByRole("button", { name: /animation/ })).toBeNull();
    expect(document.querySelector("[data-festival-art]")).toBeInTheDocument();
    state.reduced = false; state.cinematic = false;
    view.rerender(<FestivalBanner />);
    expect(screen.getByRole("region")).toHaveAttribute("data-motion", "static");
  });
  it("stays off while disabled, dismissed, or waiting for saved campaign settings", () => {
    state.enabled = false;
    const view = render(<FestivalBanner />);
    expect(screen.queryByRole("region")).toBeNull();
    state.enabled = true; state.dismissed = true;
    view.rerender(<FestivalBanner />);
    expect(screen.queryByRole("region")).toBeNull();
    state.dismissed = false; state.loading = true;
    view.rerender(<FestivalBanner />);
    expect(screen.queryByRole("region")).toBeNull();
  });
  it("pauses automatically while the page is hidden and retains a manual pause when it returns", () => {
    render(<FestivalBanner />);
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    fireEvent(document, new Event("visibilitychange"));
    expect(screen.getByRole("region")).toHaveAttribute("data-motion", "paused");
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    fireEvent(document, new Event("visibilitychange"));
    expect(screen.getByRole("region")).toHaveAttribute("data-motion", "playing");
    fireEvent.click(screen.getByRole("button", { name: "Pause Diwali animation" }));
    fireEvent(document, new Event("visibilitychange"));
    expect(screen.getByRole("region")).toHaveAttribute("data-motion", "paused");
  });
  it("allows dismissing and pausing even when browser storage is blocked", () => {
    const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    try {
      render(<FestivalBanner />);
      fireEvent.click(screen.getByRole("button", { name: "Pause Diwali animation" }));
      expect(screen.getByRole("region")).toHaveAttribute("data-motion", "paused");
      fireEvent.click(screen.getByRole("button", { name: "Dismiss festival greeting" }));
      expect(state.dismiss).toHaveBeenCalledOnce();
    } finally { set.mockRestore(); }
  });
});
