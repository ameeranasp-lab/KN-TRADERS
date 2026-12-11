import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { publicRatesClient } from '@/lib/publicRatesClient';
import { benchmarkSnapshotFresh, premiumPrice } from '@/lib/benchmarkCatalogue';
import snapshot from '../../../config/approved-material-rates.json';

/** One atomic insert into the existing pricing source. RLS authorizes the signed-in admin. */
export default function ApprovedCatalogueImport() {
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(false);
  const [message, setMessage] = useState('');
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 30000); return () => window.clearInterval(timer); }, []);
  const fresh = benchmarkSnapshotFresh(snapshot, now);
  const format = (value: number) => value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
  async function publish() {
    if (busy || published) return;
    setBusy(true); setMessage('');
    try {
      if (!benchmarkSnapshotFresh(snapshot)) throw new Error('expired');
      const rows = snapshot.rows.map(row => {
        if (row.rate !== premiumPrice(row.marketRate, snapshot.premiumPercent)) throw new Error('invalid');
        return {
          id: row.id, category: row.category, material: row.material, grade: row.grade,
          rate: row.rate, unit: row.unit, description: row.description,
          updated_at: row.updated_at, valid_until: row.valid_until,
          is_active: true, sort_order: row.sort_order, updated_by: 'approved-benchmark-import',
        };
      });
      const { data, error } = await publicRatesClient.from('live_scrap_rates').insert(rows).select('id');
      if (error || !data || data.length !== rows.length || new Set(data.map(row => row.id)).size !== rows.length || rows.some(row => !data.some(saved => saved.id === row.id))) throw new Error(error?.code === '23505' ? 'duplicate' : 'unconfirmed');
      setPublished(true);
      setMessage(`${data.length} grade/unit rates were confirmed in the pricing database. Review them in Price Control and on the public rates page.`);
    } catch (error) {
      const reason = error instanceof Error ? error.message : '';
      setMessage(reason === 'expired' ? 'This snapshot has expired. Prepare a fresh approved import before publishing.' : reason === 'duplicate' ? 'Some grade/unit records already exist. Review them in Price Control before another import.' : 'Publishing could not be confirmed. Check the grade/publication database setup and administrator access, then review Price Control before retrying.');
    } finally { setBusy(false); }
  }
  return <Card><CardHeader><CardTitle>Approved material catalogue</CardTitle><p className="text-sm text-muted-foreground">{snapshot.rows.length} grade/unit records · {snapshot.premiumPercent}% above the matched {snapshot.sourceName} {snapshot.sourceCity} snapshot, rounded upward to a paise. Ranges use the upper bound.</p></CardHeader>
    <CardContent className="space-y-4">
      <p className="text-xs text-muted-foreground">Observed <time dateTime={snapshot.observedAt}>{new Date(snapshot.observedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</time>. <a className="underline" href={snapshot.sourceUrl} target="_blank" rel="noopener noreferrer">Reference source</a>. Source market and final collection terms need to be considered for each quotation.</p>
      <Button variant="outline" aria-expanded={review} onClick={() => setReview(value => !value)}>{review ? 'Close catalogue review' : 'Review approved rates'}</Button>
      {review && <div className="max-h-96 overflow-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Approved grade-specific rate import</caption><thead><tr><th className="p-2">Material / grade</th><th className="p-2">Unit</th><th className="p-2">Source</th><th className="p-2">KN TRADERS</th></tr></thead><tbody>{snapshot.rows.map(row => <tr className="border-t" key={row.id}><td className="p-2">{row.material} · {row.grade}</td><td className="p-2">{row.unit}</td><td className="p-2">{format(row.marketRate)}</td><td className="p-2 font-semibold">{format(row.rate)}</td></tr>)}</tbody></table></div>}
      {!fresh && <p className="text-sm" role="status">The source snapshot needs refreshing before publication. The refresh command is node scripts/prepare-approved-rate-import.mjs.</p>}
      {review && <Button disabled={busy || published || !fresh} onClick={() => void publish()}>{busy ? 'Publishing rates…' : published ? 'Publication confirmed' : `Publish ${snapshot.rows.length} approved rates`}</Button>}
      {message && <p role="status" className="text-sm">{message}</p>}
    </CardContent>
  </Card>;
}
