import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Truck } from "lucide-react";
import { calculatePickupFee, estimateDistance } from "@/utils/pricingCalculator";

interface ScrapItem {
  id: string;
  material: string;
  category: string;
  quantity: string;
  estimatedValue: number;
}

interface PickupSummaryProps {
  scrapItems: ScrapItem[];
  address: string;
}

export default function PickupSummary({ scrapItems, address }: PickupSummaryProps) {
  const totalItemValue = scrapItems.reduce(
    (total, item) => total + (Number(item.estimatedValue) || 0),
    0,
  );
  const estimatedDistance = estimateDistance(address);
  const pickupFee = calculatePickupFee(estimatedDistance);
  const finalAmount = totalItemValue - pickupFee;

  if (scrapItems.length === 0) return null;

  return (
    <Card className="bg-accent/30 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Truck className="w-5 h-5" />
          Pickup Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Estimated Item Value:</span>
          <Badge variant="secondary" className="text-base">
            ₹{totalItemValue}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>Distance: ~{estimatedDistance}km</span>
          </div>
          <Badge variant={pickupFee > 0 ? "destructive" : "default"} className="text-base">
            {pickupFee > 0 ? `-₹${pickupFee}` : "FREE"}
          </Badge>
        </div>

        {pickupFee === 0 && (
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <Truck className="w-4 h-4 text-green-600" />
            Free pickup within 5km!
          </p>
        )}

        {pickupFee > 0 && (
          <p className="text-sm text-muted-foreground">
            Pickup fee: ₹10/km beyond 5km
          </p>
        )}

        <div className="border-t pt-4">
          <div className="flex justify-between items-center text-lg font-semibold">
            <span>You'll Receive:</span>
            <Badge variant={finalAmount > 0 ? "default" : "secondary"} className="text-lg px-4 py-2">
              ₹{Math.max(0, finalAmount)}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}