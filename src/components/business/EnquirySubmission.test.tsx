import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
const mocks=vi.hoisted(()=>({invoke:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke:mocks.invoke}}}));
vi.mock('@/components/ContactVerification',()=>({default:({onToken}:{onToken:(token:string)=>void})=><button type="button" onClick={()=>onToken('verified')}>Verify test</button>}));
const values={name:'Test Customer',phone:'+919999999999',email:'',company:'',origin:'Pattambi',destination:'Kochi',cargo:'Machine'};
beforeEach(()=>{vi.resetModules();vi.stubEnv('VITE_BUSINESS_ENQUIRIES_ENABLED','true');vi.stubEnv('VITE_TURNSTILE_SITE_KEY','test-only');mocks.invoke.mockReset();});
afterEach(()=>{cleanup();vi.unstubAllEnvs();});
it('preserves values and request ID through failed retry, then shows confirmed reference',async()=>{
 const {default:Panel}=await import('./EnquirySubmission');
 mocks.invoke.mockResolvedValueOnce({data:null,error:new Error('offline')}).mockResolvedValueOnce({data:{stored:true,reference:'KN-0123456789ABCDEF0123'},error:null});
 render(<form><Panel division="LOGISTICS" values={values}/></form>);
 fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByText('Verify test'));fireEvent.click(screen.getByText('Submit enquiry securely'));
 await screen.findByRole('alert');expect(screen.queryByText(/Enquiry stored/)).toBeNull();
 fireEvent.click(screen.getByText('Verify test'));fireEvent.click(screen.getByText('Submit enquiry securely'));
 await screen.findByText(/Enquiry stored/);
 expect(mocks.invoke.mock.calls[0][1].body.requestId).toBe(mocks.invoke.mock.calls[1][1].body.requestId);
 expect(mocks.invoke.mock.calls[1][1].body.details.cargo).toBe('Machine');
});
it('ignores duplicate clicks and unconfirmed response bodies',async()=>{
 const {default:Panel}=await import('./EnquirySubmission');
 let resolve:(v:unknown)=>void=()=>{};mocks.invoke.mockReturnValue(new Promise(r=>resolve=r));
 render(<form><Panel division="LOGISTICS" values={values}/></form>);
 fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByText('Verify test'));const button=screen.getByText('Submit enquiry securely');fireEvent.click(button);fireEvent.click(button);
 expect(mocks.invoke).toHaveBeenCalledTimes(1);resolve({data:{stored:true,reference:'fake'},error:null});await waitFor(()=>expect(screen.getByRole('alert')).toBeTruthy());expect(screen.queryByText(/Enquiry stored/)).toBeNull();
});
it('renders no submission action when activation is disabled',async()=>{
 vi.stubEnv('VITE_BUSINESS_ENQUIRIES_ENABLED','false');const {default:Panel}=await import('./EnquirySubmission');
 render(<Panel division="LOGISTICS" values={values}/>);expect(screen.queryByRole('button')).toBeNull();
});
