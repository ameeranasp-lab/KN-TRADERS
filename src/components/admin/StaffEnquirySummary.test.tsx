import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
const mock=vi.hoisted(()=>({request:vi.fn()}));
vi.mock('../../lib/enquiryDrafts',()=>({requestAiDraft:mock.request}));
import Summary from './StaffEnquirySummary';
afterEach(()=>{cleanup();mock.request.mockReset();});
it('only requests an authorised record by ID after consent and keeps reply editable',async()=>{
 mock.request.mockResolvedValue({mode:'staff_summary',summary:'Copper enquiry',missing:['Quantity'],nextSteps:['Ask the seller'],replyDraft:'Please share the quantity.'});
 render(<Summary workspaceId="workspace" requestId="request"/>);expect(screen.getByRole('button',{name:'Summarise this enquiry'})).toBeDisabled();expect(mock.request).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByRole('button',{name:'Summarise this enquiry'}));await screen.findByLabelText('Editable AI reply draft');expect(mock.request).toHaveBeenCalledWith({mode:'staff_summary',workspaceId:'workspace',requestId:'request'});fireEvent.change(screen.getByLabelText('Editable AI reply draft'),{target:{value:'Reviewed reply'}});expect(screen.getByLabelText('Editable AI reply draft')).toHaveValue('Reviewed reply');
});
it('does not show a fabricated summary after access failure',async()=>{mock.request.mockRejectedValue(new Error('Request not available'));render(<Summary workspaceId="workspace" requestId="request"/>);fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByRole('button',{name:'Summarise this enquiry'}));await screen.findByText('Request not available');expect(screen.queryByLabelText('Editable AI reply draft')).toBeNull();});
