import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Truck } from "lucide-react";
import { getPickupEstimate } from "@/utils/pricingCalculator";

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

export default function PickupSummary({ scrapItems }: PickupSummaryProps) {
  const { total_estimate: totalItemValue } = getPickupEstimate(scrapItems);
  const finalAmount = totalItemValue;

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
            <span>Transport arrangements</span>
          </div>
          <Badge variant="default" className="text-base">
            To confirm
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <Truck className="w-4 h-4 text-green-600" />
          Transport costs will be discussed after the deal is agreed.
        </p>

        <div className="border-t pt-4">
          <div className="flex justify-between items-center text-lg font-semibold">
            <span>Before transport:</span>
            <Badge variant={finalAmount > 0 ? "default" : "secondary"} className="text-lg px-4 py-2">
              ₹{Math.max(0, finalAmount)}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
