import PublicSearch from './PublicSearch';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import logo from '@/assets/kn-traders-logo-new.png';
import { businessServices } from '@/lib/businessPreview';

export default function CorporateNavigation() {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  useEffect(() => setOpen(false), [pathname, hash]);
  return <header className="corporate-header" onKeyDown={e => { if(e.key === 'Escape' && open) { setOpen(false); document.querySelector<HTMLButtonElement>('.corporate-menu-button')?.focus(); } }}><div className="container mx-auto px-5 md:px-8">
    <div className="flex items-center justify-between gap-5 py-4"><Link to="/" aria-label="KN TRADERS home" className="flex items-center gap-3 shrink-0"><img src={logo} alt="" width="60" height="48" className="h-12 w-auto object-contain" /><span className="font-bold text-lg tracking-tight">KN TRADERS<span className="block text-[10px] tracking-[.16em] font-medium text-muted-foreground">SCRAP · LOGISTICS · REAL ESTATE</span></span></Link>
      <button type="button" className="corporate-menu-button lg:hidden" aria-expanded={open} aria-controls="corporate-menu" aria-label={open ? 'Close company menu' : 'Open company menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav aria-label="Company navigation" id="corporate-menu" className={`corporate-menu ${open ? 'is-open' : ''}`} onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); document.querySelector<HTMLButtonElement>('.corporate-menu-button')?.focus(); } }}>
        <NavLink to="/" end>Home</NavLink><NavLink to="/services">Our Businesses</NavLink><NavLink to="/about">About</NavLink><NavLink to="/blog">Insights</NavLink><PublicSearch /><NavLink to="/contact" className="corporate-contact">Get in touch <ArrowUpRight size={16} /></NavLink>
      </nav></div>
    <nav aria-label="Business divisions" className="corporate-divisions">{businessServices.map(s => <NavLink key={s.path} to={s.path}>{s.name}<ArrowUpRight size={13} aria-hidden="true" /></NavLink>)}</nav>
  </div></header>;
}
