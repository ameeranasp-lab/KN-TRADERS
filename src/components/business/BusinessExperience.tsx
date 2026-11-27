import { lazy, Suspense, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { businessServices } from '@/lib/businessPreview';
import CorporateNavigation from './CorporateNavigation';
import CompanyIntroduction from './CompanyIntroduction';
import ServiceOverview from './ServiceOverview';
import { serviceProfiles } from '@/data/serviceProfiles';
import { companyDivisions } from '@/data/companyPresentation';
import BrandMark from '@/components/BrandMark';
import CompanyHero from './CompanyHero';
import NextStepLauncher from './NextStepLauncher';
import DivisionArtwork from './DivisionArtwork';
import { businessDetails } from '@/lib/businessDetails';
import { useFeature } from '@/hooks/useSiteSettings';
import HomeContact from './HomeContact';
import BrandReveal from '@/components/brand/BrandMotion';
import type { NextStepDivision } from '@/lib/publicDiscovery';
import './business.css';
import './service-directory.css';

const LogisticsExperience = lazy(() => import('./LogisticsExperience'));
const RealEstateExperience = lazy(() => import('./RealEstateExperience'));
const artworkDivisions = ['scrap', 'logistics', 'property'] as const;
const container = 'container mx-auto px-5 md:px-8';

export function ServicesGrid() {
  return (
    <section id="businesses" className="company-directory" aria-labelledby="our-businesses-title">
      <div className={container}>
        <BrandReveal className="company-directory-heading">
          <h2 id="our-businesses-title">Our businesses</h2>
        </BrandReveal>
        <div className="company-directory-list">
          {businessServices.map((service, index) => {
            const division = companyDivisions.find(item => item.secondaryPath === service.path);
            return (
              <BrandReveal as="article" key={service.path} className="company-directory-item" delay={index * .06}>
                <div className="company-directory-illustration">
                  <DivisionArtwork division={artworkDivisions[index]} variant="card" />
                </div>
                <div className="company-directory-description">
                  <h3>
                    <Link to={service.path}>{service.name}<ArrowUpRight size={20} aria-hidden /></Link>
                  </h3>
                  <p>{service.description}</p>
                </div>
                {division && (
                  <Link to={division.path} className="company-directory-action">
                    {division.action}<ArrowRight size={17} aria-hidden />
                  </Link>
                )}
              </BrandReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function BusinessHero({ property }: { property?: boolean }) {
  const reduced = useReducedMotion();
  const cinematic = useFeature('cinematicAnimations') && !reduced;
  const profile = serviceProfiles[property ? '/real-estate' : '/logistics'];
  return <section className="quiet-service-hero">
    <div className={container}>
      <Link to="/" className="quiet-back-link"><ArrowLeft size={14} aria-hidden />All businesses</Link>
      <div className="quiet-service-opening"><BrandReveal><p className="business-eyebrow">KN TRADERS / {property ? 'REAL ESTATE' : 'LOGISTICS'}</p><h1>{profile.headline}</h1><p className="service-opening-description">{profile.description}</p><Link to={profile.actionHref} className="quiet-primary-link">{profile.action}<ArrowDown size={16} aria-hidden /></Link></BrandReveal><BrandReveal className="quiet-service-opening-art" delay={.1}><DivisionArtwork division={property ? 'property' : 'logistics'} variant="hero" motion={cinematic} /></BrandReveal></div>
      <div className="quiet-opening-foot"><span>{property ? 'PURPOSE · LOCATION · YOUR PRIORITIES' : 'ROUTE · CARGO · HANDLING'}</span><span>{property ? '03' : '02'} / KN TRADERS</span></div>
    </div>
  </section>;
}

function ServicesPage() {
  const [division, setDivision] = useState<NextStepDivision>('scrap');
  return <><CompanyHero selectedDivision={division} onDivisionChange={setDivision} /><ServicesGrid /><NextStepLauncher selectedDivision={division} onDivisionChange={setDivision} /><CompanyIntroduction /><HomeContact /></>;
}

function ServicePage({ property }: { property: boolean }) {
  return <><BusinessHero property={property} /><ServiceOverview path={property ? '/real-estate' : '/logistics'} /><Suspense fallback={<p role="status" className="container mx-auto px-5 py-10">Loading the enquiry brief…</p>}>{property ? <RealEstateExperience /> : <LogisticsExperience />}</Suspense></>;
}

export default function BusinessExperience() {
  const path = useLocation().pathname.replace(/\/+$/, '');
  const cinematic = useFeature('cinematicAnimations');
  return <div className="business-preview corporate-experience min-h-screen bg-background text-foreground" data-cinematic={cinematic ? 'on' : 'off'}>
    <a className="corporate-skip" href="#company-main">Skip to content</a>
    <CorporateNavigation />
    <main id="company-main">{path === '/services' || path === '' ? <ServicesPage /> : <ServicePage property={path === '/real-estate'} />}</main>
    <footer className="premium-business-footer"><div className={container}>
      <div className="footer-brand-row"><div><p className="business-eyebrow">KN TRADERS</p><h2>A conversation<br />worth starting.</h2><a className="business-text-link" href={`tel:${businessDetails.telephone}`}>{businessDetails.phone}<ArrowUpRight size={17} aria-hidden /></a><a className="footer-email" href={`mailto:${businessDetails.email}`}>{businessDetails.email}</a><p className="footer-location">Pattambi · Palakkad · Kerala</p></div><BrandMark className="footer-brand-mark" /></div>
      <nav aria-label="Business footer" className="footer-links">{businessServices.map(s => <Link key={s.name} to={s.path}>{s.name}</Link>)}<Link to="/rates">Scrap rates</Link><Link to="/blog">Material guides</Link><Link to="/track-request">Track a request</Link><Link to="/privacy">Privacy</Link><Link to="/contact">Contact</Link></nav>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} KN TRADERS</span><span>{businessDetails.hours.days}: {businessDetails.hours.time}</span><a href="https://kntraders.com">kntraders.com</a></div>
    </div></footer>
  </div>;
}
