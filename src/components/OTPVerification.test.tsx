import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import OTPVerification from './OTPVerification';
vi.mock('./ContactVerification',()=>({default:({onToken}:{onToken:(token:string)=>void})=><button onClick={()=>onToken('synthetic-captcha')}>Complete verification</button>}));
const onRequestOTP=vi.fn(),onVerifyOTP=vi.fn(),onVerified=vi.fn();
const props={phone:'9497871067',isLoading:false,onBack:vi.fn(),onVerified,onRequestOTP,onVerifyOTP};
beforeEach(()=>{vi.resetAllMocks();vi.stubEnv('VITE_TRACKING_OTP_ENABLED','true');vi.stubEnv('VITE_TURNSTILE_SITE_KEY','synthetic-key');});
afterEach(async()=>{
 // input-otp posts selection-mirror callbacks at 0, 10 and 50 ms. Let them finish while JSDOM still exists.
 await new Promise(resolve=>setTimeout(resolve,60));
 cleanup();vi.unstubAllEnvs();
});
function requestCode(){fireEvent.click(screen.getByRole('button',{name:'Complete verification'}));fireEvent.click(screen.getByRole('button',{name:'Request code'}));}
describe('truthful tracking UI',()=>{
 it('offers real contact options until configured',()=>{
  vi.stubEnv('VITE_TRACKING_OTP_ENABLED','false');render(<OTPVerification {...props}/>);
  expect(screen.queryByRole('button',{name:'Request code'})).toBeNull();
  expect(screen.getByRole('link',{name:'Call KN TRADERS'})).toHaveAttribute('href','tel:+919497871067');
 });
 it('requires explicit acceptance and never displays a returned test code',async()=>{
  onRequestOTP.mockResolvedValue({success:true,otp_for_testing:'123456'});
  render(<OTPVerification {...props}/>);requestCode();
  expect(await screen.findByRole('alert')).toHaveTextContent('not confirmed');
  expect(screen.queryByText(/123456|Test Mode OTP/)).toBeNull();
  expect(screen.queryByLabelText('Six-digit verification code')).toBeNull();
 });
 it('recovers from request exceptions without losing the contact or staying locked',async()=>{
  onRequestOTP.mockRejectedValue(new Error('private error'));
  render(<OTPVerification {...props}/>);requestCode();
  expect(await screen.findByRole('alert')).toHaveTextContent('unavailable');
  expect(screen.getByLabelText('Phone number used in your enquiry')).toHaveValue('9497871067');
  await waitFor(()=>expect(screen.getByRole('tab',{name:'Email'})).not.toBeDisabled());
  expect(screen.queryByText('private error')).toBeNull();
 });
 it('locks the contact during requests and verifies only the accepted snapshot',async()=>{
  let resolve:(value:{success:boolean;accepted:boolean})=>void=()=>{};
  onRequestOTP.mockImplementation(()=>new Promise(done=>{resolve=done;}));
  onVerifyOTP.mockResolvedValue({success:true,bookings:[]});
  render(<OTPVerification {...props}/>);requestCode();
  expect(screen.getByRole('tab',{name:'Email'})).toBeDisabled();
  resolve({success:true,accepted:true});
  const input=await screen.findByLabelText('Six-digit verification code');
  fireEvent.change(input,{target:{value:'123456'}});
  fireEvent.click(screen.getByRole('button',{name:'Verify code'}));
  await waitFor(()=>expect(onVerified).toHaveBeenCalledWith([]));
  expect(onVerifyOTP).toHaveBeenCalledWith('123456','phone','9497871067');
 });
});

