import { Button } from "@/components/ui/button";
import { Truck, Recycle, Phone, Calendar } from "lucide-react";
import heroImage from "@/assets/hero-scrap-collection.jpg";
import logo from "@/assets/kn-traders-logo-new.png";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { 
  fadeInUp, 
  staggerContainer, 
  popIn
} from "@/hooks/useMobileAnimations";
import { useFeature } from "@/hooks/useSiteSettings";

import { useScrapExperience } from "@/components/scrap/ScrapExperience";

export default function HeroSection() {
  const { openQuote, t, language } = useScrapExperience();
  const reduced = useReducedMotion();
  const cinematic = useFeature("cinematicAnimations") && !reduced;
  

  
  return (
    <section className="kn-scrap-hero relative flex items-center justify-center overflow-hidden" aria-label="Sell Scrap Online - KN Traders Hero">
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
          className="mx-auto max-w-4xl flex flex-col items-center gap-6 md:gap-8"
        >
          <motion.img 
            src={logo} 
            alt="KN Traders Logo" 
            className={`h-20 sm:h-24 md:h-32 w-auto mx-auto drop-shadow-2xl ${cinematic ? "float-y" : ""}`}
            variants={popIn}
          />
          <motion.h1 
            className={`text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight leading-tight ${cinematic ? "reveal-mask" : ""}`}
            variants={fadeInUp}
          >
            <span lang={language}>{t.heroTitle}</span>
          </motion.h1>
          <motion.p
            className="text-sm sm:text-base md:text-lg opacity-90 max-w-2xl mx-auto leading-relaxed"
            variants={fadeInUp}
            lang={language}
          >
            {t.heroCoverage}
          </motion.p>

          <motion.div 
            className="flex w-full max-w-md flex-col sm:flex-row gap-3 sm:gap-4 justify-center pt-2"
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
                className={`${cinematic ? "animate-glow " : ""}w-full sm:w-auto min-h-12 h-auto text-base py-3 whitespace-normal`}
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
                className="bg-white/10 border-white/20 text-primary-foreground hover:bg-white/20 w-full sm:w-auto min-h-12 h-auto text-base py-3 whitespace-normal"
                asChild
              >
                <Link to="/rates"><Phone className="mr-2 h-5 w-5" /><span lang={language}>{t.checkRates}</span></Link>
              </Button>
            </motion.div>
          </motion.div>
          
          <a href="#pickup-enquiry" className="inline-flex min-h-11 items-center underline underline-offset-4 text-sm opacity-90" lang={language}>{t.pinTitle} →</a>
        </motion.div>
      </div>
      
      {/* Floating Icons */}
      {cinematic && <motion.div 
        className="absolute top-20 left-10 hidden md:block"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <Recycle className="w-8 h-8 text-success opacity-60" />
      </motion.div>}
      {cinematic && <motion.div 
        className="absolute bottom-32 right-16 hidden md:block"
        animate={{ y: [0, -10, 0], rotate: [0, 5, 0, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <Truck className="w-8 h-8 text-secondary opacity-60" />
      </motion.div>}
    </section>
  );
}

