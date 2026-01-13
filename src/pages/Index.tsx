import HeroSection from "@/components/HeroSection";
import QuickNavigation from "@/components/QuickNavigation";
import ScrapRates from "@/components/ScrapRates";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, Clock, Facebook, ArrowUpRight } from "lucide-react";
import logo from "@/assets/kn-traders-logo-new.png";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const Index = () => {
  useDocumentMeta({
    title: "KN Traders - Best Scrap Rates in Pattambi, Kerala | Free Pickup",
    description: "KN Traders - Professional scrap collection service in Kerala with best rates. Book free pickup for metals, paper, plastic, electronics. Eco-friendly recycling in Pattambi, Palakkad.",
    keywords: "scrap dealer pattambi, scrap buyer kerala, copper scrap price, aluminium scrap rate, free scrap pickup",
    canonicalUrl: "https://kntraders.lovable.app/"
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <HeroSection />
      <QuickNavigation />
      <ScrapRates />
      
      {/* Contact Section */}
      <section className="py-16 md:py-24 bg-card border-t border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16 max-w-5xl mx-auto">
            {/* Get In Touch */}
            <div className="text-center md:text-left animate-fade-in">
              <h3 className="text-xl font-bold mb-6 text-foreground">Get In Touch</h3>
              <div className="space-y-4">
                <a 
                  href="tel:+919497871067" 
                  className="flex items-center justify-center md:justify-start gap-3 text-muted-foreground hover:text-primary transition-colors group"
                >
                  <Phone className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span>+91 9497871067</span>
                </a>
                <div className="flex items-center justify-center md:justify-start gap-3 text-muted-foreground">
                  <Mail className="w-5 h-5" />
                  <span className="text-sm">kntraders1975@gmail.com</span>
                </div>
                <div className="flex items-center justify-center md:justify-start gap-3 text-muted-foreground">
                  <MapPin className="w-5 h-5" />
                  <span className="text-sm">Kerala, Palakkad, Pattambi</span>
                </div>
              </div>
            </div>
            
            {/* Business Hours */}
            <div className="text-center md:text-left animate-fade-in" style={{animationDelay: '0.1s'}}>
              <h3 className="text-xl font-bold mb-6 text-foreground">Business Hours</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-center md:justify-start gap-3 text-muted-foreground">
                  <Clock className="w-5 h-5" />
                  <span className="text-sm">Everyday: 10:00 AM - 10:10 PM</span>
                </div>
                <a 
                  href="https://wa.me/919497871067" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary-glow transition-colors group"
                >
                  WhatsApp: +91 9497871067
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>
            </div>
            
            {/* Follow Us */}
            <div className="text-center md:text-left animate-fade-in" style={{animationDelay: '0.2s'}}>
              <h3 className="text-xl font-bold mb-6 text-foreground">Follow Us</h3>
              <div className="flex justify-center md:justify-start gap-3 mb-4">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="hover:bg-primary hover:text-primary-foreground hover:border-primary"
                  onClick={() => window.open('https://www.facebook.com/kn.traders.2025?mibextid=ZbWKwL', '_blank')}
                >
                  <Facebook className="w-5 h-5" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Stay updated with latest rates and offers
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-background border-t border-border py-10">
        <div className="container mx-auto px-4 text-center">
          <img 
            src={logo} 
            alt="KN Traders Logo" 
            className="h-16 w-auto mx-auto mb-4 brightness-110"
          />
          <h3 className="text-xl font-bold mb-2 text-foreground">
            KN <span className="text-primary">TRADERS</span>
          </h3>
          <p className="text-sm text-muted-foreground">
            © 2026 KN Traders. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
