import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import HomeContact from './HomeContact';

const formRenders = vi.hoisted(() => ({ general: vi.fn(), international: vi.fn() }));

vi.mock('./CorporateEnquiry', () => ({
  default: ({ sectionId }: { sectionId: string }) => {
    formRenders.general(sectionId);
    return <section id={sectionId}><label htmlFor="general-requirement">General requirement</label><input id="general-requirement" /></section>;
  },
}));
vi.mock('./InternationalEnquiry', () => ({
  default: ({ sectionId }: { sectionId: string }) => {
    formRenders.international(sectionId);
    return <section id={sectionId}><label htmlFor="international-country">Country or region</label><input id="international-country" /></section>;
  },
}));

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

function setup() {
  render(<MemoryRouter><HomeContact /></MemoryRouter>);
  return userEvent.setup();
}

it('offers direct contact and compact enquiry choices without mounting either full form', () => {
  setup();
  expect(screen.getByRole('link', { name: '+91 9497871067' })).toHaveAttribute('href', 'tel:+919497871067');
  expect(screen.getByRole('link', { name: 'info@kntraders.com' })).toHaveAttribute('href', 'mailto:info@kntraders.com');
  expect(screen.getByRole('button', { name: 'General enquiry' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'International enquiry' })).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  expect(formRenders.general).not.toHaveBeenCalled();
  expect(formRenders.international).not.toHaveBeenCalled();
});

it('opens only the selected general form and returns focus to its trigger on Escape', async () => {
  const user = setup();
  const trigger = screen.getByRole('button', { name: 'General enquiry' });
  await user.click(trigger);
  const dialog = screen.getByRole('dialog', { name: 'General enquiry' });
  expect(await within(dialog).findByRole('textbox', { name: 'General requirement' })).toBeVisible();
  expect(within(dialog).queryByRole('textbox', { name: 'Country or region' })).not.toBeInTheDocument();
  expect(formRenders.general).toHaveBeenCalledWith('home-general-enquiry');
  expect(formRenders.international).not.toHaveBeenCalled();
  expect(document.querySelectorAll('#contact')).toHaveLength(1);
  await user.keyboard('{Escape}');
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('loads the international journey independently and restores the matching trigger after closing', async () => {
  const user = setup();
  const trigger = screen.getByRole('button', { name: 'International enquiry' });
  await user.click(trigger);
  const dialog = screen.getByRole('dialog', { name: 'International enquiry' });
  expect(await within(dialog).findByRole('textbox', { name: 'Country or region' })).toBeVisible();
  expect(formRenders.international).toHaveBeenCalledWith('home-international-enquiry');
  expect(formRenders.general).not.toHaveBeenCalled();
  expect(within(dialog).queryByRole('textbox', { name: 'General requirement' })).not.toBeInTheDocument();
  await user.click(within(dialog).getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
