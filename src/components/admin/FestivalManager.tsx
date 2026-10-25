import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { FESTIVALS } from '@/data/festivals';
import type { FestivalMode } from '@/hooks/useFestival';
import { Sparkles, CalendarOff, CalendarDays } from 'lucide-react';

const MODES: { value: FestivalMode; label: string; icon: React.ReactNode; desc: string }[] = [
  { value: 'auto', label: 'Auto (Calendar)', icon: <CalendarDays className="h-4 w-4" />, desc: 'Theme follows the festival calendar automatically' },
  { value: 'forced', label: 'Forced Festival', icon: <Sparkles className="h-4 w-4" />, desc: 'Pin one festival theme for a campaign' },
  { value: 'off', label: 'Off (Normal)', icon: <CalendarOff className="h-4 w-4" />, desc: 'Disable festival theming site-wide' },
];

export default function FestivalManager() {
  const [mode, setMode] = useState<FestivalMode>('auto');
  const [forcedId, setForcedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('festival_settings')
        .select('mode, forced_festival_id')
        .maybeSingle();
      if (active) {
        if (error) {
          toast({ title: 'Error loading festival settings', description: error.message, variant: 'destructive' });
        } else if (data) {
          setLoaded(true);
          setMode((data.mode as FestivalMode) ?? 'auto');
          setForcedId(data.forced_festival_id ?? '');
        }
        setLoading(false);
      }
    };
    load();

    const channel = supabase
      .channel('festival-settings-admin')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'festival_settings' },
        (payload) => {
          const next = payload.new as { mode: FestivalMode; forced_festival_id: string | null } | null;
          if (next) {
            setMode(next.mode ?? 'auto');
            setForcedId(next.forced_festival_id ?? '');
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const save = async () => {
    if (!loaded || saving || (mode === 'forced' && !forcedId)) return;
    setSaving(true);
    const { error } = await supabase
      .from('festival_settings')
      .upsert({
        id: 1,
        mode,
        forced_festival_id: mode === 'forced' && forcedId ? forcedId : null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

    if (error) {
      toast({ title: 'Failed to save', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Festival setting saved', description: `Theme mode set to ${mode}.` });
    }
    setSaving(false);
  };

  return (
    <Card className="mb-8 overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Festival Theme Control
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label>Theme mode</Label>
          <div className="grid gap-3 sm:grid-cols-3">
            {MODES.map((m) => (
              <Button
                variant="outline"
                key={m.value}
                type="button"
                onClick={() => setMode(m.value)}
                disabled={loading || !loaded || saving}
                aria-pressed={mode === m.value}
                className={`h-auto whitespace-normal flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-all ${
                  mode === m.value
                    ? 'border-primary bg-primary/10 ring-1 ring-primary'
                    : 'border-border bg-card hover:bg-accent/50'
                }`}
              >
                <div className="flex items-center gap-2 font-medium">
                  {m.icon}
                  {m.label}
                </div>
                <p className="text-xs text-muted-foreground">{m.desc}</p>
              </Button>
            ))}
          </div>
        </div>

        {mode === 'forced' && (
          <div className="space-y-2">
            <Label htmlFor="forced-festival">Force festival</Label>
            <Select value={forcedId} onValueChange={setForcedId}>
              <SelectTrigger id="forced-festival" className="w-full sm:w-80">
                <SelectValue placeholder="Pick a festival" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(FESTIVALS).map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    <span className="mr-2">{f.emoji}</span>
                    {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {!loading && !loaded && <p role="alert" className="text-sm text-destructive">Settings could not be loaded. Reopen this tab to retry before saving.</p>}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-lg bg-muted/50 p-4">
          <div className="space-y-1">
            <p className="text-sm font-medium">Current preview</p>
            <p className="text-xs text-muted-foreground">
              {mode === 'off' && 'Normal KN Traders theme — no festival styling'}
              {mode === 'auto' && 'Follows the calendar automatically'}
              {mode === 'forced' && forcedId && `Pinned to ${FESTIVALS[forcedId]?.name ?? forcedId}`}
              {mode === 'forced' && !forcedId && 'Select a festival above'}
            </p>
          </div>
          <Button onClick={save} disabled={saving || loading || !loaded || (mode === 'forced' && !forcedId)}>
            {saving ? 'Saving...' : 'Save Setting'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
