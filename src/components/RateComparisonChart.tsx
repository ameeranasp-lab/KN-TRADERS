import { useId, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3 } from 'lucide-react';
import type { ScrapRate } from '@/data/scrapRates';
import { canDisplayRecordedRate } from '@/lib/rateFreshness';
import { publishedBenchmark } from '@/lib/publishedBenchmark';
import { normalizeCategory } from '@/lib/scrapUx';

export function comparisonRows(rates: ScrapRate[], unit: string, category: string, now = Date.now()) {
  return rates.filter(rate => canDisplayRecordedRate(rate, now) && rate.unit === unit && (category === 'All' || normalizeCategory(rate.category) === category))
    .map(rate => ({ ...rate, reference: publishedBenchmark(rate, now)?.rate, label: rate.material + (rate.grade ? ' · ' + rate.grade : '') }))
    .sort((a, b) => b.rate - a.rate || a.label.localeCompare(b.label));
}

export default function RateComparisonChart({ rates }: { rates: ScrapRate[] }) {
  const id = useId();
  const [unit, setUnit] = useState('kg');
  const [category, setCategory] = useState('Metal');
  const valid = rates.filter(rate => canDisplayRecordedRate(rate));
  const units = [...new Set(valid.map(rate => rate.unit))];
  const categories = ['All', ...new Set(valid.map(rate => normalizeCategory(rate.category)))];
  const activeUnit = units.includes(unit) ? unit : units[0];
  const activeCategory = categories.includes(category) ? category : 'All';
  const rows = comparisonRows(rates, activeUnit, activeCategory);
  const source = rows.map(row => publishedBenchmark(row)).find(Boolean);
  const date = (value: string) => new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
  const money = (value: number) => value.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
  if (!valid.length) return null;
  return <section className="my-6 rounded-xl border bg-card p-4 md:p-6 space-y-4" aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`} className="flex items-center gap-2 text-lg font-semibold"><BarChart3 className="h-5 w-5 text-primary" aria-hidden="true" />Recorded price comparison</h2>
    <div className="flex flex-wrap gap-4">
      <label className="text-xs space-y-1"><span className="block">Price unit</span><select aria-label="Chart price unit" className="min-h-11 rounded-md border bg-background px-3" value={activeUnit} onChange={event => setUnit(event.target.value)}>{units.map(value => <option key={value} value={value}>INR / {value}</option>)}</select></label>
      <label className="text-xs space-y-1"><span className="block">Material category</span><select aria-label="Chart material category" className="min-h-11 rounded-md border bg-background px-3" value={activeCategory} onChange={event => setCategory(event.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
    </div>
    <p className="text-xs text-muted-foreground">Each bar shows a published material and grade in the selected unit. Record dates can differ. Check the date before requesting a current quotation.</p>
    {source && <p className="text-xs text-muted-foreground">Reference bars use <a className="underline" href={source.url} target="_blank" rel="noopener noreferrer">{source.source} · {source.city}</a> observed {date(source.observedAt)}. Blue bars show the matching KN TRADERS prices.</p>}
    {rows.length ? <div tabIndex={0} className="max-h-[480px] overflow-y-auto rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" aria-label={`Recorded prices for ${rows.length} materials, INR per ${activeUnit}`}>
      <div role="img" aria-label={`Price comparison for ${activeCategory}, ${rows.length} records in INR per ${activeUnit}`} style={{ height: Math.max(230, rows.length * 38) }}>
        <ResponsiveContainer width="100%" height="100%"><BarChart data={rows} layout="vertical" margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
          <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={value => `₹${Number(value).toLocaleString('en-IN')}`} />
          <YAxis type="category" dataKey="label" width={110} tick={{ fontSize: 10 }} tickFormatter={value => value.length > 20 ? value.slice(0, 19) + '…' : value} interval={0} />
          <Tooltip formatter={(value, name) => [money(Number(value)) + '/' + activeUnit, name === 'reference' ? 'Source reference' : 'KN TRADERS']} labelFormatter={(_, payload) => { const row = payload?.[0]?.payload; return row ? `${row.label} · ${date(row.lastUpdated)}` : ''; }} />
          {source && <Bar dataKey="reference" name="reference" fill="hsl(var(--muted-foreground))" radius={[0, 4, 4, 0]} isAnimationActive={false} />}
          <Bar dataKey="rate" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} isAnimationActive={false} />
        </BarChart></ResponsiveContainer>
      </div>
    </div> : <p role="status" className="text-sm text-muted-foreground">No recorded prices match this category and unit.</p>}
    <details><summary className="cursor-pointer py-2 text-sm font-medium">View comparison data</summary><div className="overflow-x-auto"><table className="w-full text-left text-xs"><caption className="sr-only">Recorded prices in INR per {activeUnit}</caption><thead><tr><th className="py-2 pr-3">Material / grade</th><th className="py-2 pr-3">INR/{activeUnit}</th><th className="py-2">Recorded date</th></tr></thead><tbody>{rows.map(row => <tr key={row.id} className="border-t"><td className="py-2 pr-3">{row.label}</td><td className="py-2 pr-3">{money(row.rate)}</td><td className="py-2">{date(row.lastUpdated!)}</td></tr>)}</tbody></table></div></details>
  </section>;
}
