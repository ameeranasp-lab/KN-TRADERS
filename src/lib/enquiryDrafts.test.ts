import { expect, it, vi } from 'vitest';
const mock=vi.hoisted(()=>({invoke:vi.fn()}));
vi.mock('../integrations/supabase/client',()=>({supabase:{functions:{invoke:mock.invoke}}}));
import { fillEmptyDetails, inventoryDetails, requestAiDraft, type InventoryDraftRow } from './enquiryDrafts';
const item:InventoryDraftRow={material:'Copper',grade:'Wire',quantity:'50',unit:'kg',notes:'',evidence:'Copper 50 kg'};
it('fills empty fields without overwriting a customer answer',()=>{expect(fillEmptyDetails({location:'Kochi',material:' '},{location:'Delhi',material:'Copper'})).toEqual({location:'Kochi',material:'Copper'});});
it('keeps mixed units separate and refuses invalid or oversized inventory instead of losing rows',()=>{
 const result=inventoryDetails([item,{...item,material:'Motor',quantity:'2',unit:'piece'}],'BULK');expect(result.inventory).toContain('50 kg');expect(result.inventory).toContain('2 piece');expect(result).not.toHaveProperty('quantity');
 expect(()=>inventoryDetails([{...item,quantity:'-5'}],'PICKUP')).toThrow();expect(()=>inventoryDetails([{...item,unit:''}],'PICKUP')).toThrow();
 expect(()=>inventoryDetails(Array.from({length:60},()=>({...item,notes:'x'.repeat(100)})),'PICKUP')).toThrow(/no items have been applied/);
});
it('does not treat a failed or wrong-mode API response as a usable draft',async()=>{
 mock.invoke.mockResolvedValueOnce({error:{message:'Unavailable'},data:null});await expect(requestAiDraft({mode:'enquiry',service:'PICKUP',language:'en',text:'Copper in Kochi'})).rejects.toThrow(/unavailable/);
 mock.invoke.mockResolvedValueOnce({error:null,data:{mode:'staff_summary',summary:'x',missing:[],nextSteps:[],replyDraft:'x'}});await expect(requestAiDraft({mode:'enquiry',service:'PICKUP',language:'en',text:'Copper in Kochi'})).rejects.toThrow(/unusable/);
});
