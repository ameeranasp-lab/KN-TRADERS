import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useFeature } from '@/hooks/useSiteSettings';
import { companyDivisions as divisions, companyPresentation } from '@/data/companyPresentation';
import HeroSculpture from '@/components/brand/HeroSculpture';

const artworkDivisions = ['scrap', 'logistics', 'property'] as const;

export default function CompanyHero() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();
  const cinematic = useFeature('cinematicAnimations') && !reduced;
  const division = divisions[index];

  return <section className="quiet-company-hero" aria-labelledby="company-title">
    <div className="container mx-auto px-5 md:px-8">
      <div className="quiet-hero-layout">
        <motion.div className="quiet-hero-intro" initial={false} animate={cinematic ? { y: [10, 0] } : { y: 0 }} transition={{ duration: .8 }}>
          <p className="business-eyebrow">{companyPresentation.eyebrow}</p>
          <h1 id="company-title"><span className="quiet-hero-brand">{companyPresentation.brand}</span>{' '}{companyPresentation.headline.map((line, lineIndex) => <motion.span key={line} className={`alive-headline-line ${lineIndex === 1 ? 'brand-blue-text' : ''}`} initial={false} animate={cinematic ? { y: [20, 0] } : { y: 0 }} transition={{ duration: .85, delay: lineIndex * .12, ease: [.22, 1, .36, 1] }}>{line}{lineIndex === 0 ? ' ' : ''}</motion.span>)}</h1>
          <p className="quiet-hero-description">{companyPresentation.description}</p>
          <div className="quiet-hero-actions"><a className="quiet-primary-link" href="#businesses">Explore our businesses<ArrowUpRight size={17} aria-hidden /></a><a className="quiet-secondary-link" href="#next-step">Start an enquiry<ArrowDown size={15} aria-hidden /></a></div>
        </motion.div>
        <div className="quiet-hero-showcase">
          {divisions.map((item, panelIndex) => <div key={item.name} role="tabpanel" hidden={panelIndex !== index} id={`division-panel-${panelIndex}`} aria-labelledby={`division-tab-${panelIndex}`} tabIndex={0} className="quiet-division-panel">{panelIndex === index && <>
            <div className="quiet-hero-drawing"><HeroSculpture division={artworkDivisions[index]} /></div>
            <motion.div className="quiet-division-copy" key={division.name} initial={false} animate={cinematic ? { y: [10, 0] } : { y: 0 }} transition={{ duration: .45 }}><span className="quiet-study-index">{division.number} / {division.name}</span><h2>{division.heading}</h2><p>{division.detail}</p><div className="quiet-division-actions"><Link to={division.path}>{division.action}<ArrowUpRight size={15} aria-hidden /></Link><Link to={division.secondaryPath} className="quiet-division-more">{division.secondary}<ArrowUpRight size={14} aria-hidden /></Link></div></motion.div>
          </>}</div>)}
          <div className="quiet-division-tabs" role="tablist" aria-label="Choose a business division">{divisions.map((item, i) => <button type="button" key={item.name} role="tab" id={`division-tab-${i}`} aria-selected={index === i} aria-controls={`division-panel-${i}`} tabIndex={index === i ? 0 : -1} ref={element => { tabs.current[i] = element; }} onClick={() => setIndex(i)} onKeyDown={event => {
            const next = event.key === 'ArrowRight' ? (i + 1) % 3 : event.key === 'ArrowLeft' ? (i + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : null;
            if (next !== null) { event.preventDefault(); setIndex(next); tabs.current[next]?.focus(); }
          }}><span className="alive-tab-index">{item.number}</span><span className="alive-tab-label">{item.name}</span>{index === i && (cinematic ? <motion.span className="alive-tab-active" layoutId="company-division-active" transition={{ type: 'spring', stiffness: 380, damping: 34 }} aria-hidden /> : <span className="alive-tab-active" aria-hidden />)}</button>)}</div>
        </div>
      </div>
      <div className="quiet-hero-foot"><span>Material value. Thoughtful movement. New possibilities.</span><a href="#businesses" aria-label="Scroll to our businesses"><ArrowDown size={17} aria-hidden /></a></div>
    </div>
  </section>;
}
