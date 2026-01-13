import { Button } from "@/components/ui/button";
import { Truck, Recycle, Calendar, ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-scrap-collection.jpg";
import logo from "@/assets/kn-traders-logo-new.png";
import { useNavigate } from "react-router-dom";

export default function HeroSection() {
  const navigate = useNavigate();
  
  return (
    <section className="relative min-h-[700px] flex items-center justify-center overflow-hidden">
      {/* Background Image with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroImage} 
          alt="Professional scrap collection service"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-background/95" />
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        <div className="max-w-4xl mx-auto">
          {/* Logo - Bright and prominent */}
          <div className="animate-fade-in mb-8">
            <img 
              src={logo} 
              alt="KN Traders Logo" 
              className="h-28 md:h-36 w-auto mx-auto drop-shadow-2xl brightness-110 contrast-110"
            />
          </div>
          
          {/* Title with gradient text */}
          <h1 
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight text-foreground animate-slide-up"
            style={{ animationDelay: '0.1s' }}
          >
            KN <span className="text-primary">TRADERS</span>
          </h1>
          
          {/* Tagline */}
          <p 
            className="text-xl md:text-2xl mb-4 font-light text-foreground/90 animate-slide-up"
            style={{ animationDelay: '0.2s' }}
          >
            Scrap Pickup Made Easy
          </p>
          
          {/* Description */}
          <p 
            className="text-base md:text-lg mb-10 text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-slide-up"
            style={{ animationDelay: '0.3s' }}
          >
            Professional scrap collection service at your doorstep. 
            Best rates guaranteed for all types of recyclable materials.
          </p>
          
          {/* CTA Buttons */}
          <div 
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-slide-up"
            style={{ animationDelay: '0.4s' }}
          >
            <Button 
              variant="default" 
              size="xl" 
              className="group"
              onClick={() => navigate('/booking')}
            >
              <Calendar className="mr-2 group-hover:scale-110 transition-transform" />
              Sell Scrap Now
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              variant="outline" 
              size="xl" 
              onClick={() => navigate('/rates')}
            >
              Check Rates
            </Button>
          </div>
          
          {/* Quick Stats - Minimal design */}
          <div 
            className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10 max-w-3xl mx-auto animate-fade-in"
            style={{ animationDelay: '0.6s' }}
          >
            {[
              { value: "1000+", label: "Happy Customers" },
              { value: "24/7", label: "Service Available" },
              { value: "₹50L+", label: "Paid to Customers" },
              { value: "100%", label: "Eco-Friendly" },
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="text-2xl md:text-3xl font-bold text-primary mb-1 group-hover:scale-105 transition-transform">
                  {stat.value}
                </div>
                <div className="text-xs md:text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Subtle floating icons */}
      <div className="absolute top-32 left-[10%] animate-bounce-soft opacity-30">
        <Recycle className="w-6 h-6 text-primary" />
      </div>
      <div className="absolute bottom-40 right-[15%] animate-bounce-soft opacity-30" style={{animationDelay: '1.5s'}}>
        <Truck className="w-6 h-6 text-primary" />
      </div>
    </section>
  );
}
