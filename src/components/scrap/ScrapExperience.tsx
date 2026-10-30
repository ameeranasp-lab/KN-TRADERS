import { createContext, useContext, useEffect, useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useScrapRates, type ScrapRate } from '@/hooks/useScrapRates';
import { scrapCopy, materialTranslation, type ScrapLanguage } from '@/lib/scrapLanguages';
import { canEstimate, isPiece, parseQuantity, photoError, selectionTotal, validPin, whatsappUrl } from '@/lib/scrapUx';
import { ClipboardList, Scale, Handshake, RotateCcw, MessageCircle, X } from 'lucide-react';

type Experience = {
  language: ScrapLanguage; setLanguage: (language: ScrapLanguage) => void;
  quantities: Record<string, string>; setQuantity: (id: string, value: string) => void;
  reset: () => void; openQuote: (material?: ScrapRate) => void;
};
const Context = createContext<Experience | null>(null);
export function useScrapExperience() {
  const value = useContext(Context);
  if (!value) throw new Error('ScrapExperienceProvider missing');
  return { ...value, t: scrapCopy[value.language] };
}
export function ScrapExperienceProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<ScrapLanguage>(() => {
    try { const saved = localStorage.getItem('kn-scrap-language'); return saved === 'hi' || saved === 'ml' ? saved : 'en'; } catch { return 'en'; }
  });
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState<ScrapRate | undefined>();
  const setLanguage = (value: ScrapLanguage) => { updateLanguage(value); try { localStorage.setItem('kn-scrap-language', value); } catch {} };
  const value: Experience = { language, setLanguage, quantities, setQuantity: (id, amount) => setQuantities(q => ({ ...q, [id]: amount })), reset: () => setQuantities({}), openQuote: material => { setRequested(material); setOpen(true); } };
  return <Context.Provider value={value}>{children}{open && <QuickQuote requested={requested} onClose={() => { setOpen(false); setRequested(undefined); }} />}</Context.Provider>;
}
export function LanguageToggle() {
  const { language, setLanguage, t } = useScrapExperience();
  return <div className="flex flex-wrap items-center justify-center gap-1" role="group" aria-label={t.scope}>
    {(['en', 'hi', 'ml'] as const).map((value, i) => <Button key={value} lang={value} variant={language === value ? 'secondary' : 'ghost'} className="min-h-11 px-3" aria-pressed={language === value} onClick={() => setLanguage(value)}>{['English', 'हिंदी', 'മലയാളം'][i]}</Button>)}
  </div>;
}
export function MaterialLabel({ material }: { material: string }) {
  const { language } = useScrapExperience();
  const translated = materialTranslation(material, language);
  return <><span lang="en">{material}</span>{translated && <span lang={language} className="block text-xs font-normal leading-relaxed mt-1">{translated}</span>}</>;
}
export function QuantityInput({ rate }: { rate: ScrapRate }) {
  const { quantities, setQuantity, language, t } = useScrapExperience();
  const id = useId(), raw = quantities[rate.id] ?? '';
  const invalid = parseQuantity(raw, rate.unit) === null;
  return <div lang={language} className="space-y-1 mt-3">
    <label htmlFor={id} className="text-xs text-muted-foreground">{t.quantity} (<span lang="en">{rate.unit}</span>)</label>
    <Input id={id} aria-label={`${t.quantity} ${rate.material} (${rate.unit})`} className="h-11 min-w-0" inputMode={isPiece(rate.unit) ? 'numeric' : 'decimal'} value={raw} onChange={e => setQuantity(rate.id, e.target.value)} disabled={!canEstimate(rate.rate)} placeholder="0" aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined} />
    {invalid && <p id={`${id}-error`} role="alert" className="text-xs text-destructive leading-relaxed">{t.quantityError}</p>}
    {!canEstimate(rate.rate) && <p className="text-xs text-muted-foreground">{t.unavailable}</p>}
  </div>;
}
export function EstimateSummary({ rates }: { rates: ScrapRate[] }) {
  const { quantities, reset, openQuote, language, t } = useScrapExperience();
  const selected = rates.filter(r => (parseQuantity(quantities[r.id] ?? '', r.unit) ?? 0) > 0);
  const invalid = rates.some(r => parseQuantity(quantities[r.id] ?? '', r.unit) === null);
  if (!selected.length && !invalid) return null;
  return <div lang={language} className="sticky bottom-20 md:bottom-4 z-30 my-6 border border-border rounded-lg bg-background/95 backdrop-blur-sm p-4 shadow-lg space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm text-muted-foreground">{t.estimate}</p><output aria-live="polite" className="text-2xl font-bold text-foreground">{invalid ? '—' : selectionTotal(rates, quantities).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</output></div>
      <div className="flex flex-wrap gap-2"><Button variant="outline" className="h-11" onClick={reset}><RotateCcw />{t.reset}</Button><Button className="h-11" disabled={invalid} onClick={() => openQuote()}><MessageCircle />{t.quote}</Button></div>
    </div>
    <p className="text-xs text-muted-foreground">{t.disclaimer}</p>
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">{selected.map(r => <li key={r.id}><span lang="en">{r.material}: {quantities[r.id]} {r.unit}</span></li>)}</ul>
  </div>;
}
export function ProcessStrip() {
  const { t, language } = useScrapExperience();
  return <section lang={language} className="py-8 md:py-12 bg-accent/30"><div className="container mx-auto px-4"><h2 className="text-xl md:text-2xl font-bold mb-6">{t.process}</h2>
    <ol className="grid gap-6 md:grid-cols-3">{[[ClipboardList, t.step1, t.detail1], [Scale, t.step2, t.detail2], [Handshake, t.step3, t.detail3]].map(([Icon, title, detail], i) => {
      const Symbol = Icon as typeof ClipboardList;
      return <li key={i} className="flex gap-4"><Symbol className="w-6 h-6 shrink-0 text-primary mt-1" /><div><h3 className="font-semibold">{i + 1}. {title as string}</h3><p className="text-sm text-muted-foreground mt-2 leading-relaxed">{detail as string}</p></div></li>;
    })}</ol>
  </div></section>;
}
export function PinEnquiry() {
  const { t, language } = useScrapExperience();
  const [pin, setPin] = useState(''), [checked, setChecked] = useState(false), [error, setError] = useState(false);
  const id = useId();
  return <section lang={language} className="py-8 md:py-12"><div className="container mx-auto px-4 max-w-3xl space-y-4"><h2 className="text-xl md:text-2xl font-bold">{t.pinTitle}</h2>
    <form onSubmit={e => { e.preventDefault(); setError(!validPin(pin)); setChecked(validPin(pin)); }} className="flex flex-col sm:flex-row gap-3 items-end" noValidate>
      <div className="w-full"><label htmlFor={id} className="text-sm">{t.pin}</label><Input id={id} inputMode="numeric" autoComplete="postal-code" maxLength={6} className="h-11 mt-2" value={pin} onChange={e => { setPin(e.target.value); setChecked(false); setError(false); }} aria-invalid={error} aria-describedby={error ? `${id}-error` : undefined} /></div><Button type="submit" className="min-h-11 w-full sm:w-auto whitespace-normal">{t.pinCheck}</Button>
    </form>
    {error && <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{t.pinError}</p>}
    {checked && <div role="status" className="space-y-3"><p className="text-sm leading-relaxed">{t.pinResult}</p><Button asChild variant="outline" className="min-h-11 whitespace-normal"><a href={whatsappUrl(`${t.pinResult}\nPIN: ${pin}\n${t.pinEnquiry}`)} target="_blank" rel="noopener noreferrer"><MessageCircle />{t.pinEnquiry}</a></Button></div>}
  </div></section>;
}
export function QuickQuote({ requested, onClose }: { requested?: ScrapRate; onClose: () => void }) {
  const { t, language, quantities } = useScrapExperience();
  const { rates } = useScrapRates();
  const [location, setLocation] = useState(''), [details, setDetails] = useState('');
  const [file, setFile] = useState<File | null>(null), [preview, setPreview] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [chosen, setChosen] = useState(requested?.id ?? '');
  const id = useId();
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const selected = rates.filter(r => (parseQuantity(quantities[r.id] ?? '', r.unit) ?? 0) > 0 || r.id === chosen);
  const total = selectionTotal(selected, quantities);
  const hasEstimate = selected.some(r => canEstimate(r.rate) && (parseQuantity(quantities[r.id] ?? '', r.unit) ?? 0) > 0);
  const estimateText = hasEstimate ? total.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }) : '—';
  const message = `${t.quote} — KN TRADERS\n${selected.map(r => `${r.material}: ${parseQuantity(quantities[r.id] ?? '', r.unit) || 'Quantity to confirm'} ${r.unit}`).join('\n')}\n${t.location}: ${location.trim()}\n${t.details}: ${details.trim()}\n${t.estimate}: ${estimateText}\n${t.disclaimer}${file ? '\n' + t.photoHelp : ''}\nPreferred language: ${language === 'ml' ? 'Malayalam' : language === 'hi' ? 'Hindi' : 'English'}\n${t.notBooking}`;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (location.trim().length < 2 || location.trim().length > 300) next.location = t.locationError;
    if (details.length > 2000) next.details = t.detailsError;
    if (rates.some(r => parseQuantity(quantities[r.id] ?? '', r.unit) === null)) next.quantity = t.quantityError;
    if (errors.photo) next.photo = errors.photo;
    setErrors(next);
    if (Object.keys(next).length) return;
    window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
  };
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent lang={language} className="w-[calc(100%-2rem)] max-h-[85dvh] overflow-y-auto p-5 sm:p-6">
    <DialogHeader><DialogTitle>{t.quote}</DialogTitle><DialogDescription>{t.disclaimer}</DialogDescription></DialogHeader>
    <LanguageToggle />
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="space-y-2"><label className="text-sm" htmlFor={`${id}-material`}>{t.material}</label><Select value={chosen} onValueChange={setChosen}><SelectTrigger id={`${id}-material`} className="h-11"><SelectValue placeholder={t.material} /></SelectTrigger><SelectContent>{rates.map(r => <SelectItem key={r.id} value={r.id}>{r.material} · {r.unit}</SelectItem>)}</SelectContent></Select>
      {!selected.length && <p className="text-xs text-muted-foreground">{t.noSelection}</p>}
      {selected.map(r => <div key={r.id} className="border-b border-border pb-3"><MaterialLabel material={r.material} /><QuantityInput rate={r} /></div>)}</div>
      {errors.quantity && <p role="alert" className="text-sm text-destructive">{errors.quantity}</p>}
      <div><label htmlFor={`${id}-location`} className="text-sm">{t.location}</label><Input id={`${id}-location`} className="h-11 mt-1" value={location} onChange={e => setLocation(e.target.value)} maxLength={300} aria-invalid={!!errors.location} aria-describedby={errors.location ? `${id}-location-error` : undefined} />{errors.location && <p id={`${id}-location-error`} role="alert" className="text-sm text-destructive">{errors.location}</p>}</div>
      <div><label htmlFor={`${id}-details`} className="text-sm">{t.details}</label><Textarea id={`${id}-details`} value={details} onChange={e => setDetails(e.target.value)} maxLength={2000} aria-invalid={!!errors.details} aria-describedby={errors.details ? `${id}-details-error` : undefined} />{errors.details && <p id={`${id}-details-error`} role="alert" className="text-sm text-destructive">{errors.details}</p>}</div>
      <div className="space-y-2"><label htmlFor={`${id}-photo`} className="text-sm">{t.photo}</label><Input id={`${id}-photo`} type="file" accept="image/jpeg,image/png,image/webp" className="h-auto min-h-11" aria-invalid={!!errors.photo} aria-describedby={`${id}-photo-help${errors.photo ? ` ${id}-photo-error` : ''}`} onChange={e => {
        const files = e.target.files;
        const picked = files?.[0];
        const problem = files && files.length > 1 ? 'photoType' : picked ? photoError(picked) : null;
        setErrors(old => ({ ...old, photo: problem ? t[problem] : '' }));
        setFile(problem ? null : picked ?? null);
        if (problem) e.target.value = '';
      }} /><p id={`${id}-photo-help`} className="text-xs text-muted-foreground leading-relaxed">{t.photoHelp}</p>
      {errors.photo && <p id={`${id}-photo-error`} role="alert" className="text-sm text-destructive">{errors.photo}</p>}
      {preview && <div className="flex items-center gap-3"><img src={preview} alt={t.preview} className="w-24 h-24 object-contain rounded-md border border-border" /><Button type="button" variant="outline" className="min-h-11 whitespace-normal" onClick={() => { setFile(null); const input = document.getElementById(`${id}-photo`); if (input instanceof HTMLInputElement) input.value = ''; }}><X />{t.removePhoto}</Button></div>}</div>
      <p className="text-sm font-semibold">{t.estimate}: {estimateText}</p>
      <p className="text-xs text-muted-foreground">{t.notBooking}</p>
      <Button type="submit" className="w-full min-h-11 h-auto py-3 whitespace-normal"><MessageCircle />{t.handoff}</Button>
      <Button asChild variant="link" className="w-full min-h-11 h-auto whitespace-normal"><Link to="/booking" onClick={onClose}>{t.fullBooking}</Link></Button>
    </form>
  </DialogContent></Dialog>;
}

/** Direction and text convey changes without relying on colour alone. */
export function WeeklyTrend({ trend, unit }: { trend: { delta: number; percentage: number } | null; unit: string }) {
  if (!trend) return null;
  const positive = trend.delta > 0;
  const negative = trend.delta < 0;
  const sign = positive ? '+' : negative ? '−' : '';
  return <span className={`inline-flex max-w-full flex-wrap items-center gap-1 rounded-md border px-2 py-1 text-[10px] md:text-xs ${positive ? 'text-green-700 dark:text-green-400' : negative ? 'text-red-700 dark:text-red-400' : 'text-muted-foreground'}`}>
    <span aria-hidden="true">{positive ? '▲' : negative ? '▼' : '—'}</span>
    <span>{sign}{Math.abs(trend.percentage).toFixed(1)}% · {sign}₹{Math.abs(trend.delta).toFixed(2)}/{unit} · 7d</span>
  </span>;
}
