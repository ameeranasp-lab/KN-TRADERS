import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
const mock=vi.hoisted(()=>({request:vi.fn()}));
vi.mock('../../lib/enquiryDrafts',async()=>({...await vi.importActual('../../lib/enquiryDrafts'),requestAiDraft:mock.request}));
import Assistant from './EnquiryDraftAssistant';
afterEach(cleanup);beforeEach(()=>{mock.request.mockReset();});
it('needs explicit consent and review before applying any organised notes',async()=>{
 const apply=vi.fn();mock.request.mockResolvedValue({mode:'enquiry',summary:'Material enquiry',details:{material:'Copper',location:'Kochi'},questions:['Quantity?']});
 render(<Assistant service="PICKUP" language="en" onApply={apply}/>);fireEvent.click(screen.getByRole('button',{name:'Speak or import your requirement'}));fireEvent.change(screen.getByLabelText('Your requirement or transcript'),{target:{value:'Copper at Kochi'}});
 expect(screen.getByRole('button',{name:'Organise my enquiry'})).toBeDisabled();fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByRole('button',{name:'Organise my enquiry'}));
 await screen.findByLabelText('Draft material');expect(apply).not.toHaveBeenCalled();fireEvent.change(screen.getByLabelText('Draft material'),{target:{value:'Copper wire'}});fireEvent.click(screen.getByRole('button',{name:'Use reviewed draft in empty fields'}));expect(apply).toHaveBeenCalledWith({material:'Copper wire',location:'Kochi'});
});
it('reads a CSV locally, then keeps editable item quantities and units separate',async()=>{
 const apply=vi.fn();mock.request.mockResolvedValue({mode:'inventory',summary:'Material list',items:[{material:'Copper',grade:'',quantity:'50',unit:'kg',notes:'',evidence:'Copper,50,kg'}],questions:[]});
 render(<Assistant service="BULK" language="en" onApply={apply}/>);fireEvent.click(screen.getByRole('button',{name:'Speak or import your requirement'}));fireEvent.click(screen.getByRole('button',{name:'Bulk inventory reader'}));
 const file=new File(['Copper,50,kg'],'lot.csv',{type:'text/csv'});Object.defineProperty(file,'text',{value:async()=> 'Copper,50,kg'});fireEvent.change(screen.getByLabelText('Import a material list'),{target:{files:[file]}});await screen.findByText('File read locally. Review it before requesting AI extraction.');expect(mock.request).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByRole('button',{name:'Extract inventory items'}));await screen.findByLabelText('Item 1 quantity');fireEvent.change(screen.getByLabelText('Item 1 quantity'),{target:{value:'45'}});fireEvent.click(screen.getByRole('button',{name:'Use reviewed draft in empty fields'}));expect(apply.mock.calls[0][0].inventory).toContain('45 kg');expect(apply.mock.calls[0][0]).not.toHaveProperty('quantity');
});
it('preserves notes and does not apply a draft after a provider failure',async()=>{
 const apply=vi.fn();mock.request.mockRejectedValue(new Error('Provider unavailable'));
 render(<Assistant service="LOGISTICS" language="en" onApply={apply}/>);fireEvent.click(screen.getByRole('button',{name:'Speak or import your requirement'}));fireEvent.change(screen.getByLabelText('Your requirement or transcript'),{target:{value:'Goods from Kochi to Chennai'}});fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByRole('button',{name:'Organise my enquiry'}));await screen.findByText('Provider unavailable');expect(screen.getByLabelText('Your requirement or transcript')).toHaveValue('Goods from Kochi to Chennai');expect(apply).not.toHaveBeenCalled();
});
