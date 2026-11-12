import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BrandMark from "@/components/BrandMark";

export default function BookingHeader() {
  const navigate = useNavigate();

  return (
    <header className="quiet-public-header py-4">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 sm:gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/')}
            className="shrink-0 quiet-header-control"
            aria-label="Go back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <BrandMark className="kn-brand-header" />
          <div className="min-w-0 space-y-1">
            <h1 className="text-lg sm:text-2xl leading-tight">Book a Scrap Pickup</h1>
            <p className="text-xs sm:text-sm opacity-90 leading-normal">KN Traders — India-wide enquiries</p>
          </div>
        </div>
      </div>
    </header>
  );
}

