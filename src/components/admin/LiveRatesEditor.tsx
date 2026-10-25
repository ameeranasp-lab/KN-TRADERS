import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, IndianRupee, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Row {
  id: string;
  category: string;
  material: string;
  rate: number;
  unit: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

const emptyDraft = { category: "", material: "", rate: "", unit: "kg", description: "" };

export default function LiveRatesEditor() {
  const [rows, setRows] = useState<Row[]>([]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);

  const load = useCallback(async (clearEdits = true) => {
    const { data, error } = await supabase
      .from("live_scrap_rates")
      .select("id, category, material, rate, unit, description, sort_order, is_active")
      .order("sort_order", { ascending: true });
    if (error) toast.error("Could not load rates");
    setRows(((data ?? []) as unknown as Row[]).map((r) => ({ ...r, rate: Number(r.rate) })));
    if (clearEdits) setEdits({});
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dirty = Object.keys(edits).filter((id) => {
    const row = rows.find((r) => r.id === id);
    return row && edits[id] !== "" && Number(edits[id]) !== row.rate;
  });

  const saveAll = async () => {
    if (!dirty.length || saving || busy) return;
    if (dirty.some((id) => !Number.isFinite(Number(edits[id])) || Number(edits[id]) < 0)) {
      return toast.error('Prices must be finite numbers of zero or more');
    }
    setSaving(true);
    const results = await Promise.all(
      dirty.map((id) =>
        supabase
          .from("live_scrap_rates")
          .update({ rate: Number(edits[id]), updated_by: "admin", updated_at: new Date().toISOString() })
          .eq("id", id),
      ),
    );
    setSaving(false);
    if (results.some((r) => r.error)) return toast.error("Some rates could not be saved");
    toast.success(`${dirty.length} price${dirty.length > 1 ? "s" : ""} updated across the whole site`);
    load();
  };

  const toggleActive = async (row: Row) => {
    if (busy || saving) return;
    setBusy(true);
    const { error } = await supabase
      .from("live_scrap_rates")
      .update({ is_active: !row.is_active } as never)
      .eq("id", row.id);
    setBusy(false);
    if (error) return toast.error("Could not change visibility");
    toast.success(row.is_active ? `${row.material} hidden from the site` : `${row.material} is now visible`);
    load(false);
  };

  const remove = async (row: Row) => {
    if (busy || saving || !window.confirm(`Delete ${row.material}? This cannot be undone.`)) return;
    setBusy(true);
    const { error } = await supabase.from("live_scrap_rates").delete().eq("id", row.id);
    setBusy(false);
    if (error) return toast.error("Could not delete item");
    toast.success(`${row.material} removed`);
    load(false);
  };

  const addItem = async () => {
    if (busy || saving) return;
    if (!draft.material.trim() || !draft.category.trim() || !draft.rate) {
      return toast.error("Category, item name and price are required");
    }
    if (!Number.isFinite(Number(draft.rate)) || Number(draft.rate) < 0) return toast.error('Enter a valid non-negative price');
    setBusy(true);
    const { error } = await supabase.from("live_scrap_rates").insert({
      category: draft.category.trim(),
      material: draft.material.trim(),
      rate: Number(draft.rate),
      unit: draft.unit.trim() || "kg",
      description: draft.description.trim(),
      sort_order: (rows[rows.length - 1]?.sort_order ?? 0) + 1,
      updated_by: "admin",
    } as never);
    setBusy(false);
    if (error) return toast.error("Could not add item");
    toast.success(`${draft.material} added`);
    setDraft(emptyDraft);
    load(false);
  };

  return (
    <Card className="mb-8 [overflow-wrap:anywhere] [&_button]:min-h-11 [&_button]:min-w-11 [&_input]:min-h-11">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-primary" />
            Price Control
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Set the exact price for every item. Changes go live instantly on every screen.
          </p>
        </div>
        <Button onClick={saveAll} disabled={saving || busy || !dirty.length} className="min-h-[44px] shrink-0">
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving…" : dirty.length ? `Save ${dirty.length} change${dirty.length > 1 ? "s" : ""}` : "Save changes"}
        </Button>
      </CardHeader>

      <CardContent className="space-y-6">
        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading prices…</p>
        ) : (
          <div className="space-y-2">
            {rows.map((row) => {
              const value = edits[row.id] ?? String(row.rate);
              const changed = Number(value) !== row.rate && value !== "";
              return (
                <div
                  key={row.id}
                  className={`flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between ${
                    changed ? "border-primary bg-primary/5" : "border-border"
                  } ${row.is_active ? "" : "opacity-60"}`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{row.material}</span>
                      <Badge variant="outline">{row.category}</Badge>
                      {!row.is_active && <Badge variant="secondary">Hidden</Badge>}
                    </div>
                    {row.description && (
                      <p className="mt-1 truncate text-xs text-muted-foreground">{row.description}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground">₹</span>
                      <Input
                        type="number"
                        min={0}
                        inputMode="decimal"
                        value={value}
                      disabled={saving || busy}
                        onChange={(e) => setEdits((p) => ({ ...p, [row.id]: e.target.value }))}
                        className="w-24"
                        aria-label={`Price for ${row.material}`}
                      />
                      <span className="text-sm text-muted-foreground">/{row.unit}</span>
                    </div>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => toggleActive(row)}
                      disabled={saving || busy}
                      aria-label={row.is_active ? `Hide ${row.material}` : `Show ${row.material}`}
                    >
                      {row.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => remove(row)}
                      disabled={saving || busy}
                      aria-label={`Delete ${row.material}`}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="rounded-lg border border-dashed border-border p-4">
          <p className="mb-3 text-sm font-medium">Add a new item</p>
          <div className="grid gap-3 sm:grid-cols-5">
            <div className="space-y-1">
              <Label htmlFor="new-category" className="text-xs">Category</Label>
              <Input id="new-category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="Metal" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-material" className="text-xs">Item</Label>
              <Input id="new-material" value={draft.material} onChange={(e) => setDraft({ ...draft, material: e.target.value })} placeholder="Brass" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-rate" className="text-xs">Price (₹)</Label>
              <Input id="new-rate" type="number" min={0} value={draft.rate} onChange={(e) => setDraft({ ...draft, rate: e.target.value })} placeholder="320" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-unit" className="text-xs">Unit</Label>
              <Input id="new-unit" value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} placeholder="kg" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-desc" className="text-xs">Note (optional)</Label>
              <Input id="new-desc" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Clean, no fittings" />
            </div>
          </div>
          <Button onClick={addItem} disabled={saving || busy || loading} variant="outline" className="mt-3 min-h-[44px]">
            <Plus className="mr-2 h-4 w-4" /> Add item
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
