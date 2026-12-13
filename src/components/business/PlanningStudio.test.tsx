import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import { SiteLanguageProvider, setSiteLanguage } from "../../lib/siteLanguage";
import PlanningStudio from "./PlanningStudio";
function Destination() {
  const location = useLocation();
  return (
    <pre data-testid="destination">
      {JSON.stringify({ path: location.pathname, state: location.state })}
    </pre>
  );
}
function start(only?: "logistics" | "property") {
  render(
    <MemoryRouter>
      <SiteLanguageProvider>
        <PlanningStudio only={only} />
        <Destination />
      </SiteLanguageProvider>
    </MemoryRouter>,
  );
}
afterEach(() => {
  cleanup();
  localStorage.clear();
  setSiteLanguage("en");
});
it("combines multiple weights, preserves tools on switching and passes notes without fake rates", () => {
  start();
  expect(
    screen.getByRole("button", { name: "Use these details" }),
  ).toBeDisabled();
  fireEvent.change(screen.getByLabelText("Lot 1 · Weight"), {
    target: { value: "1.25" },
  });
  fireEvent.change(screen.getByLabelText("Unit"), {
    target: { value: "tonne" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Add another lot/ }));
  fireEvent.change(screen.getByLabelText("Lot 2 · Weight"), {
    target: { value: "50" },
  });
  expect(
    screen.getByRole("status", { name: "Combined estimated weight" }),
  ).toHaveTextContent("1,300 kg");
  fireEvent.click(screen.getByRole("button", { name: "Logistics" }));
  fireEvent.click(screen.getByRole("button", { name: "Scrap" }));
  expect(screen.getByLabelText("Lot 2 · Weight")).toHaveValue("50");
  fireEvent.click(screen.getByRole("link", { name: "Use these details" }));
  expect(screen.getByTestId("destination")).toHaveTextContent("/booking");
  expect(screen.getByTestId("destination")).toHaveTextContent("quoteNotes");
  expect(screen.getByTestId("destination")).not.toHaveTextContent("quoteItems");
});
it("calculates cargo volume, rejects fractional package counts and resets only the active tool", () => {
  start();
  fireEvent.click(screen.getByRole("button", { name: "Logistics" }));
  for (const [label, value] of [
    ["Length", "100"],
    ["Width", "50"],
    ["Height", "40"],
    ["Identical packages", "3"],
  ])
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  expect(
    screen.getByRole("status", { name: "Total outer volume" }),
  ).toHaveTextContent("0.6 m³");
  fireEvent.change(screen.getByLabelText("Identical packages"), {
    target: { value: "1.5" },
  });
  expect(screen.getByLabelText("Identical packages")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  expect(
    screen.getByRole("button", { name: "Use these details" }),
  ).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Reset this tool" }));
  expect(screen.getByLabelText("Length")).toHaveValue("");
  expect(screen.getByLabelText("Identical packages")).toHaveValue("1");
});
it("keeps a scoped property page focused and carries converted details to the property enquiry", () => {
  start("property");
  expect(screen.queryByRole("group")).toBeNull();
  fireEvent.change(screen.getByLabelText("Area"), { target: { value: "1" } });
  fireEvent.change(screen.getByLabelText("Area unit"), {
    target: { value: "acre" },
  });
  expect(
    screen.getByRole("status", { name: "Converted area" }),
  ).toHaveTextContent("4,046.856422 m²");
  fireEvent.click(screen.getByRole("link", { name: "Use these details" }));
  expect(screen.getByTestId("destination")).toHaveTextContent(
    "preparedDetails",
  );
  expect(screen.getByTestId("destination")).toHaveTextContent("43,560");
});
it("uses the shared Malayalam preference for all new controls and customer explanations", () => {
  setSiteLanguage("ml");
  start("logistics");
  expect(screen.getByLabelText("നീളം")).toBeVisible();
  expect(screen.getByLabelText("അളവിന്റെ യൂണിറ്റ്")).toBeVisible();
  expect(
    screen.getByRole("button", { name: "ഈ ടൂൾ റീസെറ്റ് ചെയ്യൂ" }),
  ).toBeVisible();
  expect(
    screen.getByRole("heading", { name: "ചരക്കിന്റെ വ്യാപ്തം അറിയൂ" }),
  ).toBeVisible();
});

it("compares like units and isolates the baseline by service",()=>{
 start();
 const weight=screen.getByLabelText("Lot 1 · Weight");
 fireEvent.change(weight,{target:{value:"500"}});
 fireEvent.click(screen.getByText("Keep as A"));
 fireEvent.change(weight,{target:{value:"0.75"}});
 fireEvent.change(screen.getByLabelText("Unit"),{target:{value:"tonne"}});
 expect(screen.getByText(/Change from A · \+250 kg/)).toHaveTextContent("+50%");
 fireEvent.click(screen.getByRole("button",{name:"Property"}));
 expect(screen.queryByText("Saved plan A")).toBeNull();
 fireEvent.click(screen.getByRole("button",{name:"Scrap"}));
 fireEvent.click(screen.getByText("Remove A"));
 expect(screen.queryByText("Saved plan A")).toBeNull();
});
