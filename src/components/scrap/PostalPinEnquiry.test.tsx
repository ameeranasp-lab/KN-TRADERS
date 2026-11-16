import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
const mock=vi.hoisted(()=>({lookup:vi.fn()}));
vi.mock('@/lib/postalPin',()=>({lookupPostalPin:mock.lookup,validPinFormat:(pin:string)=>/^[1-9]\d{5}$/.test(pin)}));
import PostalPinEnquiry from './PostalPinEnquiry';
afterEach(()=>{cleanup();vi.resetAllMocks();});
function renderChecker(){render(<MemoryRouter><PostalPinEnquiry /></MemoryRouter>);}
describe('postal check customer journey',()=>{
 it('keeps an unrecognised formatted PIN in manual review rather than confirming coverage',async()=>{
  mock.lookup.mockResolvedValue({status:'not-found',pin:'999999',sourceUrl:'https://www.indiapost.gov.in/',checkedAt:new Date().toISOString()});
  renderChecker();
  fireEvent.change(screen.getByLabelText('Indian PIN code'),{target:{value:'999999'}});
  fireEvent.click(screen.getByRole('button',{name:'Check enquiry options'}));
  expect(await screen.findByRole('status')).toHaveTextContent('not found');
  expect(screen.getByRole('link',{name:'Request location review'})).toHaveAttribute('href','/booking?pin=999999&locationReview=manual');
  expect(screen.queryByText('Postal PIN found.')).not.toBeInTheDocument();
 });
 it('shows a genuine postal match without promising a pickup and discards a late previous result',async()=>{
  let finish:(value:unknown)=>void=()=>{};
  mock.lookup.mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve;}));
  renderChecker();
  const input=screen.getByLabelText('Indian PIN code');
  fireEvent.change(input,{target:{value:'679303'}});
  fireEvent.click(screen.getByRole('button',{name:'Check enquiry options'}));
  fireEvent.change(input,{target:{value:'110001'}});
  await act(async()=>{finish({status:'verified',pin:'679303',postOffices:[{name:'Pattambi',district:'Palakkad',state:'Kerala'}],sourceUrl:'https://www.indiapost.gov.in/',checkedAt:new Date().toISOString()});});
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  mock.lookup.mockResolvedValue({status:'verified',pin:'110001',postOffices:[{name:'New Delhi',district:'New Delhi',state:'Delhi'}],sourceUrl:'https://www.indiapost.gov.in/',checkedAt:new Date().toISOString()});
  fireEvent.click(screen.getByRole('button',{name:'Check enquiry options'}));
  expect(await screen.findByRole('status')).toHaveTextContent('Postal PIN found.');
  expect(screen.getByText(/does not confirm pickup coverage/)).toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Prepare a scrap enquiry'})).toHaveAttribute('href','/booking?pin=110001&locationReview=required');
 });
});
