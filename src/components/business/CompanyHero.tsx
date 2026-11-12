import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/BrandMark';
import { useFeature } from '@/hooks/useSiteSettings';
import scrap from '@/assets/hero-industrial-premium.jpg';
import BusinessPhoto from './BusinessPhoto';

const divisions = [
  { name: 'Scrap Trading', number: '01', heading: 'Value in every material.', detail: 'Metal and industrial scrap is our core. Explore buying rates, understand your materials and prepare a lot for assessment.', action: 'Explore scrap rates', path: '/rates', secondary: 'Explore Scrap Trading', secondaryPath: '/scrap-trading', caption: 'METAL · MACHINERY · INDUSTRIAL LOTS' },
  { name: 'Logistics', number: '02', heading: 'A considered way forward.', detail: 'All-India transport coordination, shaped around your cargo, route and handling requirements. Discuss arrangements before dispatch.', action: 'Build your transport brief', path: '/logistics#contact', secondary: 'Explore Logistics', secondaryPath: '/logistics', caption: 'ALL INDIA · ROUTE · CARGO · HANDLING' },
  { name: 'Real Estate', number: '03', heading: 'Space for what comes next.', detail: 'Buying, selling, renting or letting. Bring your location, purpose and priorities together for a clearer property conversation.', action: 'Build your property brief', path: '/real-estate#contact', secondary: 'Explore Real Estate', secondaryPath: '/real-estate', caption: 'PURPOSE · LOCATION · POSSIBILITIES' },
];

export default function CompanyHero() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();
  const cinematic = useFeature('cinematicAnimations') && !reduced;
  const division = divisions[index];
  return <section className="premium-company-hero" aria-labelledby="company-title">
    <div className="container mx-auto px-5 md:px-8">
      <div className="company-title-row"><div><p className="business-eyebrow">INDEPENDENT SPIRIT. INDUSTRIAL FOCUS.</p><h1 id="company-title">KN TRADERS<span>Materials. Movement.<br />Possibilities.</span></h1></div><BrandMark className="company-hero-mark" /></div>
      <div className="division-tabs" role="tablist" aria-label="Choose a business division">{divisions.map((item, i) => <Button key={item.name} variant="ghost" role="tab" id={`division-tab-${i}`} aria-selected={index === i} aria-controls={`division-panel-${i}`} tabIndex={index === i ? 0 : -1} ref={element => { tabs.current[i] = element; }} onClick={() => setIndex(i)} onKeyDown={event => {
        const next = event.key === 'ArrowRight' ? (i + 1) % 3 : event.key === 'ArrowLeft' ? (i + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : null;
        if (next !== null) { event.preventDefault(); tabs.current[next]?.focus(); }
      }}><span>{item.number}</span>{item.name}<ArrowUpRight size={17} /></Button>)}</div>
      <div role="tabpanel" id={`division-panel-${index}`} aria-labelledby={`division-tab-${index}`} tabIndex={0} className="division-panel">
        <div className="division-image"><motion.div key={index} initial={false} animate={cinematic ? { scale: [1.035, 1] } : { scale: 1 }} transition={{ duration: .65, ease: [.22, 1, .36, 1] }} className="h-full">{index === 0 ? <img src={scrap} alt="Illustrative industrial metal scrap" width={1440} height={960} fetchPriority="high" className="h-full w-full object-cover" /> : <BusinessPhoto property={index === 2} eager className="h-full w-full object-cover" />}</motion.div><span className="division-image-caption">{division.caption}</span></div>
        <motion.div key={division.name} initial={false} animate={cinematic ? { x: [12, 0] } : { x: 0 }} transition={{ duration: .45 }} className="division-copy"><p className="business-eyebrow">{index === 0 ? 'OUR CORE BUSINESS' : 'KN TRADERS / ' + division.name.toUpperCase()}</p><h2>{division.heading}</h2><p>{division.detail}</p><Button asChild size="lg" className="h-auto min-h-12 py-3 whitespace-normal"><Link to={division.path}>{division.action}<ArrowUpRight size={18} /></Link></Button><Link className="business-text-link" to={division.secondaryPath}>{division.secondary}<ArrowUpRight size={17} /></Link></motion.div>
      </div>
      <div className="company-hero-foot"><p>BASED IN PATTAMBI, PALAKKAD, KERALA</p><a href="#next-step">Find your next step <ArrowDown size={15} /></a></div>
    </div>
  </section>;
}