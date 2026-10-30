import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import PhotoUpload from './PhotoUpload';
const mock=vi.hoisted(()=>({invoke:vi.fn(),add:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke:mock.invoke}}}));
vi.mock('@/hooks/use-toast',()=>({toast:vi.fn()}));
beforeEach(()=>{vi.resetAllMocks();mock.invoke.mockImplementation(async(name:string)=>name==='upload-scrap-photo'?{data:{urls:['https://example.test/photo.jpg']},error:null}:{data:{items:[{category:'Metal',material:'Copper',estimatedWeight:9000,estimatedPrice:999999,ratePerKg:25,confidence:'medium',description:'Possible wire'}],totalEstimate:999999,overallDescription:'Preliminary',tips:'Human review'},error:null});});
afterEach(cleanup);
function Harness(){const [photos,setPhotos]=useState<string[]>([]);return <PhotoUpload photos={photos} onPhotosChange={setPhotos} onAddItemsToBooking={mock.add}/>;}
describe('optional photo assistance',()=>{
 it('uploads independently and only requests analysis after an explicit customer action',async()=>{
  render(<Harness/>);
  fireEvent.change(document.getElementById('photo-upload')!,{target:{files:[new File(['synthetic image fixture'],'sample.jpg',{type:'image/jpeg'})]}});
  await screen.findByRole('button',{name:'Analyze with AI'});
  expect(mock.invoke).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'Analyze with AI'}));
  await screen.findByText('Preliminary suggestions');
  expect(mock.invoke).toHaveBeenCalledTimes(2);
  expect(screen.queryByText(/999999|9000 kg|Photo Total/)).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'Review suggested materials'}));
  await waitFor(()=>expect(mock.add).toHaveBeenCalledOnce());
  expect(mock.add.mock.calls[0][0][0]).toMatchObject({estimatedWeight:null,estimatedPrice:null,ratePerKg:null});
 });
});
