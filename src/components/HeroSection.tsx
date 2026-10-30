import { Button } from "@/components/ui/button";
import { Truck, Recycle, Phone, Calendar } from "lucide-react";
import heroImage from "@/assets/hero-scrap-collection.jpg";
import logo from "@/assets/kn-traders-logo-new.png";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  fadeInUp, 
  staggerContainer, 
  popIn
} from "@/hooks/useMobileAnimations";
import { useFeature } from "@/hooks/useSiteSettings";

import { LanguageToggle, useScrapExperience } from "@/components/scrap/ScrapExperience";

export default function HeroSection() {
  const { openQuote, t, language } = useScrapExperience();
  const cinematic = useFeature("cinematicAnimations");
  

  
  return (
    <section className="relative min-h-[85vh] md:min-h-[600px] flex items-center justify-center overflow-hidden safe-area-top" aria-label="Sell Scrap Online - KN Traders Hero">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <motion.img 
          src={heroImage} 
          alt="Sell scrap online - Metal and industrial scrap enquiries across India"
          className="w-full h-full object-cover"
          initial={cinematic ? { scale: 1.1 } : false}
          animate={cinematic ? { scale: 1 } : undefined}
          transition={{ duration: 1.2, ease: "easeOut" }}
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 hero-gradient opacity-90" />
        {cinematic && <div className="aurora-bg" aria-hidden />}
      </div>
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 text-center text-primary-foreground">
        <motion.div
          variants={staggerContainer}
          initial={cinematic ? "hidden" : false}
          animate="visible"
          className="space-y-3 md:space-y-4"
        >
          <motion.img 
            src={logo} 
            alt="KN Traders Logo" 
            className={`h-20 sm:h-24 md:h-32 w-auto mx-auto drop-shadow-2xl ${cinematic ? "float-y" : ""}`}
            variants={popIn}
          />
          <motion.h1 
            className={`text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight ${cinematic ? "reveal-mask" : ""}`}
            variants={fadeInUp}
          >
            <span lang={language}>{t.heroTitle}</span>
          </motion.h1>
          <motion.p 
            className="text-base sm:text-lg md:text-2xl font-medium"
            variants={fadeInUp}
          >
            KN TRADERS — Metal & Industrial Scrap Trading
          </motion.p>
          <motion.p 
            className="text-sm sm:text-base md:text-lg opacity-90 max-w-2xl mx-auto px-4"
            variants={fadeInUp}
          >
            Sell copper, aluminium, iron, steel and industrial scrap. Explore buying rates and selling guides, or discuss bulk scrap trading with our team across India.
          </motion.p>
          
          <motion.div 
            className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center pt-4 pb-6 md:mb-12 px-4"
            variants={fadeInUp}
          >
            <motion.div 
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05 }}
              className="w-full sm:w-auto"
            >
              <Button 
                variant="accent" 
                size="lg" 
                className="animate-glow w-full sm:w-auto text-base py-6 sm:py-4"
                onClick={() => openQuote()}
                lang={language}
              >
                <Calendar className="mr-2 h-5 w-5" />{t.heroSell}
              </Button>
            </motion.div>
            <motion.div 
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05 }}
              className="w-full sm:w-auto"
            >
              <Button 
                variant="outline" 
                size="lg" 
                className="bg-white/10 border-white/20 text-primary-foreground hover:bg-white/20 w-full sm:w-auto text-base py-6 sm:py-4"
                asChild
              >
                <Link to="/rates"><Phone className="mr-2 h-5 w-5" /><span lang={language}>{t.checkRates}</span></Link>
              </Button>
            </motion.div>
          </motion.div>
          
          <p lang={language} className="text-sm opacity-90 max-w-2xl mx-auto px-4">{t.heroCoverage}</p>
          <a href="#pickup-enquiry" className="inline-flex min-h-11 items-center underline underline-offset-4" lang={language}>{t.pinTitle} →</a>
          <LanguageToggle />
          {/* Quick Stats */}
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto"
            variants={staggerContainer}
          >
            {[
              { value: "Pattambi", label: "Our Location" },
              { value: "Metals", label: "Scrap Enquiries" },
              { value: "Bulk Lots", label: "Industrial Enquiries" },
              { value: "Call Us", label: "Pickup Availability" }
            ].map((stat) => (
              <motion.div 
                key={stat.label}
                className="text-center"
                variants={popIn}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="text-2xl md:text-3xl font-bold mb-1 md:mb-2">{stat.value}</div>
                <div className="text-xs md:text-sm opacity-90">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
      
      {/* Floating Icons */}
      <motion.div 
        className="absolute top-20 left-10 hidden md:block"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <Recycle className="w-8 h-8 text-success opacity-60" />
      </motion.div>
      <motion.div 
        className="absolute bottom-32 right-16 hidden md:block"
        animate={{ y: [0, -10, 0], rotate: [0, 5, 0, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <Truck className="w-8 h-8 text-secondary opacity-60" />
      </motion.div>
    </section>
  );
}

