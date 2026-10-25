import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle2, Eye, Search, Phone, MessageCircle, MapPin, CalendarDays } from 'lucide-react';
import BookingDetailsModal from './BookingDetailsModal';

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

interface BookingsTableProps {
  bookings: Booking[];
  onUpdate: () => void;
}

export default function BookingsTable({ bookings, onUpdate }: BookingsTableProps) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch = 
      booking.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.phone.includes(searchTerm) ||
      booking.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (a.status !== 'pending' && b.status === 'pending') return 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-warning/20 text-warning-foreground';
      case 'accepted': return 'bg-success/20 text-success';
      case 'declined': return 'bg-destructive/20 text-destructive';
      default: return 'bg-muted';
    }
  };

  const handleViewDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setModalOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search by name, phone, or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="accepted">Accepted</SelectItem>
            <SelectItem value="declined">Declined</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3 lg:hidden">
        {filteredBookings.length === 0 ? (
          <div className="rounded-md border py-10 text-center text-muted-foreground">No bookings found</div>
        ) : filteredBookings.map((booking) => {
          const digits = booking.phone.replace(/\D/g, '');
          const phone = digits.length === 10 ? `91${digits}` : digits;
          const message = encodeURIComponent(`Hi ${booking.name}, this is KN TRADERS regarding your scrap pickup request.`);
          return (
            <article key={booking.id} className="rounded-md border bg-card p-4 shadow-soft [overflow-wrap:anywhere] [&_button]:min-h-11 [&_button]:min-w-11 [&_a]:min-h-11 [&_a]:min-w-11">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><h3 className="font-semibold">{booking.name}</h3><p className="text-sm text-muted-foreground">₹{booking.total_estimate || 0} estimate</p></div>
                <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
              </div>
              <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{new Date(booking.preferred_date).toLocaleDateString('en-IN')} • {booking.preferred_time}</p>
                <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /><span className="line-clamp-2">{booking.address}</span></p>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                <Button variant="outline" size="icon" onClick={() => handleViewDetails(booking)} aria-label={`View ${booking.name}'s booking`}><Eye className="h-4 w-4" /></Button>
                <Button asChild variant="outline" size="icon"><a href={`tel:${booking.phone}`} aria-label={`Call ${booking.name}`}><Phone className="h-4 w-4" /></a></Button>
                <Button asChild variant="outline" size="icon"><a href={`https://wa.me/${phone}?text=${message}`} target="_blank" rel="noreferrer" aria-label={`Message ${booking.name} on WhatsApp`}><MessageCircle className="h-4 w-4" /></a></Button>
                <Button size="icon" onClick={() => navigate(`/admin/pickup/${booking.id}`)} aria-label={`Manage ${booking.name}'s booking`}><CheckCircle2 className="h-4 w-4" /></Button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-lg border lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Estimate</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  No bookings found
                </TableCell>
              </TableRow>
            ) : (
              filteredBookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{booking.name}</TableCell>
                  <TableCell>{booking.phone}</TableCell>
                  <TableCell className="max-w-xs truncate">{booking.address}</TableCell>
                  <TableCell>{new Date(booking.preferred_date).toLocaleDateString()}</TableCell>
                  <TableCell>{booking.scrap_items?.length || 0} items</TableCell>
                  <TableCell className="font-semibold">₹{booking.total_estimate || 0}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(booking.status)}>
                      {booking.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetails(booking)}
                        aria-label="View booking details"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/admin/pickup/${booking.id}`)}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        Confirm
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Details Modal */}
      <BookingDetailsModal
        booking={selectedBooking}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedBooking(null);
        }}
        onUpdate={onUpdate}
      />
    </div>
  );
}
