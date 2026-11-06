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
import { FESTIVALS, getFestivalYear } from '@/data/festivals';
import { getFestivalScene } from '@/data/festivalScenes';
import { FestivalGreeting } from '@/components/FestivalBanner';
import { useReducedMotion } from 'framer-motion';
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
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewId, setPreviewId] = useState('diwali');
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (forcedId && getFestivalScene(forcedId)) setPreviewId(forcedId);
    setPreviewPlaying(false);
  }, [forcedId]);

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
              <button
                key={m.value}
                type="button"
                onClick={() => setMode(m.value)}
                className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all ${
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
              </button>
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

        <div className="space-y-3">
          <Label htmlFor="festival-design-preview">Preview festival design</Label>
          <select id="festival-design-preview" value={previewId}
            onChange={event => { setPreviewId(event.target.value); setPreviewPlaying(false); }}
            className="flex min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm sm:max-w-sm">
            {Object.values(FESTIVALS).map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <p className="text-sm text-muted-foreground">{getFestivalScene(previewId)?.description}</p>
          <div className="overflow-hidden rounded-lg border border-border">
            <FestivalGreeting festival={FESTIVALS[previewId]} year={getFestivalYear(previewId)}
              motion={reduced ? 'static' : previewPlaying ? 'playing' : 'paused'}
              onToggleMotion={() => setPreviewPlaying(value => !value)} />
          </div>
          <p className="text-xs text-muted-foreground">This preview does not change the live campaign. Use the theme controls and Save Setting to publish a selection.</p>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-muted/50 p-4">
          <div className="space-y-1">
            <p className="text-sm font-medium">Current preview</p>
            <p className="text-xs text-muted-foreground">
              {mode === 'off' && 'Normal KN Traders theme — no festival styling'}
              {mode === 'auto' && 'Follows the calendar automatically'}
              {mode === 'forced' && forcedId && `Pinned to ${FESTIVALS[forcedId]?.name ?? forcedId}`}
              {mode === 'forced' && !forcedId && 'Select a festival above'}
            </p>
          </div>
          <Button onClick={save} disabled={saving || loading || (mode === 'forced' && !forcedId)}>
            {saving ? 'Saving...' : 'Save Setting'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
