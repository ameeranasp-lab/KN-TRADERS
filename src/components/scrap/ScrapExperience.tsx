import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useScrapRates, type ScrapRate } from '@/hooks/useScrapRates';
import { scrapCopy, materialTranslation, type ScrapLanguage } from '@/lib/scrapLanguages';
import { lineEstimate, isPiece, parseQuantity, selectionTotal } from '@/lib/scrapUx';
import { useFeature } from '@/hooks/useSiteSettings';
import { cartLines } from '@/lib/scrapCatalog';
import { loadEstimateCart, saveEstimateCart } from '@/lib/estimatePersistence';
import { canEstimateRate } from '@/lib/rateFreshness';
import PostalPinEnquiry from './PostalPinEnquiry';
import { ClipboardList, Scale, Handshake, RotateCcw } from 'lucide-react';

type Experience = {
  rates: ScrapRate[]; ratesLoading: boolean; ratesUpdatedAt: Date | null; ratesError: string | null; refreshRates: () => Promise<void>;
  language: ScrapLanguage; setLanguage: (language: ScrapLanguage) => void;
  quantities: Record<string, string>; setQuantity: (id: string, value: string) => void;
  reset: () => void;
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
  const setLanguage = (value: ScrapLanguage) => { updateLanguage(value); try { localStorage.setItem('kn-scrap-language', value); } catch {} };
  const value: Experience = { rates, ratesLoading: !!ratesLoading, ratesUpdatedAt: ratesUpdatedAt ?? null, ratesError: ratesError ?? null, refreshRates: refreshRates ?? (async () => {}), language, setLanguage, quantities, setQuantity: (id, amount) => setQuantities(q => ({ ...q, [id]: amount })), reset: () => setQuantities({}) };
  return <Context.Provider value={value}>
    {children}
    {showRates && ['/', '/services', '/scrap-trading', '/rates'].includes(route.pathname.replace(/\/+$/, '') || '/') && <EstimateSummary rates={rates} />}
  </Context.Provider>;
}
export function LanguageToggle() {
  const { language, setLanguage, t } = useScrapExperience();
  return <div className="flex flex-wrap items-center justify-center gap-1" role="group" aria-label={t.scope}>
    {(['en', 'hi', 'ml'] as const).map((value, i) => <Button key={value} lang={value} variant={language === value ? 'secondary' : 'ghost'} className="min-h-11 px-3" aria-pressed={language === value} onClick={() => setLanguage(value)}>{['English', 'हिंदी', 'മലയാളം'][i]}</Button>)}
  </div>;
}
export function MaterialLabel({ material,grade }: { material: string;grade?:string }) {
  const { language } = useScrapExperience();
  const translated = materialTranslation(material, language);
  return <><span lang="en">{material}{grade?' · '+grade:''}</span>{translated && <span lang={language} className="block text-xs font-normal leading-relaxed mt-1">{translated}</span>}</>;
}
export function QuantityInput({ rate }: { rate: ScrapRate }) {
  const { quantities, setQuantity, language, t } = useScrapExperience();
  const id = useId(), raw = quantities[rate.id] ?? '';
  const invalid = parseQuantity(raw, rate.unit) === null;
  return <div lang={language} className="space-y-1 mt-3">
    <label htmlFor={id} className="text-xs text-muted-foreground">{t.quantity} (<span lang="en">{rate.unit}</span>)</label>
    <Input id={id} aria-label={`${t.quantity} ${rate.material}${rate.grade?' · '+rate.grade:''} (${rate.unit})`} className="h-11 min-w-0" inputMode={isPiece(rate.unit) ? 'numeric' : 'decimal'} value={raw} onChange={e => setQuantity(rate.id, e.target.value)} data-material-id={rate.id} placeholder="0" aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined} />
    <p className="text-xs text-muted-foreground">{t.lineEstimate}: <output data-line-estimate={rate.id}>{!invalid && canEstimateRate(rate) && Number(raw) > 0 ? lineEstimate(rate.rate, Number(raw)).toLocaleString('en-IN', { style: 'currency', currency: 'INR' }) : '—'}</output></p>
    {invalid && <p id={`${id}-error`} role="alert" className="text-xs text-destructive leading-relaxed">{t.quantityError}</p>}
    {!canEstimateRate(rate) && <p className="text-xs text-muted-foreground">{t.unavailable}</p>}
  </div>;
}
export function EstimateSummary({ rates }: { rates: ScrapRate[] }) {
  const { quantities, reset, language, t } = useScrapExperience();
  const ref = useRef<HTMLDivElement>(null);
  const selected = cartLines(rates, quantities);
  const invalid = rates.some(r => parseQuantity(quantities[r.id] ?? '', r.unit) === null);
  const visible = selected.length > 0 || invalid;
  const pickupState = {
    quoteItems: selected.map(({ id, material, grade, quantity, unit }) => ({
      rateId: id, material, grade: grade ?? '', quantity, unit,
    })),
  };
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
      <div className="min-w-0"><p className="text-xs text-muted-foreground">{t.cart} · {selected.length}</p><p className="text-[10px] text-muted-foreground">{t.estimate}</p><output data-cart-total aria-live="polite" aria-atomic="true" className="text-xl md:text-2xl font-bold text-foreground">{invalid ? '—' : selected.some(r => canEstimateRate(r)) ? selectionTotal(rates, quantities).toLocaleString('en-IN', { style: 'currency', currency: 'INR' }) : t.quoteRequired}</output></div>
      <div className="flex shrink-0 gap-2">
        <Button variant="outline" size="icon" className="h-11 w-11" onClick={reset} aria-label={t.reset}><RotateCcw className="h-4 w-4" /></Button>
        {invalid ? <Button className="min-h-11 h-auto py-2 whitespace-normal" disabled>{t.heroSell}</Button>
          : <Button asChild className="min-h-11 h-auto py-2 whitespace-normal"><Link to="/booking" state={pickupState}>{t.heroSell}</Link></Button>}
      </div>
    </div>
    <p className="mt-2 text-[10px] md:text-xs text-muted-foreground">{selected.some(r => !canEstimateRate(r)) ? t.pricedOnly : t.disclaimer}</p>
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
  const { language } = useScrapExperience();
  return <PostalPinEnquiry language={language} />;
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
