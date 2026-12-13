import { Localized } from '../lib/siteLanguage';
import { Button } from "@/components/ui/button";
import { ArrowDown, ArrowUpRight, Calendar, TrendingUp } from "lucide-react";
import DivisionArtwork from "@/components/business/DivisionArtwork";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useFeature } from "@/hooks/useSiteSettings";
import { useScrapExperience } from "@/components/scrap/ScrapExperience";
import "@/components/scrap/premium-scrap.css";

export default function HeroSection() {
  const { t, language } = useScrapExperience();
  const reduced = useReducedMotion();
  const cinematic = useFeature("cinematicAnimations") && !reduced;

  return <Localized>{(
    <section className="kn-scrap-hero premium-scrap-hero" aria-labelledby="scrap-hero-title">
      <div className="container mx-auto px-5 md:px-8">
        <div className="scrap-hero-grid">
          <motion.div className="scrap-hero-copy" initial={false} animate={cinematic ? { y: [14, 0] } : { y: 0 }} transition={{ duration: .65, ease: [.22, 1, .36, 1] }}>
            <p className="scrap-eyebrow">KN TRADERS / SCRAP TRADING</p>
            <h1 id="scrap-hero-title" lang={language}>{t.heroTitle}</h1>
            <p className="scrap-hero-description" lang={language}>{t.heroCoverage}</p>
            <div className="scrap-hero-actions">
              <Button size="lg" className="min-h-12 h-auto py-3 whitespace-normal" asChild>
                <Link to="/booking" lang={language}><Calendar aria-hidden className="h-5 w-5" />{t.heroSell}<ArrowUpRight aria-hidden /></Link>
              </Button>
              <Button variant="outline" size="lg" className="min-h-12 h-auto py-3 whitespace-normal" asChild>
                <Link to="/rates"><TrendingUp aria-hidden className="h-5 w-5" /><span lang={language}>{t.checkRates}</span></Link>
              </Button>
            </div>
            <a href="#pickup-enquiry" className="scrap-hero-next" lang={language}>{t.pinTitle}<ArrowDown size={17} aria-hidden /></a>
          </motion.div>
          <div className="scrap-hero-visual">
            <DivisionArtwork division="scrap" variant="hero" motion={cinematic} />
          </div>
        </div>
        <div className="scrap-hero-location"><span>PATTAMBI · PALAKKAD · KERALA</span><span lang={language}>{t.pinScope}</span></div>
      </div>
    </section>
  )}</Localized>;
}

