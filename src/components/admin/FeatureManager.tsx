import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  FEATURE_LABELS,
  useSiteSettings,
  type FeatureKey,
} from "@/hooks/useSiteSettings";

const ORDER: FeatureKey[] = [
  "showRates",
  "bookingsOpen",
  "priceChat",
  "whatsappButton",
  "photoUpload",
  "rateHistoryChart",
  "festivalTheme",
  "cinematicAnimations",
];

export default function FeatureManager() {
  const { features, isLoading, setFeature } = useSiteSettings();
  const [busy, setBusy] = useState<FeatureKey | null>(null);

  const toggle = async (key: FeatureKey, value: boolean) => {
    setBusy(key);
    const ok = await setFeature(key, value);
    setBusy(null);
    if (!ok) return toast.error("Could not save that setting");
    toast.success(`${FEATURE_LABELS[key].title} ${value ? "turned on" : "turned off"}`);
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-primary" />
          Interface Control
        </CardTitle>
        <p className="mt-1 text-sm text-muted-foreground">
          Turn parts of the customer-facing site on or off instantly.
        </p>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading settings…</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {ORDER.map((key) => (
              <div
                key={key}
                className="flex items-start justify-between gap-4 rounded-lg border border-border p-3"
              >
                <div className="min-w-0">
                  <Label htmlFor={`feature-${key}`} className="font-medium">
                    {FEATURE_LABELS[key].title}
                  </Label>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {FEATURE_LABELS[key].description}
                  </p>
                </div>
                <Switch
                  id={`feature-${key}`}
                  checked={features[key]}
                  disabled={busy !== null}
                  onCheckedChange={(v) => toggle(key, v)}
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
