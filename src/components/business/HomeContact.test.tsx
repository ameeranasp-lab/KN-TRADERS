import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter, useLocation } from 'react-router-dom';
import HomeContact from './HomeContact';

afterEach(cleanup);
function Location() { const { pathname, search } = useLocation(); return <output aria-label="Current destination">{pathname}{search}</output>; }
function setup() { render(<MemoryRouter><HomeContact /><Location /></MemoryRouter>); return userEvent.setup(); }

it('offers direct website enquiries and verified contact links without a form wall or messaging requirement', () => {
  setup();
  expect(screen.getByRole('link', { name: '+91 9497871067' })).toHaveAttribute('href', 'tel:+919497871067');
  expect(screen.getByRole('link', { name: 'info@kntraders.com' })).toHaveAttribute('href', 'mailto:info@kntraders.com');
  expect(screen.getByRole('link', { name: 'General enquiry' })).toHaveAttribute('href', '/enquiry?service=CONTACT');
  expect(screen.getByRole('link', { name: 'International enquiry' })).toHaveAttribute('href', '/enquiry?service=INTERNATIONAL');
  expect(screen.getByRole('link', { name: 'Privacy information' })).toHaveAttribute('href', '/privacy');
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.querySelectorAll('#contact')).toHaveLength(1);
});

it.each([['General enquiry', 'CONTACT'], ['International enquiry', 'INTERNATIONAL']])('opens the %s website journey with its service selected', async (label, service) => {
  const user = setup();
  const open = vi.spyOn(window, 'open').mockImplementation(() => null);
  await user.click(screen.getByRole('link', { name: label }));
  expect(screen.getByLabelText('Current destination')).toHaveTextContent(`/enquiry?service=${service}`);
  expect(open).not.toHaveBeenCalled();
  open.mockRestore();
});

it('downloads the approved business details as a contact card', () => {
  setup();
  const link = screen.getByRole('link', { name: 'Save contact' });
  expect(link).toHaveAttribute('download', 'KN-Traders.vcf');
  const card = decodeURIComponent(link.getAttribute('href')!);
  expect(card).toContain('TEL;TYPE=WORK,VOICE:+919497871067\r\n');
  expect(card).toContain('EMAIL;TYPE=WORK:info@kntraders.com\r\n');
});

it('converts Indian calling hours across a date boundary and respects daylight saving', async () => {
  const user = setup();
  await user.click(screen.getByText('Check calling hours in your time zone'));
  const date = screen.getByLabelText('Date in India');
  const zone = screen.getByLabelText('Show times for');
  await user.selectOptions(zone, 'America/New_York');
  fireEvent.change(date, { target: { value: '2026-01-20' } });
  expect(document.querySelector('.office-hours output')).toHaveTextContent(/19.*11:30.*20.*11:30/i);
  fireEvent.change(date, { target: { value: '2026-07-20' } });
  expect(document.querySelector('.office-hours output')).toHaveTextContent(/20.*12:30.*20.*12:30/i);
  fireEvent.change(date, { target: { value: '' } });
  expect(screen.getByText('Choose a date to see the calling window.')).toBeVisible();
});
