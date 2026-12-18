import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import ServiceRequestForm from './ServiceRequestForm';
import { pickupCopy } from '@/lib/pickupPreferences';
import { requestCopy } from '@/lib/requestCopy';
import { pendingRequestStorageKey } from '@/lib/serviceRequests';
import { DEFAULT_FEATURES, useSiteSettings } from '@/hooks/useSiteSettings';
const mock = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mock.invoke } } }));
vi.mock('@/hooks/useSiteSettings', async importOriginal => ({ ...await importOriginal<typeof import('@/hooks/useSiteSettings')>(), useSiteSettings: vi.fn() }));
let widgetOptions: Record<string, unknown>;
beforeEach(() => {
  vi.stubEnv('VITE_SERVICE_REQUESTS_ENABLED', 'true'); vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'test-key');
  mock.invoke.mockReset();
  vi.stubGlobal('crypto', webcrypto); sessionStorage.clear();
  vi.mocked(useSiteSettings).mockReturnValue({ features: DEFAULT_FEATURES, isLoading: false, refresh: async () => {}, setFeature: async () => false });
  window.turnstile = { render: vi.fn((_node, options) => { widgetOptions = options; return 'widget'; }), remove: vi.fn() };
});
afterEach(() => { cleanup(); delete window.turnstile; vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
function mount(props: React.ComponentProps<typeof ServiceRequestForm> = {}) { return render(<MemoryRouter><ServiceRequestForm {...props} /></MemoryRouter>); }
function verify(token = 'verified-token') { act(() => (widgetOptions.callback as (token: string) => void)(token)); }
function fillContact(copy = requestCopy.en) {
  fireEvent.change(screen.getByLabelText(`${copy.name} *`), { target: { value: 'Example Customer' } });
  fireEvent.change(screen.getByLabelText(`${copy.phone} *`), { target: { value: '9497871067' } });
  fireEvent.click(screen.getByRole('checkbox'));
}
function accept(_name: string, { body }: { body: { requestId: string } }) { return Promise.resolve({ data: { stored: true, requestId: body.requestId, reference: 'KN-0123456789ABCDEF0123', createdAt: '2026-11-14T09:00:00.000Z', replayed: false }, error: null }); }

it('cannot submit or invent a receipt while the feature or CAPTCHA is unavailable', () => {
  vi.stubEnv('VITE_SERVICE_REQUESTS_ENABLED', 'false'); mount();
  expect(screen.getByRole('button', { name: 'Submit request' })).toBeDisabled();
  expect(screen.getByRole('status')).toHaveTextContent('not available right now');
  expect(screen.getByRole('link', { name: 'Call our team' })).toHaveAttribute('href', 'tel:+919497871067');
  expect(screen.queryByText('Request received')).not.toBeInTheDocument();
  expect(window.turnstile?.render).not.toHaveBeenCalled();
  expect(mock.invoke).not.toHaveBeenCalled();
});

it('retains details and reuses the same private attempt after an uncertain response, including a language change', async () => {
  const observed = vi.fn(); window.addEventListener('kn:service-request-stored', observed);
  mock.invoke.mockRejectedValueOnce(new Error('offline')).mockImplementationOnce(accept);
  mount(); fillContact();
  fireEvent.change(screen.getByLabelText('Your requirement *'), { target: { value: 'Please discuss a copper scrap enquiry.' } });
  expect(screen.getByRole('button', { name: 'Submit request' })).toBeDisabled();
  verify('first-token');
  expect(widgetOptions.action).toBe('service_request');
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('request may have been received');
  expect(observed).not.toHaveBeenCalled();
  expect(screen.getByLabelText('Your requirement *')).toHaveValue('Please discuss a copper scrap enquiry.');
  const first = mock.invoke.mock.calls[0][1].body;
  fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'hi' } });
  verify('fresh-token');
  fireEvent.click(screen.getByRole('button', { name: requestCopy.hi.submit }));
  expect(await screen.findByRole('heading', { name: requestCopy.hi.received })).toBeInTheDocument();
  const second = mock.invoke.mock.calls[1][1].body;
  expect(second.requestId).toBe(first.requestId); expect(second.receiptSecret).toBe(first.receiptSecret);
  expect(second.language).toBe('en'); expect(second.turnstileToken).toBe('fresh-token');
  expect(observed).toHaveBeenCalledTimes(1);
  expect((observed.mock.calls[0][0] as CustomEvent).detail).toEqual({ service: 'CONTACT', language: 'en' });
  expect(screen.getByRole('link', { name: requestCopy.hi.track }).getAttribute('href')).toContain('#reference=KN-0123456789ABCDEF0123&secret=');
  expect(screen.getByText(requestCopy.hi.receiptDisclaimer)).toBeInTheDocument();
  window.removeEventListener('kn:service-request-stored', observed);
});

it('accepts calculator text only through known pickup fields and never trusts an incoming monetary total', async () => {
  mock.invoke.mockImplementation(accept);
  const catalogItems = [{ rateId: '00000000-0000-4000-8000-000000000002', quantity: '12' }];
  mount({ service: 'PICKUP', allowServiceChange: false, catalogItems, initialDetails: { material: 'Copper wire — 12 kg', quantity: '12 kg', location: 'Pattambi, Kerala', requirement: 'Please assess these materials and confirm collection.', total: '999999', rate: '99999' } });
  expect(screen.queryByLabelText('Service')).not.toBeInTheDocument();
  expect(screen.getByLabelText('Material / inventory *')).toHaveValue('Copper wire — 12 kg');
  expect(screen.queryByLabelText('Material photos')).not.toBeInTheDocument();
  fillContact(); fillPickupPreferences(); verify(); fireEvent.click(screen.getByRole('button', { name: pickupCopy.en.submit }));
  await screen.findByText('Request received');
  const details = mock.invoke.mock.calls[0][1].body.details;
  expect(details).toMatchObject({ material: 'Copper wire — 12 kg', quantity: '12 kg', location: 'Pattambi, Kerala' });
  expect(details).not.toHaveProperty('rate'); expect(details).not.toHaveProperty('total');
  expect(JSON.parse(details.catalogItems)).toEqual(catalogItems);
  expect(screen.getByLabelText('Material photos')).toBeInTheDocument();
});

it('requires bulk grade, access, inventory and quantity details before issuing a request', async () => {
  mount({ service: 'BULK' }); fillContact();
  fireEvent.change(screen.getByLabelText('Your requirement *'), { target: { value: 'Please review this industrial scrap lot.' } });
  fireEvent.change(screen.getByLabelText('Location / address *'), { target: { value: 'Pattambi factory site' } });
  verify(); fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  await waitFor(() => expect(screen.getByLabelText('Material grades *')).toHaveAttribute('aria-invalid', 'true'));
  expect(screen.getByLabelText('Site access and loading *')).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByLabelText('Approximate quantity and unit *')).toHaveAttribute('aria-invalid', 'true');
  expect(mock.invoke).not.toHaveBeenCalled();
});

it('starts property requests with an explicit purpose and renders complete Malayalam validation', async () => {
  mount({ service: 'PROPERTY', initialLanguage: 'ml' });
  const purpose = screen.getByLabelText(`${requestCopy.ml.purpose} *`);
  expect(purpose).toHaveValue('');
  expect(screen.getAllByRole('combobox')[2]).toBe(purpose);
  verify(); fireEvent.click(screen.getByRole('button', { name: requestCopy.ml.submit }));
  expect(await screen.findByRole('alert')).toHaveTextContent(requestCopy.ml.invalid);
  expect(purpose).toHaveAttribute('aria-invalid', 'true');
  fireEvent.change(purpose, { target: { value: 'RENT' } });
  expect(purpose).toHaveValue('RENT');
  expect(screen.getByLabelText(`${requestCopy.ml.preferredLocation} *`)).toBeInTheDocument();
  expect(screen.getByLabelText(requestCopy.ml.propertyBudget)).toBeInTheDocument();
  expect(screen.getByText(text => text.includes(requestCopy.ml.files))).toBeInTheDocument();
  expect(mock.invoke).not.toHaveBeenCalled();
});

it('clears expired or failed verification and explains recovery in the selected language', () => {
  mount({ initialLanguage: 'hi' });
  verify();
  expect(screen.getByRole('button', { name: requestCopy.hi.submit })).not.toBeDisabled();
  act(() => (widgetOptions['expired-callback'] as () => void)());
  expect(screen.getByRole('button', { name: requestCopy.hi.submit })).toBeDisabled();
  expect(screen.getByRole('status')).toHaveTextContent(requestCopy.hi.retry);
  act(() => (widgetOptions['error-callback'] as () => void)());
  expect(screen.getByRole('alert')).toHaveTextContent(requestCopy.hi.verificationFailed);
  expect(mock.invoke).not.toHaveBeenCalled();
});

it('receives a Unicode Malayalam enquiry and presents its receipt without English fallback', async () => {
  mock.invoke.mockImplementation(accept);
  mount({ initialLanguage: 'ml' });
  fireEvent.change(screen.getByLabelText(`${requestCopy.ml.name} *`), { target: { value: 'അനീഷ് കുമാർ' } });
  fireEvent.change(screen.getByLabelText(`${requestCopy.ml.phone} *`), { target: { value: '9497871067' } });
  fireEvent.change(screen.getByLabelText(`${requestCopy.ml.requirement} *`), { target: { value: 'വസ്തുക്കളുടെ വിലയും ശേഖരണവും സംബന്ധിച്ച് അറിയണം.' } });
  fireEvent.click(screen.getByRole('checkbox')); verify();
  fireEvent.click(screen.getByRole('button', { name: requestCopy.ml.submit }));
  expect(await screen.findByRole('heading', { name: requestCopy.ml.received })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: requestCopy.ml.download })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: requestCopy.ml.track })).toHaveAttribute('href', expect.stringContaining('language=ml'));
  expect(screen.getByText(requestCopy.ml.receiptDisclaimer)).toBeInTheDocument();
  expect(mock.invoke.mock.calls[0][1].body.name).toBe('അനീഷ് കുമാർ');
  expect(mock.invoke.mock.calls[0][1].body.language).toBe('ml');
});

it('recovers an uncertain attempt after remount with reentered details and the original request language', async () => {
  mock.invoke.mockRejectedValueOnce(new Error('response lost')).mockImplementationOnce(accept);
  mount(); fillContact();
  fireEvent.change(screen.getByLabelText('Your requirement *'), { target: { value: 'Please discuss the same copper material enquiry.' } });
  verify(); fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  await screen.findByRole('alert');
  const first = mock.invoke.mock.calls[0][1].body;
  const saved = sessionStorage.getItem(pendingRequestStorageKey)!;
  expect(saved).not.toContain('Example Customer'); expect(saved).not.toContain('copper material'); expect(saved).not.toContain('9497871067');
  cleanup(); mount({ initialLanguage: 'hi' }); fillContact(requestCopy.hi);
  fireEvent.change(screen.getByLabelText(`${requestCopy.hi.requirement} *`), { target: { value: 'Please discuss the same copper material enquiry.' } });
  verify('new-captcha-token'); fireEvent.click(screen.getByRole('button', { name: requestCopy.hi.submit }));
  await screen.findByRole('heading', { name: requestCopy.hi.received });
  const second = mock.invoke.mock.calls[1][1].body;
  expect(second.requestId).toBe(first.requestId); expect(second.receiptSecret).toBe(first.receiptSecret);
  expect(second.language).toBe('en'); expect(second.turnstileToken).toBe('new-captcha-token');
  expect(sessionStorage.getItem(pendingRequestStorageKey)).toBeNull();
});

it('replaces the single pending identity only when submitted details change', async () => {
  mock.invoke.mockRejectedValue(new Error('response lost'));
  mount(); fillContact();
  fireEvent.change(screen.getByLabelText('Your requirement *'), { target: { value: 'Please discuss the first material enquiry.' } });
  verify(); fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  await screen.findByRole('alert');
  const first = mock.invoke.mock.calls[0][1].body;
  fireEvent.change(screen.getByLabelText('Your requirement *'), { target: { value: 'Please discuss a different material enquiry.' } });
  verify(); fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  await waitFor(() => expect(mock.invoke).toHaveBeenCalledTimes(2));
  const second = mock.invoke.mock.calls[1][1].body;
  expect(second.requestId).not.toBe(first.requestId); expect(second.receiptSecret).not.toBe(first.receiptSecret);
  expect(JSON.parse(sessionStorage.getItem(pendingRequestStorageKey)!).requestId).toBe(second.requestId);
  expect(Object.keys(sessionStorage).filter(key => key === pendingRequestStorageKey)).toHaveLength(1);
});

it('keeps retries stable in memory when session storage is blocked', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  mock.invoke.mockRejectedValue(new Error('offline'));
  mount(); fillContact();
  fireEvent.change(screen.getByLabelText('Your requirement *'), { target: { value: 'Please discuss a material enquiry without browser storage.' } });
  verify(); fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  await screen.findByRole('alert');
  const first = mock.invoke.mock.calls[0][1].body;
  verify(); fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  await waitFor(() => expect(mock.invoke).toHaveBeenCalledTimes(2));
  const second = mock.invoke.mock.calls[1][1].body;
  expect(second.requestId).toBe(first.requestId); expect(second.receiptSecret).toBe(first.receiptSecret);
});

it.each([
  { bookingsOpen: false, isLoading: false, message: requestCopy.ml.pickupPaused },
  { bookingsOpen: true, isLoading: true, message: requestCopy.ml.pickupLoading },
])('blocks pickup while settings are paused/loading, without pausing other services', ({ bookingsOpen, isLoading, message }) => {
  vi.mocked(useSiteSettings).mockReturnValue({ features: { ...DEFAULT_FEATURES, bookingsOpen }, isLoading, refresh: async () => {}, setFeature: async () => false });
  mount({ service: 'PICKUP', initialLanguage: 'ml' });
  expect(screen.getByRole('status')).toHaveTextContent(message);
  expect(screen.getByRole('button', { name: pickupCopy.ml.submit })).toBeDisabled();
  expect(window.turnstile?.render).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: pickupCopy.ml.submit }));
  expect(mock.invoke).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText(requestCopy.ml.service), { target: { value: 'LOGISTICS' } });
  verify();
  expect(screen.getByRole('button', { name: requestCopy.ml.submit })).not.toBeDisabled();
  expect(screen.queryByText(message)).not.toBeInTheDocument();
});

it('collects the international service and an editable IANA time zone without requiring a delivery address', async () => {
  mock.invoke.mockImplementation(accept); mount({ service: 'INTERNATIONAL' }); fillContact();
  const service = screen.getByLabelText('Which service do you need? *');
  expect(service).toHaveValue('');
  const timezone = screen.getByLabelText('Time zone (optional)');
  expect(timezone).toHaveValue(Intl.DateTimeFormat().resolvedOptions().timeZone);
  fireEvent.change(service, { target: { value: 'PROPERTY' } });
  fireEvent.change(screen.getByLabelText('Country *'), { target: { value: 'United Arab Emirates' } });
  fireEvent.change(screen.getByLabelText('Your requirement *'), { target: { value: 'Please discuss a property requirement from overseas.' } });
  fireEvent.change(timezone, { target: { value: 'Invalid/Zone' } }); verify();
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(requestCopy.en.invalid);
  expect(screen.getByText(requestCopy.en.invalidTimeZone)).toBeInTheDocument(); expect(mock.invoke).not.toHaveBeenCalled();
  fireEvent.change(timezone, { target: { value: 'Asia/Dubai' } });
  fireEvent.click(screen.getByRole('button', { name: 'Submit request' }));
  await screen.findByRole('heading', { name: 'Request received' });
  expect(mock.invoke.mock.calls[0][1].body.details).toMatchObject({ requestedService: 'PROPERTY', timezone: 'Asia/Dubai', country: 'United Arab Emirates' });
  expect(mock.invoke.mock.calls[0][1].body.details).not.toHaveProperty('destination');
});


function fillPickupPreferences() {
  for (const [label, value] of [
    [pickupCopy.en.pincode, '679303'], [pickupCopy.en.date, '2099-12-12'],
    [pickupCopy.en.timeSlot, '10:00–11:00'], [pickupCopy.en.condition, 'sorted'],
    [pickupCopy.en.access, 'ground'], [pickupCopy.en.loading, 'help'],
  ]) fireEvent.change(screen.getByLabelText(label + ' *'), { target: { value } });
}

it('requires pickup choices and preserves them after a failed save, then shows a detailed acknowledged receipt', async () => {
  mock.invoke.mockRejectedValueOnce(new Error('offline')).mockImplementationOnce(accept);
  mount({ service: 'PICKUP', allowServiceChange: false, initialDetails: { material: 'Copper', quantity: '50 kg', location: 'Pattambi yard' } });
  fillContact(); verify();
  fireEvent.click(screen.getByRole('button', { name: pickupCopy.en.submit }));
  expect(mock.invoke).not.toHaveBeenCalled();
  expect(screen.getByLabelText(pickupCopy.en.timeSlot + ' *')).toHaveAttribute('aria-invalid', 'true');
  fillPickupPreferences(); verify();
  fireEvent.click(screen.getByRole('button', { name: pickupCopy.en.submit }));
  await screen.findByText(requestCopy.en.unconfirmed);
  expect(screen.getByLabelText(pickupCopy.en.timeSlot + ' *')).toHaveValue('10:00–11:00');
  expect(screen.queryByRole('heading', { name: pickupCopy.en.receipt })).not.toBeInTheDocument();
  const first = mock.invoke.mock.calls[0][1].body;
  expect(first.details.pincode).toBe('679303');
  expect(first.details.requirement).toContain('10:00–11:00 IST');
  expect(first.details.requirement).toContain('Need loading help');
  verify('new-token'); fireEvent.click(screen.getByRole('button', { name: pickupCopy.en.submit }));
  await screen.findByRole('heading', { name: pickupCopy.en.receipt });
  expect(mock.invoke.mock.calls[1][1].body.requestId).toBe(first.requestId);
  expect(screen.getByRole('region', { name: pickupCopy.en.summary })).toHaveTextContent('Pattambi yard');
  expect(screen.getByRole('region', { name: pickupCopy.en.summary })).toHaveTextContent('50 kg');
  expect(screen.getByRole('button', { name: pickupCopy.en.print })).toBeInTheDocument();
});

it('follows the shared language without losing an unfinished enquiry or duplicating the language control',async()=>{
 const {SiteLanguageProvider}=await import('../../lib/siteLanguage');
 const {default:SiteLanguageBar}=await import('../SiteLanguageBar');
 const {setSiteLanguage}=await import('../../lib/siteLanguage');act(()=>setSiteLanguage('en'));
 render(<MemoryRouter><SiteLanguageProvider><SiteLanguageBar/><ServiceRequestForm service="LOGISTICS"/></SiteLanguageProvider></MemoryRouter>);
 fireEvent.change(screen.getByLabelText(`${requestCopy.en.origin} *`),{target:{value:'Kochi'}});
 fireEvent.click(screen.getByRole('button',{name:'മലയാളം'}));
 await waitFor(()=>expect(screen.getByLabelText(`${requestCopy.ml.origin} *`)).toHaveValue('Kochi'));
 expect(screen.queryByLabelText(requestCopy.ml.language)).toBeNull();
 act(()=>setSiteLanguage('en'));
});

it('prepares a private manual draft without sending a request when intake is off', async () => {
  vi.stubEnv('VITE_SERVICE_REQUESTS_ENABLED', 'false');
  mount();
  fillContact(requestCopy.en);
  const draft = screen.getByLabelText('Prepare a message') as HTMLTextAreaElement;
  expect(draft.value).toContain('Example Customer');
  const link = screen.getByRole('link', { name: /WhatsApp/ });
  expect(link.getAttribute('href')).not.toContain('Example');
  fireEvent.click(screen.getByRole('button', { name: 'Copy message' }));
  expect(mock.invoke).not.toHaveBeenCalled();
  expect(screen.queryByText('Request received')).not.toBeInTheDocument();
});
