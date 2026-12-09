import { useLocation, useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Calendar, Clock, MapPin, Phone, User, Package, ArrowLeft, Home } from "lucide-react";
import { format } from "date-fns";

interface ScrapItem {
  category: string;
  material?: string;
  unit?: string;
  weight: number;
  rate: number | null;
}

interface BookingDetails {
  name: string;
  phone: string;
  email?: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  preferred_date: string;
  preferred_time: string;
  scrap_items: ScrapItem[];
  total_estimate: number;
  notes?: string;
}

export default function BookingConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state?.booking as BookingDetails | undefined;

  if (!booking) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-accent/20 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-6 space-y-4">
            <p className="text-muted-foreground">No booking details found.</p>
            <Button onClick={() => navigate("/booking")} variant="default">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go to Booking
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const formattedDate = format(new Date(booking.preferred_date + 'T12:00:00'), "EEEE, MMMM d, yyyy");

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      {/* Header */}
      <header className="bg-primary text-primary-foreground py-4">
        <div className="container mx-auto px-4">
          <Link to="/" className="text-xl font-bold hover:opacity-90 transition-opacity">
            KN TRADERS
          </Link>
        </div>
      </header>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            {/* Success Message */}
            <div className="text-center mb-8 animate-fade-in">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Request Received!</h1>
              <p className="text-muted-foreground">
                Thank you. Our team will confirm pickup availability, transport charges and timing for your location.
              </p>
            </div>

            {/* Booking Details Card */}
            <Card className="shadow-medium animate-slide-up">
              <CardHeader className="border-b">
                <CardTitle className="text-lg">Enquiry Details</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {/* Customer Info */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                    Customer Information
                  </h3>
                  <div className="grid gap-3">
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span>{booking.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{booking.phone}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <span>
                        {booking.address}
                        {booking.city && `, ${booking.city}`}
                        {booking.state && `, ${booking.state}`}
                        {booking.pincode && ` - ${booking.pincode}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Preferred Pickup Schedule */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                    Preferred Pickup Schedule
                  </h3>
                  <div className="grid gap-3">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>{formattedDate}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span>{booking.preferred_time}</span>
                    </div>
                  </div>
                </div>

                {/* Scrap Items */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                    Scrap Items
                  </h3>
                  <div className="bg-accent/50 rounded-lg p-4 space-y-2">
                    {booking.scrap_items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-muted-foreground" />
                          <span>{item.material || item.category}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {item.weight} {item.unit || 'kg'} · {item.rate === null ? 'Estimate unavailable' : `₹${item.rate}/${item.unit || 'kg'}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Estimated Total */}
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between text-lg font-semibold">
                    <span>Estimated Total</span>
                    <span className="text-primary">{booking.scrap_items.some(item => Number(item.rate) > 0) ? booking.total_estimate.toLocaleString('en-IN', {style:'currency',currency:'INR'}) : 'Estimate unavailable'}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    *The estimate covers priced items only and is not a binding purchase offer. Other materials require a quote. Final terms depend on inspection and separately agreed transport.
                  </p>
                </div>

                {/* Notes */}
                {booking.notes && (
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                      Additional Notes
                    </h3>
                    <p className="text-sm bg-accent/30 rounded-lg p-3">{booking.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => navigate("/booking")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Submit Another Enquiry
              </Button>
              <Button 
                variant="default" 
                className="flex-1"
                onClick={() => navigate("/")}
              >
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
