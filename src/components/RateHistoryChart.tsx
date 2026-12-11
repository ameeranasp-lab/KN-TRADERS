import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart3 } from 'lucide-react';
import { useRateHistory } from '@/hooks/useRateHistory';
import { DAY, seriesKey, historyMatchesRate } from '@/lib/scrapUx';
import { gradePublicationsEnabled } from '@/lib/rateSchema';
import { motion } from 'framer-motion';

export default function RateHistoryChart({ availableMaterials }: { availableMaterials: {id?:string;grade?:string;material: string; unit: string }[] }) {
  const [days, setDays] = useState<7 | 30>(7);
  const [selected, setSelected] = useState('');
  const { history, isLoading, isTruncated } = useRateHistory();
  const now = Date.now();
  const canonical=gradePublicationsEnabled(import.meta.env.VITE_GRADE_RATE_PUBLICATIONS_ENABLED);
  const options = history.filter(series =>
    availableMaterials.some(rate => historyMatchesRate(series, rate, canonical, availableMaterials)));
  const chosen = options.find(series =>
    seriesKey(series.material, series.unit, series.grade, series.rateId) === selected) ?? options[0];
  const windowStart = now - days * DAY;
  const displayed = chosen ? {
    ...chosen,
    data: chosen.data.filter(point => {
      const time = Date.parse(point.recorded_at);
      return time >= windowStart && time <= now;
    }),
  } : undefined;
  const effectiveDays = days;
  const weeklyStart = now - 7 * DAY;
  const baseline = chosen?.data.filter(point => {
    const time = Date.parse(point.recorded_at);
    return time <= weeklyStart && time >= weeklyStart - DAY;
  }).slice(-1)[0];
  const latest = displayed?.data.slice(-1)[0];
  const weeklyChange = !isTruncated && baseline && latest &&
    Date.parse(latest.recorded_at) >= now - DAY
    ? latest.rate - baseline.rate : null;
  const money = (value: number) => value.toLocaleString('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 2,
  });
  if (isLoading) return <p role="status" className="py-6 text-sm text-muted-foreground">Loading recorded rate history…</p>;
  if (!displayed) return <Card className="shadow-soft"><CardHeader><CardTitle>Recorded rate history</CardTitle></CardHeader><CardContent><p className="text-sm text-muted-foreground">Price history is not available for these materials yet. Comparisons will appear when recorded observations are available.</p></CardContent></Card>;
  return <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>
    <Card className="shadow-soft min-w-0">
      <CardHeader><CardTitle className="flex items-center gap-2 text-base md:text-xl"><BarChart3 className="h-5 w-5 text-primary" />Recorded rate history</CardTitle></CardHeader>
      <CardContent className="space-y-4 px-3 md:px-6">
        <div className="flex flex-wrap gap-3">
          <Select value={seriesKey(displayed.material, displayed.unit,displayed.grade,displayed.rateId)} onValueChange={setSelected}>
            <SelectTrigger aria-label="History material and unit" className="w-full sm:w-64 h-11 min-w-0"><SelectValue /></SelectTrigger>
            <SelectContent>{options.map(s => <SelectItem key={seriesKey(s.material, s.unit,s.grade,s.rateId)} value={seriesKey(s.material, s.unit,s.grade,s.rateId)}>{s.material}{s.grade?' · '+s.grade:''} · INR/{s.unit}</SelectItem>)}</SelectContent>
          </Select>
          <div className="flex gap-2" aria-label="History period">{([7, 30] as const).map(n => <Button key={n} className="h-11" variant={effectiveDays === n ? 'default' : 'outline'} aria-pressed={effectiveDays === n} onClick={() => setDays(n)} >{n} days</Button>)}</div>
        </div>
        <p className="text-xs text-muted-foreground">{canonical?'Actual grade-specific recorded observations':'Actual recorded observations · grade not recorded'} · INR/{displayed.unit}{isTruncated ? ' · Latest available observations (history limit reached)' : ''}</p>
        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div><p className="text-muted-foreground">Latest recorded price</p><p className="font-semibold">{latest ? money(latest.rate) + '/' + displayed.unit : 'No observations in this period'}</p>{latest && <p className="text-xs text-muted-foreground">{new Date(latest.recorded_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>}</div>
          <div><p className="text-muted-foreground">Price a week ago</p><p className="font-semibold">{baseline ? money(baseline.rate) + '/' + displayed.unit : 'No observation near this date'}</p>{baseline && <p className="text-xs text-muted-foreground">{new Date(baseline.recorded_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>}</div>
          <div><p className="text-muted-foreground">Weekly change</p><p className="font-semibold">{weeklyChange === null || !baseline ? 'Insufficient weekly history' : (weeklyChange > 0 ? '+' : '') + money(weeklyChange) + '/' + displayed.unit + ' (' + (weeklyChange / baseline.rate * 100).toFixed(2) + '%)'}</p></div>
        </div>
        <p className="text-xs text-muted-foreground">Recorded KN TRADERS indicative rates. The weekly baseline uses an observation at or up to 24 hours before the same time seven days ago. Final quotations require team confirmation.</p>
        {displayed.data.length < 2 ? <p role="status" className="py-6 text-sm text-muted-foreground">At least two recorded observations are needed to draw a {days}-day graph. Try another material or period.</p> : <div className="h-64 md:h-80 w-full min-w-0" role="img" aria-label={`${displayed.material} recorded rates over ${effectiveDays} days, ${displayed.data.length} observations`}>
          <ResponsiveContainer width="100%" height="100%"><LineChart data={displayed.data.map(p => ({ ...p, time: Date.parse(p.recorded_at) }))} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="time" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={v => new Date(v).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })} tick={{ fontSize: 10 }} interval="preserveStartEnd" />
            <YAxis width={55} tick={{ fontSize: 10 }} tickFormatter={v => `₹${v}`} domain={['auto', 'auto']} />
            <Tooltip labelFormatter={v => new Date(v).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST'} formatter={v => [`₹${v}/${displayed.unit}`, displayed.material]} />
            <Line type="linear" dataKey="rate" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
          </LineChart></ResponsiveContainer>
        </div>}
        <details className="text-xs text-muted-foreground"><summary className="cursor-pointer py-2">Recorded values</summary><div className="max-h-48 overflow-auto"><table className="w-full text-left"><caption className="sr-only">{displayed.material} INR per {displayed.unit}</caption><thead><tr><th>Date (IST)</th><th>INR/{displayed.unit}</th></tr></thead><tbody>{displayed.data.map(p => <tr key={p.recorded_at}><td>{new Date(p.recorded_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td><td>{p.rate}</td></tr>)}</tbody></table></div></details>
      </CardContent>
    </Card>
  </motion.div>;
}
