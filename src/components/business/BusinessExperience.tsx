import PreparationChecklist from './PreparationChecklist';
import PlanningStudio from './PlanningStudio';
import { Localized } from '../../lib/siteLanguage';
import HomeAiTools from '../HomeAiTools';
import { lazy, Suspense } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { businessServices } from '@/lib/businessPreview';
import CorporateNavigation from './CorporateNavigation';
import CompanyIntroduction from './CompanyIntroduction';
import ServiceOverview from './ServiceOverview';
import { serviceProfiles } from '@/data/serviceProfiles';
import BrandMark from '@/components/BrandMark';
import DivisionArtwork from './DivisionArtwork';
import { businessDetails } from '@/lib/businessDetails';
import { useFeature } from '@/hooks/useSiteSettings';
import HomeContact from './HomeContact';
import BrandReveal from '@/components/brand/BrandMotion';
import { ScrapExperienceProvider } from '@/components/scrap/ScrapExperience';
import HomeDivisions from './HomeDivisions';
import HomeFrontDoor from './HomeFrontDoor';
import './business.css';
import './company-home.css';
import './experience-polish.css';
import './planning-studio.css';

const LogisticsExperience = lazy(() => import('./LogisticsExperience'));
const RealEstateExperience = lazy(() => import('./RealEstateExperience'));
const container = 'container mx-auto px-5 md:px-8';

function BusinessHero({ property }: { property?: boolean }) {
  const reduced = useReducedMotion();
  const cinematic = useFeature('cinematicAnimations') && !reduced;
  const profile = serviceProfiles[property ? '/real-estate' : '/logistics'];
  return <Localized>{<section className="quiet-service-hero">
    <div className={container}>
      <Link to="/" className="quiet-back-link"><ArrowLeft size={14} aria-hidden />All businesses</Link>
      <div className="quiet-service-opening"><BrandReveal><p className="business-eyebrow">KN TRADERS / {property ? 'REAL ESTATE' : 'LOGISTICS'}</p><h1>{profile.headline}</h1><p className="service-opening-description">{profile.description}</p><Link to={profile.actionHref} className="quiet-primary-link">{profile.action}<ArrowDown size={16} aria-hidden /></Link></BrandReveal><BrandReveal className="quiet-service-opening-art" delay={.1}><DivisionArtwork division={property ? 'property' : 'logistics'} variant="hero" motion={cinematic} /></BrandReveal></div>
      <div className="quiet-opening-foot"><span>{property ? 'PURPOSE · LOCATION · YOUR PRIORITIES' : 'ROUTE · CARGO · HANDLING'}</span><span>{property ? '03' : '02'} / KN TRADERS</span></div>
    </div>
  </section>}</Localized>;
}

function ServicesPage() {
  return <Localized>{<>
    <ScrapExperienceProvider><HomeFrontDoor /></ScrapExperienceProvider>
    <HomeAiTools />
    <HomeDivisions />
    <PlanningStudio />
    <PreparationChecklist />
    <CompanyIntroduction />
    <HomeContact />
  </>}</Localized>;
}

function ServicePage({ property }: { property: boolean }) {
  return <Localized>{<><BusinessHero property={property} /><ServiceOverview path={property ? '/real-estate' : '/logistics'} /><PlanningStudio only={property ? 'property' : 'logistics'} /><Suspense fallback={<p role="status" className="container mx-auto px-5 py-10">Loading the enquiry brief…</p>}>{property ? <RealEstateExperience /> : <LogisticsExperience />}</Suspense></>}</Localized>;
}

export default function BusinessExperience() {
  const path = useLocation().pathname.replace(/\/+$/, '');
  const home = path === '' || path === '/services';
  const cinematic = useFeature('cinematicAnimations');
  return <Localized>{<div className={`business-preview corporate-experience min-h-screen bg-background text-foreground${home ? ' company-home' : ''}`} data-cinematic={cinematic ? 'on' : 'off'}>
    <a className="corporate-skip" href="#company-main">Skip to content</a>
    <CorporateNavigation home={home} />
    <main id="company-main" tabIndex={-1}>{home ? <ServicesPage /> : <ServicePage property={path === '/real-estate'} />}</main>
    <footer className="premium-business-footer"><div className={container}>
      <div className="footer-brand-row">{home ? <>
        <Link to="/" aria-label="KN TRADERS home"><BrandMark compact /></Link>
        <p>{businessDetails.location}</p>
      </> : <><div><p className="business-eyebrow">KN TRADERS</p><h2>A conversation<br />worth starting.</h2><a className="business-text-link" href={`tel:${businessDetails.telephone}`}>{businessDetails.phone}<ArrowUpRight size={17} aria-hidden /></a><a className="footer-email" href={`mailto:${businessDetails.email}`}>{businessDetails.email}</a><p className="footer-location">Pattambi · Palakkad · Kerala</p></div><BrandMark className="footer-brand-mark" /></>}</div>
      <nav aria-label="Business footer" className="footer-links">{businessServices.map(s => <Link key={s.name} to={s.path}>{s.name}</Link>)}<Link to="/rates">Scrap rates</Link><Link to="/blog">Material guides</Link><Link to="/track-request">Track a request</Link><Link to="/privacy">Privacy</Link><Link to="/contact">Contact</Link></nav>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} KN TRADERS</span><span>{businessDetails.hours.days}: {businessDetails.hours.time}</span><a href="https://kntraders.com">kntraders.com</a></div>
    </div></footer>
  </div>}</Localized>;
}

