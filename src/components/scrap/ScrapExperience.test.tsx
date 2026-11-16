import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,within,cleanup} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
vi.mock('@/hooks/useScrapRates',()=>({useScrapRates:()=>({rates:[
 {id:'c',category:'Metal',material:'Copper',rate:200,unit:'kg',description:'Wire',trend:'stable',lastUpdated:new Date().toISOString()},
 {id:'p',category:'Electronics',material:'Laptop',rate:1000,unit:'piece',description:'Computer',trend:'stable',lastUpdated:new Date().toISOString()},
 {id:'q',category:'Industrial',material:'Machinery',rate:0,unit:'tonne',description:'Assessment required',trend:'stable',lastUpdated:new Date().toISOString()}
]})}));
vi.mock('@/lib/postalPin',()=>({validPinFormat:(pin:string)=>/^[1-9]\d{5}$/.test(pin),lookupPostalPin:vi.fn(async(pin:string)=>({status:'unavailable',pin}))}));
import {ScrapExperienceProvider,useScrapExperience,QuantityInput,PinEnquiry} from './ScrapExperience';
function Harness(){
 const {rates,openQuote}=useScrapExperience();
 return <><QuantityInput rate={rates[0]}/><QuantityInput rate={rates[1]}/><QuantityInput rate={rates[2]}/><button onClick={()=>openQuote(rates[0])}>Sell Now</button><PinEnquiry/></>;
}
function setup(){return render(<MemoryRouter><ScrapExperienceProvider><Harness/></ScrapExperienceProvider></MemoryRouter>);}
beforeEach(()=>{sessionStorage.clear();localStorage.clear();});
afterEach(()=>cleanup());
describe('quote cart journey',()=>{
 it('updates line and cart totals, reviews all materials and carries them to booking',()=>{
   setup();
   fireEvent.change(screen.getByLabelText('Quantity Copper (kg)'),{target:{value:'50'}});
   fireEvent.change(screen.getByLabelText('Quantity Laptop (piece)'),{target:{value:'2'}});
   expect(document.querySelector('[data-cart-total]')?.textContent).toContain('12,000');
   fireEvent.click(screen.getByRole('button',{name:'Sell Now'}));
   const dialog=screen.getByRole('dialog');
   fireEvent.change(within(dialog).getByLabelText('Pickup location'),{target:{value:'Pattambi yard'}});
   fireEvent.click(within(dialog).getByRole('button',{name:'Review quote'}));
   expect(document.querySelector('[data-review-total]')?.textContent).toContain('12,000');
   const whatsapp=within(dialog).getByRole('link',{name:'Continue in WhatsApp'});
   expect(decodeURIComponent(whatsapp.getAttribute('href')!)).toContain('Copper: 50 kg');
   expect(decodeURIComponent(whatsapp.getAttribute('href')!)).toContain('Laptop: 2 piece');
   expect(within(dialog).getByRole('link',{name:'Use the full Sell Scrap form'})).toHaveAttribute('href','/booking');
   expect(within(dialog).queryByText(/booking confirmed/i)).toBeNull();
 });
 it('rejects fractional pieces and restores valid quantities after reload',()=>{
   const view=setup();
   fireEvent.change(screen.getByLabelText('Quantity Laptop (piece)'),{target:{value:'1.5'}});
   expect(screen.getByRole('button',{name:'Review quote'})).toBeDisabled();
   fireEvent.change(screen.getByLabelText('Quantity Laptop (piece)'),{target:{value:'2'}});
   view.unmount();setup();
   expect(screen.getByLabelText('Quantity Laptop (piece)')).toHaveValue('2');
   expect(document.querySelector('[data-cart-total]')?.textContent).toContain('2,000');
 });
 it('keeps unpriced materials in the enquiry without counting them as free or showing a fake price',()=>{
  setup();
  fireEvent.change(screen.getByLabelText('Quantity Copper (kg)'),{target:{value:'50'}});
  fireEvent.change(screen.getByLabelText('Quantity Machinery (tonne)'),{target:{value:'1.25'}});
  expect(document.querySelector('[data-cart-total]')?.textContent).toContain('10,000');
  fireEvent.click(screen.getByRole('button',{name:'Sell Now'}));
  const dialog=screen.getByRole('dialog');
  fireEvent.change(within(dialog).getByLabelText('Pickup location'),{target:{value:'Pattambi yard'}});
  fireEvent.click(within(dialog).getByRole('button',{name:'Review quote'}));
  expect(within(dialog).getByText(/total includes priced items only/)).toBeInTheDocument();
  const url=new URL(within(dialog).getByRole('link',{name:'Continue in WhatsApp'}).getAttribute('href')!);
  expect(url.searchParams.get('text')).toContain('Machinery: 1.25 tonne · Quote required');
  expect(url.searchParams.get('text')).not.toContain('₹0');
 });
 it('validates PIN without promising serviceability',async()=>{
   setup();
   const input=screen.getByLabelText('Indian PIN code');
   fireEvent.change(input,{target:{value:'012345'}});
   fireEvent.click(screen.getByRole('button',{name:'Check enquiry options'}));
   expect(screen.getByRole('alert')).toHaveTextContent('six-digit');
   fireEvent.change(input,{target:{value:'110001'}});
   fireEvent.click(screen.getByRole('button',{name:'Check enquiry options'}));
   expect(await screen.findByText(/could not verify this PIN/)).toBeInTheDocument();
   expect(screen.getByRole('link',{name:'Request location review'})).toHaveAttribute('href','/booking?pin=110001&locationReview=manual');
 });
});

it('can request human assessment without a published material price or a made-up calculation',()=>{
 setup();
 fireEvent.click(screen.getByRole('button',{name:'Sell Now'}));
 const dialog=screen.getByRole('dialog');
 fireEvent.click(within(dialog).getByRole('button',{name:'Remove Copper'}));
 fireEvent.change(within(dialog).getByLabelText('Pickup location'),{target:{value:'Pattambi yard'}});
 fireEvent.change(within(dialog).getByLabelText('Optional details'),{target:{value:'Please assess a mixed machinery lot.'}});
 fireEvent.click(within(dialog).getByRole('button',{name:'Review quote'}));
 const link=within(dialog).getByRole('link',{name:'Continue in WhatsApp'});
 expect(new URL(link.getAttribute('href')!).searchParams.get('text')).toContain('Please assess a mixed machinery lot.');
 expect(new URL(link.getAttribute('href')!).searchParams.get('text')).toContain('Quote required');
 expect(within(dialog).queryByRole('link',{name:'Use the full Sell Scrap form'})).toBeNull();
});
