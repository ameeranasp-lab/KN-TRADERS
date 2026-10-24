import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ContactUs from './ContactUs';
const mock=vi.hoisted(()=>({invoke:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke:mock.invoke}}}));
vi.mock('@/components/ContactVerification',()=>({default:({onToken}:{onToken:(s:string)=>void})=><button type="button" onClick={()=>onToken('test-token')}>Verify test</button>}));
vi.mock('@/hooks/use-toast',()=>({toast:vi.fn()}));
afterEach(()=>{cleanup();vi.unstubAllEnvs();vi.resetAllMocks()});
function mount(){return render(<MemoryRouter><ContactUs/></MemoryRouter>)}
function fill(){for(const [label,value] of [['Name','Example Customer'],['Email','customer@example.com'],['Phone','9497871067'],['Message','Copper scrap quotation request']])fireEvent.change(screen.getByLabelText(label),{target:{value}});fireEvent.click(screen.getByText('Verify test'));fireEvent.click(screen.getByRole('button',{name:'Send Enquiry'}))}
describe('contact form',()=>{
 it('cannot simulate delivery when email is disabled',()=>{vi.stubEnv('VITE_CONTACT_EMAIL_ENABLED','false');mount();expect(screen.getByRole('button',{name:'Send Enquiry'})).toBeDisabled();expect(mock.invoke).not.toHaveBeenCalled();expect(screen.getByText('email us directly')).toHaveAttribute('href','mailto:kntraders1975@gmail.com')});
 it('retains the message after a failed send',async()=>{vi.stubEnv('VITE_CONTACT_EMAIL_ENABLED','true');vi.stubEnv('VITE_TURNSTILE_SITE_KEY','test');mock.invoke.mockRejectedValue(new Error('offline'));mount();fill();expect(await screen.findByRole('status')).toHaveTextContent('could not confirm');expect(screen.getByLabelText('Message')).toHaveValue('Copper scrap quotation request')});
 it('clears the form only after backend acceptance',async()=>{vi.stubEnv('VITE_CONTACT_EMAIL_ENABLED','true');vi.stubEnv('VITE_TURNSTILE_SITE_KEY','test');mock.invoke.mockResolvedValue({data:{accepted:true}});mount();fill();expect(await screen.findByRole('status')).toHaveTextContent('accepted for email delivery');expect(screen.getByLabelText('Message')).toHaveValue('')});
});
