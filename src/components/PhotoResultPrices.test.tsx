import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Prices from './PhotoResultPrices';
const mock=vi.hoisted(()=>({rates:[] as unknown[],isLoading:false,error:null as string|null}));
vi.mock('../hooks/useScrapRates',()=>({useScrapRates:()=>mock}));
afterEach(()=>{cleanup();mock.rates=[];mock.error=null;});
const item={category:'Metal',material:'Aluminium',confidence:'medium' as const,description:'Possible alloy',estimatedWeight:null,estimatedPrice:null,ratePerKg:null};
it('shows actual published rates and the exact unit rather than AI supplied prices',()=>{
 mock.rates=[{id:'one',category:'Metal',material:'Aluminium',grade:'Heatsink',unit:'kg',rate:200,lastUpdated:new Date(Date.now()-1000).toISOString()}];
 render(<Prices items={[item]}/>);
 expect(screen.getByText(/₹200(?:\.00)?\/kg/)).toBeInTheDocument();
 expect(screen.getByText('Aluminium · Heatsink')).toBeInTheDocument();
});
it('offers WhatsApp when identification is missing or uncertain',()=>{
 render(<Prices items={[]}/>);
 expect(screen.getByText(/could not reliably identify/)).toBeInTheDocument();
 expect(screen.getByRole('link',{name:'Ask KN TRADERS on WhatsApp'})).toHaveAttribute('href',expect.stringContaining('https://wa.me/919497871067'));
});
