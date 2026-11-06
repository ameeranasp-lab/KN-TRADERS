import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Phone, Mail } from "lucide-react";

interface PersonalInfoFormProps {
  formData: {
    name: string;
    phone: string;
    email: string;
  };
  onChange: (field: string, value: string) => void;
  errors?: Record<string, string>;
}

export default function PersonalInfoForm({ formData, onChange, errors = {} }: PersonalInfoFormProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="name" className="flex items-center gap-2">
          <User className="w-4 h-4" />
          Full Name *
        </Label>
        <Input
          id="name"
          autoComplete="name"
          maxLength={100}
          aria-required="true"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          placeholder="Enter your name"
          value={formData.name}
          onChange={(e) => onChange('name', e.target.value)}
          className={errors.name ? "border-destructive" : ""}
        />
        {errors.name && <p id="name-error" role="alert" className="text-sm text-destructive">{errors.name}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone" className="flex items-center gap-2">
          <Phone className="w-4 h-4" />
          Phone Number *
        </Label>
        <Input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          maxLength={25}
          aria-required="true"
          aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? "phone-error" : undefined}
          placeholder="10-digit mobile number"
          value={formData.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          className={errors.phone ? "border-destructive" : ""}
        />
        {errors.phone && <p id="phone-error" role="alert" className="text-sm text-destructive">{errors.phone}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="email" className="flex items-center gap-2">
          <Mail className="w-4 h-4" />
          Email (Optional)
        </Label>
        <Input
          id="email"
          autoComplete="email"
          maxLength={255}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          type="email"
          placeholder="your@email.com"
          value={formData.email}
          onChange={(e) => onChange('email', e.target.value)}
          className={errors.email ? "border-destructive" : ""}
        />
        {errors.email && <p id="email-error" role="alert" className="text-sm text-destructive">{errors.email}</p>}
      </div>
    </div>
  );
}