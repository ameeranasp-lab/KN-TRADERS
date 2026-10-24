import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/kn-traders-logo-new.png";

export default function BookingHeader() {
  const navigate = useNavigate();

  return (
    <header className="bg-primary text-primary-foreground py-4 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/')}
            className="text-primary-foreground hover:bg-primary-foreground/20"
            aria-label="Go back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <img src={logo} alt="KN Traders - Scrap Buyers Across India" className="h-12 w-auto" />
          <div className="space-y-1">
            <h1 className="text-2xl font-bold leading-tight">Book a Scrap Pickup</h1>
            <p className="text-sm opacity-90 leading-normal">KN Traders — India-wide enquiries</p>
          </div>
        </div>
      </div>
    </header>
  );
}

