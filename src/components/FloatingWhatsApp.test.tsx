import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import FloatingWhatsApp from './FloatingWhatsApp';
afterEach(cleanup);
describe('persistent human help',()=>{
 it.each([['/logistics','logistics'],['/real-estate','real-estate'],['/rates','scrap quotation'],['/','business']])('uses the right division from %s without adding customer details', (path,division)=>{
  render(<MemoryRouter initialEntries={[path]}><FloatingWhatsApp/></MemoryRouter>);
  const link=screen.getByRole('link',{name:'Contact us on WhatsApp'});
  const url=new URL(link.getAttribute('href')!);
  expect(url.origin+url.pathname).toBe('https://wa.me/919497871067');
  expect(url.searchParams.get('text')).toContain(division+' enquiry');
  expect(url.searchParams.get('text')).not.toMatch(/Phone:|Email:|Address:/);
  if(path!=='/rates')expect(link).toHaveClass('kn-business-contact');
 });
});
