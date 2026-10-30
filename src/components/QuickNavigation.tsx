import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, Phone, Clock, Building2, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  fadeInUp, 
  staggerContainer,
  mobileViewport 
} from "@/hooks/useMobileAnimations";

import { useScrapExperience } from "@/components/scrap/ScrapExperience";

export default function QuickNavigation() {
  const { openQuote, t } = useScrapExperience();
  const navigate = useNavigate();
  
  const handleNavigation = (action: string) => {
    switch (action) {
      case 'booking':
        openQuote();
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
      title: t.sellScrap,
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
            className="grid grid-cols-2 gap-4"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={mobileViewport}
          >
            {navigationItems.map((item, i) => {
              const Icon = item.icon;
              const featured = i < 2;
              return (
                <motion.button
                  key={item.title}
                  variants={fadeInUp}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleNavigation(item.action)}
                  className={`steel-tile relative overflow-hidden rounded-2xl p-5 text-left min-h-[132px] flex flex-col justify-between gap-4 border shadow-soft ${featured ? "bg-primary text-primary-foreground border-primary/40" : "bg-card text-card-foreground border-border"}`}
                >
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${featured ? "bg-primary-foreground/15" : "bg-accent text-accent-foreground"}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="block">
                    <span className="block text-base font-semibold leading-tight">{item.title}</span>
                    <span className={`mt-1 block text-xs leading-snug ${featured ? "opacity-85" : "text-muted-foreground"}`}>{item.description}</span>
                  </span>
                </motion.button>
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
