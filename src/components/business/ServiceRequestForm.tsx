import { useSiteLanguage } from '../../lib/siteLanguage';
import EnquiryDraftAssistant from './EnquiryDraftAssistant';
import { fillEmptyDetails } from '@/lib/enquiryDrafts';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, Download, LockKeyhole, Printer, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import RequestAttachments from './RequestAttachments';
import BrandMark from '@/components/BrandMark';
import PickupDetails, { PickupSummary } from './PickupDetails';
import { emptyPickupPreferences, pickupChoiceValues, pickupCopy, pickupRequirement, pickupSlotAvailable, type PickupPreferences } from '@/lib/pickupPreferences';
import { businessDetails, indiaDateKey } from '@/lib/businessDetails';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { requestCopy, requestLanguageNames, requestLocale, type RequestCopy } from '@/lib/requestCopy';
import { announceStoredRequest, canonicalRequestFingerprint, clearPendingRequestAttempt, createRequestIdentity, pendingRequestMaxAge, readPendingRequestAttempt, rememberPendingRequestAttempt, rememberRequestLanguagePreference, requestFingerprintHash, requestServices, serviceRequestsEnabled, submitServiceRequest, trackingPath,
  type RequestIdentity, type RequestLanguage, type RequestReceipt, type RequestService } from '@/lib/serviceRequests';

type TextCopyKey = { [K in keyof RequestCopy]: RequestCopy[K] extends string ? K : never }[keyof RequestCopy];
interface DetailField { key: string; label: TextCopyKey; min?: number; max: number; required?: boolean; kind?: 'textarea' | 'date' | 'purpose' | 'requestedService' | 'timezone' }
const shared: DetailField[] = [{ key: 'requirement', label: 'requirement', required: true, min: 10, max: 4000, kind: 'textarea' }, { key: 'company', label: 'company', max: 160 }];
const location: DetailField = { key: 'location', label: 'location', required: true, min: 2, max: 300 };
const quantity: DetailField = { key: 'quantity', label: 'quantity', max: 120 };
const date: DetailField = { key: 'date', label: 'date', max: 10, kind: 'date' };
const serviceFields: Record<RequestService, DetailField[]> = {
  CONTACT: [],
  SCRAP_QUOTE: [location, { key: 'material', label: 'material', required: true, min: 2, max: 1000, kind: 'textarea' }, quantity],
  PICKUP: [{ key: 'material', label: 'material', required: true, min: 2, max: 1000, kind: 'textarea' }, quantity, date, location],
  BULK: [location, { key: 'inventory', label: 'inventory', required: true, min: 10, max: 3000, kind: 'textarea' }, { key: 'grades', label: 'grades', required: true, min: 2, max: 1000 }, { key: 'siteAccess', label: 'siteAccess', required: true, min: 2, max: 1000 }, { ...quantity, required: true, min: 2 }, date],
  LOGISTICS: [{ key: 'origin', label: 'origin', required: true, min: 2, max: 300 }, { key: 'destination', label: 'destination', required: true, min: 2, max: 300 }, quantity, date],
  PROPERTY: [{ key: 'purpose', label: 'purpose', required: true, max: 4, kind: 'purpose' }, location, { key: 'budget', label: 'budget', max: 120 }, date],
  INTERNATIONAL: [{ key: 'requestedService', label: 'requestedService', required: true, max: 9, kind: 'requestedService' }, { key: 'country', label: 'country', required: true, min: 2, max: 120 }, { key: 'destination', label: 'destination', max: 300 }, { key: 'timezone', label: 'timezone', max: 100, kind: 'timezone' }, { key: 'material', label: 'material', max: 1000, kind: 'textarea' }, quantity],
};
function fieldsFor(service: RequestService, purpose?: string): DetailField[] {
  const fields = [...serviceFields[service], ...shared.map(field => service === 'LOGISTICS' && field.key === 'requirement' ? { ...field, label: 'cargo' as const } : field)];
  if (service !== 'PROPERTY' || !purpose) return fields;
  const offering = purpose === 'SELL' || purpose === 'LET';
  return fields.map(field => ({ ...field, label: field.key === 'location' ? offering ? 'propertyLocation' : 'preferredLocation'
    : field.key === 'budget' ? offering ? 'askingPrice' : 'propertyBudget'
      : field.key === 'requirement' ? offering ? 'propertyDescription' : 'propertyRequirements' : field.label }));
}
function initialValues(service: RequestService, values: Record<string, string>) {
  const details = Object.fromEntries(fieldsFor(service).filter(field => typeof values[field.key] === 'string').map(field => [field.key, values[field.key].slice(0, field.max)]));
  if (service === 'INTERNATIONAL' && !Object.prototype.hasOwnProperty.call(values, 'timezone')) details.timezone = browserTimeZone();
  return details;
}
function validTimeZone(value: string) { try { new Intl.DateTimeFormat('en', { timeZone: value }).format(); return true; } catch { return false; } }
function browserTimeZone() { try { const zone = Intl.DateTimeFormat().resolvedOptions().timeZone; return zone && validTimeZone(zone) ? zone : ''; } catch { return ''; } }

/** Localized, fail-closed widget. No request can be sent without its current token. */
export function ServiceRequestVerification({ language, onToken, action = 'service_request' }: { language: RequestLanguage; onToken: (token: string) => void; action?: 'service_request' | 'request_tracking' }) {
  const node = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken); callback.current = onToken;
  const [failed, setFailed] = useState(false);
  const [expired, setExpired] = useState(false);
  const copy = requestCopy[language];
  useEffect(() => {
    let widget: string | undefined;
    let cancelled = false;
    callback.current('');
    const fail = () => { if (!cancelled) { callback.current(''); setFailed(true); } };
    const render = () => {
      if (cancelled || widget !== undefined || !node.current || !window.turnstile) return;
      try {
        widget = window.turnstile.render(node.current, { sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY, action, size: 'flexible', language: language === 'ml' ? 'auto' : language,
          callback: (token: string) => { if (!cancelled) { setFailed(false); setExpired(false); callback.current(token); } },
          'expired-callback': () => { if (!cancelled) { setExpired(true); callback.current(''); } }, 'error-callback': fail });
      } catch { fail(); }
    };
    let script = document.querySelector<HTMLScriptElement>('script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]');
    if (script?.dataset.serviceRequestFailed === 'true' && !window.turnstile) { script.remove(); script = null; }
    if (!script) { script = document.createElement('script'); script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; script.async = true; script.dataset.serviceRequestVerification = 'true'; document.head.appendChild(script); }
    const scriptFailed = () => { if (script) script.dataset.serviceRequestFailed = 'true'; fail(); };
    script.addEventListener('load', render); script.addEventListener('error', scriptFailed); render();
    const timer = window.setTimeout(() => { if (widget === undefined) fail(); }, 15000);
    return () => { cancelled = true; window.clearTimeout(timer); script?.removeEventListener('load', render); script?.removeEventListener('error', scriptFailed); if (widget !== undefined) window.turnstile?.remove(widget); };
  }, [language, action]);
  return <div className="space-y-2"><div ref={node} />{failed && <p role="alert" className="text-sm text-destructive">{copy.verificationFailed}</p>}{expired && !failed && <p role="status" className="text-sm text-muted-foreground">{copy.retry}</p>}</div>;
}

export interface ServiceRequestFormProps {
  service?: RequestService; initialDetails?: Record<string, string>; initialLanguage?: RequestLanguage;
  catalogItems?: { rateId: string; quantity: string }[];
  allowServiceChange?: boolean; onLanguageChange?: (language: RequestLanguage) => void; headingAs?: 'h1' | 'h2';
}
export default function ServiceRequestForm({ service: initialService = 'CONTACT', initialDetails = {}, catalogItems, initialLanguage = 'en', allowServiceChange = true, onLanguageChange, headingAs: Heading = 'h2' }: ServiceRequestFormProps) {
  const siteLanguage = useSiteLanguage();
  const id = useId();
  const [service, setService] = useState(initialService);
  const [language, setLanguage] = useState<RequestLanguage>(siteLanguage.shared ? siteLanguage.language : initialLanguage);
  const [details, setDetails] = useState<Record<string, string>>(() => initialValues(initialService, initialDetails));
  const [pickupPreferences, setPickupPreferences] = useState<PickupPreferences>({ ...emptyPickupPreferences });
  const [receiptSummary, setReceiptSummary] = useState<{ label: string; value: string }[]>([]);
  const [contact, setContact] = useState({ name: '', phone: '', email: '' });
  const [consent, setConsent] = useState(false);
  const [token, setToken] = useState('');
  const [verificationKey, setVerificationKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const attempt = useRef<{ fingerprint: string; identity: RequestIdentity; language: RequestLanguage; createdAt: number } | null>(null);
  const [errors, setErrors] = useState<Record<string, TextCopyKey>>({});
  const [message, setMessage] = useState<TextCopyKey | ''>('');
  const [receipt, setReceipt] = useState<RequestReceipt | null>(null);
  const [receiptMessage, setReceiptMessage] = useState<TextCopyKey | ''>('');
  const receiptHeading = useRef<HTMLHeadingElement>(null);
  const alert = useRef<HTMLDivElement>(null);
  useEffect(() => { if (siteLanguage.shared && !busy && language !== siteLanguage.language) { setLanguage(siteLanguage.language); setToken(''); onLanguageChange?.(siteLanguage.language); } }, [siteLanguage.language, siteLanguage.shared, busy, language, onLanguageChange]);
  const copy = requestCopy[language];
  const fields = fieldsFor(service, details.purpose);
  const fixedPickup = !allowServiceChange && service === 'PICKUP';
  const pickup = service === 'PICKUP';
  const pickupText = pickupCopy[language];
  const pickupRows = [
    { label: copy.name, value: contact.name.trim() },
    { label: copy.phone, value: contact.phone.trim() },
    { label: copy.email, value: contact.email.trim() },
    { label: copy.material, value: details.material || '' },
    { label: copy.quantity, value: details.quantity || '' },
    { label: copy.location, value: details.location || '' },
    { label: pickupText.pincode, value: pickupPreferences.pincode },
    { label: pickupText.date, value: details.date || '' },
    { label: pickupText.timeSlot, value: pickupPreferences.timeSlot },
    ...Object.keys(pickupChoiceValues).map(key => {
      const choice = key as keyof typeof pickupChoiceValues;
      const index = (pickupChoiceValues[choice] as readonly string[]).indexOf(pickupPreferences[choice]);
      return { label: pickupText[choice], value: pickupText.choices[choice][index] || '' };
    }),
    { label: pickupText.company, value: details.company || '' },
    { label: pickupText.notes, value: details.requirement || '' },
  ];
  const enabled = serviceRequestsEnabled();
  const { features, isLoading: settingsLoading } = useSiteSettings();
  const pickupOpen = !settingsLoading && features.bookingsOpen;
  const pickupBlocked = service === 'PICKUP' && !pickupOpen;
  useEffect(() => { if (receipt) receiptHeading.current?.focus(); }, [receipt]);
  useEffect(() => { if (message) alert.current?.focus(); }, [message]);
  function selectLanguage(value: RequestLanguage) { setLanguage(value); setToken(''); rememberRequestLanguagePreference(value); onLanguageChange?.(value); }
  function selectService(value: RequestService) { setService(value); setErrors({}); setMessage(''); setConsent(false); if (value === 'INTERNATIONAL') setDetails(current => Object.prototype.hasOwnProperty.call(current, 'timezone') ? current : { ...current, timezone: browserTimeZone() }); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || !enabled || pickupBlocked || !token) return;
    const invalid: Record<string, TextCopyKey> = {};
    const cleanContact = { name: contact.name.trim(), phone: contact.phone.trim(), email: contact.email.trim() };
    if (cleanContact.name.length < 2 || cleanContact.name.length > 100) invalid.name = 'invalid';
    if (!/^[+\d\s().-]+$/.test(cleanContact.phone) || cleanContact.phone.replace(/\D/g, '').length < 7 || cleanContact.phone.replace(/\D/g, '').length > 15) invalid.phone = 'invalidPhone';
    if (cleanContact.email && (cleanContact.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact.email))) invalid.email = 'invalidEmail';
    const cleanDetails: Record<string, string> = {};
    for (const field of fields) {
      const value = (details[field.key] || '').trim();
      if (pickup && field.key === 'requirement') continue;
      if (field.required && value.length < (field.min || 1) || value.length > field.max) invalid[field.key] = 'invalid';
      if (field.kind === 'purpose' && !['BUY', 'SELL', 'RENT', 'LET'].includes(value)) invalid[field.key] = 'invalid';
      if (field.kind === 'requestedService' && !['SCRAP', 'LOGISTICS', 'PROPERTY', 'OTHER'].includes(value)) invalid[field.key] = 'invalid';
      if (field.kind === 'timezone' && value && !validTimeZone(value)) invalid[field.key] = 'invalidTimeZone';
      if (field.kind === 'date' && value && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value || value < indiaDateKey())) invalid[field.key] = 'invalidDate';
      if (value) cleanDetails[field.key] = value;
    }
    if (pickup) {
      if (!details.quantity?.trim()) invalid.quantity = 'invalid';
      if (!details.date || !pickupSlotAvailable(details.date, pickupPreferences.timeSlot)) invalid.timeSlot = 'invalidDate';
      if (!details.date) invalid.date = 'invalidDate';
      if (!/^[1-9]\d{5}$/.test(pickupPreferences.pincode)) invalid.pincode = 'invalid';
      for (const key of Object.keys(pickupChoiceValues) as (keyof typeof pickupChoiceValues)[]) {
        if (!(pickupChoiceValues[key] as readonly string[]).includes(pickupPreferences[key])) invalid[key] = 'invalid';
      }
      if (pickupPreferences.contactMethod === 'email' && !cleanContact.email) invalid.email = 'invalidEmail';
      if ((details.requirement || '').length > 2500) invalid.requirement = 'invalid';
      cleanDetails.pincode = pickupPreferences.pincode;
      // A stable language keeps idempotent retries unchanged when only the UI language changes.
      cleanDetails.requirement = pickupRequirement(pickupPreferences, details.requirement || '', 'en');
    }
    if (['PICKUP', 'SCRAP_QUOTE', 'BULK'].includes(service) && catalogItems?.length) {
      if (catalogItems.length > 100 || catalogItems.some(item => !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(item.rateId)
        || typeof item.quantity !== 'string' || !/^\d+(?:\.\d+)?$/.test(item.quantity) || !Number.isFinite(Number(item.quantity)) || Number(item.quantity) <= 0)) invalid.catalogItems = 'invalid';
      else cleanDetails.catalogItems = JSON.stringify(catalogItems.map(({ rateId, quantity }) => ({ rateId, quantity })));
    }
    if (!consent) invalid.consent = 'invalid';
    setErrors(invalid);
    if (Object.keys(invalid).length) { setMessage('invalid'); event.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); return; }
    pending.current = true; setBusy(true); setMessage('');
    try {
      const fingerprint = canonicalRequestFingerprint({ service, ...cleanContact, details: cleanDetails });
      let now = Date.now();
      if (attempt.current?.fingerprint !== fingerprint || now - attempt.current.createdAt >= pendingRequestMaxAge || attempt.current.createdAt > now) {
        const fingerprintHash = await requestFingerprintHash(fingerprint);
        now = Date.now();
        const saved = fingerprintHash ? readPendingRequestAttempt(now) : null;
        if (saved?.fingerprintHash === fingerprintHash) attempt.current = { fingerprint, identity: { requestId: saved.requestId, receiptSecret: saved.receiptSecret }, language: saved.language, createdAt: saved.createdAt };
        else {
          const identity = createRequestIdentity();
          attempt.current = { fingerprint, identity, language, createdAt: now };
          if (fingerprintHash) rememberPendingRequestAttempt({ ...identity, language, createdAt: now, fingerprintHash }, now);
          else clearPendingRequestAttempt();
        }
      }
      const current = attempt.current;
      const stored = await submitServiceRequest({ ...current.identity, service, language: current.language, name: cleanContact.name, phone: cleanContact.phone,
        ...(cleanContact.email ? { email: cleanContact.email } : {}), details: cleanDetails, consent: true, turnstileToken: token });
      setReceiptSummary(pickup ? pickupRows.map(row => ({ ...row })) : []);
      setReceipt({ ...stored, secret: current.identity.receiptSecret, service, language: current.language });
      clearPendingRequestAttempt(stored.requestId);
      announceStoredRequest(service, current.language, stored.requestId);
    } catch (error) { setMessage(error instanceof Error && error.message === 'pickup_closed' ? 'pickupPaused' : error instanceof Error && error.message === 'secure_browser_required' ? 'secureBrowser' : 'unconfirmed'); }
    finally { pending.current = false; setBusy(false); setToken(''); setVerificationKey(value => value + 1); }
  }
  const errorFor = (key: string) => errors[key] && <p id={`${id}-${key}-error`} className="text-sm text-destructive">{copy[errors[key]]}</p>;
  const ariaError = (key: string) => ({ 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `${id}-${key}-error` : undefined });
  function downloadReceipt() {
    if (!receipt) return;
    try {
      const url = new URL(trackingPath({ ...receipt, language }), window.location.origin).href;
      const text = [`KN TRADERS — ${copy.receiptTitle}`, `${copy.reference}: ${receipt.reference}`, `${copy.service}: ${copy.services[receipt.service]}`, `${copy.receivedOn}: ${receipt.createdAt}`, '', ...receiptSummary.filter(row => row.value).map(row => `${row.label}: ${row.value}`), '', copy.receiptDisclaimer, '', `${copy.privateKey}: ${receipt.secret}`, `${copy.privateLink}: ${url}`, '', copy.privateWarning, businessDetails.telephone, 'https://kntraders.com'].join('\n');
      const objectURL = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a'); link.href = objectURL; link.download = `kn-traders-${receipt.reference}.txt`; link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
    } catch { setReceiptMessage('downloadFailed'); }
  }
  async function copyTrackingLink() {
    if (!receipt) return;
    try { await navigator.clipboard.writeText(new URL(trackingPath({ ...receipt, language }), window.location.origin).href); setReceiptMessage('copied'); }
    catch { setReceiptMessage('copyFailed'); }
  }
  function startAnother() { setPickupPreferences({ ...emptyPickupPreferences }); setReceiptSummary([]); setReceipt(null); setReceiptMessage(''); setContact({ name: '', phone: '', email: '' }); setDetails({}); setConsent(false); setMessage(''); setErrors({}); attempt.current = null; }
  return <section lang={language} className="space-y-6 min-w-0" data-pickup-form={fixedPickup || undefined} aria-labelledby={`${id}-title`}>
    <div className="request-form-heading flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><Heading id={`${id}-title`} className="text-2xl md:text-3xl font-semibold">{receipt ? copy.received : fixedPickup ? copy.pickupTitle : copy.formTitle}</Heading><p className="text-muted-foreground mt-2">{receipt ? copy.saveReceipt : fixedPickup ? copy.pickupIntro : copy.intro}</p></div>
      {!siteLanguage.shared && <div className="space-y-1"><Label htmlFor={`${id}-language`}>{copy.language}</Label><select id={`${id}-language`} value={language} disabled={busy} onChange={event => selectLanguage(event.target.value as RequestLanguage)} className="block rounded-md border bg-background p-2 min-h-11">{Object.entries(requestLanguageNames).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></div>}</div>
    {receipt ? <div data-pickup-receipt={pickup || undefined} className="rounded-xl border border-primary/30 bg-accent/20 p-5 md:p-7 space-y-5">
      {pickup && <div className="flex flex-wrap items-center justify-between gap-4"><BrandMark className="kn-brand-header" /><p className="text-xs text-muted-foreground">{businessDetails.location}</p></div>}
      <h2 ref={receiptHeading} tabIndex={-1} className="text-xl font-semibold flex items-center gap-2 focus:outline-none"><CheckCircle2 aria-hidden className="text-primary shrink-0" />{pickup ? pickupText.receipt : copy.receiptTitle}</h2>
      <dl className="space-y-3 break-words"><div><dt className="text-sm text-muted-foreground">{copy.reference}</dt><dd className="font-mono font-semibold">{receipt.reference}</dd></div><div><dt className="text-sm text-muted-foreground">{copy.service}</dt><dd>{copy.services[receipt.service]}</dd></div><div><dt className="text-sm text-muted-foreground">{copy.receivedOn}</dt><dd><time dateTime={receipt.createdAt}>{new Intl.DateTimeFormat(requestLocale[language], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(receipt.createdAt))}</time></dd></div></dl>
      {pickup && <><PickupSummary rows={receiptSummary} title={pickupText.summary} /><div className="rounded-lg border p-4"><h3 className="font-semibold mb-2">{pickupText.next}</h3><p className="text-sm">{pickupText.nextText}</p></div></>}
      <p className="text-sm">{copy.receiptDisclaimer}</p><p className="text-sm text-muted-foreground">{copy.keepPrivate}</p>
      <div className="flex flex-wrap gap-3" data-receipt-actions>{pickup && <Button type="button" variant="outline" onClick={() => window.print()}><Printer aria-hidden className="h-4 w-4" />{pickupText.print}</Button>}<Button type="button" onClick={downloadReceipt}><Download aria-hidden className="h-4 w-4" />{copy.download}</Button><Button type="button" variant="outline" onClick={() => void copyTrackingLink()}><Copy aria-hidden className="h-4 w-4" />{copy.copyLink}</Button><Button asChild variant="outline"><Link to={trackingPath({ ...receipt, language })}>{copy.track}</Link></Button></div>
      {receiptMessage && <p role="status" className="text-sm">{copy[receiptMessage]}</p>}
      {['PICKUP', 'SCRAP_QUOTE', 'BULK'].includes(receipt.service) && <div data-receipt-attachments><RequestAttachments reference={receipt.reference} secret={receipt.secret} language={language} /></div>}
      <p className="text-xs text-muted-foreground flex gap-2"><LockKeyhole aria-hidden className="h-4 w-4 shrink-0" />{copy.privateWarning}</p><Button type="button" variant="ghost" onClick={startAnother}>{copy.another}</Button>
    </div> : fixedPickup && (!enabled || pickupBlocked) ? <><div role="status" className="rounded-lg border p-5 space-y-3">
      <p>{!enabled ? copy.unavailable : settingsLoading ? copy.pickupLoading : copy.pickupPaused}</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild><a href={businessDetails.whatsapp}>WhatsApp</a></Button>
        <Button asChild variant="outline"><a href={`tel:${businessDetails.telephone}`}>{copy.call}</a></Button>
        <Button asChild variant="outline"><a href={`mailto:${businessDetails.email}`}>{copy.emailTeam}</a></Button>
      </div>
      {!settingsLoading && details.material && <p className="whitespace-pre-wrap break-words text-sm"><strong>{copy.material}:</strong> {details.material}</p>}
    </div>
      {!enabled && !pickupBlocked && <ManualMessage editable language={language} draft={[
        'KN TRADERS — ' + copy.services.PICKUP,
        ...[copy.material, copy.quantity, copy.location, pickupText.pincode, pickupText.date, pickupText.timeSlot, pickupText.notes].map(label =>
          label + ': ' + (pickupRows.find(row => row.label === label)?.value || ''))
      ].join('\n')} />}
    </> : <form onSubmit={event => void submit(event)} noValidate className="space-y-6" aria-busy={busy}>
      {!enabled && <div role="status" className="rounded-lg border p-4 text-sm space-y-3"><p>{copy.unavailable}</p><div className="flex flex-wrap gap-4"><a className="underline" href={`tel:${businessDetails.telephone}`}>{copy.call}</a><a className="underline" href={`mailto:${businessDetails.email}`}>{copy.emailTeam}</a></div></div>}
      {enabled && pickupBlocked && <p role="status" className="rounded-lg border p-4 text-sm">{settingsLoading ? copy.pickupLoading : copy.pickupPaused}</p>}
      <p className="text-xs text-muted-foreground">{copy.requiredHint}</p>
      <fieldset disabled={busy} className="space-y-6 min-w-0">
        {!fixedPickup && <div className="space-y-2"><Label htmlFor={`${id}-service`}>{copy.service}</Label><select id={`${id}-service`} value={service} disabled={!allowServiceChange} onChange={event => selectService(event.target.value as RequestService)} className="w-full border rounded-md bg-background p-3 min-h-11">{requestServices.filter(value => value !== 'SCRAP_QUOTE' || value === service).map(value => <option key={value} value={value}>{copy.services[value]}</option>)}</select></div>}
        <EnquiryDraftAssistant key={service} service={service} language={language} onApply={draft => setDetails(current => fillEmptyDetails(current, initialValues(service, draft)))} />
        {pickup ? <PickupDetails id={id} language={language} details={details} preferences={pickupPreferences} errors={errors} onDetails={(key, value) => setDetails(current => ({ ...current, [key]: value }))} onPreference={(key, value) => setPickupPreferences(current => ({ ...current, [key]: value }))} /> : <fieldset className="grid sm:grid-cols-2 gap-5 min-w-0"><legend className="text-lg font-semibold mb-4">{copy.detailsTitle}</legend>
          {fields.map(field => <div key={field.key} className={`space-y-2 min-w-0 ${field.kind === 'textarea' || (fixedPickup && field.key === 'location') ? 'sm:col-span-2' : ''}`}><Label htmlFor={`${id}-${field.key}`}>{copy[field.label]}{field.required ? ' *' : !['company', 'date', 'budget', 'timezone'].includes(field.key) ? ` (${copy.optional})` : ''}</Label>
            {field.kind === 'purpose' || field.kind === 'requestedService' ? <select id={`${id}-${field.key}`} required value={details[field.key] || ''} onChange={event => setDetails(value => ({ ...value, [field.key]: event.target.value }))} className="w-full border rounded-md bg-background p-3 min-h-11" {...ariaError(field.key)}><option value="">{copy.choose}</option>{Object.entries(field.kind === 'purpose' ? copy.purposes : copy.internationalServices).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
              : field.kind === 'textarea' ? <Textarea id={`${id}-${field.key}`} required={field.required} minLength={field.min} maxLength={field.max} rows={field.key === 'requirement' ? 4 : 3} value={details[field.key] || ''} onChange={event => setDetails(value => ({ ...value, [field.key]: event.target.value }))} {...ariaError(field.key)} />
                : <Input id={`${id}-${field.key}`} type={field.kind === 'date' ? 'date' : 'text'} min={field.kind === 'date' ? indiaDateKey() : undefined} required={field.required} minLength={field.min} maxLength={field.max} value={details[field.key] || ''} onChange={event => setDetails(value => ({ ...value, [field.key]: event.target.value }))} {...ariaError(field.key)} />}
            {field.kind === 'timezone' && <p className="text-xs text-muted-foreground">{copy.timezoneHint}</p>}{errorFor(field.key)}</div>)}
        </fieldset>}
        <fieldset className="grid sm:grid-cols-2 gap-5 min-w-0"><legend className="text-lg font-semibold mb-4">{pickup ? pickupText.contactSection : copy.contactDetails}</legend>
          {(['name', 'phone', 'email'] as const).map(key => <div key={key} className="space-y-2 min-w-0"><Label htmlFor={`${id}-${key}`}>{copy[key]}{key !== 'email' ? ' *' : ''}</Label><Input id={`${id}-${key}`} name={key} type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'} autoComplete={key === 'phone' ? 'tel' : key} required={key !== 'email'} maxLength={key === 'name' ? 100 : key === 'phone' ? 30 : 254} value={contact[key]} onChange={event => setContact(value => ({ ...value, [key]: event.target.value }))} {...ariaError(key)} />{errorFor(key)}{key === 'phone' && <p className="text-xs text-muted-foreground">{copy.phoneHint}</p>}</div>)}
        </fieldset>
        {pickup && <div className="rounded-lg border p-4 space-y-2"><PickupSummary rows={pickupRows} title={pickupText.review} /><p className="text-xs text-muted-foreground">{pickupText.editHint}</p></div>}
        <p className="text-xs text-muted-foreground">{['PICKUP', 'SCRAP_QUOTE', 'BULK'].includes(service) ? copy.attachmentsAfter : copy.files} {service !== 'CONTACT' && copy.estimate}</p>
        <div className="space-y-2"><label className="flex items-start gap-3 text-sm leading-relaxed"><input id={`${id}-consent`} type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-primary" checked={consent} required onChange={event => setConsent(event.target.checked)} {...ariaError('consent')} /><span>{copy.consent} <Link className="underline underline-offset-4" to="/privacy">{copy.privacy}</Link></span></label>{errorFor('consent')}</div>
        {enabled && !pickupBlocked && <fieldset className="space-y-3"><legend className="text-sm font-medium mb-2">{copy.verification}</legend><ServiceRequestVerification key={`${verificationKey}-${language}`} language={language} onToken={setToken} /><Button type="button" size="sm" variant="outline" onClick={() => { setToken(''); setVerificationKey(value => value + 1); }}>{copy.reloadVerification}</Button></fieldset>}
        {!enabled && !pickupBlocked && <ManualMessage language={language} key={service} draft={[
          'KN TRADERS — ' + copy.services[service],
          ...(pickup ? pickupRows : [
            ...fields.map(field => ({ label: copy[field.label], value: details[field.key] })),
            { label: copy.name, value: contact.name }, { label: copy.phone, value: contact.phone }, { label: copy.email, value: contact.email }
          ]).filter(row => row.value?.trim()).map(row => row.label + ': ' + row.value)
        ].join('\n')} />}
        <Button type="submit" disabled={!enabled || pickupBlocked || !token || busy} className="request-form-submit h-auto min-h-12 whitespace-normal"><Send aria-hidden className="h-4 w-4" />{busy ? copy.submitting : pickup ? pickupText.submit : copy.submit}</Button>
      </fieldset>
      {message && <div ref={alert} role="alert" tabIndex={-1} className="rounded-lg border border-destructive/30 p-4 space-y-2 text-sm focus:outline-none"><p>{copy[message]}</p>{message === 'unconfirmed' && <p>{copy.retry}</p>}</div>}
    </form>}
  </section>;
}


const manualCopy = {
  en: ['Prepare a message', 'Review and copy your details, then paste and send them in WhatsApp or email. This does not save an online request or confirm pickup.', 'Copy message', 'Copied. Paste and send in your chosen app.', 'Select the text and copy it manually.'],
  hi: ['संदेश तैयार करें', 'विवरण जाँचकर कॉपी करें और WhatsApp या ईमेल में पेस्ट करके भेजें। इससे ऑनलाइन अनुरोध दर्ज या पिकअप की पुष्टि नहीं होती।', 'संदेश कॉपी करें', 'कॉपी हो गया। अब पेस्ट करके भेजें।', 'टेक्स्ट चुनकर खुद कॉपी करें।'],
  ml: ['സന്ദേശം തയ്യാറാക്കുക', 'വിവരങ്ങൾ പരിശോധിച്ച് കോപ്പി ചെയ്യുക. WhatsApp അല്ലെങ്കിൽ ഇമെയിലിൽ പേസ്റ്റ് ചെയ്ത് അയയ്ക്കുക. ഇതിലൂടെ ഓൺലൈൻ അപേക്ഷ രജിസ്റ്റർ ചെയ്യുകയോ പിക്കപ്പ് സ്ഥിരീകരിക്കുകയോ ഇല്ല.', 'സന്ദേശം കോപ്പി ചെയ്യുക', 'കോപ്പി ചെയ്തു. ഇനി പേസ്റ്റ് ചെയ്ത് അയയ്ക്കുക.', 'ടെക്സ്റ്റ് തിരഞ്ഞെടുത്ത് കോപ്പി ചെയ്യുക.'],
};

function ManualMessage({ language, draft, editable = false }: { language: RequestLanguage; draft: string; editable?: boolean }) {
  const [title, help, action, done, failed] = manualCopy[language];
  const [edit, setEdit] = useState<{ source: string; text: string } | null>(null);
  const [feedback, setFeedback] = useState('');
  const text = edit?.source === draft ? edit.text : draft;
  useEffect(() => setFeedback(''), [draft]);
  const id = useId();
  return <section className="space-y-3 rounded-lg border p-4">
    <Label htmlFor={id}>{title}</Label>
    <p className="text-sm">{help}</p>
    <textarea id={id} readOnly={!editable} rows={9} className="w-full rounded-md border bg-background p-3 text-base" value={text}
      onChange={event => { setEdit({ source: draft, text: event.target.value }); setFeedback(''); }} />
    <div className="flex flex-wrap gap-3">
      <Button type="button" disabled={!text.trim()} onClick={async () => {
        try { await navigator.clipboard.writeText(text); setFeedback(done); }
        catch { setFeedback(failed); }
      }}>{action}</Button>
      <Button asChild variant="outline"><a href={businessDetails.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></Button>
      <Button asChild variant="outline"><a href={'mailto:' + businessDetails.email}>{requestCopy[language].emailTeam}</a></Button>
    </div>
    <p aria-live="polite" className="text-sm">{feedback}</p>
  </section>;
}
