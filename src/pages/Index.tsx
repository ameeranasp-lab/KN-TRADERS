import { Localized } from '../lib/siteLanguage';
import { businessDetails } from "@/lib/businessDetails";
import { Link } from "react-router-dom";
import SellerFaq from "@/components/scrap/SellerFaq";
import PublicSeoContent from "@/components/PublicSeoContent";
import HeroSection from "@/components/HeroSection";
import QuickNavigation from "@/components/QuickNavigation";
import ScrapRates from "@/components/ScrapRates";
import BrandMark from "@/components/BrandMark";
import { ArrowUpRight, Phone, Mail, MapPin, Clock, Facebook } from "lucide-react";
import { ProcessStrip, PinEnquiry, LanguageToggle } from "@/components/scrap/ScrapExperience";
import PlanningStudio from '@/components/business/PlanningStudio';
import '@/components/business/experience-polish.css';
import '@/components/business/planning-studio.css';

const Index = () => <Localized>{(
  <div className="premium-scrap-page min-h-screen">
    <a className="scrap-skip" href="#scrap-main">Skip to content</a>
    <header className="scrap-public-header">
      <div className="container mx-auto px-5 md:px-8">
        <div className="scrap-header-row">
          <Link to="/" aria-label="KN TRADERS company home" className="scrap-header-brand"><BrandMark compact /><span>SCRAP TRADING<span>KN TRADERS</span></span></Link>
          <nav aria-label="Scrap trading navigation" className="scrap-header-nav"><Link to="/rates">Scrap rates</Link><Link to="/bulk-industrial-scrap">Industrial enquiries</Link><Link to="/" className="scrap-company-link">All businesses<ArrowUpRight size={15} aria-hidden /></Link></nav>
        </div>
        <div className="scrap-language-row"><span>Material enquiries, made clearer.</span><LanguageToggle /></div>
      </div>
    </header>
    <main id="scrap-main">
      <HeroSection />
      <PinEnquiry />
      <QuickNavigation />
      <ProcessStrip />
      <PublicSeoContent />
      <ScrapRates />
      <PlanningStudio only="scrap" />
      <SellerFaq />
    </main>
    <footer className="scrap-public-footer">
      <div className="container mx-auto px-5 md:px-8">
        <div className="scrap-footer-top"><div><p className="scrap-eyebrow">LET’S DISCUSS YOUR REQUIREMENT</p><h2>Start with the material.<br />Talk through the details.</h2></div><a href={`tel:${businessDetails.telephone}`} className="scrap-footer-call">{businessDetails.phone}<ArrowUpRight size={21} aria-hidden /></a></div>
        <div className="scrap-footer-grid">
          <div><Link to="/" aria-label="KN TRADERS company home"><BrandMark className="scrap-footer-mark" /></Link><p>Scrap Trading · Logistics · Real Estate</p></div>
          <div><h3>Speak with our team</h3><a href={`tel:${businessDetails.telephone}`}><Phone aria-hidden />{businessDetails.phone}</a><a href={`mailto:${businessDetails.email}`}><Mail aria-hidden />{businessDetails.email}</a><a href="mailto:kntraders1975@gmail.com"><Mail aria-hidden />kntraders1975@gmail.com</a><p><MapPin aria-hidden />{businessDetails.location}</p></div>
          <div><h3>Plan your conversation</h3><p><Clock aria-hidden />{businessDetails.hours.days}:<br />{businessDetails.hours.time}</p><a href={businessDetails.whatsapp} target="_blank" rel="noopener noreferrer">Continue in WhatsApp<ArrowUpRight aria-hidden /></a><a href="https://www.facebook.com/kn.traders.2025?mibextid=ZbWKwL" target="_blank" rel="noopener noreferrer" aria-label="Follow KN Traders on Facebook"><Facebook aria-hidden />Follow KN TRADERS</a></div>
        </div>
        <div className="scrap-footer-bottom"><p>© {new Date().getFullYear()} KN Traders. All rights reserved.</p><nav aria-label="Scrap footer navigation"><Link to="/rates">Rates</Link><Link to="/blog">Material guides</Link><Link to="/logistics">Logistics</Link><Link to="/real-estate">Real Estate</Link></nav><a href="https://kntraders.com">kntraders.com</a></div>
      </div>
    </footer>
  </div>
)}</Localized>;

export default Index;

