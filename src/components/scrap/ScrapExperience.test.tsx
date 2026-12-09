import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,within,cleanup} from '@testing-library/react';
import {MemoryRouter, useLocation} from 'react-router-dom';
vi.mock('@/hooks/useScrapRates',()=>({useScrapRates:()=>({rates:[
 {id:'c',category:'Metal',material:'Copper',rate:200,unit:'kg',description:'Wire',trend:'stable',lastUpdated:new Date().toISOString()},
 {id:'p',category:'Electronics',material:'Laptop',rate:1000,unit:'piece',description:'Computer',trend:'stable',lastUpdated:new Date().toISOString()},
 {id:'q',category:'Industrial',material:'Machinery',rate:0,unit:'tonne',description:'Assessment required',trend:'stable',lastUpdated:new Date().toISOString()}
]})}));
vi.mock('@/lib/postalPin',()=>({validPinFormat:(pin:string)=>/^[1-9]\d{5}$/.test(pin),lookupPostalPin:vi.fn(async(pin:string)=>({status:'unavailable',pin}))}));
import {ScrapExperienceProvider,useScrapExperience,QuantityInput,PinEnquiry} from './ScrapExperience';
function Harness(){
 const {rates}=useScrapExperience();
 const location=useLocation();
 if (location.pathname === '/booking') return <p data-testid="pickup-draft">{JSON.stringify(location.state)}</p>;
 return <><QuantityInput rate={rates[0]}/><QuantityInput rate={rates[1]}/><QuantityInput rate={rates[2]}/><PinEnquiry/></>;
}
function setup(){return render(<MemoryRouter><ScrapExperienceProvider><Harness/></ScrapExperienceProvider></MemoryRouter>);}
beforeEach(()=>{sessionStorage.clear();localStorage.clear();});
afterEach(()=>cleanup());
describe('scrap estimate and pickup',()=>{
 it('updates line and cart totals and carries the complete estimate to pickup',()=>{
   setup();
   fireEvent.change(screen.getByLabelText('Quantity Copper (kg)'),{target:{value:'50'}});
   fireEvent.change(screen.getByLabelText('Quantity Laptop (piece)'),{target:{value:'2'}});
   expect(document.querySelector('[data-cart-total]')?.textContent).toContain('12,000');
   fireEvent.click(screen.getByRole('link',{name:'Request pickup'}));
   expect(JSON.parse(screen.getByTestId('pickup-draft').textContent!)).toEqual({quoteItems:[
     {rateId:'c',material:'Copper',grade:'',quantity:'50',unit:'kg'},
     {rateId:'p',material:'Laptop',grade:'',quantity:'2',unit:'piece'},
   ]});
 });
 it('rejects fractional pieces and restores valid quantities after reload',()=>{
   const view=setup();
   fireEvent.change(screen.getByLabelText('Quantity Laptop (piece)'),{target:{value:'1.5'}});
   expect(screen.getByRole('button',{name:'Request pickup'})).toBeDisabled();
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
  const estimate=screen.getByRole('region',{name:'Your scrap estimate'});
  expect(within(estimate).getByText('Only materials with current rates are included in your estimate.')).toBeInTheDocument();
  expect(estimate).not.toHaveTextContent('₹0');
  fireEvent.click(within(estimate).getByRole('link',{name:'Request pickup'}));
  expect(JSON.parse(screen.getByTestId('pickup-draft').textContent!).quoteItems).toContainEqual({
    rateId:'q',material:'Machinery',grade:'',quantity:'1.25',unit:'tonne',
  });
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
