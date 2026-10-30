import { businessDetails } from "@/lib/businessDetails";
import { Link } from "react-router-dom";
import SellerFaq from "@/components/scrap/SellerFaq";
import PublicSeoContent from "@/components/PublicSeoContent";
import HeroSection from "@/components/HeroSection";
import QuickNavigation from "@/components/QuickNavigation";
import ScrapRates from "@/components/ScrapRates";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, Clock, Facebook } from "lucide-react";
import logo from "@/assets/kn-traders-logo-new.png";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer, mobileViewport, popIn } from "@/hooks/useMobileAnimations";

import { ProcessStrip, PinEnquiry, LanguageToggle } from "@/components/scrap/ScrapExperience";

const Index = () => {

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-background">
        <div className="container mx-auto px-4 py-2 flex items-center justify-between gap-3"><Link to="/" className="text-sm font-semibold text-primary underline underline-offset-4">KN TRADERS · All businesses</Link><LanguageToggle /></div>
      </header>
      <main>
        {/* Main Content */}
        <HeroSection />
        <PinEnquiry />
        <QuickNavigation />
        <ProcessStrip />
        <PublicSeoContent />
        <ScrapRates />
        <SellerFaq />
      </main>
      
      {/* Contact Section */}
      <section className="py-8 md:py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <motion.div 
            className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={mobileViewport}
          >
            <motion.div 
              className="text-center"
              variants={fadeInUp}
            >
              <h2 className="text-lg md:text-2xl font-bold mb-3 md:mb-4">Get In Touch</h2>
              <div className="space-y-2 md:space-y-3">
                <motion.a 
                  href="tel:+919497871067" 
                  className="flex items-center justify-center gap-2 md:gap-3 hover:opacity-80 transition-opacity py-2"
                  whileTap={{ scale: 0.95 }}
                >
                  <Phone className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="text-sm md:text-base">+91 9497871067</span>
                </motion.a>
                <motion.div 
                  className="flex items-center justify-center gap-2 md:gap-3"
                >
                  <Mail className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="text-xs md:text-base break-all">info@kntraders.com</span>
                </motion.div>
                <motion.div 
                  className="flex items-center justify-center gap-2 md:gap-3"
                >
                  <Mail className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="text-xs md:text-base break-all">kntraders1975@gmail.com</span>
                </motion.div>
                <motion.div 
                  className="flex items-center justify-center gap-2 md:gap-3"
                >
                  <MapPin className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="text-xs md:text-base">Kerala, Palakkad, Pattambi</span>
                </motion.div>
              </div>
            </motion.div>
            
            <motion.div 
              className="text-center"
              variants={fadeInUp}
            >
              <h2 className="text-lg md:text-2xl font-bold mb-3 md:mb-4">Business Hours</h2>
              <div className="space-y-2">
                <motion.div 
                  className="flex items-center justify-center gap-2 md:gap-3"
                >
                  <Clock className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="text-xs md:text-base">{businessDetails.hours.days}: {businessDetails.hours.time}</span>
                </motion.div>
                <div className="mt-3 md:mt-4 text-xs md:text-sm opacity-90">
                  Website: <a href="https://kntraders.com" className="underline hover:opacity-80">kntraders.com</a>
                </div>
                <a href="https://wa.me/919497871067" target="_blank" rel="noopener noreferrer" className="text-xs md:text-sm opacity-90 hover:opacity-100 transition-opacity inline-block">
                  WhatsApp: +91 9497871067
                </a>
              </div>
            </motion.div>
            
            <motion.div 
              className="text-center"
              variants={fadeInUp}
            >
              <h2 className="text-lg md:text-2xl font-bold mb-3 md:mb-4">Follow Us</h2>
              <div className="flex justify-center gap-4">
                <motion.div
                  whileHover={{ scale: 1.2, rotate: 10 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-primary-foreground hover:bg-primary-foreground/20 h-11 w-11"
                    onClick={() => window.open('https://www.facebook.com/kn.traders.2025?mibextid=ZbWKwL', '_blank')}
                    aria-label="Follow KN Traders on Facebook"
                  >
                    <Facebook className="w-5 h-5" />
                  </Button>
                </motion.div>
              </div>
              <p className="mt-3 md:mt-4 text-xs md:text-sm opacity-90">
                Stay updated with latest rates and offers
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>
      
      {/* Footer */}
      <motion.footer 
        className="bg-primary text-primary-foreground py-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <div className="container mx-auto px-4 text-center">
          <motion.img 
            src={logo} 
            alt="KN Traders - Scrap Buyers Across India"
            className="h-16 w-auto mx-auto mb-3"
            variants={popIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          />
          <h3 className="text-xl font-bold mb-1">KN TRADERS</h3>
          <p className="text-sm opacity-80">© {new Date().getFullYear()} KN Traders. All rights reserved.</p>
        </div>
      </motion.footer>
    </div>
  );
};

export default Index;

