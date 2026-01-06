import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, Phone, Clock, Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function QuickNavigation() {
  const navigate = useNavigate();
  
  const handleNavigation = (action: string) => {
    switch (action) {
      case 'booking':
        navigate('/booking');
        break;
      case 'rates':
        navigate('/rates');
        break;
      case 'contact':
        navigate('/contact');
        break;
      case 'history':
        navigate('/order-history');
        break;
      case 'about':
        navigate('/about');
        break;
      default:
        break;
    }
  };
  
  const navigationItems = [
    {
      icon: Calendar,
      title: "Sell Scrap",
      description: "Sell your scrap for cash",
      variant: "hero" as const,
      delay: "0s",
      action: "booking"
    },
    {
      icon: TrendingUp,
      title: "Check Rates",
      description: "View current scrap prices",
      variant: "accent" as const,
      delay: "0.1s",
      action: "rates"
    },
    {
      icon: Phone,
      title: "Contact Us",
      description: "Get instant support",
      variant: "card" as const,
      delay: "0.2s",
      action: "contact"
    },
    {
      icon: Clock,
      title: "Order History",
      description: "Track your pickups",
      variant: "card" as const,
      delay: "0.3s",
      action: "history"
    },
    {
      icon: Building2,
      title: "About Us",
      description: "Learn about KN Traders",
      variant: "card" as const,
      delay: "0.4s",
      action: "about"
    }
  ];

  return (
    <section className="py-12 md:py-16 bg-accent/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-12 animate-fade-in">
          <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4 text-foreground">Quick Actions</h2>
          <p className="text-sm md:text-base text-muted-foreground">Everything you need, just one tap away</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div 
                key={item.title}
                className="animate-slide-up"
                style={{ animationDelay: item.delay }}
              >
                 <Button 
                   variant={item.variant}
                   className="w-full h-auto p-4 md:p-6 flex-col gap-2 md:gap-3 group hover:scale-105 transition-spring"
                   onClick={() => item.action && handleNavigation(item.action)}
                 >
                  <div className="p-2 md:p-3 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-5 h-5 md:w-6 md:h-6" />
                  </div>
                  <div className="text-center">
                    <div className="text-sm md:text-base font-semibold mb-1">{item.title}</div>
                    <div className="text-xs opacity-80">{item.description}</div>
                  </div>
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}