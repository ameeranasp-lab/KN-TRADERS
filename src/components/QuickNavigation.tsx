import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, Phone, Clock, Building2, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  fadeInUp, 
  staggerContainer,
  mobileViewport 
} from "@/hooks/useMobileAnimations";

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
      case 'blog':
        navigate('/blog');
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
      action: "booking"
    },
    {
      icon: TrendingUp,
      title: "Check Rates",
      description: "View current scrap prices",
      variant: "accent" as const,
      action: "rates"
    },
    {
      icon: Phone,
      title: "Contact Us",
      description: "Get instant support",
      variant: "card" as const,
      action: "contact"
    },
    {
      icon: Clock,
      title: "Order History",
      description: "Track your pickups",
      variant: "card" as const,
      action: "history"
    },
    {
      icon: Building2,
      title: "About Us",
      description: "Learn about KN Traders",
      variant: "card" as const,
      action: "about"
    },
    {
      icon: FileText,
      title: "Tips & Blog",
      description: "Scrap selling guides",
      variant: "card" as const,
      action: "blog"
    }
  ];

  return (
    <section className="py-8 md:py-16 bg-accent/30">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-6 md:mb-12"
          initial="hidden"
          whileInView="visible"
          viewport={mobileViewport}
          variants={fadeInUp}
        >
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 md:mb-4 text-foreground">Quick Actions</h2>
          <p className="text-xs sm:text-sm md:text-base text-muted-foreground">Everything you need, just one tap away</p>
        </motion.div>
        
        {/* Mobile: Horizontal scrollable cards */}
        <div className="md:hidden">
          <motion.div 
            className="flex gap-3 overflow-x-auto pb-4 px-1 snap-x snap-mandatory hide-scrollbar"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={mobileViewport}
          >
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div 
                  key={item.title}
                  variants={fadeInUp}
                  whileTap={{ scale: 0.95 }}
                  className="snap-start shrink-0"
                >
                  <Button 
                    variant={item.variant}
                    className="h-auto w-[120px] p-4 flex-col gap-2 group shadow-soft active:shadow-medium transition-shadow"
                    onClick={() => item.action && handleNavigation(item.action)}
                  >
                    <div className="p-2.5 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-semibold">{item.title}</div>
                      <div className="text-[10px] opacity-70 leading-tight">{item.description}</div>
                    </div>
                  </Button>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Desktop: Grid layout */}
        <motion.div 
          className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={mobileViewport}
        >
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div 
                key={item.title}
                variants={fadeInUp}
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.97 }}
              >
                <Button 
                  variant={item.variant}
                  className="w-full h-auto p-6 flex-col gap-3 group shadow-soft hover:shadow-medium transition-shadow"
                  onClick={() => item.action && handleNavigation(item.action)}
                >
                  <motion.div 
                    className="p-3 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Icon className="w-6 h-6" />
                  </motion.div>
                  <div className="text-center">
                    <div className="text-base font-semibold mb-1">{item.title}</div>
                    <div className="text-xs opacity-80">{item.description}</div>
                  </div>
                </Button>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
