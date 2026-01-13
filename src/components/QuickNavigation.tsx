import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, Phone, Clock, Building2, ArrowRight } from "lucide-react";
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
      description: "Get paid for your scrap",
      action: "booking",
      featured: true
    },
    {
      icon: TrendingUp,
      title: "Check Rates",
      description: "View current prices",
      action: "rates"
    },
    {
      icon: Phone,
      title: "Contact Us",
      description: "Get instant support",
      action: "contact"
    },
    {
      icon: Clock,
      title: "Order History",
      description: "Track your pickups",
      action: "history"
    },
    {
      icon: Building2,
      title: "About Us",
      description: "Learn about KN Traders",
      action: "about"
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 md:mb-16">
          <h2 
            className="text-2xl md:text-4xl font-bold mb-4 text-foreground animate-fade-in"
          >
            Quick Actions
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Everything you need, just one tap away
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6 max-w-6xl mx-auto">
          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div 
                key={item.title}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <button 
                  onClick={() => item.action && handleNavigation(item.action)}
                  className={`
                    w-full p-6 rounded-lg border transition-all duration-300 group
                    ${item.featured 
                      ? 'border-primary bg-primary/5 hover:bg-primary hover:border-primary' 
                      : 'border-border bg-card hover:border-primary hover:bg-card/80'
                    }
                  `}
                >
                  <div className={`
                    w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 transition-all duration-300
                    ${item.featured 
                      ? 'bg-primary/20 group-hover:bg-primary-foreground/20' 
                      : 'bg-muted group-hover:bg-primary/20'
                    }
                  `}>
                    <Icon className={`
                      w-5 h-5 transition-colors duration-300
                      ${item.featured 
                        ? 'text-primary group-hover:text-primary-foreground' 
                        : 'text-muted-foreground group-hover:text-primary'
                      }
                    `} />
                  </div>
                  <div className="text-center">
                    <div className={`
                      text-sm font-semibold mb-1 transition-colors duration-300
                      ${item.featured 
                        ? 'text-foreground group-hover:text-primary-foreground' 
                        : 'text-foreground group-hover:text-foreground'
                      }
                    `}>
                      {item.title}
                    </div>
                    <div className={`
                      text-xs transition-colors duration-300
                      ${item.featured 
                        ? 'text-muted-foreground group-hover:text-primary-foreground/80' 
                        : 'text-muted-foreground'
                      }
                    `}>
                      {item.description}
                    </div>
                  </div>
                  {item.featured && (
                    <ArrowRight className="w-4 h-4 mx-auto mt-3 text-primary group-hover:text-primary-foreground group-hover:translate-x-1 transition-all duration-300" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
