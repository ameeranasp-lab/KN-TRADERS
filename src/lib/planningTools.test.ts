import { expect, it } from "vitest";
import {
  cargoVolume,
  convertArea,
  lotWeight,
  positiveNumber,
} from "./planningTools";
import { requestDetailsFromState } from "./preparedRequest";

it("combines physical weights without assigning any price or piece weight", () => {
  expect(
    lotWeight([
      { quantity: "1.25", unit: "tonne" },
      { quantity: "50", unit: "kg" },
    ]),
  ).toBe(1300);
  expect(lotWeight([{ quantity: "", unit: "kg" }])).toBeNull();
  expect(lotWeight([])).toBeNull();
  expect(
    lotWeight(
      Array.from({ length: 7 }, () => ({ quantity: "1", unit: "kg" as const })),
    ),
  ).toBeNull();
  expect(lotWeight([{ quantity: "1", unit: "piece" as "kg" }])).toBeNull();
});
it.each([
  "-1",
  "0",
  "NaN",
  "Infinity",
  "1e6",
  "1,000",
  "1000001",
  "0.0000001",
  "1<script>",
])("rejects unsafe or unsupported quantity %s", (value) => {
  expect(positiveNumber(value)).toBeNull();
});
it("uses outer package volume and integer package counts, in consistent units", () => {
  expect(cargoVolume("100", "50", "40", "3", "cm")).toEqual({
    each: 0.2,
    total: 0.6000000000000001,
    packages: 3,
  });
  expect(cargoVolume("1", ".5", ".4", "3", "m")?.total).toBeCloseTo(0.6);
  expect(cargoVolume("1", "0.5", "0.4", "3", "m")?.total).toBeCloseTo(0.6);
  expect(cargoVolume("1", "1", "1", "1.5", "m")).toBeNull();
  expect(cargoVolume("101", "1", "1", "1", "m")).toBeNull();
  expect(cargoVolume("100", "50", "40", "10001", "cm")).toBeNull();
});
it("converts area using exact international-foot and acre definitions", () => {
  const acre = convertArea("1", "acre")!;
  expect(acre.sqft).toBeCloseTo(43560);
  expect(acre.cent).toBeCloseTo(100);
  expect(acre.sqm).toBe(4046.8564224);
  expect(convertArea("100", "cent")!.acre).toBeCloseTo(1);
  expect(convertArea("-1", "sqft")).toBeNull();
  expect(convertArea("1", "constructor" as "sqft")).toBeNull();
});
it("retains the existing AI-draft handoff and accepts bounded manually prepared details", () => {
  expect(
    requestDetailsFromState({
      preparedDetails: { requirement: "Cargo 0.6 m³", bad: 123 },
    }),
  ).toEqual({ requirement: "Cargo 0.6 m³" });
  expect(requestDetailsFromState({ aiDraft: { material: "Copper" } })).toEqual({
    material: "Copper",
  });
  expect(
    requestDetailsFromState({
      preparedDetails: { requirement: "x".repeat(5000) },
    })!.requirement,
  ).toHaveLength(4000);
  expect(requestDetailsFromState({ preparedDetails: [] })).toBeUndefined();
  expect(requestDetailsFromState(null)).toBeUndefined();
});
