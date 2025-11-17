import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { estimateDistance, calculatePickupFee } from "@/utils/pricingCalculator";
import BookingHeader from "@/components/BookingHeader";
import PersonalInfoForm from "@/components/PersonalInfoForm";
import AddressForm from "@/components/AddressForm";
import DateTimeSelector from "@/components/DateTimeSelector";
import ScrapItemsList from "@/components/ScrapItemsList";
import PickupSummary from "@/components/PickupSummary";

interface ScrapItem {
  id: string;
  material: string;
  category: string;
  quantity: string;
  estimatedValue: number;
}

export default function BookingPage() {
  const [date, setDate] = useState<Date>();
  const [scrapItems, setScrapItems] = useState<ScrapItem[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    pincode: "",
    city: "",
    state: "",
    timeSlot: "",
    notes: ""
  });

  const addScrapItem = () => {
    const newItem: ScrapItem = {
      id: Date.now().toString(),
      material: "",
      category: "",
      quantity: "",
      estimatedValue: 0
    };
    setScrapItems([...scrapItems, newItem]);
  };

  const updateScrapItem = (id: string, field: keyof ScrapItem, value: string) => {
    setScrapItems(items => 
      items.map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const removeScrapItem = (id: string) => {
    setScrapItems(items => items.filter(item => item.id !== id));
  };

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone || !formData.address || !date || !formData.timeSlot) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    
    // Calculate totals
    const distance = estimateDistance(formData.address);
    const pickupFee = calculatePickupFee(distance);
    const itemsTotal = scrapItems.reduce((sum, item) => sum + (item.estimatedValue || 0), 0);
    const totalEstimate = itemsTotal - pickupFee;

    const bookingData = {
      name: formData.name,
      phone: formData.phone,
      email: formData.email || null,
      address: formData.address,
      pincode: formData.pincode || null,
      city: formData.city || null,
      state: formData.state || null,
      preferred_date: date.toISOString().split('T')[0],
      preferred_time: formData.timeSlot,
      scrap_items: scrapItems.map(item => ({
        category: item.category,
        weight: parseFloat(item.quantity) || 0,
        rate: item.estimatedValue / (parseFloat(item.quantity) || 1)
      })),
      notes: formData.notes || null,
      distance,
      pickup_fee: pickupFee,
      total_estimate: totalEstimate,
      status: 'pending'
    };

    // Submit to Supabase
    const { data, error } = await supabase
      .from('bookings')
      .insert([bookingData])
      .select()
      .single();

    if (error) {
      toast({
        title: "Booking Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
      return;
    }

    // Send email notification
    try {
      console.log('Sending email notification with data:', bookingData);
      const emailResponse = await supabase.functions.invoke('send-booking-notification', {
        body: bookingData
      });
      console.log('Email notification response:', emailResponse);
      
      if (emailResponse.error) {
        console.error('Email notification error:', emailResponse.error);
      }
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      // Don't fail the booking if email fails
    }
    
    toast({
      title: "Booking Confirmed! 🎉",
      description: `Your booking ID is ${data.id.slice(0, 8)}. We'll contact you soon!`,
    });
    
    // Reset form
    setFormData({ 
      name: "", 
      phone: "", 
      email: "",
      address: "", 
      pincode: "",
      city: "",
      state: "",
      timeSlot: "", 
      notes: "" 
    });
    setScrapItems([]);
    setDate(undefined);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <BookingHeader />

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-fade-in space-y-2">
            <h2 className="text-3xl font-bold leading-tight">Schedule Your Pickup</h2>
            <p className="text-muted-foreground leading-normal">Easy and convenient scrap collection service</p>
          </div>

          <div className="max-w-4xl mx-auto">
            <Card className="shadow-medium animate-slide-up">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 leading-tight tracking-tight">
                  <Calendar className="w-5 h-5" />
                  Pickup Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
              <PersonalInfoForm 
                formData={{
                  name: formData.name,
                  phone: formData.phone,
                  email: formData.email
                }}
                onChange={handleFormChange}
              />

              <AddressForm 
                address={formData.address}
                pincode={formData.pincode}
                city={formData.city}
                state={formData.state}
                onChange={handleFormChange}
              />

                <DateTimeSelector
                  date={date}
                  timeSlot={formData.timeSlot}
                  onDateChange={setDate}
                  onTimeSlotChange={(value) => handleFormChange('timeSlot', value)}
                />

                <ScrapItemsList
                  scrapItems={scrapItems}
                  onAddItem={addScrapItem}
                  onUpdateItem={updateScrapItem}
                  onRemoveItem={removeScrapItem}
                />

                <PickupSummary 
                  scrapItems={scrapItems}
                  address={formData.address}
                />

                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any special instructions or additional information"
                    value={formData.notes}
                    onChange={(e) => handleFormChange('notes', e.target.value)}
                  />
                </div>

                <Button 
                  variant="hero" 
                  size="xl" 
                  className="w-full"
                  onClick={handleSubmit}
                >
                  <Calendar className="mr-2" />
                  Confirm Booking
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}