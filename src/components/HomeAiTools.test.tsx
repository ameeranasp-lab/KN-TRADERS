import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter, useLocation } from 'react-router-dom';
vi.mock('../hooks/useSiteSettings',()=>({useFeature:()=>true}));
vi.mock('./MaterialPhotoAssistant',()=>({default:()=> <button>Upload &amp; identify</button>}));
vi.mock('./business/EnquiryDraftAssistant',()=>({default:({initialMode,onApply,service}:{initialMode:string;service:string;onApply:(value:Record<string,string>)=>void})=><button onClick={()=>onApply({inventory:'Copper · 50 kg'})}>{initialMode} {service} ready</button>}));
import HomeAiTools from './HomeAiTools';
afterEach(()=>{cleanup();localStorage.clear();});
function Probe(){const location=useLocation();return <output>{location.pathname}{location.search} {JSON.stringify(location.state)}</output>}
it('exposes all customer AI tools on the homepage and sends a reviewed inventory to the bulk form',()=>{
 render(<MemoryRouter><HomeAiTools/><Probe/></MemoryRouter>);expect(screen.getByRole('button',{name:'Upload & identify'})).toBeVisible();expect(screen.getByRole('button',{name:/AI price assistant/})).toBeVisible();expect(screen.getByRole('button',{name:/Voice or typed notes/})).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:/Voice or typed notes/}));fireEvent.change(screen.getByRole('combobox'),{target:{value:'LOGISTICS'}});expect(screen.getByRole('button',{name:'enquiry LOGISTICS ready'})).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:/Bulk inventory reader/}));expect(screen.getByRole('combobox')).toHaveValue('BULK');fireEvent.click(screen.getByRole('button',{name:'inventory BULK ready'}));expect(screen.getByRole('status')).toHaveTextContent('/enquiry?service=BULK');expect(screen.getByRole('status')).toHaveTextContent('Copper · 50 kg');
});
