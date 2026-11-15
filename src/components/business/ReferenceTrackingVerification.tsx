import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requestCopy } from '@/lib/requestCopy';
import { requestTrackingOtpEnabled, sendRequestTrackingCode, validRequestReference, verifyRequestTrackingCode, type RequestLanguage, type TrackedServiceRequest, type TrackingDelivery } from '@/lib/serviceRequests';
import { ServiceRequestVerification } from './ServiceRequestForm';

/** Codes and challenge IDs stay in component memory, never in URLs or browser storage. */
export default function ReferenceTrackingVerification({ language, initialReference = '', onVerified, onClear }: {
  language: RequestLanguage; initialReference?: string; onVerified: (request: TrackedServiceRequest) => void; onClear: () => void;
}) {
  const id = useId();
  const [reference, setReference] = useState(initialReference);
  const [method, setMethod] = useState<TrackingDelivery>('email');
  const [phase, setPhase] = useState<'request' | 'verify' | 'snapshot'>('request');
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [token, setToken] = useState('');
  const [verificationKey, setVerificationKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'invalid' | 'sendFailed' | ''>('');
  const pending = useRef(false);
  const generation = useRef(0);
  const codeInput = useRef<HTMLInputElement>(null);
  const verified = useRef(onVerified); verified.current = onVerified;
  const copy = requestCopy[language];
  const text = copy.trackingOtp;
  const enabled = requestTrackingOtpEnabled();
  useEffect(() => () => { generation.current += 1; }, []);
  useEffect(() => { if (phase === 'verify') codeInput.current?.focus(); }, [phase]);
  function reset() { generation.current += 1; pending.current = false; setBusy(false); setPhase('request'); setCode(''); setChallengeId(''); setToken(''); setError(''); setVerificationKey(value => value + 1); onClear(); }
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || pending.current || !token || phase !== 'request') return;
    const normalized = reference.trim().toUpperCase();
    if (!validRequestReference(normalized)) { setError('sendFailed'); return; }
    const current = ++generation.current;
    pending.current = true; setBusy(true); setError(''); onClear();
    try {
      const challenge = await sendRequestTrackingCode(normalized, method, token, language);
      if (generation.current !== current) return;
      setReference(normalized); setChallengeId(challenge); setCode(''); setPhase('verify');
    } catch { if (generation.current === current) setError('sendFailed'); }
    finally { if (generation.current === current) { pending.current = false; setBusy(false); setToken(''); setVerificationKey(value => value + 1); } }
  }
  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || pending.current || phase !== 'verify' || !/^\d{6}$/.test(code)) return;
    const current = ++generation.current;
    pending.current = true; setBusy(true); setError(''); onClear();
    try {
      const request = await verifyRequestTrackingCode(reference, challengeId, code);
      if (generation.current !== current) return;
      setCode(''); setChallengeId(''); setPhase('snapshot'); verified.current(request);
    } catch { if (generation.current === current) { setCode(''); setError('invalid'); codeInput.current?.focus(); } }
    finally { if (generation.current === current) { pending.current = false; setBusy(false); } }
  }
  return <section lang={language} aria-labelledby={`${id}-title`} className="rounded-xl border p-5 md:p-7 space-y-5" aria-busy={busy}>
    <div><h2 id={`${id}-title`} className="text-xl font-semibold">{text.title}</h2><p className="mt-3 text-sm text-muted-foreground">{text.intro}</p></div>
    {!enabled && <p role="status" className="text-sm text-muted-foreground">{text.unavailable}</p>}
    {phase === 'snapshot' ? <div className="space-y-4"><p role="status" className="text-sm">{text.snapshot}</p><Button type="button" variant="outline" onClick={reset}>{text.fresh}</Button></div> : <>
      <form noValidate method="post" onSubmit={event => void (phase === 'request' ? send(event) : verify(event))} className="space-y-5">
        <fieldset disabled={!enabled || busy} className="space-y-5 min-w-0">
          <div className="grid sm:grid-cols-2 gap-5"><div className="space-y-2"><Label htmlFor={`${id}-reference`}>{text.reference}</Label><Input id={`${id}-reference`} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={23} required disabled={phase !== 'request'} value={reference} onChange={event => { setReference(event.target.value.toUpperCase()); setError(''); onClear(); }} /></div><div className="space-y-2"><Label htmlFor={`${id}-method`}>{text.method}</Label><select id={`${id}-method`} value={method} disabled={phase !== 'request'} onChange={event => { setMethod(event.target.value as TrackingDelivery); setError(''); onClear(); }} className="w-full min-h-11 rounded-md border bg-background p-3">{Object.entries(text.methods).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div></div>
          {phase === 'request' ? <>{enabled && <fieldset className="space-y-3"><legend className="text-sm font-medium mb-2">{copy.verification}</legend><ServiceRequestVerification key={`${verificationKey}-${language}`} language={language} action="request_tracking" onToken={setToken} /><Button type="button" size="sm" variant="outline" onClick={() => { setToken(''); setVerificationKey(value => value + 1); }}>{copy.reloadVerification}</Button></fieldset>}<Button type="submit" disabled={!enabled || !token || busy}>{busy ? text.sending : text.send}</Button></>
            : <><p role="status" className="text-sm">{text.accepted}</p><div className="space-y-2 max-w-sm"><Label htmlFor={`${id}-code`}>{text.code}</Label><Input ref={codeInput} id={`${id}-code`} type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required value={code} onChange={event => setCode(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))} aria-describedby={`${id}-code-help`} /><p id={`${id}-code-help`} className="text-xs text-muted-foreground">{text.codeHelp}</p></div><div className="flex flex-wrap gap-3"><Button type="submit" disabled={!enabled || busy || !/^\d{6}$/.test(code)}>{busy ? text.verifying : text.verify}</Button><Button type="button" variant="outline" onClick={reset} disabled={busy}>{text.fresh}</Button></div></>}
        </fieldset>
        {error && <p role="alert" className="text-sm text-destructive">{text[error]}</p>}
      </form>
    </>}
    <p className="text-xs text-muted-foreground">{text.privacy}</p>
  </section>;
}
