import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface Address { address: string; city: string; state: string; pincode: string }
export default function TransportEstimate(props: Address) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ addressKey: string; message: string } | null>(null);
  const addressKey = JSON.stringify(props);
  const latestAddress = useRef(addressKey);
  latestAddress.current = addressKey;
  // Feature remains hidden until backend configuration and quotas are verified.
  if (import.meta.env.VITE_TRANSPORT_QUOTES_ENABLED !== 'true') return null;
  async function calculate() {
    setBusy(true); setResult(null);
    let message = 'Transport quote requires team confirmation.';
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) message = 'Sign in to calculate a route estimate, or ask our team for a quote.';
      else {
        const { data, error } = await supabase.functions.invoke('transport-quote', { body: props });
        if (!error && data?.status === 'estimate' && Number.isFinite(data.fee) && data.fee >= 0 && Number.isFinite(data.distanceKm)) message = `Google Maps driving distance: ${data.distanceKm} km. Estimated transport: ₹${data.fee}. ${data.message}`;
      }
    } catch { /* A failed route never becomes a free quote. */ }
    finally {
      if (latestAddress.current === addressKey) setResult({ addressKey, message });
      setBusy(false);
    }
  }
  return <div className="space-y-2">
    <Button type="button" variant="outline" onClick={calculate} disabled={busy || !props.address.trim() || !props.city.trim() || !props.state.trim() || !/^[1-9]\d{5}$/.test(props.pincode)}>{busy ? 'Calculating…' : 'Estimate transport'}</Button>
    <p className="text-sm text-muted-foreground">Calculate using Google Maps. Your address is shared with Google only when you request an estimate.</p>
    {result?.addressKey === addressKey && <p role="status" className="text-sm text-muted-foreground">{result.message}</p>}
  </div>;
}
