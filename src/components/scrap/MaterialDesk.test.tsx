import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MaterialDesk from './MaterialDesk';
import { ScrapExperienceProvider } from './ScrapExperience';

vi.mock('@/hooks/useScrapRates', () => ({ useScrapRates: () => ({ rates: [] }) }));
vi.mock('@/hooks/useSiteSettings', () => ({ useFeature: () => false }));
afterEach(cleanup);

it('opens an editable material enquiry without requiring a matching rate row', () => {
  render(<MemoryRouter><ScrapExperienceProvider><MaterialDesk /></ScrapExperienceProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole('radio', { name: 'Brass' }));
  expect(screen.getByRole('link', { name: 'Read the guide' })).toHaveAttribute('href', '/blog/brass-scrap-price-per-kg-india');
  fireEvent.click(screen.getByRole('button', { name: 'Prepare an enquiry' }));
  const dialog = within(screen.getByRole('dialog'));
  const details = dialog.getByLabelText('Optional details');
  expect(details).toHaveValue('I would like an assessment of Brass.');
  fireEvent.change(details, { target: { value: 'Brass taps, about 25 kg' } });
  fireEvent.change(dialog.getByLabelText('Pickup location'), { target: { value: 'Pattambi' } });
  fireEvent.click(dialog.getByRole('button', { name: 'Review quote' }));
  const whatsapp = new URL(dialog.getByRole('link', { name: 'Continue in WhatsApp' }).getAttribute('href')!);
  expect(whatsapp.searchParams.get('text')).toContain('Brass taps, about 25 kg');
});
