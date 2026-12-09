import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import logo from '@/assets/kn-traders-logo-new.png';
import OTPVerification from '@/components/OTPVerification';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer, mobileViewport, scaleIn } from '@/hooks/useMobileAnimations';

interface Booking {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  preferred_date: string;
  preferred_time: string;
  scrap_items: any[];
  total_estimate: number;
  status: string;
}

export default function OrderHistory() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleRequestOTP = async (method: 'phone' | 'email', identifier: string, token: string) => {
    setLoading(true);
    try {
      const body = method === 'phone' 
        ? { phone: identifier, action: 'request', method: 'phone', token }
        : { email: identifier, action: 'request', method: 'email', token };

      const { data, error } = await supabase.functions.invoke('send-tracking-otp', {
        body
      });

      if (error) {
        console.error('OTP request error:', error);
        return { success: false, error: 'Failed to send OTP. Please try again.' };
      }

      if (data?.success !== true || data?.accepted !== true) {
        return { success: false, error: 'Verification is unavailable. Please try again or contact us.' };
      }

      toast({
        title: 'Verification requested',
        description: method === 'phone' 
          ? 'Please check your phone for the verification code'
          : 'Please check your email for the verification code',
      });

      return { success: true, accepted: true };
    } catch (err) {
      console.error('OTP request error:', err);
      return { success: false, error: 'Network error. Please try again.' };
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otp: string, method: 'phone' | 'email', identifier: string) => {
    try {
      const body = method === 'phone' 
        ? { phone: identifier, action: 'verify', otp, method: 'phone' }
        : { email: identifier, action: 'verify', otp, method: 'email' };

      const { data, error } = await supabase.functions.invoke('send-tracking-otp', {
        body
      });

      if (error) {
        console.error('OTP verify error:', error);
        return { success: false, error: 'Verification failed. Please try again.' };
      }

      if (data?.error) {
        return { success: false, error: 'Verification was not confirmed. Please try again or request a new code.' };
      }

      if (data?.success === true && data?.verified === true && Array.isArray(data?.bookings)) {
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
    
    if (bookingsData.length === 0) {
      toast({
        title: 'No Bookings Found',
        description: 'No bookings found with this phone number or email',
      });
    } else {
      toast({
        title: 'Verification Successful',
        description: `Found ${bookingsData.length} booking(s)`,
      });
    }
  };

  const handleBack = () => {
    navigate('/');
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
      <motion.header 
        className="bg-primary text-primary-foreground py-4 shadow-lg"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4">
            <motion.div whileTap={{ scale: 0.9 }}>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/')}
                className="text-primary-foreground hover:bg-primary-foreground/20"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </motion.div>
            <motion.img 
              src={logo} 
              alt="KN Traders Logo" 
              className="h-10 w-auto"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
            />
            <motion.h1 
              className="text-2xl font-bold"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              Order History
            </motion.h1>
          </div>
        </div>
      </motion.header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <AnimatePresence mode="wait">
          {!verified && (
            <motion.div
              key="otp-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="mb-8 shadow-medium">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
                    >
                      <Shield className="w-5 h-5" />
                    </motion.div>
                    Track Your Bookings
                  </CardTitle>
                  <CardDescription>
                    Verify your identity using phone or email to securely view your booking history
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <OTPVerification
                    onVerified={handleVerified}
                    onBack={handleBack}
                    isLoading={loading}
                    onRequestOTP={handleRequestOTP}
                    onVerifyOTP={handleVerifyOTP}
                  />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {verified && bookings.length > 0 && (
            <motion.div 
              key="bookings-list"
              className="space-y-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div 
                className="flex items-center justify-between"
                variants={fadeInUp}
                initial="hidden"
                animate="visible"
              >
                <h2 className="text-2xl font-bold">Your Bookings</h2>
                <motion.div whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVerified(false);
                      setBookings([]);
                    }}
                  >
                    Search Another
                  </Button>
                </motion.div>
              </motion.div>
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                {bookings.map((booking, index) => (
                  <motion.div
                    key={booking.id}
                    variants={scaleIn}
                    whileHover={{ scale: 1.02, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card className="shadow-soft hover:shadow-medium transition-shadow mb-4">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{booking.name}</CardTitle>
                            <CardDescription>
                              Booked on {new Date(booking.created_at).toLocaleDateString()}
                            </CardDescription>
                          </div>
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: index * 0.1 + 0.2 }}
                          >
                            <Badge className={getStatusColor(booking.status)}>
                              {getStatusLabel(booking.status)}
                            </Badge>
                          </motion.div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Pickup Address</p>
                            <p className="font-medium">{booking.address}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Requested Date</p>
                            <p className="font-medium">
                              {new Date(booking.preferred_date + 'T12:00:00').toLocaleDateString('en-IN')} at {booking.preferred_time}
                            </p>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Items</p>
                          <motion.div 
                            className="space-y-2"
                            variants={staggerContainer}
                          >
                            {booking.scrap_items?.map((item: any, idx: number) => (
                              <motion.div 
                                key={idx} 
                                className="flex justify-between items-center bg-muted/50 p-2 rounded"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                              >
                                <span>{item.material || item.category}</span>
                                <span className="text-sm">
                                  {item.weight} {item.unit || 'kg'} · {item.rate != null && Number(item.rate) > 0 ? (Number(item.weight) * Number(item.rate)).toLocaleString('en-IN', {style:'currency',currency:'INR'}) : 'Estimate unavailable'}
                                </span>
                              </motion.div>
                            ))}
                          </motion.div>
                        </div>

                        <div className="pt-4 border-t">
                          <div className="flex justify-between items-center">
                            <span className="text-lg font-semibold">Total Estimate</span>
                            <motion.span 
                              className="text-2xl font-bold text-primary"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", delay: 0.3 }}
                            >
                              ₹{booking.total_estimate}
                            </motion.span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          )}

          {verified && bookings.length === 0 && (
            <motion.div
              key="no-bookings"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="shadow-medium">
                <CardContent className="py-12 text-center">
                  <motion.p 
                    className="text-muted-foreground mb-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    No bookings found for this phone number or email
                  </motion.p>
                  <motion.div whileTap={{ scale: 0.95 }}>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setVerified(false);
                      }}
                    >
                      Try Another
                    </Button>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
