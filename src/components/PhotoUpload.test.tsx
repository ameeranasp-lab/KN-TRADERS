import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import PhotoUpload from './PhotoUpload';
const mock=vi.hoisted(()=>({invoke:vi.fn(),add:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke:mock.invoke}}}));
vi.mock('@/hooks/use-toast',()=>({toast:vi.fn()}));
vi.mock('./ContactVerification',()=>({default:({onToken}:{onToken:(token:string)=>void})=><button type="button" onClick={()=>onToken('test-turnstile-token')}>Complete verification</button>}));
beforeEach(()=>{vi.stubEnv('VITE_TURNSTILE_SITE_KEY','test-site-key');vi.resetAllMocks();mock.invoke.mockImplementation(async(name:string)=>name==='upload-scrap-photo'?{data:{urls:['https://example.test/photo.jpg']},error:null}:{data:{items:[{category:'Metal',material:'Copper',estimatedWeight:9000,estimatedPrice:999999,ratePerKg:25,confidence:'medium',description:'Possible wire'}],totalEstimate:999999,overallDescription:'Preliminary',tips:'Human review'},error:null});});
afterEach(()=>{cleanup();vi.unstubAllEnvs();});
function Harness(){const [photos,setPhotos]=useState<string[]>([]);return <PhotoUpload photos={photos} onPhotosChange={setPhotos} onAddItemsToBooking={mock.add}/>;}
describe('optional photo assistance',()=>{
 it('starts analysis once after upload without a second analysis click',async()=>{
  render(<Harness/>);
  fireEvent.click(screen.getByRole('button',{name:'Complete verification'}));
  fireEvent.change(screen.getByLabelText('Upload & identify'),{target:{files:[new File(['synthetic image fixture'],'sample.jpg',{type:'image/jpeg'})]}});
  expect(mock.invoke.mock.calls[0][0]).toBe('upload-scrap-photo');
  expect(mock.invoke.mock.calls[0][1].headers['x-turnstile-token']).toBe('test-turnstile-token');
  await screen.findByText('Preliminary suggestions');
  expect(mock.invoke).toHaveBeenCalledTimes(2);
  expect(mock.invoke.mock.calls[1][0]).toBe('analyze-scrap-photo');
  expect(screen.queryByRole('button',{name:'Analyze with AI'})).toBeNull();
  expect(screen.getByLabelText('Upload & identify')).toBeDisabled();
  expect(screen.queryByText(/999999|9000 kg|Photo Total/)).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'Review suggested materials'}));
  await waitFor(()=>expect(mock.add).toHaveBeenCalledOnce());
  expect(mock.add.mock.calls[0][0][0]).toMatchObject({estimatedWeight:null,estimatedPrice:null,ratePerKg:null});
 });
});

it('keeps the uploaded photo after analysis fails and retries only on request',async()=>{
 mock.invoke.mockImplementation(async(name:string)=>name==='upload-scrap-photo'?{data:{urls:['https://example.test/retry.jpg']},error:null}:{data:null,error:{message:'offline'}});
 render(<Harness/>);fireEvent.click(screen.getByRole('button',{name:'Complete verification'}));fireEvent.change(screen.getByLabelText('Upload & identify'),{target:{files:[new File(['fixture'],'sample.jpg',{type:'image/jpeg'})]}});
 await screen.findByText('Failed to analyze image');expect(mock.invoke).toHaveBeenCalledTimes(2);expect(screen.getByRole('img')).toHaveAttribute('src','https://example.test/retry.jpg');
 mock.invoke.mockResolvedValueOnce({data:{items:[],overallDescription:'Please ask the team'},error:null});fireEvent.click(screen.getByRole('button',{name:'Retry'}));await screen.findByText('Please ask the team');expect(mock.invoke).toHaveBeenCalledTimes(3);
});
it('ignores a late analysis response when its photo was removed',async()=>{
 let resolve:(result:unknown)=>void=()=>{};mock.invoke.mockImplementation((name:string)=>name==='upload-scrap-photo'?Promise.resolve({data:{urls:['https://example.test/removed.jpg']},error:null}):new Promise(done=>{resolve=done;}));
 render(<Harness/>);fireEvent.click(screen.getByRole('button',{name:'Complete verification'}));fireEvent.change(screen.getByLabelText('Upload & identify'),{target:{files:[new File(['fixture'],'sample.jpg',{type:'image/jpeg'})]}});await screen.findByText('Analyzing with AI...');fireEvent.click(screen.getByRole('button',{name:'Remove photo 1'}));resolve({data:{items:[{material:'Copper',description:'Late suggestion',confidence:'medium'}]},error:null});await waitFor(()=>expect(screen.queryByRole('img')).toBeNull());expect(screen.queryByText('Late suggestion')).toBeNull();
});

it('keeps uploading disabled until the visitor completes verification',()=>{
 render(<Harness/>);
 const input=screen.getByLabelText('Upload & identify') as HTMLInputElement;
 expect(input).toBeDisabled();
 fireEvent.click(screen.getByRole('button',{name:'Complete verification'}));
 expect(input).toBeEnabled();
});

it('fails closed when no public verification key is configured',()=>{
 vi.stubEnv('VITE_TURNSTILE_SITE_KEY','');
 render(<Harness/>);
 expect(screen.getByRole('alert')).toHaveTextContent('Photo verification is unavailable');
 expect(screen.getByLabelText('Upload & identify')).toBeDisabled();
});
