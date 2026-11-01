import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LogisticsRouteChecker, LogisticsFreightEstimator } from './LogisticsRouteTools';
import LogisticsEvidence from './LogisticsEvidence';
import { logisticsFixture } from '@/test/logisticsFixture';
import { emptyCapabilities, type LogisticsCapabilities } from '@/lib/logisticsCapabilities';
afterEach(()=>{cleanup();vi.useRealTimers();});
function Harness({data=logisticsFixture()}:{data?:LogisticsCapabilities}) {
 const [pins,setPins]=useState({originPin:'',destinationPin:''}),[vehicle,setVehicle]=useState('Help me choose'),[weight,setWeight]=useState('');
 const source={data,loading:false,error:null,refresh:async()=>{}};
 return <><LogisticsRouteChecker source={source} {...pins} onChange={(field,value)=>setPins(p=>({...p,[field]:value}))}/>
  <label>Cargo weight<input aria-label="Cargo weight" value={weight} onChange={e=>setWeight(e.target.value)}/></label>
  <LogisticsFreightEstimator source={source} {...pins} vehicle={vehicle} weight={weight} unit="kg" onVehicle={setVehicle}/></>;
}
function fillPins(){fireEvent.change(screen.getByLabelText('Origin PIN code'),{target:{value:'679303'}});fireEvent.change(screen.getByLabelText('Destination PIN code'),{target:{value:'682001'}});}
describe('route planning customer journey',()=>{
 it('checks both PINs immediately, then calculates a real configured bracket without a booking claim',()=>{
  render(<Harness/>);fillPins();
  expect(screen.getByText('Route listed in partner coverage')).toBeInTheDocument();
  expect(screen.getByText(/Estimated transit: 2–4 days/)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Cargo weight'),{target:{value:'500'}});
  fireEvent.change(screen.getByLabelText('Published vehicle option for estimate'),{target:{value:'Synthetic LCV (test only)'}});
  expect(document.querySelector('[data-freight-estimate]')).toHaveTextContent('₹3,000 – ₹3,600');
  const link=screen.getByRole('link',{name:'Discuss this freight quote on WhatsApp'});
  const url=new URL(link.getAttribute('href')!);
  expect(url.origin+url.pathname).toBe('https://wa.me/919497871067');
  expect(url.searchParams.get('text')).toContain('Origin PIN: 679303');
  expect(screen.queryByText(/^Booking confirmed/i)).toBeNull();
 });
 it('shows a team handoff, with no fabricated coverage, rates or tiers when no data exists',()=>{
  render(<Harness data={emptyCapabilities}/>);fillPins();
  expect(screen.getByText(/No current partner coverage record/)).toBeInTheDocument();
  expect(screen.queryByLabelText('Published vehicle option for estimate')).toBeNull();
  expect(document.querySelector('[data-freight-estimate]')).toBeNull();
  expect(screen.getByRole('link',{name:'Ask a person about this route'})).toHaveAttribute('href',expect.stringContaining('https://wa.me/919497871067'));
 });
 it('preserves PINs and offers an actual retry after a fetch failure',()=>{
  const refresh=vi.fn().mockResolvedValue(undefined);
  render(<LogisticsRouteChecker source={{data:null,loading:false,error:'Route information unavailable',refresh}} originPin="679303" destinationPin="682001" onChange={()=>{}}/>);
  fireEvent.click(screen.getByRole('button',{name:'Retry route information'}));
  expect(refresh).toHaveBeenCalledOnce();expect(screen.getByLabelText('Origin PIN code')).toHaveValue('679303');
 });
});
describe('approved fleet and social evidence',()=>{
 it('renders no empty showcase or invented customer metrics',()=>{
  const {container}=render(<LogisticsEvidence data={emptyCapabilities}/>);
  expect(container).toBeEmptyDOMElement();
 });
 it('uses only configured dimensions, photos, attribution and measured metric dates',()=>{
  const data=logisticsFixture(),approval={approved:true as const,verifiedAt:data.publishedAt!,evidence:'Synthetic component test only'};
  data.fleet=[{id:'fixture-fleet',tierId:data.tiers[0].id,name:'Synthetic vehicle (test only)',photo:'/images/logistics-concept.svg',photoAlt:'Test illustration, not partner photography',photoPermission:true,cargoLengthM:3,cargoWidthM:2,cargoHeightM:2,payloadKg:1500,usableVolumeM3:12,specificationSource:'Synthetic specification',...approval}];
  data.testimonials=[{id:'fixture-review',quote:'Synthetic quote for automated component validation only.',attribution:'Test fixture author',permission:true,...approval}];
  data.metrics=[{id:'fixture-metric',value:3,label:'Synthetic completed journeys',asOf:data.publishedAt!,...approval}];
  render(<LogisticsEvidence data={data}/>);
  expect(screen.getByRole('img',{name:'Test illustration, not partner photography'})).toHaveAttribute('src','/images/logistics-concept.svg');
  expect(screen.getByText('3 × 2 × 2 m')).toBeInTheDocument();
  expect(screen.getByText('1,500 kg')).toBeInTheDocument();
  expect(screen.getByText('Test fixture author')).toBeInTheDocument();
  expect(screen.queryByText(/500\+ successful|25\+ states/)).toBeNull();
 });
});

it('withdraws a displayed estimate at rate expiry without losing the enquiry fields',()=>{
 vi.useFakeTimers();vi.setSystemTime(new Date('2026-11-01T12:00:00Z'));
 const data=logisticsFixture();data.rates[0].validUntil=new Date(Date.now()+1000).toISOString();
 render(<Harness data={data}/>);fillPins();
 fireEvent.change(screen.getByLabelText('Cargo weight'),{target:{value:'500'}});
 fireEvent.change(screen.getByLabelText('Published vehicle option for estimate'),{target:{value:'Synthetic LCV (test only)'}});
 expect(document.querySelector('[data-freight-estimate]')).toHaveTextContent('₹3,000');
 act(()=>{vi.advanceTimersByTime(1001);});
 expect(document.querySelector('[data-freight-estimate]')).toBeNull();
 expect(screen.getByLabelText('Cargo weight')).toHaveValue('500');
 expect(screen.getByLabelText('Origin PIN code')).toHaveValue('679303');
});

it('keeps valid coverage visible during a background refresh',()=>{
 const data=logisticsFixture();
 render(<LogisticsRouteChecker source={{data,loading:true,error:null,refresh:async()=>{}}} originPin="679303" destinationPin="682001" onChange={()=>{}}/>);
 expect(screen.getByText('Route listed in partner coverage')).toBeInTheDocument();
 expect(screen.queryByText('Checking published route information…')).toBeNull();
});
it('preserves paise from the approved tariff in the displayed range',()=>{
 const data=logisticsFixture();data.rates[0].baseMinINR=1000.25;
 render(<Harness data={data}/>);fillPins();
 fireEvent.change(screen.getByLabelText('Cargo weight'),{target:{value:'500'}});
 fireEvent.change(screen.getByLabelText('Published vehicle option for estimate'),{target:{value:'Synthetic LCV (test only)'}});
 expect(document.querySelector('[data-freight-estimate]')).toHaveTextContent('₹3,000.25');
});
