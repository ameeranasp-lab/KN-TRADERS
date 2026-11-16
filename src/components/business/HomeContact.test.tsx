import { cleanup, render, screen } from '@testing-library/react';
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
