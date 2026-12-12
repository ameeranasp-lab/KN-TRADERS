import { useState } from 'react';

type Point = { recorded_at: string; rate: number };
export default function MaterialPriceGraph({ material, unit, points, loading, incomplete }: { material: string; unit: string; points: Point[]; loading: boolean; incomplete: boolean }) {
  const [days, setDays] = useState<7 | 30>(30);
  const now = Date.now();
  const data = points.filter(p => Number.isFinite(p.rate) && p.rate > 0 && Date.parse(p.recorded_at) >= now - days * 86400000 && Date.parse(p.recorded_at) <= now).sort((a,b) => Date.parse(a.recorded_at)-Date.parse(b.recorded_at));
  const first = data[0], last = data[data.length-1];
  const min = Math.min(...data.map(p=>p.rate)), max = Math.max(...data.map(p=>p.rate));
  const start = first ? Date.parse(first.recorded_at) : 0, end = last ? Date.parse(last.recorded_at) : 0;
  const path = data.map(p => `${12 + (Date.parse(p.recorded_at)-start)/(end-start || 1)*576},${90-(p.rate-min)/(max-min || 1)*70}`).join(' ');
  return <div className="col-span-full min-w-0 w-full py-3 space-y-2" style={{gridColumn:'1 / -1'}}>
    <div className="flex flex-wrap justify-between gap-2 items-center"><p className="text-xs font-semibold">Price movement · INR/{unit}</p><div className="flex gap-2">{([7,30] as const).map(n=><button key={n} type="button" className="min-h-11 px-3 rounded border text-xs" aria-label={`${material} ${n}-day history`} aria-pressed={days===n} onClick={()=>setDays(n)}>{n} days</button>)}</div></div>
    {loading ? <p className="text-xs">Loading recorded history…</p> : incomplete ? <p className="text-xs">Complete price history is unavailable. Please try again later.</p> : data.length<2 ? <p className="text-xs text-muted-foreground">Not enough recorded prices for a {days}-day graph yet.</p> : <>
      <svg viewBox="0 0 600 110" className="w-full h-28" role="img" aria-label={`${material} price history, ${days} days, ${data.length} observations`}><polyline points={path} fill="none" stroke={last.rate > first.rate ? '#15803d' : last.rate < first.rate ? '#b91c1c' : '#475569'} strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
      <p className="text-xs" style={{color:last.rate > first.rate ? '#15803d' : last.rate < first.rate ? '#b91c1c' : '#475569'}}>{first.rate.toLocaleString('en-IN')} → {last.rate.toLocaleString('en-IN')} INR/{unit} · {last.rate>first.rate?'↑ Rise':last.rate<first.rate?'↓ Fall':'Unchanged'} {Math.abs((last.rate-first.rate)/first.rate*100).toFixed(2)}% across recorded observations</p>
      <details className="text-xs"><summary className="min-h-11 cursor-pointer">Recorded dates &amp; prices</summary><ul className="max-h-40 overflow-auto">{data.map(p=><li key={p.recorded_at}>{new Date(p.recorded_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST · ₹{p.rate}/{unit}</li>)}</ul></details>
    </>}
  </div>;
}
