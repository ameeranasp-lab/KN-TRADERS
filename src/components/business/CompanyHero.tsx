import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/BrandMark';
import { useFeature } from '@/hooks/useSiteSettings';
import scrap from '@/assets/hero-industrial-premium.jpg';
import BusinessPhoto from './BusinessPhoto';
import { companyDivisions as divisions, companyPresentation } from '@/data/companyPresentation';

export default function CompanyHero() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();
  const cinematic = useFeature('cinematicAnimations') && !reduced;
  const division = divisions[index];
  return <section className="premium-company-hero" aria-labelledby="company-title">
    <div className="container mx-auto px-5 md:px-8">
      <motion.div className="company-title-row" initial={false} animate={cinematic ? { y: [16, 0] } : { y: 0 }} transition={{ duration: .8, ease: [.22, 1, .36, 1] }}><div><p className="business-eyebrow">{companyPresentation.eyebrow}</p><h1 id="company-title">{companyPresentation.brand}{' '}<span>{companyPresentation.headline[0]}<br />{companyPresentation.headline[1]}</span></h1></div><BrandMark className="company-hero-mark" /></motion.div>
      <div className="division-tabs" role="tablist" aria-label="Choose a business division">{divisions.map((item, i) => <Button key={item.name} variant="ghost" role="tab" id={`division-tab-${i}`} aria-selected={index === i} aria-controls={`division-panel-${i}`} tabIndex={index === i ? 0 : -1} ref={element => { tabs.current[i] = element; }} onClick={() => setIndex(i)} onKeyDown={event => {
        const next = event.key === 'ArrowRight' ? (i + 1) % 3 : event.key === 'ArrowLeft' ? (i + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : null;
        if (next !== null) { event.preventDefault(); setIndex(next); tabs.current[next]?.focus(); }
      }}><span>{item.number}</span>{item.name}<ArrowUpRight size={17} /></Button>)}</div>
      {divisions.map((item, panelIndex) => <div key={item.name} role="tabpanel" hidden={panelIndex !== index} id={`division-panel-${panelIndex}`} aria-labelledby={`division-tab-${panelIndex}`} tabIndex={0} className="division-panel">{panelIndex === index && <>
        <div className="division-image"><motion.div key={index} initial={false} animate={cinematic ? { scale: [1.035, 1] } : { scale: 1 }} transition={{ duration: .65, ease: [.22, 1, .36, 1] }} className="h-full">{index === 0 ? <img src={scrap} alt="Illustrative industrial metal scrap" width={1440} height={960} fetchPriority="high" className="h-full w-full object-cover" /> : <BusinessPhoto property={index === 2} eager className="h-full w-full object-cover" />}</motion.div><span className="division-image-caption">{division.caption}</span></div>
        <motion.div key={division.name} initial={false} animate={cinematic ? { x: [12, 0] } : { x: 0 }} transition={{ duration: .45 }} className="division-copy"><p className="business-eyebrow">{index === 0 ? 'OUR CORE BUSINESS' : 'KN TRADERS / ' + division.name.toUpperCase()}</p><h2>{division.heading}</h2><p>{division.detail}</p><Button asChild size="lg" className="h-auto min-h-12 py-3 whitespace-normal"><Link to={division.path}>{division.action}<ArrowUpRight size={18} /></Link></Button><Link className="business-text-link" to={division.secondaryPath}>{division.secondary}<ArrowUpRight size={17} /></Link></motion.div>
      </>}</div>)}
      <div className="company-hero-foot"><p>{companyPresentation.location}</p><a href="#next-step">Find your next step <ArrowDown size={15} /></a></div>
    </div>
  </section>;
}
