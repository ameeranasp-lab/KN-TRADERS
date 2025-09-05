import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MapPin } from "lucide-react";

interface AddressFormProps {
  address: string;
  onChange: (value: string) => void;
}

export default function AddressForm({ address, onChange }: AddressFormProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="address" className="flex items-center gap-2">
        <MapPin className="w-4 h-4" />
        Pickup Address *
      </Label>
      <Textarea
        id="address"
        placeholder="Enter complete address with landmark"
        value={address}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[100px]"
      />
    </div>
  );
}