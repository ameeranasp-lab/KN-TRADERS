import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Phone, Mail, MapPin, Calendar, Package, IndianRupee } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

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
  photo_urls?: any;
}

interface BookingDetailsModalProps {
  booking: Booking | null;
  open: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export default function BookingDetailsModal({ booking, open, onClose, onUpdate }: BookingDetailsModalProps) {
  const [status, setStatus] = useState(booking?.status || 'pending');
  const [isUpdating, setIsUpdating] = useState(false);
  const [signedPhotoUrls, setSignedPhotoUrls] = useState<string[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);

  useEffect(() => { setStatus(booking?.status || 'pending'); }, [booking?.id, booking?.status]);

  // Generate signed URLs for photos (bucket is now private for security)
  useEffect(() => {
    const fetchSignedUrls = async () => {
      if (!booking?.photo_urls || !Array.isArray(booking.photo_urls) || booking.photo_urls.length === 0) {
        setSignedPhotoUrls([]);
        return;
      }

      setLoadingPhotos(true);
      const urls: string[] = [];

      for (const url of booking.photo_urls) {
        try {
          // Extract path from URL
          let path = url;
          if (typeof url === 'string' && url.includes('/storage/v1/object/')) {
            const match = url.match(/\/storage\/v1\/object\/(?:public|sign)\/scrap-photos\/(.+?)(?:\?|$)/);
            if (match) {
              path = decodeURIComponent(match[1]);
            }
          }

          const { data, error } = await supabase.storage
            .from('scrap-photos')
            .createSignedUrl(path, 3600); // 1 hour validity

          if (!error && data) {
            urls.push(data.signedUrl);
          }
        } catch (e) {
          console.error('Error generating signed URL:', e);
        }
      }

      setSignedPhotoUrls(urls);
      setLoadingPhotos(false);
    };

    if (open && booking) {
      fetchSignedUrls();
    }
  }, [booking, open]);

  if (!booking) return null;

  const handleStatusUpdate = async () => {
    setIsUpdating(true);
    const { error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', booking.id);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to update booking status',
        variant: 'destructive',
      });
      setIsUpdating(false);
      return;
    }

    let emailAccepted = false;
    // Provider acknowledgement is separate from a saved decision.
    if ((status === 'accepted' || status === 'declined') && booking.email) {
      try {
        const { data, error: deliveryError } = await supabase.functions.invoke('send-customer-notification', {
          body: {
            booking: {
              ...booking,
              status,
            },
            status,
          },
        });
        emailAccepted = !deliveryError && data?.accepted === true;
      } catch (emailError) {
        console.error('Failed to send customer notification:', emailError);
      }
    }

    toast({
      title: 'Success',
      description: 'Booking status updated.' + (emailAccepted ? ' Email provider accepted the notification.' : booking.email && (status === 'accepted' || status === 'declined') ? ' Email was not confirmed; retry from the pickup record.' : ''),
    });
    onUpdate();
    onClose();
    setIsUpdating(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-warning/20 text-warning-foreground';
      case 'accepted': return 'bg-success/20 text-success';
      case 'declined': return 'bg-destructive/20 text-destructive';
      case 'completed': return 'bg-primary/20 text-primary';
      default: return 'bg-muted';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Booking Details</span>
            <Badge className={getStatusColor(booking.status)}>
              {booking.status.toUpperCase()}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customer Information */}
          <div>
            <h3 className="font-semibold mb-3">Customer Information</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-medium">Name:</span>
                <span>{booking.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <a href={`tel:${booking.phone}`} className="text-primary hover:underline">
                  {booking.phone}
                </a>
              </div>
              {booking.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <a href={`mailto:${booking.email}`} className="text-primary hover:underline">
                    {booking.email}
                  </a>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Address */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Pickup Address
            </h3>
            <p>{booking.address}</p>
            {(booking.city || booking.state || booking.pincode) && (
              <p className="text-sm text-muted-foreground mt-1">
                {[booking.city, booking.state, booking.pincode].filter(Boolean).join(', ')}
              </p>
            )}
          </div>

          <Separator />

          {/* Schedule */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Schedule
            </h3>
            <div className="space-y-1">
              <p><span className="font-medium">Date:</span> {new Date(booking.preferred_date + 'T12:00:00').toLocaleDateString()}</p>
              <p><span className="font-medium">Time:</span> {booking.preferred_time}</p>
            </div>
          </div>

          <Separator />

          {/* Scrap Items */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Package className="w-4 h-4" />
              Scrap Items
            </h3>
            <div className="space-y-2">
              {booking.scrap_items && booking.scrap_items.length > 0 ? (
                booking.scrap_items.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-muted/50 rounded">
                    <div>
                      <p className="font-medium">{item.material || 'N/A'}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.category} • {item.quantity ?? item.weight} {item.unit || 'kg'}
                      </p>
                    </div>
                    <p className="font-semibold">{item.quote_required || item.rate === null ? 'Quote required' : Number(item.estimatedValue ?? (Number(item.quantity ?? item.weight) * Number(item.rate))).toLocaleString('en-IN', {style:'currency',currency:'INR'})}</p>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">No items listed</p>
              )}
            </div>
          </div>

          {booking.notes && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">Notes</h3>
                <p className="text-sm text-muted-foreground">{booking.notes}</p>
              </div>
            </>
          )}

          {booking.photo_urls && Array.isArray(booking.photo_urls) && booking.photo_urls.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-3">Scrap Item Photos</h3>
                {loadingPhotos ? (
                  <p className="text-muted-foreground">Loading photos...</p>
                ) : signedPhotoUrls.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {signedPhotoUrls.map((url: string, index: number) => (
                      <a 
                        key={index} 
                        href={url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block overflow-hidden rounded-lg border hover:border-primary transition-colors"
                      >
                        <img
                          src={url}
                          alt={`Scrap item ${index + 1}`}
                          className="w-full h-32 object-cover"
                        />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Unable to load photos</p>
                )}
              </div>
            </>
          )}

          <Separator />

          {/* Pricing */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <IndianRupee className="w-4 h-4" />
              Pricing Details
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Distance:</span>
                <span>{booking.distance == null ? "To confirm" : `${booking.distance.toFixed(1)} km`}</span>
              </div>
              <div className="flex justify-between">
                <span>Pickup Fee:</span>
                <span>{booking.pickup_fee == null ? "Quote pending" : `₹${booking.pickup_fee}`}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total Estimate:</span>
                <span className="text-success">₹{booking.total_estimate || 0}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Status Update */}
          <div>
            <h3 className="font-semibold mb-3">Update Status</h3>
            <div className="flex gap-3">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending Review</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="declined">Declined</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleStatusUpdate} disabled={isUpdating || status === booking.status}>
                {isUpdating ? 'Updating...' : 'Update'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

