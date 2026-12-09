import { useCallback, useEffect, useState } from "react";
import { Bot, Check, RefreshCw, TrendingDown, TrendingUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Suggestion {
  id: string;
  category: string;
  material: string;
  grade?: string | null;
  unit: string;
  current_rate: number | null;
  market_rate: number;
  suggested_rate: number;
  margin_percent: number;
  reasoning: string | null;
  source_observed_at?: string | null;
  created_at: string;
}

export default function RateManager() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [margin, setMargin] = useState(25);
  const [autoApply, setAutoApply] = useState(false);
  const [lastRun, setLastRun] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [applying, setApplying] = useState(false);

  const load = useCallback(async () => {
    const [{ data: settings }, { data: pending }] = await Promise.all([
      supabase.from("rate_settings").select("*").maybeSingle(),
      supabase
        .from("rate_suggestions")
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: false }),
    ]);

    if (settings) {
      setMargin(Number(settings.target_margin_percent));
      setAutoApply(settings.auto_apply);
      setLastRun(settings.last_run_at);
    }
    setSuggestions(((pending ?? []) as Suggestion[]).filter(row => row.source_observed_at));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const callFunction = async (body: Record<string, unknown>) => {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) throw new Error("Session expired — please sign in again.");

    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-rate-manager`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? "Request failed");
    return json;
  };

  const runAI = async () => {
    setRunning(true);
    try {
      const result = await callFunction({ margin });
      toast.success(
        result.auto_apply
          ? `Published ${result.applied} sourced rates at a ${result.margin}% target margin.`
          : `Prepared ${result.suggested} sourced rate suggestions for review.`,
      );
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "AI pricing run failed");
    } finally {
      setRunning(false);
    }
  };

  const applyAll = async (ids: string[]) => {
    if (!ids.length) return;
    setApplying(true);
    try {
      const result = await callFunction({ action: "apply", ids });
      toast.success(`${result.applied} rates are now live across the site.`);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not apply rates");
    } finally {
      setApplying(false);
    }
  };

  const reject = async (ids: string[]) => {
    const { error } = await supabase
      .from("rate_suggestions")
      .update({ status: "rejected", reviewed_at: new Date().toISOString() })
      .in("id", ids);
    if (error) return toast.error("Could not reject suggestions");
    toast.success(ids.length > 1 ? "Suggestions discarded" : "Suggestion discarded");
    load();
  };

  const saveSettings = async (next: { margin?: number; auto?: boolean }) => {
    const payload: { updated_at: string; target_margin_percent?: number; auto_apply?: boolean } = { updated_at: new Date().toISOString() };
    if (next.margin !== undefined) payload.target_margin_percent = next.margin;
    if (next.auto !== undefined) payload.auto_apply = next.auto;
    const { error } = await supabase.from("rate_settings").update(payload).eq("id", true);
    if (error) return toast.error("Could not save settings");
    toast.success("Pricing settings saved");
  };

  return (
    <Card className="mb-8">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            AI Price Manager
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Buying rates use recent observations from your market feed and your target margin. AI can summarize the evidence for review.
            {lastRun && ` Last run: ${new Date(lastRun).toLocaleString("en-IN")}`}
          </p>
        </div>
        <Button onClick={runAI} disabled={running} className="min-h-[44px]">
          <RefreshCw className={`mr-2 h-4 w-4 ${running ? "animate-spin" : ""}`} />
          {running ? "Checking market feed…" : "Check market feed"}
        </Button>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid gap-4 rounded-lg border border-border bg-muted/30 p-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="margin">Target profit margin (%)</Label>
            <div className="flex gap-2">
              <Input
                id="margin"
                type="number"
                min={5}
                max={70}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="max-w-[120px]"
              />
              <Button variant="outline" onClick={() => saveSettings({ margin })} className="min-h-[44px]">
                Save
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Buying rate = market resale value − {margin}%.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="auto">Publish sourced rates automatically</Label>
            <div className="flex items-center gap-3">
              <Switch
                id="auto"
                checked={autoApply}
                onCheckedChange={(v) => {
                  setAutoApply(v);
                  saveSettings({ auto: v });
                }}
              />
              <span className="text-sm text-muted-foreground">{autoApply ? "On — rates go live instantly" : "Off — you approve each change"}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Changes over 20% need manual review in the rates editor.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading suggestions…</p>
        ) : suggestions.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No sourced suggestions pending. Check the market feed to refresh.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{suggestions.length} pending</Badge>
              <Button
                size="sm"
                onClick={() => applyAll(suggestions.map((s) => s.id))}
                disabled={applying}
                className="min-h-[36px]"
              >
                <Check className="mr-1 h-4 w-4" /> Approve all
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => reject(suggestions.map((s) => s.id))}
                className="min-h-[36px]"
              >
                <X className="mr-1 h-4 w-4" /> Discard all
              </Button>
            </div>

            <div className="space-y-3">
              {suggestions.map((s) => {
                const current = Number(s.current_rate ?? 0);
                const up = s.suggested_rate > current;
                const changed = s.suggested_rate !== current;
                return (
                  <div
                    key={s.id}
                    className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{s.material}</span>
                        {s.grade && <Badge variant="outline">{s.grade}</Badge>}
                        <Badge variant="outline">{s.category}</Badge>
                        {changed && (
                          <span className={`flex items-center gap-1 text-xs ${up ? "text-emerald-600" : "text-red-600"}`}>
                            {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {up ? "+" : ""}
                            {current ? Math.round(((s.suggested_rate - current) / current) * 100) : 0}%
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm">
                        <span className="text-muted-foreground">₹{current}</span>
                        {" → "}
                        <span className="font-bold text-primary">₹{s.suggested_rate}</span>
                        <span className="text-muted-foreground">/{s.unit}</span>
                        <span className="ml-2 text-xs text-muted-foreground">
                          market ₹{s.market_rate} • {s.margin_percent}% margin
                        </span>
                      </p>
                      {s.source_observed_at && <p className="mt-1 text-xs text-muted-foreground">
                        Observed {new Date(s.source_observed_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", timeZoneName: "short" })}
                      </p>}
                      {s.reasoning && <p className="mt-1 text-xs text-muted-foreground">{s.reasoning}</p>}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => applyAll([s.id])} disabled={applying} className="min-h-[36px]">
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => reject([s.id])} className="min-h-[36px]">
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
