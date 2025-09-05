import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Clock, MapPin, User, Phone, Package, Plus, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";

interface ScrapItem {
  id: string;
  material: string;
  category: string;
  quantity: string;
  estimatedValue: number;
}

export default function BookingPage() {
  const navigate = useNavigate();
  const [date, setDate] = useState<Date>();
  const [scrapItems, setScrapItems] = useState<ScrapItem[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    timeSlot: "",
    notes: ""
  });

  const timeSlots = [
    "10:00 AM - 12:00 PM",
    "12:00 PM - 02:00 PM", 
    "02:00 PM - 04:00 PM",
    "04:00 PM - 06:00 PM",
    "06:00 PM - 08:00 PM",
    "08:00 PM - 10:00 PM"
  ];

  const scrapMaterials = [
    { category: "Metal", materials: ["Aluminium", "Copper", "Brass", "Steel", "Iron"] },
    { category: "Paper", materials: ["Newspaper", "Cardboard", "Books", "Magazines"] },
    { category: "Plastic", materials: ["PET Bottles", "Containers", "Bags", "Electronics Cases"] },
    { category: "Electronics", materials: ["Mobile Phones", "Laptops", "TVs", "Cables"] }
  ];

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

  const totalEstimatedValue = scrapItems.reduce((total, item) => total + item.estimatedValue, 0);

  const handleSubmit = () => {
    if (!formData.name || !formData.phone || !formData.address || !date || !formData.timeSlot) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "Booking Confirmed! 🎉",
      description: "Your pickup has been scheduled successfully. We'll contact you soon!",
    });
    
    // Reset form
    setFormData({ name: "", phone: "", address: "", timeSlot: "", notes: "" });
    setScrapItems([]);
    setDate(undefined);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      {/* Header */}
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
            <div className="space-y-1">
              <h1 className="text-2xl font-bold leading-tight">KN TRADERS</h1>
              <p className="text-sm opacity-90 leading-normal">Book Your Scrap Pickup</p>
            </div>
          </div>
        </div>
      </header>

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
                {/* Personal Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Full Name *
                    </Label>
                    <Input
                      id="name"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Phone Number *
                    </Label>
                    <Input
                      id="phone"
                      placeholder="+91 XXXXX XXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="address" className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Pickup Address *
                  </Label>
                  <Textarea
                    id="address"
                    placeholder="Enter complete address with landmark"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="min-h-[100px]"
                  />
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Pickup Date *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Time Slot *
                    </Label>
                    <Select value={formData.timeSlot} onValueChange={(value) => setFormData({...formData, timeSlot: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select time slot" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.map((slot) => (
                          <SelectItem key={slot} value={slot}>
                            {slot}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Scrap Materials */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      Scrap Materials
                    </Label>
                    <Button variant="outline" size="sm" onClick={addScrapItem}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  </div>

                  {scrapItems.length === 0 ? (
                    <div className="text-center py-8 bg-accent/30 rounded-lg border-2 border-dashed border-border">
                      <Package className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-muted-foreground mb-4">No items added yet</p>
                      <Button variant="outline" onClick={addScrapItem}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add First Item
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {scrapItems.map((item, index) => (
                        <div key={item.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg bg-card">
                          <Select
                            value={item.category}
                            onValueChange={(value) => updateScrapItem(item.id, "category", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                              {scrapMaterials.map((cat) => (
                                <SelectItem key={cat.category} value={cat.category}>
                                  {cat.category}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Select
                            value={item.material}
                            onValueChange={(value) => updateScrapItem(item.id, "material", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Material" />
                            </SelectTrigger>
                            <SelectContent>
                              {scrapMaterials
                                .find(cat => cat.category === item.category)
                                ?.materials.map((material) => (
                                  <SelectItem key={material} value={material}>
                                    {material}
                                  </SelectItem>
                                )) || []}
                            </SelectContent>
                          </Select>
                          <Input
                            placeholder="Quantity (kg/pieces)"
                            value={item.quantity}
                            onChange={(e) => updateScrapItem(item.id, "quantity", e.target.value)}
                          />
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => removeScrapItem(item.id)}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                      
                      {totalEstimatedValue > 0 && (
                        <div className="text-right">
                          <Badge variant="secondary" className="text-lg px-4 py-2">
                            Estimated Value: ₹{totalEstimatedValue}
                          </Badge>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Additional Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any special instructions or additional information"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  />
                </div>

                {/* Submit Button */}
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