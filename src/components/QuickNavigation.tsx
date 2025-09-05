import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, Phone, Clock } from "lucide-react";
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
        window.open('tel:+919497871067', '_self');
        break;
      case 'history':
        // For now, show a toast - can be replaced with actual history page later
        alert('Order history feature coming soon! Contact us for your pickup history.');
        break;
      default:
        break;
    }
  };
  
  const navigationItems = [
    {
      icon: Calendar,
      title: "Book Pickup",
      description: "Schedule your scrap collection",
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
    }
  ];

  return (
    <section className="py-16 bg-accent/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-3xl font-bold mb-4 text-foreground">Quick Actions</h2>
          <p className="text-muted-foreground">Everything you need, just one tap away</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                   className="w-full h-auto p-6 flex-col gap-3 group hover:scale-105 transition-spring"
                   onClick={() => item.action && handleNavigation(item.action)}
                 >
                  <div className="p-3 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="text-center">
                    <div className="font-semibold mb-1">{item.title}</div>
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