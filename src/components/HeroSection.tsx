import { Button } from "@/components/ui/button";
import { Truck, Recycle, Phone, Calendar } from "lucide-react";
import heroImage from "@/assets/hero-scrap-collection.jpg";
import logo from "@/assets/kn-traders-logo-new.png";
import { useNavigate } from "react-router-dom";

export default function HeroSection() {
  const navigate = useNavigate();
  
  return (
    <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroImage} 
          alt="Professional scrap collection service"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 hero-gradient opacity-90" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center text-primary-foreground">
        <div className="animate-slide-up">
          <img src={logo} alt="KN Traders Logo" className="h-24 md:h-32 w-auto mx-auto mb-4" />
          <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight">
            KN TRADERS
          </h1>
          <p className="text-lg md:text-2xl mb-4 font-medium">
            Scrap Pickup Made Easy
          </p>
          <p className="text-base md:text-lg mb-8 opacity-90 max-w-2xl mx-auto">
            Professional scrap collection service at your doorstep. 
            Best rates guaranteed for all types of recyclable materials.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              variant="accent" 
              size="xl" 
              className="animate-glow"
              onClick={() => navigate('/booking')}
            >
              <Calendar className="mr-2" />
              Sell Scrap Now
            </Button>
            <Button 
              variant="outline" 
              size="xl" 
              className="bg-white/10 border-white/20 text-primary-foreground hover:bg-white/20"
              onClick={() => navigate('/rates')}
            >
              <Phone className="mr-2" />
              Check Rates
            </Button>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold mb-1 md:mb-2">1000+</div>
              <div className="text-xs md:text-sm opacity-90">Happy Customers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold mb-1 md:mb-2">24/7</div>
              <div className="text-xs md:text-sm opacity-90">Service Available</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold mb-1 md:mb-2">₹50L+</div>
              <div className="text-xs md:text-sm opacity-90">Paid to Customers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold mb-1 md:mb-2">100%</div>
              <div className="text-xs md:text-sm opacity-90">Eco-Friendly</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Floating Icons */}
      <div className="absolute top-20 left-10 animate-bounce-soft">
        <Recycle className="w-8 h-8 text-success opacity-60" />
      </div>
      <div className="absolute bottom-32 right-16 animate-bounce-soft" style={{animationDelay: '1s'}}>
        <Truck className="w-8 h-8 text-secondary opacity-60" />
      </div>
    </section>
  );
}