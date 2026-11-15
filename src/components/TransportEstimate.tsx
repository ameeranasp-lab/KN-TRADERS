import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface Address { address: string; city: string; state: string; pincode: string }
export function TransportSignInDisclosure() {
 return <p className="text-sm text-muted-foreground" data-transport-signin-disclosure>Optional Google Maps distance calculation requires sign-in. You can submit a pickup enquiry without calculating a distance; our team can review the route.</p>;
}
export default function TransportEstimate({showSignInDisclosure=true,...props}:Address & {showSignInDisclosure?:boolean}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ addressKey: string; message: string } | null>(null);
  const addressKey = JSON.stringify(props);
  const latestAddress = useRef(addressKey);
  latestAddress.current = addressKey;
  // Backend configuration, authentication and quotas control route requests.
  async function calculate() {
    setBusy(true); setResult(null);
    let message = 'Distance is unavailable right now. Our team will confirm it.';
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) message = 'Sign in to calculate the driving distance, or ask our team to confirm it.';
      else {
        const { data, error } = await supabase.functions.invoke('transport-quote', { body: props });
        if (!error && data?.status === 'estimate' && Number.isFinite(data.distanceKm) && data.distanceKm > 0) message = `Approximate driving distance from KN TRADERS yard, Pattambi: ${data.distanceKm} km (one way).`;
      }
    } catch { /* A failed route never becomes a guessed distance. */ }
    finally {
      if (latestAddress.current === addressKey) setResult({ addressKey, message });
      setBusy(false);
    }
  }
  return <div className="space-y-2">
    {showSignInDisclosure&&<TransportSignInDisclosure />}
    <Button type="button" variant="outline" onClick={calculate} disabled={busy || !props.address.trim() || !props.city.trim() || !props.state.trim() || !/^[1-9]\d{5}$/.test(props.pincode)}>{busy ? 'Calculating…' : 'Calculate distance'}</Button>
    <p className="text-sm text-muted-foreground">Calculate using Google Maps. Your address is shared with Google only when you request a distance calculation.</p>
    <p className="text-sm text-muted-foreground">Transport costs will be discussed after the deal is agreed.</p>
    {result?.addressKey === addressKey && <p role="status" className="text-sm text-muted-foreground">{result.message}</p>}
  </div>;
}
