import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { Localized, SiteLanguageProvider, setSiteLanguage } from './siteLanguage';
import { translateSiteText } from './siteTranslations';
import SiteLanguageBar from '../components/SiteLanguageBar';
beforeEach(()=>{localStorage.clear();setSiteLanguage('en');});
afterEach(()=>{cleanup();localStorage.clear();setSiteLanguage('en');});
it('keeps one site-wide language selection across routes and reloads without changing field or option values',()=>{
 function View(){return <MemoryRouter><SiteLanguageProvider><SiteLanguageBar/><Routes><Route path="/" element={<Localized><h1>AI tools</h1><Link to="/logistics">Logistics</Link><input aria-label="Your name" defaultValue="Copper"/><select aria-label="Unit"><option>kg</option></select></Localized>}/><Route path="/logistics" element={<Localized><h1>Logistics</h1><Link to="/">Home</Link></Localized>}/></Routes></SiteLanguageProvider></MemoryRouter>}
 const first=render(<View/>);fireEvent.change(screen.getByLabelText('Your name'),{target:{value:'Customer name'}});fireEvent.click(screen.getByRole('button',{name:'മലയാളം'}));
 expect(screen.getByRole('heading')).toHaveTextContent('AI സഹായങ്ങൾ');expect(document.documentElement.lang).toBe('ml');expect(screen.getByRole('textbox')).toHaveValue('Customer name');expect(screen.getByRole('combobox')).toHaveValue('kg');expect(screen.getByRole('option')).toHaveTextContent('കിലോ');
 fireEvent.click(screen.getByRole('link',{name:'ലോജിസ്റ്റിക്സ്'}));expect(screen.getByRole('heading')).toHaveTextContent('ലോജിസ്റ്റിക്സ്');expect(screen.getAllByRole('group')).toHaveLength(1);first.unmount();
 render(<View/>);expect(screen.getByRole('button',{name:'മലയാളം'})).toHaveAttribute('aria-pressed','true');fireEvent.click(screen.getByRole('button',{name:'हिंदी'}));expect(screen.getByRole('heading')).toHaveTextContent('AI टूल');
});
it('keeps untranslated text intact and does not translate record values or destinations',()=>{
 expect(translateSiteText('  Unknown technical grade  ','ml')).toBe('  Unknown technical grade  ');
 render(<MemoryRouter><SiteLanguageProvider><Localized><a href="/rates?material=Copper">Scrap rates</a><span translate="no">Copper</span><textarea defaultValue="Copper" aria-label="Notes"/></Localized></SiteLanguageProvider></MemoryRouter>);
 act(()=>setSiteLanguage('hi')); 
 expect(screen.getByRole('link')).toHaveAttribute('href','/rates?material=Copper');expect(screen.getByRole('textbox')).toHaveValue('Copper');
});
