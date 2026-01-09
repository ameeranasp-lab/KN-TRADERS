import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Search, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import logo from '@/assets/kn-traders-logo-new.png';
import OTPVerification from '@/components/OTPVerification';

interface Booking {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  address: string;
  preferred_date: string;
  preferred_time: string;
  scrap_items: any[];
  total_estimate: number;
  status: string;
}

export default function OrderHistory() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [showOTPVerification, setShowOTPVerification] = useState(false);
  const [verified, setVerified] = useState(false);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate phone format
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      toast({
        title: 'Invalid Phone Number',
        description: 'Please enter a valid 10-digit Indian mobile number',
        variant: 'destructive',
      });
      return;
    }

    setPhone(cleanPhone);
    setShowOTPVerification(true);
  };

  const handleRequestOTP = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-tracking-otp', {
        body: { phone, action: 'request' }
      });

      if (error) {
        console.error('OTP request error:', error);
        return { success: false, error: 'Failed to send OTP. Please try again.' };
      }

      if (data.error) {
        return { success: false, error: data.error };
      }

      toast({
        title: 'OTP Sent',
        description: 'Please check your phone for the verification code',
      });

      return { 
        success: true, 
        otp_for_testing: data.otp_for_testing 
      };
    } catch (err) {
      console.error('OTP request error:', err);
      return { success: false, error: 'Network error. Please try again.' };
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otp: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-tracking-otp', {
        body: { phone, action: 'verify', otp }
      });

      if (error) {
        console.error('OTP verify error:', error);
        return { success: false, error: 'Verification failed. Please try again.' };
      }

      if (data.error) {
        return { success: false, error: data.error };
      }

      if (data.verified && data.bookings) {
        return { success: true, bookings: data.bookings };
      }

      return { success: false, error: 'Verification failed' };
    } catch (err) {
      console.error('OTP verify error:', err);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const handleVerified = (fetchedBookings: any[]) => {
    const bookingsData = fetchedBookings.map(booking => ({
      ...booking,
      scrap_items: Array.isArray(booking.scrap_items) ? booking.scrap_items : []
    })) as Booking[];
    
    setBookings(bookingsData);
    setVerified(true);
    setShowOTPVerification(false);
    
    if (bookingsData.length === 0) {
      toast({
        title: 'No Bookings Found',
        description: 'No bookings found with this phone number',
      });
    } else {
      toast({
        title: 'Verification Successful',
        description: `Found ${bookingsData.length} booking(s)`,
      });
    }
  };

  const handleBack = () => {
    setShowOTPVerification(false);
    setPhone('');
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

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending Review';
      case 'accepted': return 'Accepted';
      case 'declined': return 'Declined';
      case 'completed': return 'Completed';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <header className="bg-primary text-primary-foreground py-4 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/')}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <img src={logo} alt="KN Traders Logo" className="h-10 w-auto" />
            <h1 className="text-2xl font-bold">Order History</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {!verified && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Track Your Bookings
              </CardTitle>
              <CardDescription>
                Enter your phone number to securely view your booking history
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!showOTPVerification ? (
                <form onSubmit={handlePhoneSubmit} className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="e.g., 9497871067"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" disabled={loading} className="self-end sm:mt-0">
                    <Search className="w-4 h-4 mr-2" />
                    Continue
                  </Button>
                </form>
              ) : (
                <OTPVerification
                  phone={phone}
                  onVerified={handleVerified}
                  onBack={handleBack}
                  isLoading={loading}
                  onRequestOTP={handleRequestOTP}
                  onVerifyOTP={handleVerifyOTP}
                />
              )}
            </CardContent>
          </Card>
        )}

        {verified && bookings.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Your Bookings</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setVerified(false);
                  setBookings([]);
                  setPhone('');
                }}
              >
                Search Another Number
              </Button>
            </div>
            {bookings.map((booking) => (
              <Card key={booking.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{booking.name}</CardTitle>
                      <CardDescription>
                        Booked on {new Date(booking.created_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(booking.status)}>
                      {getStatusLabel(booking.status)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Pickup Address</p>
                      <p className="font-medium">{booking.address}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Scheduled Date</p>
                      <p className="font-medium">
                        {new Date(booking.preferred_date).toLocaleDateString()} at {booking.preferred_time}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Items</p>
                    <div className="space-y-2">
                      {booking.scrap_items?.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center bg-muted/50 p-2 rounded">
                          <span>{item.category}</span>
                          <span className="text-sm">
                            {item.weight} kg × ₹{item.rate} = ₹{(item.weight * item.rate).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold">Total Estimate</span>
                      <span className="text-2xl font-bold text-primary">₹{booking.total_estimate}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {verified && bookings.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">No bookings found for this phone number</p>
              <Button
                variant="outline"
                onClick={() => {
                  setVerified(false);
                  setPhone('');
                }}
              >
                Try Another Number
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
