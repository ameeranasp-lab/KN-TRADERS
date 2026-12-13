import { Localized } from '../../lib/siteLanguage';
import PublicSearch from './PublicSearch';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { Button } from '@/components/ui/button';
import { useFeature } from '@/hooks/useSiteSettings';
import './public-content.css';

export default function CorporateNavigation({ home = false }: { home?: boolean }) {
  const showRates = useFeature('showRates');
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const { pathname, hash } = useLocation();
  useEffect(() => setOpen(false), [pathname, hash]);
  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus();
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', escape); document.removeEventListener('pointerdown', outside); };
  }, [open]);
  return <Localized>{<header ref={header} className="corporate-header"><div className="corporate-reading-progress" aria-hidden="true"/><div className="container mx-auto px-5 md:px-8">
    <div className="corporate-topbar"><Link to="/" aria-label="KN TRADERS home" className="corporate-brand"><BrandMark compact /></Link>
      <div className="flex items-center gap-1 lg:order-last"><PublicSearch /><Button ref={toggle} type="button" variant="ghost" size="icon" className="corporate-menu-button lg:hidden" aria-expanded={open} aria-controls="corporate-menu" aria-label={open ? 'Close company menu' : 'Open company menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button></div>
      <nav aria-label="Company navigation" id="corporate-menu" className={`corporate-menu service-navigation ${open ? 'is-open' : ''}`}>
        {home && showRates && <NavLink ref={firstLink} to="/rates">Scrap rates</NavLink>}
        <NavLink ref={home && showRates ? undefined : firstLink} to="/scrap-trading">Scrap trading</NavLink><NavLink to="/logistics">Logistics</NavLink><NavLink to="/real-estate">Property</NavLink><NavLink to="/track-request">Track a request</NavLink><NavLink to="/contact" className="corporate-contact">Contact us <ArrowUpRight size={16} aria-hidden /></NavLink>
      </nav></div>
  </div></header>}</Localized>;
}

