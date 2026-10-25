import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, Building2, Check, ChevronLeft, ChevronRight, MapPin, MessageCircle, Phone, Recycle, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { businessServices, businessWhatsApp } from '@/lib/businessPreview';
import BusinessSeo from './BusinessSeo';
import logo from '@/assets/kn-traders-logo-new.png';
import scrapImage from '@/assets/hero-industrial-premium.jpg';
import logisticsImage from '@/assets/business/logistics.asset.json';
import propertyImage from '@/assets/business/real-estate.asset.json';
import './business.css';

const images = [scrapImage, logisticsImage.url, propertyImage.url];
const imageAlts = ['Illustrative industrial metal scrap', 'Illustrative transport truck, not the KN TRADERS fleet', 'Illustrative house, not a KN TRADERS property listing'];
const icons = [Recycle, Truck, Building2];
const container = 'container mx-auto px-5 md:px-8';

function Enquiry({ initialService }: { initialService: string }) {
  const [service, setService] = useState(initialService);
  return <section id="contact" className="bg-accent/40 border-t border-border scroll-mt-24">
    <div className={`${container} grid gap-8 md:grid-cols-2 md:gap-16 items-start`}>
      <div><p className="text-sm font-semibold text-accent-foreground mb-3">LET’S TALK</p><h2 className="text-3xl md:text-4xl font-bold mb-4">Start with a conversation.</h2><p className="text-muted-foreground max-w-lg">Tell us what you have in mind. Our team will discuss the details, availability and terms with you directly.</p><p className="mt-6 flex gap-2 items-center text-sm"><MapPin className="h-4 w-4 text-accent-foreground" />Pattambi, Palakkad, Kerala</p></div>
      <div className="space-y-5 min-w-0">
        <label id="service-label" className="block font-semibold text-sm">Your enquiry</label>
        <Select value={service} onValueChange={setService}><SelectTrigger aria-labelledby="service-label" className="h-12"><SelectValue /></SelectTrigger><SelectContent>{businessServices.map(s => <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}</SelectContent></Select>
        <div className="flex flex-col xl:flex-row gap-3"><Button size="lg" asChild><a href={businessWhatsApp(service)} target="_blank" rel="noopener noreferrer"><MessageCircle />Enquire on WhatsApp</a></Button><Button size="lg" variant="outline" asChild><a href="tel:+919497871067"><Phone />Call our team</a></Button></div>
        <p className="text-sm text-muted-foreground">WhatsApp opens with your selected service. No enquiry is submitted or stored on this website.</p>
        <div className="border-t border-border pt-4 text-sm space-y-2"><p className="font-medium">+91 9497871067</p><p className="break-all">Work: info@kntraders.com</p><p className="break-all text-muted-foreground">Support: kntraders1975@gmail.com</p></div>
      </div>
    </div>
  </section>;
}

function ServicesGrid({ compact = false }: { compact?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const element = track.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * .9, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return <section id="businesses" className="scroll-mt-24">
    <div className={container}>
      <div className="flex items-end justify-between gap-4 mb-8"><div><p className="text-sm font-semibold text-accent-foreground mb-3">OUR BUSINESSES</p><h2 className="text-3xl md:text-4xl font-bold">{compact ? 'Explore our other businesses.' : 'Three areas. One company.'}</h2></div><div className="flex gap-2 md:hidden shrink-0"><Button variant="outline" size="icon" aria-label="Previous business" onClick={() => move(-1)}><ChevronLeft /></Button><Button variant="outline" size="icon" aria-label="Next business" onClick={() => move(1)}><ChevronRight /></Button></div></div>
      <div ref={track} className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 md:grid md:grid-cols-3 md:overflow-visible" aria-label="Business areas">
        {businessServices.map((service, index) => {
          const Icon = icons[index];
          return <article key={service.name} className={`business-card snap-start shrink-0 w-[88%] sm:w-[65%] md:w-auto min-w-0 overflow-hidden rounded-lg border bg-card shadow-card flex flex-col ${service.primary ? 'border-primary' : 'border-border'}`}>
            <div className="relative aspect-[4/3] overflow-hidden"><img src={images[index]} alt={imageAlts[index]} className="h-full w-full object-cover" loading="lazy" width="600" height="450" />{service.primary && <span className="absolute left-4 top-4 bg-primary text-primary-foreground text-xs font-semibold px-3 py-2 rounded-md">Primary Business</span>}</div>
            <div className="p-6 flex flex-col flex-1"><div className="flex gap-3 items-center mb-3"><Icon className="h-5 w-5 text-accent-foreground" /><h3 className="text-xl font-bold">{service.name}</h3></div><p className="text-sm text-muted-foreground leading-relaxed mb-6">{service.description}</p><Button asChild variant={service.primary ? 'default' : 'outline'} className="mt-auto justify-between"><Link to={service.path}>Explore {service.name}<ArrowRight /></Link></Button></div>
          </article>;
        })}
      </div>
      <p className="text-xs text-muted-foreground mt-3">Illustrative imagery only; not evidence of our fleet, properties or completed work.</p>
    </div>
  </section>;
}

function ServicesPage() {
  return <>
    <section className="business-hero relative overflow-hidden bg-primary text-primary-foreground text-center">
      <img src={scrapImage} alt="" className="absolute inset-0 w-full h-full object-cover" width="1440" height="960" />
      <div className="absolute inset-0 hero-gradient opacity-90" />
      <div className={`${container} relative`}><img src={logo} alt="KN TRADERS official logo" className="h-24 md:h-32 w-auto max-w-full object-contain mx-auto mb-6" /><h1 className="text-4xl md:text-6xl font-bold">KN TRADERS</h1><p className="mt-4 text-lg md:text-2xl font-medium">Scrap Trading · Logistics · Real Estate</p><p className="mt-5 mx-auto max-w-2xl leading-relaxed text-base">Scrap trading is our primary activity. We also welcome logistics and real-estate enquiries — three business areas, with a direct conversation at the heart of each.</p><div className="flex flex-col sm:flex-row justify-center gap-3 mt-8"><Button size="lg" variant="secondary" asChild><a href="#businesses">Our businesses<ArrowDown /></a></Button><Button size="lg" variant="outline" className="bg-primary-foreground/10 text-primary-foreground border-primary-foreground/40 hover:bg-primary-foreground/20 hover:text-primary-foreground" asChild><Link to="/">Explore Scrap Trading<ArrowRight /></Link></Button></div></div>
    </section>
    <ServicesGrid />
    <section id="about-company" className="bg-secondary/60 border-y border-border scroll-mt-24"><div className={`${container} grid md:grid-cols-2 gap-8 md:gap-16`}><div><p className="text-sm font-semibold text-accent-foreground mb-3">ABOUT KN TRADERS</p><h2 className="text-3xl md:text-4xl font-bold">Rooted in Pattambi.<br />Open to your enquiry.</h2></div><div className="text-muted-foreground leading-relaxed space-y-4"><p>KN TRADERS is based in Pattambi, Palakkad, Kerala. Our primary activity is metal and industrial scrap trading, with an existing scrap-rate and selling-enquiry experience.</p><p>We also handle logistics and real-estate enquiries. Tell us your requirements so the team can discuss the scope and arrangements. Specific services and commercial terms are confirmed individually.</p><Link to="/" className="inline-flex gap-2 items-center text-accent-foreground font-semibold">Visit our scrap website<ArrowRight className="h-4 w-4" /></Link></div></div></section>
    <Enquiry initialService="Scrap Trading" />
  </>;
}

function ServicePage({ property }: { property: boolean }) {
  const name = property ? 'Real Estate' : 'Logistics';
  const details = property ? ['Your name and phone number', 'Email address, if you prefer', 'Nature of your property enquiry', 'Preferred location and property type', 'Budget or asking price, if relevant', 'Additional details and requirements'] : ['Your name and phone number', 'Email address, if you prefer', 'Origin and destination', 'Goods description', 'Approximate weight or dimensions', 'Preferred date and additional notes'];
  return <>
    <section className="business-hero relative overflow-hidden bg-primary text-primary-foreground">
      <img src={property ? propertyImage.url : logisticsImage.url} alt={property ? imageAlts[2] : imageAlts[1]} className="absolute inset-0 w-full h-full object-cover" width="1440" height="960" />
      <div className="absolute inset-0 hero-gradient opacity-90" />
      <div className={`${container} relative`}><Link to="/services" className="inline-flex gap-2 items-center text-sm mb-8"><ArrowLeft className="h-4 w-4" />All businesses</Link><p className="text-sm font-semibold mb-4">KN TRADERS / {name.toUpperCase()}</p><h1 className="text-4xl md:text-6xl font-bold">{name}</h1><p className="text-lg md:text-2xl font-medium mt-5 max-w-2xl">{property ? 'Your property enquiry starts here.' : 'Let’s discuss your transport requirement.'}</p><p className="mt-4 max-w-xl leading-relaxed">{property ? 'Share what you are looking for with KN TRADERS. Our team will discuss your enquiry and clarify the scope before any arrangements are made.' : 'Share the goods, the journey and your preferred timing with KN TRADERS. Availability, handling and commercial terms are discussed with our team.'}</p><Button variant="secondary" size="lg" className="mt-8" asChild><a href="#contact">Discuss your enquiry<ArrowDown /></a></Button></div>
    </section>
    <section><div className={`${container} grid md:grid-cols-2 gap-10 md:gap-20`}><div><p className="text-sm text-accent-foreground font-semibold mb-3">A CLEAR START</p><h2 className="text-3xl md:text-4xl font-bold mb-5">Bring the details.<br />We’ll talk through the rest.</h2><p className="text-muted-foreground leading-relaxed">{property ? 'This is a general property-enquiry page, not a property catalogue. Listings, locations, service scope and any commercial arrangement must be confirmed directly.' : 'This is an enquiry-led service. Vehicle options, operating areas, transport rates and arrangements need confirmation; no instant quote or guaranteed availability is offered here.'}</p><div className="border-l-2 border-primary pl-5 mt-8"><p className="text-sm font-semibold mb-2">Before making arrangements</p><p className="text-sm text-muted-foreground">{property ? 'Confirm the service scope and independently verify any property details and documents before proceeding.' : 'Confirm the goods, schedule, handling requirements and agreed terms with our team before proceeding.'}</p></div></div><div><h3 className="text-xl font-semibold mb-6">What to share with us</h3><ul className="space-y-4">{details.map(detail => <li key={detail} className="flex gap-3 text-muted-foreground"><Check className="h-5 w-5 text-accent-foreground shrink-0" />{detail}</li>)}</ul><p className="text-xs text-muted-foreground mt-6">Illustrative photography, {property ? 'not a property listing.' : 'not our fleet.'}</p></div></div></section>
    <section className="bg-secondary/60 border-y border-border"><div className={container}><h2 className="text-3xl font-bold mb-8">From enquiry to discussion.</h2><ol className="grid md:grid-cols-3 gap-8">{[{ title: 'Share your requirement', text: 'Call or open WhatsApp and tell us the essentials.' }, { title: 'Clarify the details', text: 'Discuss the scope, timing and any questions with our team.' }, { title: 'Confirm before proceeding', text: 'Agree the availability and commercial terms directly.' }].map((step, index) => <li key={step.title} className="border-t border-border pt-5"><span className="text-accent-foreground text-sm font-semibold">0{index + 1}</span><h3 className="font-semibold text-lg mt-3 mb-2">{step.title}</h3><p className="text-sm text-muted-foreground">{step.text}</p></li>)}</ol></div></section>
    <Enquiry key={name} initialService={name} /><ServicesGrid compact />
  </>;
}

export default function BusinessExperience() {
  const path = useLocation().pathname.replace(/\/+$/, '');
  return <div className="business-preview min-h-screen bg-background text-foreground">
    <BusinessSeo />
    <div className="bg-accent text-accent-foreground border-b border-border px-5 py-2 text-center text-xs font-medium">Business expansion preview · Enquiries by call or WhatsApp</div>
    <header className="border-b border-border bg-background"><div className={`${container} flex flex-wrap items-center justify-between gap-3 py-4`}><Link to="/services" className="flex gap-3 items-center"><img src={logo} alt="KN TRADERS" className="h-12 w-auto object-contain" /><span className="font-bold text-lg">KN TRADERS</span></Link><nav aria-label="Company navigation" className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium"><Link className="inline-flex items-center hover:text-accent-foreground" to="/services#businesses" onClick={() => { if (path === '/services') document.getElementById('businesses')?.scrollIntoView(); }}>Our Businesses</Link><Link className="inline-flex items-center hover:text-accent-foreground" to="/services#about-company" onClick={() => { if (path === '/services') document.getElementById('about-company')?.scrollIntoView(); }}>About KN TRADERS</Link><a href="#contact" className="inline-flex items-center hover:text-accent-foreground">Contact</a><Button variant="outline" asChild><Link to="/">Scrap website<ArrowRight /></Link></Button></nav></div></header>
    <main>{path === '/services' ? <ServicesPage /> : <ServicePage property={path === '/real-estate'} />}</main>
    <footer className="bg-primary text-primary-foreground"><div className={`${container} py-10 flex flex-col md:flex-row gap-6 justify-between`}><div className="font-bold text-xl">KN TRADERS<p className="text-sm font-normal mt-2">Scrap Trading · Logistics · Real Estate</p></div><nav aria-label="Business footer" className="flex flex-wrap gap-5 text-sm">{businessServices.map(s => <Link key={s.name} to={s.path} className="inline-flex items-center">{s.name}</Link>)}<Link to="/services" className="inline-flex items-center">Company entrance</Link></nav></div></footer>
  </div>;
}