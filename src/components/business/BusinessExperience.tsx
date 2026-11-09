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
import logo from '@/assets/kn-traders-logo-new.png';
import scrapImage from '@/assets/hero-industrial-premium.jpg';
import BusinessPhoto, { businessPhotos } from './BusinessPhoto';
const logisticsImage = businessPhotos.freight;
const propertyImage = businessPhotos.kerala;
import { motion, useReducedMotion } from 'framer-motion';
import { useFeature } from '@/hooks/useSiteSettings';
import { fadeInUp, popIn, staggerContainer } from '@/hooks/useMobileAnimations';
import PageTransition from '@/components/PageTransition';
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

function BusinessHero({ property, company = false }: { property?: boolean; company?: boolean }) {
  const reduced = useReducedMotion();
  const cinematic = useFeature('cinematicAnimations') && !reduced;
  const profile = serviceProfiles[property ? '/real-estate' : '/logistics'];
  const name = company ? 'Connecting industries. Creating opportunities.' : profile.headline;
  const Icon = property ? Building2 : Truck;
  return <section className={`business-hero ${company ? 'company-hero' : ''} relative min-h-[85vh] md:min-h-[600px] flex items-center justify-center overflow-hidden safe-area-top text-primary-foreground`} aria-label={name}>
    <div className="absolute inset-0 z-0">
      {company?<motion.img src={scrapImage} alt="" className="w-full h-full object-cover" initial={cinematic?{scale:1.1}:false} animate={{scale:1}} loading="eager" width="1440" height="960"/>:<BusinessPhoto property={property} eager className="w-full h-full object-cover"/>}
      <div className="absolute inset-0 hero-gradient opacity-90" />
      {cinematic && <div className="aurora-bg" aria-hidden />}
    </div>
    <div className={`${container} relative z-10 text-center`}>
      {!company && <Link to="/services" className="inline-flex gap-2 items-center text-sm mb-6"><ArrowLeft className="h-4 w-4" />All businesses</Link>}
      <motion.div variants={staggerContainer} initial={false} animate="visible" className="space-y-3 md:space-y-4">
        <motion.img src={logo} alt="KN TRADERS official logo" variants={popIn} className={`h-20 sm:h-24 md:h-32 w-auto max-w-full object-contain mx-auto drop-shadow-2xl ${cinematic ? 'float-y' : ''}`} />
        <motion.h1 variants={fadeInUp} className={`text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight `}>{name}</motion.h1>
        <motion.p variants={fadeInUp} className="text-base sm:text-lg md:text-2xl font-medium">{company ? 'Scrap Trading · Logistics · Real Estate' : property ? 'Your property enquiry starts here.' : 'Goods transport, planned around the requirement.'}</motion.p>
        <motion.p variants={fadeInUp} className="text-sm sm:text-base md:text-lg opacity-90 max-w-2xl mx-auto px-4">{company ? 'From metal and industrial scrap to transport and property requirements. Start a conversation with KN TRADERS, based in Pattambi, Kerala.' : property ? 'Tell us your preferred location, property type and requirements. Speak directly with our team about your next step.' : 'Share the goods, the journey and your preferred timing. Discuss availability, handling and arrangements directly with our team.'}</motion.p>
        <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center pt-4 pb-6 md:mb-12 px-4">
          <motion.div whileTap={cinematic ? {scale:.95} : undefined} whileHover={cinematic ? {scale:1.05} : undefined}>
            <Button size="lg" variant="accent" className={`w-full sm:w-auto text-base py-6 sm:py-4 ${cinematic ? 'animate-glow' : ''}`} asChild><a href={company ? '#businesses' : '#contact'}>{company ? 'Our businesses' : profile.action}<ArrowDown /></a></Button>
          </motion.div>
          {company && <motion.div whileTap={cinematic ? {scale:.95} : undefined} whileHover={cinematic ? {scale:1.05} : undefined}><Button size="lg" variant="outline" className="bg-white/10 border-white/20 text-primary-foreground hover:bg-white/20 hover:text-primary-foreground w-full sm:w-auto text-base py-6 sm:py-4" asChild><Link to="/scrap-trading">Explore Scrap Trading<ArrowRight /></Link></Button></motion.div>}
        </motion.div>
      </motion.div>
    </div>
    {cinematic && <motion.div aria-hidden className="absolute bottom-20 right-16 hidden md:block pointer-events-none" animate={{y:[0,-10,0],rotate:[0,5,0,-5,0]}} transition={{duration:3,repeat:Infinity,ease:'easeInOut'}}><Icon className="w-8 h-8 text-secondary opacity-60" /></motion.div>}
  </section>;
}

function ServicesPage() {
  return <>
    <BusinessHero company />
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
  return <div className="business-preview corporate-experience min-h-screen bg-background text-foreground">
    <a className="corporate-skip" href="#company-main">Skip to content</a>
    <CorporateNavigation />
    <PageTransition key={path}><main id="company-main">{path === '/services' || path === '' ? <ServicesPage /> : <ServicePage property={path === '/real-estate'} />}</main></PageTransition>
    <footer className="bg-primary text-primary-foreground"><div className={`${container} py-10 flex flex-col md:flex-row gap-6 justify-between`}><div className="font-bold text-xl"><img src={logo} alt="KN TRADERS" className="h-16 w-auto object-contain mb-3" loading="lazy" />KN TRADERS<p className="text-sm font-normal mt-2">Scrap Trading · Logistics · Real Estate</p></div><nav aria-label="Business footer" className="flex flex-wrap gap-5 text-sm">{businessServices.map(s => <Link key={s.name} to={s.path} className="inline-flex items-center">{s.name}</Link>)}<Link to="/" className="inline-flex items-center">Company home</Link><Link to="/contact" className="inline-flex items-center">Contact</Link></nav></div></footer>
  </div>;
}