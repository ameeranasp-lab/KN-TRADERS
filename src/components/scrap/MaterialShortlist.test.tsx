import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Shortlist,{SaveMaterialButton,useMaterialShortlist} from './MaterialShortlist';
import { materialKey,shortlistKey } from '../../lib/materialShortlist';
import type { ScrapRate } from '../../data/scrapRates';
const copper:ScrapRate={id:'catalogue-one',material:'Copper',grade:'Wire',unit:'kg',rate:0,category:'Metal',trend:'stable',description:''};
const rows:ScrapRate[]=[copper,{...copper,id:'two',material:'Motor',grade:'',unit:'piece',rate:50,lastUpdated:new Date(Date.now()-48*3600000).toISOString()}];
function Harness({rates=rows}:{rates?:ScrapRate[]}){const shortlist=useMaterialShortlist();return <><Shortlist rates={rates} shortlist={shortlist}/>{rates.map(rate=><SaveMaterialButton key={rate.id} rate={rate} shortlist={shortlist}/>)}</>}
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals();});
it('retains identities across reload/publication without caching prices and distinguishes stale or quote-only records',async()=>{
 const first=render(<MemoryRouter><Harness/></MemoryRouter>);fireEvent.click(screen.getByRole('button',{name:'Save material: Copper · Wire'}));fireEvent.click(screen.getByRole('button',{name:'Save material: Motor'}));expect(screen.getByText('Recorded price — confirm current rate',{exact:false})).toBeInTheDocument();expect(screen.getByText('Request current quote')).toBeInTheDocument();expect(JSON.parse(localStorage.getItem(shortlistKey)!)).toMatchObject({keys:[materialKey(copper),materialKey(rows[1])]});expect(localStorage.getItem(shortlistKey)).not.toContain('rate');first.unmount();
 render(<MemoryRouter><Harness rates={[{...copper,id:'published-uuid',rate:300,lastUpdated:new Date().toISOString()}]}/></MemoryRouter>);expect(screen.getByText('₹300.00/kg')).toBeInTheDocument();expect(screen.getByRole('button',{name:'Unsave material: Copper · Wire'})).toHaveAttribute('aria-pressed','true');fireEvent.click(screen.getByRole('button',{name:'Clear shortlist'}));await waitFor(()=>expect(JSON.parse(localStorage.getItem(shortlistKey)!).keys).toEqual([]));
});
it('restores a shared comparison and copies only available catalogue identities',async()=>{
 const writeText=vi.fn().mockResolvedValue(undefined);vi.stubGlobal('navigator',{clipboard:{writeText}});const keys=[materialKey(copper),JSON.stringify(['unknown private text','','kg'])];
 render(<MemoryRouter initialEntries={['/rates?compare='+encodeURIComponent(JSON.stringify(keys))]}><Harness/></MemoryRouter>);fireEvent.click(screen.getByRole('button',{name:'Copy comparison link'}));await waitFor(()=>expect(writeText).toHaveBeenCalledOnce());expect(writeText.mock.calls[0][0]).not.toContain('private');expect(writeText.mock.calls[0][0]).toContain('compare=');expect(screen.getByRole('link',{name:'Request pickup for these materials'})).toHaveAttribute('href','/booking');
});
it('lets a customer clear a saved list even when every record is temporarily unavailable',()=>{
 const key=JSON.stringify(['unlisted material','','kg']);localStorage.setItem(shortlistKey,JSON.stringify({version:1,savedAt:Date.now(),keys:[key]}));render(<MemoryRouter><Harness/></MemoryRouter>);expect(screen.getByText(/Some saved materials/)).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'Clear shortlist'}));expect(screen.getByText('Choose Save & compare on any material below.')).toBeInTheDocument();
});

it('keeps targets local, rechecks fresh prices and suppresses expired comparisons',()=>{
 localStorage.setItem(shortlistKey,JSON.stringify({version:1,savedAt:Date.now(),keys:[materialKey(copper)]}));
 const view=(rate:number,hours=1)=><MemoryRouter><Harness rates={[{...copper,rate,lastUpdated:new Date(Date.now()-hours*3600000).toISOString()}]}/></MemoryRouter>;
 const page=render(view(80));
 fireEvent.change(screen.getByLabelText(/My target/),{target:{value:'100'}});
 expect(screen.getByText(/Still needed/)).toHaveTextContent('₹20.00/kg');
 page.unmount();
 const again=render(view(105));
 expect(screen.getByText('Target reached')).toBeVisible();
 again.rerender(view(105,48));
 expect(screen.queryByText('Target reached')).toBeNull();
 fireEvent.click(screen.getByText('Clear target'));
 expect(screen.getByLabelText(/My target/)).toHaveValue('');
});
