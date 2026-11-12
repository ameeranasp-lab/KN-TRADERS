import PublicSearch from './PublicSearch';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { Button } from '@/components/ui/button';
import { businessServices } from '@/lib/businessPreview';

export default function CorporateNavigation() {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  useEffect(() => setOpen(false), [pathname, hash]);
  return <header className="corporate-header" onKeyDown={e => { if(e.key === 'Escape' && open) { setOpen(false); document.querySelector<HTMLButtonElement>('.corporate-menu-button')?.focus(); } }}><div className="container mx-auto px-5 md:px-8">
    <div className="corporate-topbar"><Link to="/" aria-label="KN TRADERS home" className="corporate-brand"><BrandMark compact /><span className="corporate-brand-caption">PATTAMBI, KERALA<br /><span>THREE DIVISIONS. ONE IDENTITY.</span></span></Link>
      <div className="flex items-center gap-1 lg:order-last"><PublicSearch /><Button type="button" variant="ghost" size="icon" className="corporate-menu-button lg:hidden" aria-expanded={open} aria-controls="corporate-menu" aria-label={open ? 'Close company menu' : 'Open company menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button></div>
      <nav aria-label="Company navigation" id="corporate-menu" className={`corporate-menu ${open ? 'is-open' : ''}`} onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); document.querySelector<HTMLButtonElement>('.corporate-menu-button')?.focus(); } }}>
        <NavLink to="/" end>Home</NavLink><NavLink to="/rates">Scrap rates</NavLink><NavLink to="/about">About</NavLink><NavLink to="/blog">Insights</NavLink><NavLink to="/contact" className="corporate-contact">Get in touch <ArrowUpRight size={16} /></NavLink>
      </nav></div>
    <nav aria-label="Business divisions" className="corporate-divisions">{businessServices.map(s => <NavLink key={s.path} to={s.path}>{s.name}<ArrowUpRight size={13} aria-hidden="true" /></NavLink>)}</nav>
  </div></header>;
}
