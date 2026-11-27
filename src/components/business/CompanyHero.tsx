import { useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, LocateFixed, MapPin } from 'lucide-react';
import { useFeature } from '@/hooks/useSiteSettings';
import { companyDivisions as divisions, companyPresentation } from '@/data/companyPresentation';
import HeroSculpture from '@/components/brand/HeroSculpture';
import type { NextStepDivision } from '@/lib/publicDiscovery';
import './company-hero.css';

const artworkDivisions = ['scrap', 'logistics', 'property'] as const;
const launcherDivisions: NextStepDivision[] = ['scrap', 'transport', 'property'];

type HeroProps = {
  selectedDivision?: NextStepDivision;
  onDivisionChange?: (division: NextStepDivision) => void;
};

export default function CompanyHero({ selectedDivision, onDivisionChange }: HeroProps = {}) {
  const [localIndex, setLocalIndex] = useState(0);
  const index = selectedDivision ? launcherDivisions.indexOf(selectedDivision) : localIndex;
  const active = divisions[index];
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();
  const cinematic = useFeature('cinematicAnimations') && !reduced;

  function selectDivision(next: number) {
    setLocalIndex(next);
    onDivisionChange?.(launcherDivisions[next]);
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    const last = divisions.length - 1;
    const positions: Record<string, number> = {
      Home: 0,
      End: last,
      ArrowRight: (current + 1) % divisions.length,
      ArrowLeft: (current + last) % divisions.length,
    };
    const next = positions[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectDivision(next);
    tabs.current[next]?.focus();
  }

  return (
    <section className="company-hero" aria-labelledby="company-title" data-motion={cinematic ? 'on' : 'off'}>
      <div className="container mx-auto px-5 md:px-8">
        <div className="company-hero-layout">
          <div className="company-hero-intro">
            <p className="company-location"><MapPin size={15} aria-hidden />{companyPresentation.eyebrow}</p>
            <h1 id="company-title" aria-label={[companyPresentation.brand, ...companyPresentation.headline].join(' ')}>
              <span className="sr-only">{companyPresentation.brand} </span>
              {companyPresentation.headline.map((line, i) => (
                <span className="company-headline-line" key={line}>{line}{i < companyPresentation.headline.length - 1 ? ' ' : ''}</span>
              ))}
            </h1>
            <p className="company-intro-copy">{companyPresentation.description}</p>
            <div className="company-hero-actions">
              <Link className="company-hero-cta" to={active.enquiryHref}>Start an enquiry<ArrowUpRight size={18} aria-hidden /></Link>
              <a className="company-hero-explore" href="#businesses">Explore our businesses<ArrowDown size={16} aria-hidden /></a>
            </div>
          </div>

          <div className="division-showcase">
            <div className="division-switcher" role="tablist" aria-label="Choose a business division">
              {divisions.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  id={`division-tab-${i}`}
                  aria-selected={index === i}
                  aria-controls={`division-panel-${i}`}
                  tabIndex={index === i ? 0 : -1}
                  ref={button => { tabs.current[i] = button; }}
                  onClick={() => selectDivision(i)}
                  onKeyDown={event => handleKey(event, i)}
                >
                  {item.name}
                </button>
              ))}
            </div>
            {divisions.map((item, i) => (
              <div
                key={item.name}
                role="tabpanel"
                hidden={i !== index}
                id={`division-panel-${i}`}
                aria-labelledby={`division-tab-${i}`}
                tabIndex={0}
                className="division-showcase-panel"
              >
                {index === i && <>
                  <div className="division-blueprint">
                    <div className="drawing-register" aria-hidden="true"><i /><i /><i /><i /></div>
                    <HeroSculpture division={artworkDivisions[i]} />
                    <p className="division-caption">{item.caption}</p>
                  </div>
                  <motion.div
                    className="division-showcase-copy"
                    initial={false}
                    animate={cinematic ? { y: [6, 0] } : { y: 0 }}
                    transition={{ duration: .35 }}
                  >
                    <h2>{item.heading}</h2>
                    <p>{item.detail}</p>
                    <div className="division-showcase-links">
                      <Link to={item.path}>{item.action}<ArrowRight size={15} aria-hidden /></Link>
                      <Link to={item.secondaryPath}>{item.secondary}<ArrowUpRight size={15} aria-hidden /></Link>
                    </div>
                  </motion.div>
                </>}
              </div>
            ))}
          </div>
        </div>

        <div className="company-hero-foot">
          <span>{companyPresentation.tagline}</span>
          <Link to="/track-request"><LocateFixed size={16} aria-hidden />Track a request<ArrowUpRight size={14} aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}
