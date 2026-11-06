import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, act, cleanup, fireEvent } from "@testing-library/react";
import { FestivalProvider } from "./useFestival";
import FestivalBanner from "@/components/FestivalBanner";
const remote = vi.hoisted(() => ({ mode: "auto", id: null as string | null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ select: () => ({ maybeSingle: async () => ({
      data: { mode: remote.mode, forced_festival_id: remote.id }, error: null,
    }) }) }),
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: vi.fn(),
  },
}));
vi.mock("@/hooks/useSiteSettings", () => ({
  useFeature: () => true, useSiteSettings: () => ({ isLoading: false }),
}));
const tokens = ["--primary", "--primary-glow", "--accent", "--accent-foreground", "--ring", "--hero-gradient", "--accent-gradient"];
const root = () => document.documentElement;
const shell = () => <FestivalProvider><FestivalBanner /></FestivalProvider>;
async function mount() { const view = render(shell()); await act(async () => {}); return view; }

describe("festival calendar, settings and brand boundaries", () => {
  beforeEach(() => {
    localStorage.clear(); sessionStorage.clear();
    remote.mode = "auto"; remote.id = null;
    window.history.replaceState({}, "", "/");
    root().removeAttribute("data-festival");
    tokens.forEach(t => root().style.removeProperty(t));
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); window.history.replaceState({}, "", "/"); });
  it("ends Onam exactly at Indian midnight and leaves the company colours untouched", async () => {
    vi.setSystemTime(new Date("2026-08-29T18:00:00Z"));
    await mount();
    expect(root()).toHaveAttribute("data-festival", "onam");
    expect(screen.getByRole("region", { name: "Onam greeting" })).toBeInTheDocument();
    expect(document.querySelector("[data-festival-composition='onam']")).toBeInTheDocument();
    tokens.forEach(t => expect(root().style.getPropertyValue(t)).toBe(""));
    await act(async () => { vi.advanceTimersByTime(31 * 60 * 1000); });
    expect(root().hasAttribute("data-festival")).toBe(false);
    expect(screen.queryByRole("region")).toBeNull();
    tokens.forEach(t => expect(root().style.getPropertyValue(t)).toBe(""));
  });
  it("keeps an explicit preview stable across midnight without writing campaign settings", async () => {
    window.history.replaceState({}, "", "/?festival=diwali");
    vi.setSystemTime(new Date("2026-07-10T18:29:00Z"));
    await mount();
    await act(async () => { vi.advanceTimersByTime(2 * 60 * 1000); });
    expect(root()).toHaveAttribute("data-festival", "diwali");
    expect(screen.getByRole("region", { name: "Diwali greeting" })).toBeInTheDocument();
  });
  it("respects saved off/forced campaigns", async () => {
    vi.setSystemTime(new Date("2026-11-08T12:00:00Z"));
    remote.mode = "off";
    const off = await mount();
    expect(screen.queryByRole("region")).toBeNull();
    expect(root().hasAttribute("data-festival")).toBe(false);
    off.unmount(); remote.mode = "forced"; remote.id = "eid";
    await mount();
    expect(screen.getByRole("region", { name: "Eid greeting" })).toBeInTheDocument();
  });
  it("remembers dismissal for this occurrence and shows the festival again next year", async () => {
    vi.setSystemTime(new Date("2026-11-08T12:00:00Z"));
    const first = await mount();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss festival greeting" }));
    expect(screen.queryByRole("region")).toBeNull();
    first.unmount();
    const revisit = await mount();
    expect(screen.queryByRole("region")).toBeNull();
    revisit.unmount();
    vi.setSystemTime(new Date("2027-10-29T12:00:00Z"));
    await mount();
    expect(screen.getByRole("region", { name: "Diwali greeting" })).toBeInTheDocument();
  });
  it("works when local storage is unavailable", async () => {
    vi.setSystemTime(new Date("2026-11-08T12:00:00Z"));
    const get = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    try {
      await mount();
      fireEvent.click(screen.getByRole("button", { name: "Dismiss festival greeting" }));
      expect(screen.queryByRole("region")).toBeNull();
    } finally { get.mockRestore(); set.mockRestore(); }
  });
});
