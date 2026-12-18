import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ServiceRequestPage from './ServiceRequestPage';
import { requestCopy } from '@/lib/requestCopy';
vi.mock('@/hooks/useSiteSettings', () => ({ useSiteSettings: () => ({ features: { bookingsOpen: true }, isLoading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
beforeEach(() => { localStorage.clear(); vi.stubEnv('VITE_SERVICE_REQUESTS_ENABLED', 'false'); });
afterEach(() => { cleanup(); localStorage.clear(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

it('carries Malayalam from the calculator preference into pickup and preserves the draft when language changes', () => {
  vi.stubEnv('VITE_SERVICE_REQUESTS_ENABLED', 'true');
  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'test-site-key');
  localStorage.setItem('kn-scrap-language', 'ml');
  render(<MemoryRouter initialEntries={['/booking']}><ServiceRequestPage initialService="PICKUP" initialDetails={{ material: 'Copper — clean wire: 12 kg', location: 'Pattambi' }} /></MemoryRouter>);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(requestCopy.ml.pickupTitle);
  expect(screen.getByLabelText(`${requestCopy.ml.material} *`)).toHaveValue('Copper — clean wire: 12 kg');
  fireEvent.change(screen.getByLabelText(`${requestCopy.ml.name} *`), { target: { value: 'അനീഷ് കുമാർ' } });
  fireEvent.change(screen.getByLabelText(requestCopy.ml.language), { target: { value: 'hi' } });
  expect(screen.getByLabelText(`${requestCopy.hi.name} *`)).toHaveValue('അനീഷ് കുമാർ');
  expect(screen.getByLabelText(`${requestCopy.hi.material} *`)).toHaveValue('Copper — clean wire: 12 kg');
  expect(localStorage.getItem('kn-scrap-language')).toBe('hi');
});

it('offers direct contact and shows the material draft without putting it into contact links when online pickup is off', () => {
  localStorage.setItem('kn-scrap-language', 'ml');
  const material = 'Copper — clean wire: 12 kg';
  render(<MemoryRouter initialEntries={['/booking']}><ServiceRequestPage initialService="PICKUP" initialDetails={{ material, location: 'Pattambi' }} /></MemoryRouter>);
  const status = screen.getByRole('status');
  expect(status).toHaveTextContent(requestCopy.ml.unavailable);
  expect(status).toHaveTextContent(material);
  const message = screen.getByLabelText('സന്ദേശം തയ്യാറാക്കുക') as HTMLTextAreaElement;
  expect(message.value).toContain(material);
  fireEvent.change(message, { target: { value: 'Copper 20 kg' } });
  expect(message.value).toBe('Copper 20 kg');
  for (const link of status.querySelectorAll('a')) expect(link.getAttribute('href')).not.toContain('Copper');
  expect(status.querySelector('a[href^="tel:"]')).toBeInTheDocument();
  expect(status.querySelector('a[href^="mailto:"]')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'WhatsApp' })).toBeInTheDocument();
  expect(screen.queryByLabelText(`${requestCopy.ml.material} *`)).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(requestCopy.ml.language), { target: { value: 'hi' } });
  expect(status).toHaveTextContent(requestCopy.hi.unavailable);
  expect(status).toHaveTextContent(material);
});

it('lets an explicit supported URL language override the saved calculator preference', () => {
  localStorage.setItem('kn-scrap-language', 'ml');
  render(<MemoryRouter initialEntries={['/enquiry?service=LOGISTICS&language=en']}><ServiceRequestPage /></MemoryRouter>);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(requestCopy.en.formTitle);
  expect(screen.getByLabelText('Service')).toHaveValue('LOGISTICS');
});

it('loads a usable English form when the preference store is blocked', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  render(<MemoryRouter><ServiceRequestPage /></MemoryRouter>);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(requestCopy.en.formTitle);
});
