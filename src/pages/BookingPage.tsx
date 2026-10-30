import { quoteBookingItems } from "@/lib/quoteBooking";
import { format } from "date-fns";
import { useState, useEffect, useRef } from "react";
import { useScrapExperience } from "@/components/scrap/ScrapExperience";
import { serializeBookingItems } from "@/lib/bookingItems";
import { preferredTimeSlots, validRequestedDate } from "@/lib/businessDetails";
import { calculateItemValue } from "@/utils/pricingCalculator";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getPickupEstimate } from "@/utils/pricingCalculator";
import BookingHeader from "@/components/BookingHeader";
import PersonalInfoForm from "@/components/PersonalInfoForm";
import AddressForm from "@/components/AddressForm";
import DateTimeSelector from "@/components/DateTimeSelector";
import ScrapItemsList from "@/components/ScrapItemsList";
import PickupSummary from "@/components/PickupSummary";
import PhotoUpload, { AnalyzedItem } from "@/components/PhotoUpload";
import { scrapRates } from "@/utils/pricingCalculator";
import TermsAcceptance from "@/components/TermsAcceptance";
import { bookingFormSchema } from "@/lib/validationSchemas";
import { useFeature } from "@/hooks/useSiteSettings";
import { Phone, MessageCircle } from "lucide-react";


interface ScrapItem {
  id: string;
  material: string;
  category: string;
  quantity: string;
  estimatedValue: number;
}

export default function BookingPage() {
  const navigate = useNavigate();
  const {rates,ratesLoading} = useScrapExperience();
  const inFlight = useRef(false);
  const bookingsOpen = useFeature("bookingsOpen");
  const photoUploadEnabled = useFeature("photoUpload");

  const location = useLocation();
  const [date, setDate] = useState<Date>();
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [scrapItems, setScrapItems] = useState<ScrapItem[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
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
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle preselected item from ScrapRates page
  useEffect(() => {
    const state = location.state as { quoteItems?: unknown; quoteLocation?: unknown; quoteNotes?: unknown; preselectedItem?: { category: string; rate: number; unit: string } } | null;
    if (state?.quoteItems) {
      if (ratesLoading || !rates.length) return;
      const items = quoteBookingItems(state.quoteItems);
      if (items.length) {
        setScrapItems(items);
        setFormData(previous => ({ ...previous,
          address: typeof state.quoteLocation === 'string' ? state.quoteLocation.slice(0,300) : previous.address,
          notes: typeof state.quoteNotes === 'string' ? state.quoteNotes.slice(0,2000) : previous.notes }));
      }
      navigate(location.pathname, {replace:true,state:null});
      return;
    }
    if (state?.preselectedItem) {
      const { category, rate, unit } = state.preselectedItem;
      const newItem: ScrapItem = {
        id: crypto.randomUUID(),
        material: category,
        category: category,
        quantity: unit === "piece" ? "1" : "",
        estimatedValue: unit === "piece" ? rate : 0
      };
      setScrapItems([newItem]);
      
      // Show toast notification
      toast({
        title: "Item Added",
        description: `${category} has been added to your pickup list. Enter the quantity to get an estimate.`,
      });
      
      // Clear the location state to prevent re-adding on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state, rates, ratesLoading]);
  useEffect(() => {
    setScrapItems(items => items.map(item => ({...item,estimatedValue:calculateItemValue(item.category,item.material,item.quantity)})));
  }, [rates]);

  const addScrapItem = () => {
    const newItem: ScrapItem = {
      id: crypto.randomUUID(),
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
        item.id === id
          ? { ...item, ...(field === 'category' ? {category:value,material:'',estimatedValue:0} : field === 'estimatedValue' ? {} : {[field]:value}) }
          : item
      )
    );
    setScrapItems(items => items.map(item => ({...item,estimatedValue:calculateItemValue(item.category,item.material,item.quantity)})));
  };

  const removeScrapItem = (id: string) => {
    setScrapItems(items => items.filter(item => item.id !== id));
  };

  // Photo suggestions require customer-entered quantity and human review; do not copy guessed weight/prices.
  const handleAddAIItems = (analyzedItems: AnalyzedItem[]) => {
    const newItems: ScrapItem[] = analyzedItems.map(item => {
      // Map AI-detected material to closest available material in our catalog
      const categoryMaterials = Object.keys(scrapRates[item.category as keyof typeof scrapRates] || {});
      const matchedMaterial = categoryMaterials.find(m => 
        m.toLowerCase() === item.material.toLowerCase() ||
        item.material.toLowerCase().includes(m.toLowerCase()) ||
        m.toLowerCase().includes(item.material.toLowerCase())
      ) || item.material;

      return {
        id: `ai-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        material: matchedMaterial,
        category: item.category,
        quantity: '',
        estimatedValue: 0
      };
    });

    setScrapItems(prev => [...prev, ...newItems]);
  };

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (inFlight.current) return;
    if (!bookingsOpen) {
      toast({
        title: "Pickups Paused",
        description: "We're not accepting new pickup requests right now. Please call us instead.",
        variant: "destructive",
      });
      return;
    }
    // Clear previous validation errors
    setValidationErrors({});

    
    // Validate form data using Zod
    const validationResult = bookingFormSchema.safeParse({
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      pincode: formData.pincode,
      city: formData.city,
      state: formData.state,
      notes: formData.notes,
    });

    if (!validationResult.success) {
      const errors: Record<string, string> = {};
      validationResult.error.errors.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0].toString()] = err.message;
        }
      });
      setValidationErrors(errors);
      toast({
        title: "Validation Error",
        description: "Please check the form for errors",
        variant: "destructive",
      });
      return;
    }

    if (!validRequestedDate(date)) {
      toast({
        title: "Date Required",
        description: "Select today or a future preferred date. Collection requires confirmation.",
        variant: "destructive",
      });
      return;
    }

    let persistedItems: ReturnType<typeof serializeBookingItems>;
    try { persistedItems = serializeBookingItems(scrapItems); } catch (error) {
      toast({title:'Check material details',description:error instanceof Error ? error.message : 'Review your materials and quantities.',variant:'destructive'});
      return;
    }
    if (scrapItems.length === 0) {
      toast({
        title: "Items Required",
        description: "Please add at least one scrap item",
        variant: "destructive",
      });
      return;
    }

    if (!(preferredTimeSlots as readonly string[]).includes(formData.timeSlot)) {
      toast({
        title: "Time Slot Required",
        description: "Please select a preferred time slot",
        variant: "destructive",
      });
      return;
    }

    if (!termsAccepted) {
      setValidationErrors(prev => ({ ...prev, terms: "You must accept the Terms and Conditions" }));
      toast({
        title: "Terms Required",
        description: "Please accept the Terms and Conditions to proceed",
        variant: "destructive",
      });
      return;
    }

    inFlight.current = true;
    setIsSubmitting(true);
    
    // Nationwide transport is quoted after the team reviews the request.
    const { distance, pickup_fee: pickupFee, total_estimate: totalEstimate } = getPickupEstimate(persistedItems);

    const bookingData = {
      name: validationResult.data.name,
      phone: validationResult.data.phone,
      email: validationResult.data.email || null,
      address: validationResult.data.address,
      pincode: validationResult.data.pincode || null,
      city: validationResult.data.city || null,
      state: validationResult.data.state || null,
      preferred_date: format(date, "yyyy-MM-dd"),
      preferred_time: formData.timeSlot,
      scrap_items: persistedItems,
      notes: validationResult.data.notes || null,
      distance,
      pickup_fee: pickupFee,
      total_estimate: totalEstimate,
      status: 'pending',
      photo_urls: photos
    };

    // Submit to backend (no .select() to avoid RLS requirements)
    const { error } = await supabase
      .from('bookings')
      .insert([bookingData])
      .then(result => result, () => ({ error: new Error("Unable to submit pickup request") }));

    if (error) {
      toast({
        title: "Booking Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
      console.error('Booking error:', error);
      setIsSubmitting(false);
      inFlight.current = false;
      return;
    }
    // Saving does not establish notification delivery; provider/trigger setup must be verified separately.
    
    // Prepare booking details for confirmation page
    const bookingDetails = {
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      preferred_date: format(date, "yyyy-MM-dd"),
      preferred_time: formData.timeSlot,
      scrap_items: persistedItems,
      total_estimate: totalEstimate,
      notes: formData.notes
    };
    
    setIsSubmitting(false);
    inFlight.current = false;
    
    // Navigate to confirmation page with booking details
    navigate("/booking/confirmation", { state: { booking: bookingDetails } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <BookingHeader />

      {!bookingsOpen ? (
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-2xl">
            <Card className="shadow-medium">
              <CardContent className="p-8 text-center space-y-4">
                <Calendar className="w-10 h-10 mx-auto text-primary" />
                <h2 className="text-2xl font-bold leading-tight">Pickups are paused right now</h2>
                <p className="text-muted-foreground">
                  We're not accepting new pickup requests at the moment. Call or message us and we'll
                  arrange your collection as soon as we reopen.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                  <Button asChild variant="hero" size="lg">
                    <a href="tel:+919497871067">
                      <Phone className="mr-2 h-4 w-4" />
                      Call +91 94978 71067
                    </a>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <a
                      href="https://wa.me/919497871067?text=Hi%20KN%20Traders%2C%20I%20want%20to%20sell%20scrap."
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="mr-2 h-4 w-4" />
                      WhatsApp us
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      ) : (
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-fade-in space-y-2">
            <h2 className="text-3xl font-bold leading-tight">Request Your Pickup</h2>
            <p className="text-muted-foreground leading-normal">India-wide enquiries; pickup and transport confirmed by our team</p>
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
                errors={validationErrors}
              />

            <AddressForm
              address={formData.address}
              pincode={formData.pincode}
              city={formData.city}
              state={formData.state}
              onChange={handleFormChange}
              errors={validationErrors}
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

                {photoUploadEnabled && (
                  <PhotoUpload
                    photos={photos}
                    onPhotosChange={setPhotos}
                    onAddItemsToBooking={handleAddAIItems}
                  />
                )}


                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    maxLength={2000}
                    aria-invalid={!!validationErrors.notes}
                    aria-describedby={validationErrors.notes ? "notes-error" : undefined}
                    placeholder="Any special instructions or additional information"
                    value={formData.notes}
                    onChange={(e) => handleFormChange('notes', e.target.value)}
                  />
                </div>

                {validationErrors.notes && <p id="notes-error" role="alert" className="text-sm text-destructive">{validationErrors.notes}</p>}
                <TermsAcceptance
                  accepted={termsAccepted}
                  onAcceptChange={(accepted) => {
                    setTermsAccepted(accepted);
                    if (accepted) {
                      setValidationErrors(prev => {
                        const { terms, ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  error={validationErrors.terms}
                />

                <Button 
                  variant="hero" 
                  size="xl" 
                  className="w-full"
                  onClick={handleSubmit}
                  disabled={isSubmitting || !termsAccepted || !bookingsOpen || ratesLoading || !rates.length}
                >
                  <Calendar className="mr-2" />
                  {isSubmitting ? "Submitting..." : "Submit Pickup Request"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
