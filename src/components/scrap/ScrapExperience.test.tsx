import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,within,cleanup} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
vi.mock('@/hooks/useScrapRates',()=>({useScrapRates:()=>({rates:[
 {id:'c',category:'Metal',material:'Copper',rate:200,unit:'kg',description:'Wire',trend:'stable'},
 {id:'p',category:'Electronics',material:'Laptop',rate:1000,unit:'piece',description:'Computer',trend:'stable'}
]})}));
import {ScrapExperienceProvider,useScrapExperience,QuantityInput,PinEnquiry} from './ScrapExperience';
function Harness(){
 const {rates,openQuote}=useScrapExperience();
 return <><QuantityInput rate={rates[0]}/><QuantityInput rate={rates[1]}/><button onClick={()=>openQuote(rates[0])}>Sell Now</button><PinEnquiry/></>;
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
 it('validates PIN without promising serviceability',()=>{
   setup();
   const input=screen.getByLabelText('Indian PIN code');
   fireEvent.change(input,{target:{value:'012345'}});
   fireEvent.click(screen.getByRole('button',{name:'Check enquiry options'}));
   expect(screen.getByRole('alert')).toHaveTextContent('six-digit');
   fireEvent.change(input,{target:{value:'110001'}});
   fireEvent.click(screen.getByRole('button',{name:'Check enquiry options'}));
   expect(screen.getByText(/Nationwide enquiries accepted/)).toHaveTextContent('team confirms pickup availability');
 });
});
