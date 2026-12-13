import { Localized } from '../../lib/siteLanguage';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import ContactVerification from '@/components/ContactVerification';
import { Button } from '@/components/ui/button';
import type { Division } from '../../../supabase/functions/business-enquiry/handler';

import { onlineEnquiriesEnabled } from '@/lib/onlineEnquiries';

/** Independent from WhatsApp: the server must acknowledge storage before showing a reference. */
export default function EnquirySubmission({ division, values }: { division: Division; values: Record<string,string> }) {
  const serialized = JSON.stringify(values);
  const [consent,setConsent] = useState(false);
  const [token,setToken] = useState('');
  const [verificationKey,setVerificationKey] = useState(0);
  const [busy,setBusy] = useState(false);
  const [reference,setReference] = useState('');
  const [error,setError] = useState('');
  const requestId = useRef('');
  const pending = useRef(false);
  const latest = useRef(serialized); latest.current = serialized;
  useEffect(() => { requestId.current=''; setReference(''); setError(''); }, [serialized,division]);
  if (!onlineEnquiriesEnabled) return null;
  async function submit(button: HTMLButtonElement) {
    if (pending.current || !consent || !token || !button.closest('form')?.reportValidity()) return;
    pending.current=true;setBusy(true);setError('');
    const snapshot=serialized;
    const {name='',phone='',email='',company='',...details} = JSON.parse(snapshot) as Record<string,string>;
    requestId.current ||= crypto.randomUUID();
    try {
      const {data,error:failure} = await supabase.functions.invoke('business-enquiry',{body:{requestId:requestId.current,division,name,phone,email,company,details,consent:true,token}});
      if (failure || data?.stored !== true || !/^KN-[0-9A-F]{20}$/.test(data?.reference || '')) throw new Error('unconfirmed');
      if (latest.current === snapshot) setReference(data.reference);
    } catch { if(latest.current === snapshot)setError('Submission could not be confirmed. Your details are unchanged. Verify again to retry, or call / WhatsApp us.'); }
    finally { pending.current=false;setBusy(false);setToken('');setVerificationKey(k=>k+1); }
  }
  return <Localized>{<div className="border-t border-border mt-6 pt-6 space-y-4" aria-busy={busy}>
    <h4 className="font-semibold">Send securely to KN TRADERS</h4>
    <p className="text-sm text-muted-foreground">We store your contact details and this brief privately for our administrators to review and contact you about this enquiry. Please omit identity documents, bank details and confidential files. Contact +91 9497871067 to request correction or deletion.</p>
    <label className="flex gap-3 text-sm items-start"><input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={consent} disabled={busy || !!reference} onChange={e=>setConsent(e.target.checked)} /><span>I agree to KN TRADERS storing this enquiry and contacting me about it.</span></label>
    {!reference && <><ContactVerification key={verificationKey} action="business_enquiry" onToken={setToken} /><Button type="button" disabled={!consent || !token || busy} onClick={e=>void submit(e.currentTarget)}>{busy?'Submitting enquiry…':'Submit enquiry securely'}</Button></>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {reference && <div role="status" className="rounded-lg border border-primary/30 bg-accent/40 p-4"><p className="font-semibold">Enquiry stored · {reference}</p><p className="text-sm mt-2">Our team can now review your request. This is not a confirmed booking, quotation, property reservation or appointment. Quote this reference when you contact us.</p></div>}
    <p className="text-xs text-muted-foreground">WhatsApp sharing is separate from online submission. Opening WhatsApp does not send a message automatically.</p>
  </div>}</Localized>;
}

