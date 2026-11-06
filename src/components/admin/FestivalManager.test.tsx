import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import FestivalManager from "./FestivalManager";
const db = vi.hoisted(() => ({ save: vi.fn().mockResolvedValue({ error: null }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ maybeSingle: async () => ({ data: { mode: "auto", forced_festival_id: null }, error: null }) }),
      upsert: db.save,
    }),
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: vi.fn(),
  },
}));
vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));
afterEach(cleanup);
it("previews a different design and its motion without publishing a campaign", async () => {
  render(<FestivalManager />);
  await waitFor(() => expect(screen.getByRole("button", { name: "Save Setting" })).toBeEnabled());
  expect(screen.getByRole("region", { name: "Diwali greeting" })).toHaveAttribute("data-motion", "paused");
  fireEvent.change(screen.getByLabelText("Preview festival design"), { target: { value: "eid" } });
  expect(screen.getByRole("region", { name: "Eid greeting" })).toHaveAttribute("data-festival-scene", "crescent-courtyard");
  fireEvent.click(screen.getByRole("button", { name: "Resume Eid animation" }));
  expect(screen.getByRole("region", { name: "Eid greeting" })).toHaveAttribute("data-motion", "playing");
  expect(db.save).not.toHaveBeenCalled();
});
