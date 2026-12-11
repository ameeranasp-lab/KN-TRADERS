import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import ServiceRequestPage from "./ServiceRequestPage";

/** Transfer material identity and quantities, never a caller-provided price or total. */
export function pickupRequestDraft(state: unknown, search = "") {
  const params = new URLSearchParams(search),
    details: Record<string, string> = {};
  const catalogue: { rateId: string; quantity: string }[] = [];
  const descriptions: string[] = [];
  if (state && typeof state === "object") {
    const source = state as Record<string, unknown>;
    if (typeof source.quoteMaterial === 'string') details.material = source.quoteMaterial.slice(0, 1000);
    if (typeof source.quoteLocation === "string")
      details.location = source.quoteLocation.slice(0, 300);
    if (typeof source.quoteNotes === "string")
      details.requirement = source.quoteNotes.slice(0, 4000);
    if (Array.isArray(source.quoteItems))
      for (const raw of source.quoteItems.slice(0, 100)) {
        if (!raw || typeof raw !== "object") continue;
        const item = raw as Record<string, unknown>;
        if (
          typeof item.material !== "string" ||
          typeof item.quantity !== "string" ||
          !/^\d+(?:\.\d+)?$/.test(item.quantity) ||
          Number(item.quantity) <= 0 ||
          Number(item.quantity) > 1_000_000
        )
          continue;
        const unit = ["kg", "piece", "tonne"].includes(String(item.unit))
          ? String(item.unit)
          : "";
        const grade =
          typeof item.grade === "string" ? item.grade.slice(0, 100) : "";
        descriptions.push(
          `${item.material.slice(0, 100)}${grade ? ` · ${grade}` : ""}: ${item.quantity} ${unit}`,
        );
        if (
          typeof item.rateId === "string" &&
          /^[a-f\d]{8}-[a-f\d]{4}-[1-5][a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(
            item.rateId,
          ) &&
          !catalogue.some((row) => row.rateId === item.rateId)
        )
          catalogue.push({ rateId: item.rateId, quantity: item.quantity });
      }
  }
  if (descriptions.length)
    details.material = descriptions.join("\n").slice(0, 1000);
  if (!details.material && params.get('material')) details.material = params.get('material')!.slice(0, 1000);
  if (!details.location && params.get("pin"))
    details.location = `PIN ${params.get("pin")!.slice(0, 6)}`;
  return { details, catalogue };
}
export default function BookingPage() {
  const location = useLocation();
  const draft = useMemo(
    () => pickupRequestDraft(location.state, location.search),
    [location.state, location.search],
  );
  return (
    <ServiceRequestPage
      initialService="PICKUP"
      initialDetails={draft.details}
      catalogItems={draft.catalogue}
    />
  );
}

