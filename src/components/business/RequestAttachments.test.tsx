import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), photoUpload: true }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock('@/hooks/useSiteSettings', () => ({ useFeature: (key: string) => key === 'photoUpload' ? mocks.photoUpload : true }));
import RequestAttachments from './RequestAttachments';

const access = { reference: 'KN-' + 'A'.repeat(20), secret: 'b'.repeat(64), language: 'en' as const };
const uploadId = 'b26c724b-4db6-443e-99b6-d3855d40d99c';
const attachmentId = '51c9bc64-57dd-451f-a716-80cf0fa0c95f';
const photo = (name = 'material.jpg') => new File(['image bytes'], name, { type: 'image/jpeg', lastModified: 1 });
const confirmed = { data: { stored: true, attachmentId, fileName: 'material.jpg' }, error: null };
beforeEach(() => { mocks.photoUpload = true; mocks.invoke.mockReset().mockResolvedValue(confirmed); vi.spyOn(crypto, 'randomUUID').mockReturnValue(uploadId); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('optional private request attachments', () => {
  it('hides photo controls and clears photo selections when disabled while inventory stays available', async () => {
    let counter = 0;
    vi.mocked(crypto.randomUUID).mockImplementation(() => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`);
    mocks.invoke.mockResolvedValue({ data: { stored: true, attachmentId, fileName: 'inventory.csv' }, error: null });
    const { rerender } = render(<RequestAttachments {...access} />);
    const user = userEvent.setup();
    await user.upload(screen.getByLabelText('Material photos'), photo());
    await user.upload(screen.getByLabelText('Inventory document'), new File(['material,weight\nCopper,20'], 'inventory.csv', { type: 'text/csv' }));
    expect(screen.getByText('material.jpg')).toBeInTheDocument();
    mocks.photoUpload = false;
    rerender(<RequestAttachments {...access} />);
    expect(screen.queryByLabelText('Material photos')).not.toBeInTheDocument();
    expect(screen.queryByText('material.jpg')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Inventory document')).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Upload selected files' }));
    await screen.findByText('Upload confirmed');
    expect(mocks.invoke).toHaveBeenCalledTimes(1);
    expect(mocks.invoke.mock.calls[0][1].body.get('kind')).toBe('inventory');
    expect(mocks.invoke.mock.calls[0][1].body.get('file').name).toBe('inventory.csv');
    mocks.photoUpload = true;
    rerender(<RequestAttachments {...access} />);
    expect(screen.getByLabelText('Material photos')).toBeEnabled();
    expect(screen.queryByText('material.jpg')).not.toBeInTheDocument();
  });
  it('requires a valid stored receipt and does not expose the private key in the page', () => {
    const { container } = render(<RequestAttachments {...access} secret="" />);
    expect(screen.getByLabelText('Material photos')).toBeDisabled();
    expect(screen.getByLabelText('Inventory document')).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('A valid saved receipt is required');
    expect(mocks.invoke).not.toHaveBeenCalled();
    expect(container.textContent).not.toContain(access.secret);
  });

  it('validates format and file size before any network request', () => {
    render(<RequestAttachments {...access} />);
    fireEvent.change(screen.getByLabelText('Material photos'), { target: { files: [new File(['not a photo'], 'program.exe', { type: 'application/octet-stream' })] } });
    expect(screen.getByRole('alert')).toHaveTextContent('Choose JPEG, PNG or WebP photos');
    const oversized = photo();
    Object.defineProperty(oversized, 'size', { value: 5 * 1024 * 1024 + 1 });
    fireEvent.change(screen.getByLabelText('Material photos'), { target: { files: [oversized] } });
    expect(screen.getByRole('alert')).toHaveTextContent('no larger than 5 MB');
    expect(screen.queryByText('Selected files')).not.toBeInTheDocument();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });

  it('bounds selections to five photos plus one inventory and keeps selection separate from upload', () => {
    let counter = 0;
    vi.mocked(crypto.randomUUID).mockImplementation(() => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`);
    render(<RequestAttachments {...access} />);
    fireEvent.change(screen.getByLabelText('Material photos'), { target: { files: Array.from({ length: 6 }, (_, index) => photo(`photo-${index}.jpg`)) } });
    expect(screen.getByRole('alert')).toHaveTextContent('up to 5 photos and one inventory');
    fireEvent.change(screen.getByLabelText('Material photos'), { target: { files: Array.from({ length: 5 }, (_, index) => photo(`photo-${index}.jpg`)) } });
    fireEvent.change(screen.getByLabelText('Inventory document'), { target: { files: [new File(['material,weight\nCopper,20'], 'inventory.csv', { type: 'text/csv', lastModified: 1 })] } });
    expect(screen.getByRole('status')).toHaveTextContent('0 of 6 selected files have confirmed uploads.');
    expect(mocks.invoke).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Inventory document'), { target: { files: [new File(['pdf'], 'second.pdf', { type: 'application/pdf' })] } });
    expect(screen.getByRole('alert')).toHaveTextContent('up to 5 photos and one inventory');
  });

  it('sends receipt proof only in the explicit upload POST and waits for stored acknowledgement', async () => {
    let finish: (value: unknown) => void = () => {};
    mocks.invoke.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    const { container } = render(<RequestAttachments {...access} />);
    await userEvent.setup().upload(screen.getByLabelText('Material photos'), photo());
    expect(screen.getByText('Ready to upload')).toBeInTheDocument();
    expect(mocks.invoke).not.toHaveBeenCalled();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Upload selected files' }));
    expect(screen.queryByText('Upload confirmed')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Material photos')).toBeDisabled();
    const [functionName, options] = mocks.invoke.mock.calls[0];
    expect(functionName).toBe('service-request-attachment');
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.body.get('reference')).toBe(access.reference);
    expect(options.body.get('secret')).toBe(access.secret);
    expect(options.body.get('uploadId')).toBe(uploadId);
    expect(options.body.get('kind')).toBe('photo');
    expect(options.body.get('file').name).toBe('material.jpg');
    expect(container.innerHTML).not.toContain(access.secret);
    await act(async () => { finish(confirmed); });
    await screen.findByText('Upload confirmed');
    expect(screen.getByRole('status')).toHaveTextContent('1 of 1 selected files have confirmed uploads.');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('reuses the same upload key when retrying an unconfirmed response', async () => {
    mocks.invoke.mockResolvedValueOnce({ data: { stored: false }, error: null }).mockResolvedValueOnce(confirmed);
    render(<RequestAttachments {...access} />);
    const user = userEvent.setup();
    await user.upload(screen.getByLabelText('Material photos'), photo());
    await user.click(screen.getByRole('button', { name: 'Upload selected files' }));
    await screen.findByText('Upload not confirmed');
    expect(screen.queryByText('Upload confirmed')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Retry this file/ }));
    await screen.findByText('Upload confirmed');
    expect(mocks.invoke.mock.calls[0][1].body.get('uploadId')).toBe(uploadId);
    expect(mocks.invoke.mock.calls[1][1].body.get('uploadId')).toBe(uploadId);
    expect(crypto.randomUUID).toHaveBeenCalledTimes(1);
  });

  it('discards an old upload acknowledgement after switching receipts', async () => {
    let finish: (value: unknown) => void = () => {};
    mocks.invoke.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    const { rerender } = render(<RequestAttachments {...access} />);
    const user = userEvent.setup();
    await user.upload(screen.getByLabelText('Material photos'), photo());
    await user.click(screen.getByRole('button', { name: 'Upload selected files' }));
    rerender(<RequestAttachments {...access} reference={'KN-' + 'C'.repeat(20)} />);
    await act(async () => { finish(confirmed); });
    expect(screen.queryByText('material.jpg')).not.toBeInTheDocument();
    expect(screen.queryByText('Upload confirmed')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Material photos')).toBeEnabled();
  });

  it.each([
    ['hi', 'सामग्री की फ़ोटो', 'इस अनुरोध में अधिकतम 5 फ़ोटो और एक सामग्री सूची जोड़ सकते हैं।'],
    ['ml', 'വസ്തുക്കളുടെ ഫോട്ടോകൾ', 'ഈ അപേക്ഷയിൽ പരമാവധി 5 ഫോട്ടോകളും ഒരു വസ്തുപട്ടികയും ചേർക്കാം.'],
  ] as const)('keeps controls and validation localized in %s', (language, photoLabel, limitMessage) => {
    render(<RequestAttachments {...access} language={language} />);
    fireEvent.change(screen.getByLabelText(photoLabel), { target: { files: Array.from({ length: 6 }, (_, index) => photo(`photo-${index}.jpg`)) } });
    expect(screen.getByRole('alert')).toHaveTextContent(limitMessage);
  });
});
