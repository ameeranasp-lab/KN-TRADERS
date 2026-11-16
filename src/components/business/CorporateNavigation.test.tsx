import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import CorporateNavigation from './CorporateNavigation';
import { getPageSeo } from '../../lib/seo';
const originalScroll = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView');
beforeAll(()=>Object.defineProperty(HTMLElement.prototype,'scrollIntoView',{configurable:true,value:vi.fn()}));
afterAll(()=>{
 if(originalScroll)Object.defineProperty(HTMLElement.prototype,'scrollIntoView',originalScroll);
 else delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
});
afterEach(cleanup);
it('opens with a named toggle, closes on Escape and returns focus',()=>{
 render(<MemoryRouter><CorporateNavigation/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'Open company menu'}));
 expect(screen.getByRole('link',{name:'Scrap trading'})).toHaveFocus();
 const close=screen.getByRole('button',{name:'Close company menu'});
 expect(close).toHaveAttribute('aria-expanded','true');
 close.focus();fireEvent.keyDown(close,{key:'Escape'});
 expect(screen.getByRole('button',{name:'Open company menu'})).toHaveFocus();
 expect(screen.getByRole('button',{name:'Open company menu'})).toHaveAttribute('aria-expanded','false');
});
it('provides direct service and tracking routes and dismisses the mobile disclosure on an outside click',()=>{
 render(<MemoryRouter><CorporateNavigation/></MemoryRouter>);
 expect(screen.getByRole('link',{name:'Scrap trading'})).toHaveAttribute('href','/scrap-trading');
 expect(screen.getByRole('link',{name:'Logistics'})).toHaveAttribute('href','/logistics');
 expect(screen.getByRole('link',{name:'Property'})).toHaveAttribute('href','/real-estate');
 expect(screen.getByRole('link',{name:'Track a request'})).toHaveAttribute('href','/track-request');
 fireEvent.click(screen.getByRole('button',{name:'Open company menu'}));
 fireEvent.pointerDown(document.body);
 expect(screen.getByRole('button',{name:'Open company menu'})).toHaveAttribute('aria-expanded','false');
});
it('searches public guides and divisions without exposing customer/admin records',async()=>{
 render(<MemoryRouter><CorporateNavigation/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'Search services and guides'}));
 const input=screen.getByRole('combobox',{name:'Search services and guides'});
 fireEvent.change(input,{target:{value:'logistics'}});
 await waitFor(()=>expect(screen.getByRole('option',{name:name=>name.startsWith(getPageSeo('/logistics')!.title)})).toBeInTheDocument());
 fireEvent.change(input,{target:{value:'admin'}});
 expect(screen.getByRole('status')).toHaveTextContent('No matching pages');
});
