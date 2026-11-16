import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import TransportEstimate, { TransportSignInDisclosure } from "./TransportEstimate";
import { MapPin } from "lucide-react";

interface AddressFormProps {
  address: string;
  pincode: string;
  city: string;
  state: string;
  onChange: (field: string, value: string) => void;
  errors?: Record<string, string>;
}

export default function AddressForm({ address, pincode, city, state, onChange, errors = {} }: AddressFormProps) {
  return (
    <div className="space-y-4">
      <TransportSignInDisclosure />
      <div className="space-y-2">
        <Label htmlFor="address" className="flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          Pickup Address *
        </Label>
        <Textarea
          id="address"
          placeholder="Enter complete address with landmark"
          value={address}
          onChange={(e) => onChange('address', e.target.value)}
          className={`min-h-[100px] ${errors.address ? "border-destructive" : ""}`}
        />
        {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="pincode">Pincode</Label>
          <Input
            id="pincode"
            placeholder="6-digit pincode"
            value={pincode}
            onChange={(e) => onChange('pincode', e.target.value)}
            className={errors.pincode ? "border-destructive" : ""}
          />
          {errors.pincode && <p className="text-sm text-destructive">{errors.pincode}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            placeholder="Enter city"
            value={city}
            onChange={(e) => onChange('city', e.target.value)}
            className={errors.city ? "border-destructive" : ""}
          />
          {errors.city && <p className="text-sm text-destructive">{errors.city}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <Input
            id="state"
            placeholder="Enter state"
            value={state}
            onChange={(e) => onChange('state', e.target.value)}
            className={errors.state ? "border-destructive" : ""}
          />
          {errors.state && <p className="text-sm text-destructive">{errors.state}</p>}
        </div>
      </div>
      <TransportEstimate address={address} city={city} state={state} pincode={pincode} showSignInDisclosure={false} />
    </div>
  );
}
