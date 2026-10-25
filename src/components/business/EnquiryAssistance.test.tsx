import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EnquiryReceipt } from './EnquiryAssistance';
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
it('downloads an enquiry copy and identifies it as awaiting confirmation',()=>{
 const create=vi.fn((_blob:Blob)=> 'blob:request-copy');
 const revoke=vi.fn();
 const NativeURL=URL;
 vi.stubGlobal('URL',class extends NativeURL {static createObjectURL=create;static revokeObjectURL=revoke;});
 vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
 render(<EnquiryReceipt receipt={{service:'Logistics',message:'Goods: machine parts',preparedAt:'Test time'}}/>);
 expect(screen.getByRole('status')).toHaveTextContent('does not confirm submission');
 fireEvent.click(screen.getByRole('button',{name:'Download enquiry copy'}));
 expect(create).toHaveBeenCalledOnce();
 const blob=create.mock.calls[0][0] as Blob;
 expect(blob.type).toBe('text/plain;charset=utf-8');
 expect(screen.getByText('Goods: machine parts')).toBeInTheDocument();
});
