import HeroSection from "@/components/HeroSection";
import QuickNavigation from "@/components/QuickNavigation";
import ScrapRates from "@/components/ScrapRates";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, Clock, Facebook, Twitter, Instagram } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* Main Content */}
      <HeroSection />
      <QuickNavigation />
      <ScrapRates />
      
      {/* Contact Section */}
      <section className="py-8 md:py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="text-center md:text-left animate-slide-up">
              <h3 className="text-xl md:text-2xl font-bold mb-4">Get In Touch</h3>
              <div className="space-y-3">
                 <a href="tel:+919497871067" className="flex items-center justify-center md:justify-start gap-3 hover:opacity-80 transition-opacity">
                   <Phone className="w-5 h-5" />
                   <span>+91 9497871067</span>
                 </a>
                 <div className="flex items-center justify-center md:justify-start gap-3">
                   <Mail className="w-5 h-5" />
                   <span className="text-sm md:text-base">info@kntraders.com</span>
                 </div>
                 <div className="flex items-center justify-center md:justify-start gap-3">
                   <MapPin className="w-5 h-5" />
                   <span className="text-sm md:text-base">Kerala, Palakkad, Pattambi</span>
                 </div>
              </div>
            </div>
            
            <div className="text-center md:text-left animate-slide-up" style={{animationDelay: '0.2s'}}>
              <h3 className="text-xl md:text-2xl font-bold mb-4">Business Hours</h3>
              <div className="space-y-2">
                 <div className="flex items-center justify-center md:justify-start gap-3">
                   <Clock className="w-5 h-5" />
                   <span className="text-sm md:text-base">Everyday: 10:00 AM - 10:10 PM</span>
                 </div>
                 <div className="mt-4 text-sm opacity-90">
                   Website: <a href="https://dev-kntraders.pantheonsite.io/" className="underline hover:opacity-80">dev-kntraders.pantheonsite.io</a>
                 </div>
                 <a href="https://wa.me/919497871067" target="_blank" rel="noopener noreferrer" className="text-sm opacity-90 hover:opacity-100 transition-opacity inline-block">
                   WhatsApp: +91 9497871067
                 </a>
              </div>
            </div>
            
            <div className="text-center md:text-left animate-slide-up" style={{animationDelay: '0.4s'}}>
              <h3 className="text-2xl font-bold mb-4">Follow Us</h3>
               <div className="flex justify-center md:justify-start gap-4">
                 <Button 
                   variant="ghost" 
                   size="icon" 
                   className="text-primary-foreground hover:bg-primary-foreground/20"
                   onClick={() => window.open('https://www.facebook.com/kn.traders.2025?mibextid=ZbWKwL', '_blank')}
                 >
                   <Facebook className="w-5 h-5" />
                 </Button>
               </div>
              <p className="mt-4 text-sm opacity-90">
                Stay updated with latest rates and offers
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-primary-foreground text-primary py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <img src="/kn-traders-logo.png" alt="KN Traders Logo" className="h-16 w-auto mx-auto mb-2" />
            <h3 className="text-2xl font-bold mb-2">KN TRADERS</h3>
            <p className="text-sm opacity-80 mb-4">Making recycling simple and profitable</p>
            <div className="text-xs opacity-60">
              © 2024 KN Traders. All rights reserved. | Eco-friendly scrap collection service
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;