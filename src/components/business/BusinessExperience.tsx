import { lazy, Suspense, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, Building2, ChevronLeft, ChevronRight, Recycle, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { businessServices } from '@/lib/businessPreview';
import CorporateEnquiry from './CorporateEnquiry';
import CorporateNavigation from './CorporateNavigation';
import CompanyIntroduction from './CompanyIntroduction';
import ServiceOverview from './ServiceOverview';
import { serviceProfiles } from '@/data/serviceProfiles';
import BrandMark from '@/components/BrandMark';
import CompanyHero from './CompanyHero';
import NextStepLauncher from './NextStepLauncher';
import { businessDetails } from '@/lib/businessDetails';
import scrapImage from '@/assets/hero-industrial-premium.jpg';
import BusinessPhoto, { businessPhotos } from './BusinessPhoto';
const logisticsImage = businessPhotos.freight;
const propertyImage = businessPhotos.kerala;
import { motion, useReducedMotion } from 'framer-motion';
import { useFeature } from '@/hooks/useSiteSettings';
const LogisticsExperience = lazy(() => import('./LogisticsExperience'));
const RealEstateExperience = lazy(() => import('./RealEstateExperience'));
import InternationalEnquiry from './InternationalEnquiry';
import './business.css';

const images = [scrapImage, logisticsImage.url, propertyImage.url];
const imageAlts = ['Illustrative industrial metal scrap', 'Freight trailer at a warehouse entrance; stock photo, not our fleet', 'Traditional house in Kerala; stock photo, not a property listing'];
const icons = [Recycle, Truck, Building2];
const container = 'container mx-auto px-5 md:px-8';

export function ServicesGrid() {
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const element = track.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * .9, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return <section id="businesses" className="scroll-mt-24">
    <div className={container}>
      <div className="flex items-end justify-between gap-4 mb-8"><div><p className="text-sm font-semibold text-accent-foreground mb-3">OUR BUSINESSES</p><h2 className="text-3xl md:text-4xl font-bold">Three areas. One company.</h2></div><div className="flex gap-2 md:hidden shrink-0"><Button variant="outline" size="icon" aria-label="Previous business" onClick={() => move(-1)}><ChevronLeft /></Button><Button variant="outline" size="icon" aria-label="Next business" onClick={() => move(1)}><ChevronRight /></Button></div></div>
      <div ref={track} className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 md:grid md:grid-cols-3 md:overflow-visible" aria-label="Business areas">
        {businessServices.map((service, index) => {
          const Icon = icons[index];
          return <article key={service.name} className={`business-card snap-start shrink-0 w-[88%] sm:w-[65%] md:w-auto min-w-0 overflow-hidden rounded-lg border bg-card shadow-card flex flex-col ${service.primary ? 'border-primary' : 'border-border'}`}>
            <div className="relative aspect-[4/3] overflow-hidden">{index===0?<img src={images[index]} alt={imageAlts[index]} className="h-full w-full object-cover" loading="lazy" width="600" height="450" />:<BusinessPhoto property={index===2} className="h-full w-full object-cover"/>}{service.primary && <span className="absolute left-4 top-4 bg-primary text-primary-foreground text-xs font-semibold px-3 py-2 rounded-md">Core division</span>}</div>
            <div className="p-6 flex flex-col flex-1"><div className="flex gap-3 items-center mb-3"><Icon className="h-5 w-5 text-accent-foreground" /><h3 className="text-xl font-bold">{service.name}</h3></div><p className="text-sm text-muted-foreground leading-relaxed mb-6">{service.description}</p><Button asChild variant={service.primary ? 'default' : 'outline'} className="mt-auto justify-between"><Link to={service.path}>Explore {service.name}<ArrowRight /></Link></Button></div>
          </article>;
        })}
      </div>
      <p className="text-xs text-muted-foreground mt-3">Stock photography, not owned fleet or available listings. Kerala house: <a href="https://commons.wikimedia.org/wiki/File:Traditional_Houses_in_Kerala.jpg" className="underline">Dcastle PMC</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline">CC BY-SA 4.0</a> (resized).</p>
    </div>
  </section>;
}

function BusinessHero({ property }: { property?: boolean }) {
  const reduced = useReducedMotion();
  const cinematic = useFeature('cinematicAnimations') && !reduced;
  const profile = serviceProfiles[property ? '/real-estate' : '/logistics'];
  return <section className={`premium-service-hero ${property ? 'property-hero' : 'transport-hero'}`}>
    <div className={container}><Link to="/" className="business-text-link mb-8"><ArrowLeft size={16} />All businesses</Link>
      <div className="service-title-row"><div><p className="business-eyebrow">KN TRADERS / {property ? 'REAL ESTATE' : 'ALL-INDIA LOGISTICS'}</p><h1>{profile.headline}</h1><p className="service-hero-description">{profile.description}</p><Button asChild size="lg" className="h-auto min-h-12 py-3 whitespace-normal"><a href="#contact">{profile.action}<ArrowDown size={17} /></a></Button></div><BrandMark className="service-hero-mark" /></div>
      <motion.div initial={false} animate={cinematic ? { y: [14, 0] } : { y: 0 }} transition={{ duration: .7 }} className="service-hero-photo"><BusinessPhoto property={property} eager className="w-full h-full object-cover" /><span>{property ? 'PURPOSE. LOCATION. YOUR PRIORITIES.' : 'A CLEAR BRIEF. A CONSIDERED JOURNEY.'}</span></motion.div>
    </div>
  </section>;
}

function ServicesPage() {
  return <>
    <CompanyHero />
    <NextStepLauncher />
    <ServicesGrid />
    <CompanyIntroduction />
    <InternationalEnquiry />
    <CorporateEnquiry />
  </>;
}

function ServicePage({ property }: { property: boolean }) {
  return <>
    <BusinessHero property={property} />
    <p className="container mx-auto px-5 py-3 text-xs text-muted-foreground">Illustrative stock photography; not our fleet or property inventory.{property&&<> Kerala house by <a className="underline" href="https://commons.wikimedia.org/wiki/File:Traditional_Houses_in_Kerala.jpg">Dcastle PMC</a>, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, resized.</>}</p>
    <ServiceOverview path={property ? '/real-estate' : '/logistics'} />
    <Suspense fallback={<p role="status" className="container mx-auto px-5 py-10">Loading the enquiry brief…</p>}>{property ? <RealEstateExperience /> : <LogisticsExperience />}</Suspense>
  </>;
}

export default function BusinessExperience() {
  const path = useLocation().pathname.replace(/\/+$/, '');
  return <div className="business-preview corporate-experience min-h-screen bg-background text-foreground" data-cinematic={useFeature('cinematicAnimations') ? 'on' : 'off'}>
    <a className="corporate-skip" href="#company-main">Skip to content</a>
    <CorporateNavigation />
    <main id="company-main">{path === '/services' || path === '' ? <ServicesPage /> : <ServicePage property={path === '/real-estate'} />}</main>
    <footer className="premium-business-footer"><div className={container}><div className="footer-brand-row"><BrandMark className="footer-brand-mark" /><div><p className="text-2xl font-semibold">A conversation worth starting.</p><a className="business-text-link" href="tel:+919497871067">+91 9497871067 <ArrowRight size={18} /></a><a className="block text-sm py-3" href={`mailto:${businessDetails.email.work}`}>{businessDetails.email.work}</a><p className="text-sm text-muted-foreground">Pattambi · Palakkad · Kerala</p></div></div><nav aria-label="Business footer" className="footer-links">{businessServices.map(s => <Link key={s.name} to={s.path}>{s.name}</Link>)}<Link to="/rates">Scrap rates</Link><Link to="/blog">Material guides</Link><Link to="/contact">Contact</Link></nav><div className="footer-bottom"><span>© {new Date().getFullYear()} KN TRADERS</span><span>{businessDetails.hours.days}: {businessDetails.hours.time}</span><a href="https://kntraders.com">kntraders.com</a></div></div></footer>
  </div>;
}