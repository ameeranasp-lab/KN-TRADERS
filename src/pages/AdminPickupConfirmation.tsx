import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { ArrowLeft, CheckCircle2, XCircle, Phone, Mail, MapPin, Calendar, Package, MessageCircle } from 'lucide-react';

interface Booking {
  id: string;
  created_at: string;
  name: string;
  email: string | null;
  phone: string;
  address: string;
  pincode: string | null;
  city: string | null;
  state: string | null;
  preferred_date: string;
  preferred_time: string;
  scrap_items: any[];
  notes: string | null;
  distance: number | null;
  pickup_fee: number | null;
  total_estimate: number | null;
  status: string;
}

const buildMessage = (b: Booking, approved: boolean) => {
  const date = new Date(b.preferred_date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  if (!approved) {
    return `Hi ${b.name}, thank you for your interest in selling your scrap to KN TRADERS. Unfortunately we are unable to take this pickup on ${date}. Please call us on +91 94978 71067 and we will find another slot for you.`;
  }
  return `Hi ${b.name}, your scrap pickup with KN TRADERS is confirmed for ${date} between ${b.preferred_time}. Estimated value: ₹${b.total_estimate || 0}. Please keep the items ready and weighed if possible. Our team will call you before arriving. Questions? Call +91 94978 71067.`;
};

export default function AdminPickupConfirmation() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState<'accepted' | 'declined' | null>(null);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate(`/auth?next=/admin/pickup/${id ?? ''}`);
    }
  }, [user, isAdmin, loading, navigate, id]);

  useEffect(() => {
    const load = async () => {
      if (!user || !isAdmin || !id) return;
      setFetching(true);
      const { data, error } = await supabase.from('bookings').select('*').eq('id', id).maybeSingle();
      if (error || !data) {
        toast({ title: 'Not found', description: 'This pickup request could not be loaded.', variant: 'destructive' });
        setFetching(false);
        return;
      }
      const parsed = {
        ...data,
        scrap_items: Array.isArray(data.scrap_items) ? data.scrap_items : [],
      } as Booking;
      setBooking(parsed);
      setMessage(buildMessage(parsed, parsed.status !== 'declined'));
      setFetching(false);
    };
    load();
  }, [id, user, isAdmin]);

  const whatsappHref = useMemo(() => {
    if (!booking) return '#';
    const digits = booking.phone.replace(/\D/g, '');
    const withCode = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${withCode}?text=${encodeURIComponent(message)}`;
  }, [booking, message]);

  const handleDecision = async (status: 'accepted' | 'declined') => {
    if (!booking || busy || status === booking.status || !message.trim()) return;
    const outgoingMessage = message === buildMessage(booking, status !== 'accepted') ? buildMessage(booking, status === 'accepted') : message;
    setMessage(outgoingMessage);
    setBusy(status);

    const { error } = await supabase.from('bookings').update({ status }).eq('id', booking.id);
    if (error) {
      toast({ title: 'Error', description: 'Could not update this pickup request.', variant: 'destructive' });
      setBusy(null);
      return;
    }

    let emailed = false;
    if (booking.email) {
      try {
        const { data, error: fnError } = await supabase.functions.invoke('send-customer-notification', {
          body: { booking: { ...booking, status }, status, customMessage: outgoingMessage },
        });
        emailed = !fnError && data?.success !== false;
      } catch (e) {
        console.error('Failed to send customer notification:', e);
      }
    }

    setBooking({ ...booking, status });
    toast({
      title: status === 'accepted' ? 'Pickup approved' : 'Pickup declined',
      description: emailed
        ? 'The customer has been emailed your message.'
        : booking.email
          ? 'Status saved, but the email could not be sent. Send it on WhatsApp instead.'
          : 'Status saved. No email on file — send the message on WhatsApp.',
    });
    setBusy(null);
  };

  if (loading || fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p>Loading pickup request…</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-bold">Pickup request not found</h1>
        <Button onClick={() => navigate('/admin')}>Back to dashboard</Button>
      </div>
    );
  }

  const statusColor =
    booking.status === 'accepted'
      ? 'bg-success/20 text-success'
      : booking.status === 'declined'
        ? 'bg-destructive/20 text-destructive'
        : 'bg-warning/20 text-warning-foreground';

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20 [overflow-wrap:anywhere] [&_svg]:shrink-0 [&_button]:min-h-11">
      <header className="bg-primary text-primary-foreground py-4 shadow-lg">
        <div className="container mx-auto px-4 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/admin')}
            className="text-primary-foreground hover:bg-primary-foreground/20"
            aria-label="Back to admin dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Pickup Confirmation</h1>
            <p className="text-sm opacity-90">Approve the request and message the customer</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-5 sm:py-8 grid gap-4 sm:gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="min-w-0">{booking.name}</span>
              <Badge className={statusColor}>{booking.status.toUpperCase()}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <a href={`tel:${booking.phone}`} className="text-primary hover:underline">{booking.phone}</a>
              </p>
              {booking.email && (
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <a href={`mailto:${booking.email}`} className="text-primary hover:underline">{booking.email}</a>
                </p>
              )}
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5" />
                <span>
                  {booking.address}
                  {[booking.city, booking.state, booking.pincode].filter(Boolean).length > 0 && (
                    <span className="block text-muted-foreground">
                      {[booking.city, booking.state, booking.pincode].filter(Boolean).join(', ')}
                    </span>
                  )}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(booking.preferred_date).toLocaleDateString()} • {booking.preferred_time}
              </p>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Package className="w-4 h-4" /> Scrap items
              </h3>
              <div className="space-y-2">
                {booking.scrap_items.length > 0 ? (
                  booking.scrap_items.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between items-center p-2 bg-muted/50 rounded text-sm">
                      <div>
                        <p className="font-medium">{item.material || 'N/A'}</p>
                        <p className="text-muted-foreground">{item.category} • {item.quantity}</p>
                      </div>
                      <p className="font-semibold">₹{item.estimatedValue || 0}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-sm">No items listed</p>
                )}
              </div>
            </div>

            {booking.notes && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-1">Notes</h3>
                  <p className="text-sm text-muted-foreground">{booking.notes}</p>
                </div>
              </>
            )}

            <Separator />

            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span>Pickup fee</span><span>{booking.pickup_fee == null ? "Quote pending" : `₹${booking.pickup_fee}`}</span></div>
              <div className="flex justify-between font-bold text-base">
                <span>Total estimate</span>
                <span className="text-success">₹{booking.total_estimate || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customer message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setMessage(buildMessage(booking, true))}>
                Approval template
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setMessage(buildMessage(booking, false))}>
                Decline template
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-message">Message sent to the customer</Label>
              <Textarea
                id="customer-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={8}
                maxLength={1200}
              />
              <p className="text-xs text-muted-foreground">
                {booking.email
                  ? 'Emailed to the customer with the booking summary.'
                  : 'No email on file — use WhatsApp to deliver this message.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                className="flex-1 min-h-11"
                onClick={() => handleDecision('accepted')}
                disabled={busy !== null || booking.status === 'accepted' || message.trim().length === 0}
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {busy === 'accepted' ? 'Approving…' : 'Approve & send'}
              </Button>
              <Button
                variant="destructive"
                className="flex-1 min-h-11"
                onClick={() => handleDecision('declined')}
                disabled={busy !== null || booking.status === 'declined' || message.trim().length === 0}
              >
                <XCircle className="w-4 h-4 mr-2" />
                {busy === 'declined' ? 'Declining…' : 'Decline & send'}
              </Button>
            </div>

            <Button asChild variant="outline" className="w-full min-h-11">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-4 h-4 mr-2" />
                Send on WhatsApp
              </a>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

