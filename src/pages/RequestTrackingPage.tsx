import { useSiteLanguage } from '../lib/siteLanguage';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ReferenceTrackingVerification from '@/components/business/ReferenceTrackingVerification';
import { requestCopy, requestLanguageNames, requestLocale } from '@/lib/requestCopy';
import { isRequestLanguage, requestLanguagePreference, trackServiceRequest, trackingAccessFromHash, validTrackingAccess, type RequestLanguage, type RequestStatus, type TrackedServiceRequest } from '@/lib/serviceRequests';

export default function RequestTrackingPage() {
  const { hash, search } = useLocation();
  const navigate = useNavigate();
  const access = trackingAccessFromHash(hash);
  const [reference, setReference] = useState(access.reference);
  const [secret, setSecret] = useState(access.secret);
  const siteLanguage = useSiteLanguage();
  const [language, setLanguage] = useState<RequestLanguage>(() => requestLanguagePreference(new URLSearchParams(hash.replace(/^#/, '')).get('language') || new URLSearchParams(search).get('language')));
  const [mode, setMode] = useState<'private' | 'code'>(() => new URLSearchParams(search).get('method') === 'code' && !access.secret ? 'code' : 'private');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const generation = useRef(0);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<TrackedServiceRequest | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(()=>{if(siteLanguage.shared && !busy) setLanguage(siteLanguage.language);},[siteLanguage.language,siteLanguage.shared,busy]);
  const copy = requestCopy[language];
  useEffect(() => {
    generation.current += 1; pending.current = false; setBusy(false);
    const next = trackingAccessFromHash(hash); setReference(next.reference); setSecret(next.secret); setResult(null); setFailed(false);
    setMode(new URLSearchParams(search).get('method') === 'code' && !next.secret ? 'code' : 'private');
    const nextLanguage = new URLSearchParams(hash.replace(/^#/, '')).get('language') || new URLSearchParams(search).get('language');
    if (isRequestLanguage(nextLanguage)) setLanguage(nextLanguage);
    return () => { generation.current += 1; };
  }, [hash, search]);
  useEffect(() => { if (result) heading.current?.focus(); }, [result]);
  const formatDate = (value: string) => new Intl.DateTimeFormat(requestLocale[language], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(value));
  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    setFailed(false); setResult(null);
    const normalizedReference = reference.trim().toUpperCase();
    const normalizedSecret = secret.trim();
    if (!validTrackingAccess(normalizedReference, normalizedSecret)) { setFailed(true); return; }
    const current = ++generation.current;
    pending.current = true; setBusy(true);
    try { const tracked = await trackServiceRequest(normalizedReference, normalizedSecret); if (current === generation.current) setResult(tracked); }
    catch { if (current === generation.current) setFailed(true); }
    finally { if (current === generation.current) { pending.current = false; setBusy(false); } }
  }
  function hide() { generation.current += 1; pending.current = false; setBusy(false); setResult(null); setReference(''); setSecret(''); setFailed(false); setMode('private'); navigate('/track-request', { replace: true }); }
  function selectMode(value: 'private' | 'code') { generation.current += 1; pending.current = false; setBusy(false); setResult(null); setFailed(false); setMode(value); }
  function money(amount: number, currency: string) {
    try { return new Intl.NumberFormat(requestLocale[language], { style: 'currency', currency }).format(amount); }
    catch { return `${amount} ${currency}`; }
  }
  return <div className="min-h-screen bg-background" lang={language}>
    <header className="quiet-public-header border-b"><div className="container max-w-4xl mx-auto px-5 py-4 flex justify-between items-center gap-4"><Link to="/" aria-label={`KN TRADERS — ${copy.home}`}><BrandMark className="kn-brand-header" /></Link><Link to="/" className="inline-flex items-center gap-2 text-sm min-h-11"><ArrowLeft aria-hidden size={17} />{copy.home}</Link></div></header>
    <main className="container max-w-4xl mx-auto px-5 py-10 md:py-16 space-y-8">
      <div className="flex flex-wrap justify-between items-start gap-5"><div><h1 className="text-3xl font-semibold flex items-center gap-3"><LockKeyhole aria-hidden className="text-primary shrink-0" />{copy.trackingTitle}</h1><p className="mt-3 text-muted-foreground">{mode === 'code' ? copy.trackingOtp.intro : copy.trackingIntro}</p></div>{!siteLanguage.shared && <div className="space-y-1"><Label htmlFor="request-tracking-language">{copy.language}</Label><select id="request-tracking-language" className="block border rounded-md bg-background p-2 min-h-11" value={language} disabled={busy} onChange={event => setLanguage(event.target.value as RequestLanguage)}>{Object.entries(requestLanguageNames).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></div>}</div>
      <div role="group" aria-label={copy.trackingOtp.methodLegend} className="flex flex-wrap gap-3"><Button type="button" variant={mode === 'private' ? 'default' : 'outline'} aria-pressed={mode === 'private'} onClick={() => selectMode('private')}>{copy.trackingOtp.privateMethod}</Button><Button type="button" variant={mode === 'code' ? 'default' : 'outline'} aria-pressed={mode === 'code'} onClick={() => selectMode('code')}>{copy.trackingOtp.codeMethod}</Button></div>
      {mode === 'private' ? <form onSubmit={event => void check(event)} noValidate method="post" className="rounded-xl border p-5 md:p-7 space-y-5" aria-busy={busy}>
        <fieldset disabled={busy} className="grid sm:grid-cols-2 gap-5"><div className="space-y-2"><Label htmlFor="request-tracking-reference">{copy.reference}</Label><Input id="request-tracking-reference" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={23} required value={reference} onChange={event => { setReference(event.target.value.toUpperCase()); setResult(null); }} /></div><div className="space-y-2"><Label htmlFor="request-tracking-key">{copy.privateKey}</Label><Input id="request-tracking-key" type="password" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={64} required value={secret} onChange={event => { setSecret(event.target.value); setResult(null); }} /></div><div className="sm:col-span-2 flex flex-wrap gap-3"><Button type="submit" disabled={busy} className="min-h-12">{busy ? copy.checking : copy.check}</Button><Button type="button" variant="outline" onClick={hide}>{copy.hide}</Button></div></fieldset>
        <p className="text-xs text-muted-foreground">{copy.trackingPrivacy}</p>{failed && <p role="alert" className="text-sm text-destructive">{copy.trackingFailed}</p>}
      </form> : <ReferenceTrackingVerification key={`${hash}-${search}`} language={language} initialReference={reference} onVerified={tracked => { setReference(tracked.reference); setResult(tracked); }} onClear={() => setResult(null)} />}
      {result && <section aria-labelledby="tracked-request-title" className="space-y-7"><div className="rounded-xl border bg-accent/20 p-5 md:p-7 space-y-5"><h2 id="tracked-request-title" ref={heading} tabIndex={-1} className="text-xl font-semibold focus:outline-none">{copy.currentStatus}: {copy.statuses[result.status]}</h2><dl className="grid sm:grid-cols-2 gap-4 text-sm break-words"><div><dt className="text-muted-foreground">{copy.reference}</dt><dd className="font-mono font-medium">{result.reference}</dd></div><div><dt className="text-muted-foreground">{copy.service}</dt><dd>{copy.services[result.service]}</dd></div><div><dt className="text-muted-foreground">{copy.receivedOn}</dt><dd><time dateTime={result.createdAt}>{formatDate(result.createdAt)}</time></dd></div><div><dt className="text-muted-foreground">{copy.updated}</dt><dd><time dateTime={result.updatedAt}>{formatDate(result.updatedAt)}</time></dd></div></dl></div>
        {result.history.length > 0 && <div><h2 className="text-xl font-semibold mb-4">{copy.history}</h2><ol className="space-y-4">{result.history.map((item, index) => <li key={`${item.created_at}-${index}`} className="border-l-2 border-primary/30 pl-4"><p className="font-medium">{Object.prototype.hasOwnProperty.call(copy.statuses, item.event) ? copy.statuses[item.event as RequestStatus] : copy.update}</p>{item.public_message && <p className="text-sm whitespace-pre-wrap break-words mt-1">{item.public_message}</p>}<time className="block text-xs text-muted-foreground mt-2" dateTime={item.created_at}>{formatDate(item.created_at)}</time></li>)}</ol></div>}
        <div><h2 className="text-xl font-semibold mb-4">{copy.quotes}</h2>{result.quotes.length ? <div className="space-y-4">{result.quotes.map(quote => <article key={quote.revision} className="rounded-xl border p-5 space-y-3"><h3 className="font-semibold">{copy.revision} {quote.revision}</h3>{quote.amount !== null && <p><span className="text-sm text-muted-foreground">{copy.amount}: </span><strong>{money(quote.amount, quote.currency)}</strong></p>}<p className="whitespace-pre-wrap break-words text-sm">{quote.text}</p><time className="text-xs text-muted-foreground block" dateTime={quote.created_at}>{formatDate(quote.created_at)}</time></article>)}</div> : <p className="text-sm text-muted-foreground">{copy.noQuotes}</p>}</div>
      {mode === 'code' && <Button type="button" variant="outline" onClick={hide}>{copy.hide}</Button>}</section>}
      <div className="flex flex-wrap gap-5 text-sm"><Link className="underline underline-offset-4" to={`/enquiry?language=${language}`}>{copy.another}</Link><Link className="underline underline-offset-4" to="/privacy">{copy.privacy}</Link></div>
    </main>
  </div>;
}

