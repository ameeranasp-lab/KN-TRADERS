import { useCallback, useEffect, useRef, useState } from "react";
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
  updated_at: string;
}

const emptyDraft = { category: "", material: "", rate: "", unit: "kg", description: "" };
const rowColumns = "id,category,material,rate,unit,description,sort_order,is_active,updated_at";

function validatedPrice(value: string) {
  const text = value.trim();
  const rate = Number(text);
  if (!text || !Number.isFinite(rate) || rate < 0) throw new Error("Enter a finite, nonnegative price.");
  return rate;
}

export default function LegacyLiveRatesEditor() {
  const [rows, setRows] = useState<Row[]>([]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [loadError, setLoadError] = useState("");
  const mutating = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const { data, error } = await supabase
        .from("live_scrap_rates")
        .select(rowColumns)
        .order("sort_order", { ascending: true });
      if (error || !Array.isArray(data)) throw new Error("unavailable");
      setRows(data.map(row => ({ ...row, rate: Number(row.rate) })));
      setEdits({});
    } catch {
      setLoadError("Rates could not be loaded. Retry or check your administrator access.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dirty = Object.keys(edits).filter((id) => {
    const row = rows.find((r) => r.id === id);
    return row && (edits[id].trim() === "" || !Number.isFinite(Number(edits[id])) || Number(edits[id]) !== row.rate);
  });

  const saveAll = async () => {
    if (!dirty.length || mutating.current) return;
    let changes: { id: string; rate: number }[];
    try {
      changes = dirty.map(id => ({ id, rate: validatedPrice(edits[id]) }));
    } catch (error) {
      return toast.error(error instanceof Error ? error.message : "Review the prices before saving.");
    }
    mutating.current = true;
    setSaving(true);
    try {
      // Legacy tables have no publication trigger: only an explicit changed-price save updates this time.
      const updatedAt = new Date().toISOString();
      const results = await Promise.allSettled(changes.map(async change => {
        const { data, error } = await supabase
          .from("live_scrap_rates")
          .update({ rate: change.rate, updated_by: "admin", updated_at: updatedAt })
          .eq("id", change.id)
          .select(rowColumns)
          .single();
        if (error || !data || data.id !== change.id || Number(data.rate) !== change.rate) throw new Error("unconfirmed");
        return { ...data, rate: Number(data.rate) };
      }));
      const saved = results.flatMap(result => result.status === "fulfilled" ? [result.value] : []);
      const savedIds = new Set(saved.map(row => row.id));
      setRows(current => current.map(row => saved.find(value => value.id === row.id) ?? row));
      setEdits(current => Object.fromEntries(Object.entries(current).filter(([id]) => !savedIds.has(id))));
      if (saved.length === changes.length) toast.success(`${saved.length} price${saved.length === 1 ? "" : "s"} saved.`);
      else toast.error(`Saved ${saved.length} of ${changes.length} changes. Unsaved edits remain for retry.`);
    } finally {
      mutating.current = false;
      setSaving(false);
    }
  };

  const toggleActive = async (row: Row) => {
    if (mutating.current) return;
    mutating.current = true;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("live_scrap_rates")
        .update({ is_active: !row.is_active })
        .eq("id", row.id)
        .select("id,is_active")
        .single();
      if (error || !data || data.id !== row.id || data.is_active !== !row.is_active) throw new Error("unconfirmed");
      setRows(current => current.map(item => item.id === row.id ? { ...item, is_active: data.is_active } : item));
      toast.success(data.is_active ? `${row.material} is now visible` : `${row.material} hidden from the site`);
    } catch {
      toast.error("Visibility could not be confirmed. Your price edits remain unchanged.");
    } finally {
      mutating.current = false;
      setSaving(false);
    }
  };

  const remove = async (row: Row) => {
    if (mutating.current) return;
    mutating.current = true;
    setSaving(true);
    try {
      const { data, error } = await supabase.from("live_scrap_rates").delete().eq("id", row.id).select("id").single();
      if (error || !data || data.id !== row.id) throw new Error("unconfirmed");
      setRows(current => current.filter(item => item.id !== row.id));
      setEdits(current => Object.fromEntries(Object.entries(current).filter(([id]) => id !== row.id)));
      toast.success(`${row.material} removed`);
    } catch {
      toast.error("Deletion could not be confirmed. The item and your edits remain unchanged.");
    } finally {
      mutating.current = false;
      setSaving(false);
    }
  };

  const addItem = async () => {
    if (mutating.current || loading || loadError) return;
    if (!draft.material.trim() || !draft.category.trim()) {
      return toast.error("Category, item name and price are required");
    }
    let rate: number;
    try {
      rate = validatedPrice(draft.rate);
    } catch (error) {
      return toast.error(error instanceof Error ? error.message : "Review the price before saving.");
    }
    mutating.current = true;
    setSaving(true);
    try {
      const value = {
        category: draft.category.trim(),
        material: draft.material.trim(),
        rate,
        unit: draft.unit.trim() || "kg",
        description: draft.description.trim(),
        sort_order: Math.max(0, ...rows.map(row => row.sort_order)) + 1,
        updated_by: "admin",
      };
      const { data, error } = await supabase.from("live_scrap_rates").insert(value).select(rowColumns).single();
      if (error || !data || !data.id || data.material !== value.material || data.category !== value.category || Number(data.rate) !== rate) throw new Error("unconfirmed");
      setRows(current => [...current, { ...data, rate: Number(data.rate) }].sort((a, b) => a.sort_order - b.sort_order));
      toast.success(`${data.material} added`);
      setDraft(emptyDraft);
    } catch {
      toast.error("The new item could not be confirmed. Your draft remains for retry.");
    } finally {
      mutating.current = false;
      setSaving(false);
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-primary" />
            Price Control
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Edit item prices and visibility. Changes are saved after database confirmation.
          </p>
        </div>
        <Button onClick={saveAll} disabled={saving || !dirty.length} className="min-h-[44px]">
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving…" : dirty.length ? `Save ${dirty.length} change${dirty.length > 1 ? "s" : ""}` : "Save changes"}
        </Button>
      </CardHeader>

      <CardContent className="space-y-6">
        {loadError && <div role="alert" className="space-y-3 text-sm text-destructive"><p>{loadError}</p><Button type="button" variant="outline" onClick={() => void load()} disabled={saving}>Retry loading rates</Button></div>}
        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading prices…</p>
        ) : (
          <div className="space-y-2">
            {rows.map((row) => {
              const value = edits[row.id] ?? String(row.rate);
              const changed = dirty.includes(row.id);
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
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground">₹</span>
                      <Input
                        type="number"
                        min={0}
                        step="any"
                        disabled={saving}
                        inputMode="decimal"
                        value={value}
                        onChange={(e) => setEdits((p) => ({ ...p, [row.id]: e.target.value }))}
                        className="w-24"
                        aria-label={`Price for ${row.material}`}
                      />
                      <span className="text-sm text-muted-foreground">/{row.unit}</span>
                    </div>
                    <Button
                      size="icon"
                      variant="outline"
                      disabled={saving}
                      onClick={() => toggleActive(row)}
                      aria-label={row.is_active ? `Hide ${row.material}` : `Show ${row.material}`}
                    >
                      {row.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      disabled={saving}
                      onClick={() => remove(row)}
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
              <Input id="new-category" disabled={saving} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="Metal" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-material" className="text-xs">Item</Label>
              <Input id="new-material" disabled={saving} value={draft.material} onChange={(e) => setDraft({ ...draft, material: e.target.value })} placeholder="Brass" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-rate" className="text-xs">Price (₹)</Label>
              <Input id="new-rate" type="number" min={0} step="any" disabled={saving} value={draft.rate} onChange={(e) => setDraft({ ...draft, rate: e.target.value })} placeholder="320" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-unit" className="text-xs">Unit</Label>
              <Input id="new-unit" disabled={saving} value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} placeholder="kg" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-desc" className="text-xs">Note (optional)</Label>
              <Input id="new-desc" disabled={saving} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Clean, no fittings" />
            </div>
          </div>
          <Button onClick={addItem} disabled={saving || loading || Boolean(loadError)} variant="outline" className="mt-3 min-h-[44px]">
            <Plus className="mr-2 h-4 w-4" /> Add item
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
