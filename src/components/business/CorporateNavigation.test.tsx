import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import CorporateNavigation from './CorporateNavigation';
afterEach(cleanup);
it('opens with a named toggle, closes on Escape and returns focus',()=>{
 render(<MemoryRouter><CorporateNavigation/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'Open company menu'}));
 const close=screen.getByRole('button',{name:'Close company menu'});
 expect(close).toHaveAttribute('aria-expanded','true');
 close.focus();fireEvent.keyDown(close,{key:'Escape'});
 expect(screen.getByRole('button',{name:'Open company menu'})).toHaveFocus();
 expect(screen.getByRole('button',{name:'Open company menu'})).toHaveAttribute('aria-expanded','false');
});
it('searches public guides and divisions without exposing customer/admin records',()=>{
 render(<MemoryRouter><CorporateNavigation/></MemoryRouter>);
 const input=screen.getByLabelText('Search services and guides');
 fireEvent.change(input,{target:{value:'logistics'}});
 expect(screen.getByRole('link',{name:'Logistics Enquiries | KN TRADERS'})).toHaveAttribute('href','/logistics');
 fireEvent.change(input,{target:{value:'admin'}});
 expect(screen.getByRole('status')).toHaveTextContent('No matching pages');
});
