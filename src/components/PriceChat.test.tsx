import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import PriceChat from './PriceChat';
import SiteLanguageBar from './SiteLanguageBar';
import { SiteLanguageProvider, setSiteLanguage } from '../lib/siteLanguage';
afterEach(()=>{cleanup();vi.unstubAllGlobals();localStorage.clear();setSiteLanguage('en');});
it('opens inline, preserves the exact question across languages and only sends after the customer chooses Send',async()=>{
 const fetch=vi.fn().mockResolvedValue(new Response('data: '+JSON.stringify({choices:[{delta:{content:'പ്രസിദ്ധീകരിച്ച നിരക്കുകൾ പരിശോധിക്കൂ.'}}]})+'\n\ndata: [DONE]\n\n',{headers:{'Content-Type':'text/event-stream'}}));vi.stubGlobal('fetch',fetch);Object.defineProperty(HTMLElement.prototype,'scrollTo',{value:vi.fn(),configurable:true});act(()=>setSiteLanguage('en'));
 render(<MemoryRouter><SiteLanguageProvider><SiteLanguageBar/><PriceChat embedded/></SiteLanguageProvider></MemoryRouter>);
 await waitFor(()=>expect(screen.getByRole('region',{name:'AI price assistant'})).toBeVisible());expect(screen.queryByRole('button',{name:'Ask the AI price assistant'})).toBeNull();expect(fetch).not.toHaveBeenCalled();
 fireEvent.change(screen.getByRole('textbox'),{target:{value:'Copper 10 kg'}});fireEvent.click(screen.getByRole('button',{name:'മലയാളം'}));expect(screen.getByRole('textbox')).toHaveValue('Copper 10 kg');fireEvent.click(screen.getByRole('button',{name:'സന്ദേശം അയയ്ക്കൂ'}));await waitFor(()=>expect(fetch).toHaveBeenCalledOnce());expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({language:'ml'});expect(await screen.findByText('പ്രസിദ്ധീകരിച്ച നിരക്കുകൾ പരിശോധിക്കൂ.')).toBeInTheDocument();expect(screen.getByText('Copper 10 kg')).toBeInTheDocument();
});
