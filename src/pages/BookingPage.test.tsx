import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BookingPage, { pickupRequestDraft } from "./BookingPage";
vi.mock("./ServiceRequestPage", () => ({
  default: (props: Record<string, unknown>) => (
    <pre data-testid="request-page">{JSON.stringify(props)}</pre>
  ),
}));
const rateId = "11111111-1111-4111-8111-111111111111";
describe("pickup form handoff", () => {
  it("preserves selected grade identity and quantities without trusting prices or totals", () => {
    const draft = pickupRequestDraft({
      quoteLocation: "Pattambi",
      quoteNotes: "Please assess these materials.",
      quoteItems: [
        {
          rateId,
          material: "Copper",
          grade: "Clean wire",
          unit: "kg",
          quantity: "10.5",
          rate: 999999,
          estimatedValue: 999999,
        },
      ],
    });
    expect(draft.catalogue).toEqual([{ rateId, quantity: "10.5" }]);
    expect(draft.details).toEqual({
      location: "Pattambi",
      requirement: "Please assess these materials.",
      material: "Copper · Clean wire: 10.5 kg",
    });
    expect(JSON.stringify(draft)).not.toContain("999999");
  });
  it("bounds untrusted draft input and rejects invalid identities and quantities", () => {
    const draft = pickupRequestDraft({
      quoteLocation: "x".repeat(1000),
      quoteItems: [
        { rateId: "bad", material: "Steel", quantity: "2", unit: "kg" },
        { rateId, material: "Steel", quantity: "-1", unit: "kg" },
      ],
    });
    expect(draft.details.location).toHaveLength(300);
    expect(draft.catalogue).toEqual([]);
    expect(draft.details.material).toBe("Steel: 2 kg");
  });
  it("uses the same anonymous durable form as other services and preserves manual PIN review", () => {
    render(
      <MemoryRouter
        initialEntries={["/booking?pin=999999&locationReview=manual"]}
      >
        <BookingPage />
      </MemoryRouter>,
    );
    const props = JSON.parse(screen.getByTestId("request-page").textContent!);
    expect(props.initialService).toBe("PICKUP");
    expect(props.initialDetails.location).toBe("PIN 999999");
  });
});
