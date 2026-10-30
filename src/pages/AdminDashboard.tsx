import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { LogOut, ArrowLeft, ClipboardList, IndianRupee, SlidersHorizontal, Sparkles } from 'lucide-react';
import BusinessEnquiries from '@/components/admin/BusinessEnquiries';
import DashboardStats from '@/components/admin/DashboardStats';
import BookingsTable from '@/components/admin/BookingsTable';
import RateManager from '@/components/admin/RateManager';
import LiveRatesEditor from '@/components/admin/LiveRatesEditor';
import FeatureManager from '@/components/admin/FeatureManager';
import FestivalManager from '@/components/admin/FestivalManager';
import logo from '@/assets/kn-traders-logo-new.png';
import NotificationSettings from '@/components/admin/NotificationSettings';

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

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, isAdmin, loading, signOut } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    todayPickups: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate('/auth?next=/admin', { replace: true });
    }
  }, [user, isAdmin, loading, navigate]);


  useEffect(() => {
    if (user && isAdmin) {
      fetchBookings();
      
      // Set up realtime subscription
      const channel = supabase
        .channel('bookings-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'bookings'
          },
          (payload) => {
            fetchBookings();
            if (payload.eventType === 'INSERT' && document.visibilityState === 'visible' && 'Notification' in window && Notification.permission === 'granted') {
              const record = payload.new as Booking;
              const alert = new Notification('New pickup request', {
                body: `${record.name} • ${record.preferred_date} • ₹${record.total_estimate || 0}`,
                icon: '/admin-icon-192.png',
                tag: record.id,
              });
              alert.onclick = () => navigate(`/admin/pickup/${record.id}`);
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user, isAdmin]);

  const fetchBookings = async () => {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch bookings',
        variant: 'destructive',
      });
      return;
    }

    const bookingsData = (data || []).map(booking => ({
      ...booking,
      scrap_items: Array.isArray(booking.scrap_items) ? booking.scrap_items : []
    })) as Booking[];

    setBookings(bookingsData);
    calculateStats(bookingsData);
  };

  const calculateStats = (bookingsData: Booking[]) => {
    const today = new Date().toISOString().split('T')[0];
    
    setStats({
      totalBookings: bookingsData.length,
      pendingBookings: bookingsData.filter(b => b.status === 'pending').length,
      todayPickups: bookingsData.filter(b => b.preferred_date === today).length,
      totalRevenue: bookingsData.reduce((sum, b) => sum + (b.total_estimate || 0), 0),
    });
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-primary text-primary-foreground py-3 shadow-lg safe-area-top">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/')}
                className="text-primary-foreground hover:bg-primary-foreground/20"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <img src={logo} alt="KN Traders Logo" className="hidden h-11 w-auto sm:block" />
              <div>
                <h1 className="text-2xl font-bold">KN TRADERS</h1>
                <p className="text-xs opacity-90 sm:text-sm">Admin</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <LogOut className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto space-y-4 px-3 py-4 sm:space-y-6 sm:px-4 sm:py-8">
        <DashboardStats
          totalBookings={stats.totalBookings}
          pendingBookings={stats.pendingBookings}
          todayPickups={stats.todayPickups}
          totalRevenue={stats.totalRevenue}
        />

        <NotificationSettings />
        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList className="grid h-auto w-full grid-cols-5 gap-1 p-1">
            <TabsTrigger aria-label="Bookings" value="bookings" className="min-h-11 px-1"><ClipboardList className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Bookings</span></TabsTrigger>
            <TabsTrigger value="enquiries" className="min-h-11 px-1" aria-label="Business enquiries"><ClipboardList className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Enquiries</span></TabsTrigger>
            <TabsTrigger aria-label="Rates" value="rates" className="min-h-11 px-1"><IndianRupee className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Rates</span></TabsTrigger>
            <TabsTrigger aria-label="Controls" value="controls" className="min-h-11 px-1"><SlidersHorizontal className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Controls</span></TabsTrigger>
            <TabsTrigger aria-label="Festivals" value="festivals" className="min-h-11 px-1"><Sparkles className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Festivals</span></TabsTrigger>
          </TabsList>
          <TabsContent value="enquiries"><BusinessEnquiries /></TabsContent>
          <TabsContent value="bookings">
            <Card><CardHeader className="p-4 sm:p-6"><CardTitle>Pickup requests</CardTitle></CardHeader><CardContent className="p-4 pt-0 sm:p-6 sm:pt-0"><BookingsTable bookings={bookings} onUpdate={fetchBookings} /></CardContent></Card>
          </TabsContent>
          <TabsContent value="rates" className="space-y-4"><LiveRatesEditor /><RateManager /></TabsContent>
          <TabsContent value="controls"><FeatureManager /></TabsContent>
          <TabsContent value="festivals"><FestivalManager /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
