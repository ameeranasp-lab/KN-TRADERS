import { describe, expect, it } from "vitest";
import {
  FESTIVALS, festivalDismissalKey, getActiveFestival, getFestivalById,
  getFestivalDateKey, getFestivalYear, msUntilFestivalMidnight,
} from "./festivals";
import { FESTIVAL_SCENES, getFestivalScene, isFestivalGreetingPath } from "./festivalScenes";

describe("festival identity and calendar", () => {
  it("covers every existing festival with a distinct composition and headline", () => {
    const ids = Object.keys(FESTIVALS);
    expect(Object.keys(FESTIVAL_SCENES).sort()).toEqual([...ids].sort());
    expect(new Set(ids.map(id => getFestivalScene(id)?.kind)).size).toBe(ids.length);
    expect(new Set(ids.map(id => getFestivalScene(id)?.headline)).size).toBe(ids.length);
  });
  it("uses the Indian calendar at the exact boundary, independent of the device timezone", () => {
    expect(getFestivalDateKey(new Date("2026-11-10T18:29:59.000Z"))).toBe("2026-11-10");
    expect(getActiveFestival(new Date("2026-11-10T18:29:59.000Z"))?.id).toBe("diwali");
    expect(getActiveFestival(new Date("2026-11-10T18:30:00.000Z"))).toBeNull();
    expect(msUntilFestivalMidnight(new Date("2026-08-29T18:20:00Z"))).toBe(600100);
  });
  it("uses the upcoming year on both sides of the New Year window", () => {
    const december = new Date("2026-12-30T12:00:00Z"), january = new Date("2027-01-01T12:00:00Z");
    expect(getActiveFestival(december)?.id).toBe("newyear");
    expect(getActiveFestival(january)?.id).toBe("newyear");
    expect(getFestivalYear("newyear", december)).toBe(2027);
    expect(festivalDismissalKey("newyear", december)).toBe(festivalDismissalKey("newyear", january));
  });
  it("does not hide next year's festival after this year's dismissal", () => {
    expect(festivalDismissalKey("diwali", new Date("2026-11-08T12:00:00Z")))
      .not.toBe(festivalDismissalKey("diwali", new Date("2027-10-29T12:00:00Z")));
  });
  it("does not treat inherited object properties as preview festival IDs", () => {
    for (const id of ["__proto__", "constructor", "toString", "unknown"]) {
      expect(getFestivalById(id)).toBeNull();
      expect(getFestivalScene(id)).toBeNull();
    }
  });
  it("shows the public greeting across all three services while leaving private/task routes clear", () => {
    for (const path of ["/", "/services/", "/scrap-trading", "/logistics", "/real-estate", "/rates", "/blog/copper-grades"]) {
      expect(isFestivalGreetingPath(path)).toBe(true);
    }
    for (const path of ["/booking", "/booking/confirmation", "/admin", "/admin/pickup/123", "/auth", "/order-history", "/missing"]) {
      expect(isFestivalGreetingPath(path)).toBe(false);
    }
  });
});
