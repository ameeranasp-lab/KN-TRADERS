import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useScrapRates, type ScrapRate } from '@/hooks/useScrapRates';
import { scrapCopy, materialTranslation, type ScrapLanguage } from '@/lib/scrapLanguages';
import { canEstimate, lineEstimate, isPiece, parseQuantity, photoError, selectionTotal, validPin, whatsappUrl } from '@/lib/scrapUx';
import { useFeature } from '@/hooks/useSiteSettings';
import { cartLines } from '@/lib/scrapCatalog';
import { loadEstimateCart, saveEstimateCart } from '@/lib/estimatePersistence';
import { ClipboardList, Scale, Handshake, RotateCcw, MessageCircle, X } from 'lucide-react';

type Experience = {
  rates: ScrapRate[]; ratesLoading: boolean; ratesUpdatedAt: Date | null; ratesError: string | null; refreshRates: () => Promise<void>;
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
  const { rates, isLoading: ratesLoading, lastUpdated: ratesUpdatedAt, error: ratesError, refresh: refreshRates } = useScrapRates();
  const route = useLocation();
  const showRates = useFeature('showRates');
  const [quantities, setQuantities] = useState<Record<string, string>>(() => {
    return loadEstimateCart();
  });
  useEffect(() => {
    saveEstimateCart(quantities);
  }, [quantities]);
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState<ScrapRate | undefined>();
  const setLanguage = (value: ScrapLanguage) => { updateLanguage(value); try { localStorage.setItem('kn-scrap-language', value); } catch {} };
  const value: Experience = { rates, ratesLoading: !!ratesLoading, ratesUpdatedAt: ratesUpdatedAt ?? null, ratesError: ratesError ?? null, refreshRates: refreshRates ?? (async () => {}), language, setLanguage, quantities, setQuantity: (id, amount) => setQuantities(q => ({ ...q, [id]: amount })), reset: () => setQuantities({}), openQuote: material => { setRequested(material); setOpen(true); } };
  useEffect(() => {
    if (open) document.documentElement.setAttribute('data-kn-quote-open','true');
    else document.documentElement.removeAttribute('data-kn-quote-open');
    return () => document.documentElement.removeAttribute('data-kn-quote-open');
  }, [open]);
  return <Context.Provider value={value}>{children}{showRates && (['/', '/scrap-trading', '/rates'].includes(route.pathname)) && <EstimateSummary rates={rates} hidden={open} />}{open && <QuickQuote requested={requested} onClose={() => { setOpen(false); setRequested(undefined); }} />}</Context.Provider>;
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
    <Input id={id} aria-label={`${t.quantity} ${rate.material} (${rate.unit})`} className="h-11 min-w-0" inputMode={isPiece(rate.unit) ? 'numeric' : 'decimal'} value={raw} onChange={e => setQuantity(rate.id, e.target.value)} data-material-id={rate.id} placeholder="0" aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined} />
    <p className="text-xs text-muted-foreground">{t.lineEstimate}: <output data-line-estimate={rate.id}>{!invalid && canEstimate(rate.rate) && Number(raw) > 0 ? lineEstimate(rate.rate, Number(raw)).toLocaleString('en-IN', { style: 'currency', currency: 'INR' }) : '—'}</output></p>
    {invalid && <p id={`${id}-error`} role="alert" className="text-xs text-destructive leading-relaxed">{t.quantityError}</p>}
    {!canEstimate(rate.rate) && <p className="text-xs text-muted-foreground">{t.unavailable}</p>}
  </div>;
}
export function EstimateSummary({ rates, hidden = false }: { rates: ScrapRate[]; hidden?: boolean }) {
  const { quantities, reset, openQuote, language, t } = useScrapExperience();
  const ref = useRef<HTMLDivElement>(null);
  const selected = cartLines(rates, quantities);
  const invalid = rates.some(r => parseQuantity(quantities[r.id] ?? '', r.unit) === null);
  const visible = !hidden && (selected.length > 0 || invalid);
  useEffect(() => {
    const root = document.documentElement;
    if (!visible || !ref.current) { root.style.removeProperty('--kn-cart-height'); return; }
    const node = ref.current;
    const measure = () => root.style.setProperty('--kn-cart-height', Math.ceil(node.getBoundingClientRect().height) + 'px');
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(node);
    window.addEventListener('resize', measure);
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure); root.style.removeProperty('--kn-cart-height'); };
  }, [visible, selected.length, language]);
  if (!visible) return null;
  return <div ref={ref} lang={language} role="region" aria-label={t.cart} className="kn-quote-dock border border-border rounded-lg bg-background/95 backdrop-blur-sm p-3 md:p-4 shadow-lg">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0"><p className="text-xs text-muted-foreground">{t.cart} · {selected.length}</p><p className="text-[10px] text-muted-foreground">{t.estimate}</p><output data-cart-total aria-live="polite" aria-atomic="true" className="text-xl md:text-2xl font-bold text-foreground">{invalid ? '—' : selected.some(r => canEstimate(r.rate)) ? selectionTotal(rates, quantities).toLocaleString('en-IN', { style: 'currency', currency: 'INR' }) : t.quoteRequired}</output></div>
      <div className="flex shrink-0 gap-2">
        <Button variant="outline" size="icon" className="h-11 w-11" onClick={reset} aria-label={t.reset}><RotateCcw className="h-4 w-4" /></Button>
        <Button className="min-h-11 h-auto py-2 whitespace-normal max-w-36" disabled={invalid || !selected.length} onClick={() => openQuote()}>{t.review}</Button>
      </div>
    </div>
    <p className="mt-2 text-[10px] md:text-xs text-muted-foreground">{selected.some(r => !canEstimate(r.rate)) ? t.pricedOnly : t.disclaimer}</p>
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
  return <section id="pickup-enquiry" lang={language} className="py-8 md:py-12 scroll-mt-4"><div className="container mx-auto px-4 max-w-3xl space-y-4"><h2 className="text-xl md:text-2xl font-bold">{t.pinTitle}</h2>
    <p className="text-sm text-muted-foreground">{t.heroCoverage}</p>
    <p className="text-xs text-muted-foreground">{t.pinScope}</p>
    <form onSubmit={e => { e.preventDefault(); setError(!validPin(pin)); setChecked(validPin(pin)); }} className="flex flex-col sm:flex-row gap-3 items-end" noValidate>
      <div className="w-full"><label htmlFor={id} className="text-sm">{t.pin}</label><Input id={id} inputMode="numeric" autoComplete="postal-code" maxLength={6} className="h-11 mt-2" value={pin} onChange={e => { setPin(e.target.value); setChecked(false); setError(false); }} aria-invalid={error} aria-describedby={error ? `${id}-error` : undefined} /></div><Button type="submit" className="min-h-11 w-full sm:w-auto whitespace-normal">{t.pinCheck}</Button>
    </form>
    {error && <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{t.pinError}</p>}
    {checked && <div role="status" className="space-y-3"><p className="text-sm leading-relaxed">{t.pinResult}</p><Button asChild variant="outline" className="min-h-11 whitespace-normal"><a href={whatsappUrl(`${t.pinResult}\nPIN: ${pin}\n${t.pinEnquiry}`)} target="_blank" rel="noopener noreferrer"><MessageCircle />{t.pinEnquiry}</a></Button></div>}
  </div></section>;
}
export function QuickQuote({ requested, onClose }: { requested?: ScrapRate; onClose: () => void }) {
  const { t, language, quantities, rates, setQuantity } = useScrapExperience();
  const [location, setLocation] = useState(''), [details, setDetails] = useState('');
  const [file, setFile] = useState<File | null>(null), [preview, setPreview] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [chosen, setChosen] = useState(requested?.id ?? '');
  const [review, setReview] = useState(false);
  const id = useId();
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const selected = rates.filter(r => {
    const raw = quantities[r.id] ?? '';
    const amount = parseQuantity(raw, r.unit);
    return (amount !== null && amount > 0) || (amount === null && raw.trim() !== '') || r.id === chosen;
  });
  const lines = cartLines(rates, quantities);
  const invalid = selected.some(r => parseQuantity(quantities[r.id] ?? '', r.unit) === null || (parseQuantity(quantities[r.id] ?? '', r.unit) ?? 0) <= 0);
  const money = (value: number) => value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
  const estimateText = !invalid && lines.some(r => canEstimate(r.rate)) ? money(selectionTotal(rates, quantities)) : t.quoteRequired;
  const message = [t.quote + ' — KN TRADERS',
    ...lines.map(r => r.material + ': ' + r.quantity + ' ' + r.unit + (canEstimate(r.rate) ? ' × ' + money(r.rate) + '/' + r.unit + ' = ' + money(r.estimatedValue) : ' · ' + t.quoteRequired)),
    t.location + ': ' + location.trim(), t.details + ': ' + details.trim(),
    t.estimate + ': ' + estimateText, ...(lines.some(r => !canEstimate(r.rate)) ? [t.pricedOnly] : []), t.disclaimer, t.noCheckoutCharge,
    ...(file ? [t.photoHelp] : []),
    'Preferred language: ' + (language === 'ml' ? 'Malayalam' : language === 'hi' ? 'Hindi' : 'English'),
    t.notBooking].join('\n');
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (location.trim().length < 2 || location.trim().length > 300) next.location = t.locationError;
    if (details.length > 2000) next.details = t.detailsError;
    if (!lines.length && details.trim().length < 5) next.quantity = t.noSelection;
    else if (invalid) next.quantity = t.quantityError;
    if (errors.photo) next.photo = errors.photo;
    setErrors(next);
    if (!Object.keys(next).length) setReview(true);
  };
  const remove = (rate: ScrapRate) => { setQuantity(rate.id, '0'); if (chosen === rate.id) setChosen(''); };
  const bookingState = { quoteItems: lines.map(r => ({ material: r.material, category: r.category, quantity: r.quantity, unit: r.unit })), quoteLocation: location.trim(), quoteNotes: details.trim() };
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent lang={language} className="w-[calc(100%-2rem)] max-h-[85dvh] overflow-y-auto p-5 sm:p-6">
    <DialogHeader><DialogTitle>{review ? t.reviewDetails : t.cart}</DialogTitle><DialogDescription>{t.disclaimer}</DialogDescription></DialogHeader>
    <ol className="flex gap-4 text-xs text-muted-foreground" aria-label={t.quote}><li aria-current={!review ? 'step' : undefined}>1. {t.editCart}</li><li aria-current={review ? 'step' : undefined}>2. {t.review}</li></ol>
    {review ? <div className="space-y-4">
      <QuoteLineReview />
      <dl className="space-y-2 text-sm break-words"><div><dt className="font-semibold">{t.location}</dt><dd>{location}</dd></div>{details && <div><dt className="font-semibold">{t.details}</dt><dd className="whitespace-pre-wrap">{details}</dd></div>}</dl>
      {preview && <img src={preview} alt={t.preview} className="w-24 h-24 object-contain rounded-md border" />}
      {file && <p className="text-xs text-muted-foreground">{t.photoHelp}</p>}
      <p className="text-xs text-muted-foreground">{t.noCheckoutCharge}</p>
      <p className="text-xs text-muted-foreground">{t.notBooking}</p>
      {!invalid && (lines.length > 0 || details.trim().length >= 5) && <Button asChild className="w-full min-h-11 h-auto py-3 whitespace-normal"><a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer"><MessageCircle />{t.handoff}</a></Button>}
      {!invalid && lines.length > 0 && <Button asChild variant="outline" className="w-full min-h-11 h-auto py-3 whitespace-normal"><Link to="/booking" state={bookingState} onClick={onClose}>{t.fullBooking}</Link></Button>}
      <Button type="button" variant="ghost" className="w-full min-h-11 h-auto whitespace-normal" onClick={() => setReview(false)}>{t.back}</Button>
    </div> : <form onSubmit={submit} noValidate className="space-y-4">
      <div className="space-y-2"><label className="text-sm" htmlFor={id + '-material'}>{t.material}</label><Select value={chosen} onValueChange={setChosen}><SelectTrigger id={id + '-material'} className="h-11"><SelectValue placeholder={t.material} /></SelectTrigger><SelectContent>{rates.map(r => <SelectItem key={r.id} value={r.id}>{r.material} · {r.unit}</SelectItem>)}</SelectContent></Select>
      {!selected.length && <p className="text-xs text-muted-foreground">{t.cartEmpty}</p>}
      {selected.map(r => <div key={r.id} className="border-b border-border pb-3"><div className="flex justify-between items-start gap-2"><div><MaterialLabel material={r.material} /></div><Button type="button" variant="ghost" size="icon" className="shrink-0 h-11 w-11" aria-label={t.remove + ' ' + r.material} onClick={() => remove(r)}><X className="h-4 w-4" /></Button></div><QuantityInput rate={r} /></div>)}</div>
      {errors.quantity && <p role="alert" className="text-sm text-destructive">{errors.quantity}</p>}
      <div><label htmlFor={id + '-location'} className="text-sm">{t.location}</label><Input id={id + '-location'} className="h-11 mt-1" value={location} onChange={e => setLocation(e.target.value)} maxLength={300} aria-invalid={!!errors.location} aria-describedby={errors.location ? id + '-location-error' : undefined} />{errors.location && <p id={id + '-location-error'} role="alert" className="text-sm text-destructive">{errors.location}</p>}</div>
      <div><label htmlFor={id + '-details'} className="text-sm">{t.details}</label><Textarea id={id + '-details'} value={details} onChange={e => setDetails(e.target.value)} maxLength={2000} aria-invalid={!!errors.details} /></div>
      <div className="space-y-2"><label htmlFor={id + '-photo'} className="text-sm">{t.photo}</label><Input id={id + '-photo'} type="file" accept="image/jpeg,image/png,image/webp" className="h-auto min-h-11" aria-invalid={!!errors.photo} aria-describedby={id + '-photo-help'} onChange={e => {
        const picked = e.target.files?.[0];
        const problem = picked ? photoError(picked) : null;
        setErrors(old => ({ ...old, photo: problem ? t[problem] : '' }));
        setFile(problem ? null : picked ?? null);
        if (problem) e.target.value = '';
      }} /><p id={id + '-photo-help'} className="text-xs text-muted-foreground leading-relaxed">{t.photoHelp}</p>
      {errors.photo && <p role="alert" className="text-sm text-destructive">{errors.photo}</p>}
      {preview && <div className="flex items-center gap-3"><img src={preview} alt={t.preview} className="w-24 h-24 object-contain rounded-md border" /><Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal" onClick={() => { setFile(null); setErrors(old => ({...old, photo:''})); const input = document.getElementById(id + '-photo'); if (input instanceof HTMLInputElement) input.value = ''; }}>{t.removePhoto}</Button></div>}</div>
      <p className="text-sm font-semibold">{t.estimate}: {estimateText}</p>
      <p className="text-xs text-muted-foreground">{t.saveNote}</p>
      <p className="text-xs text-muted-foreground">{t.noCheckoutCharge}</p>
      <Button type="submit" className="w-full min-h-11 h-auto py-3 whitespace-normal">{t.review}</Button>
    </form>}
  </DialogContent></Dialog>;
}
export function QuoteLineReview() {
  const { t, rates, quantities } = useScrapExperience();
  const lines = cartLines(rates, quantities);
  return <div className="space-y-3">
    <ul className="divide-y divide-border">{lines.map(r => <li key={r.id} className="py-3 text-sm flex justify-between gap-3"><div className="min-w-0"><MaterialLabel material={r.material} /><p className="text-xs text-muted-foreground">{r.quantity} {r.unit}{canEstimate(r.rate) ? ` × ₹${r.rate}/${r.unit}` : ` · ${t.quoteRequired}`}</p></div><span className="shrink-0 font-semibold">{canEstimate(r.rate) ? r.estimatedValue.toLocaleString('en-IN', {style:'currency',currency:'INR'}) : t.quoteRequired}</span></li>)}</ul>
    {lines.some(r => !canEstimate(r.rate)) && <p className="text-xs text-muted-foreground">{t.pricedOnly}</p>}
    <p className="flex justify-between gap-2 text-sm font-semibold"><span>{t.estimate}</span><output data-review-total>{lines.some(r => canEstimate(r.rate)) ? selectionTotal(rates, quantities).toLocaleString('en-IN', {style:'currency',currency:'INR'}) : t.quoteRequired}</output></p>
  </div>;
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
