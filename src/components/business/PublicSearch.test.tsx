import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import PublicSearch from './PublicSearch';

const originalScroll = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView');
beforeAll(() => Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() }));
afterAll(() => {
  if (originalScroll) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScroll);
  else delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
});
afterEach(cleanup);

function Location() {
  const { pathname, search, hash } = useLocation();
  return <output aria-label="Current route">{pathname}{search}{hash}</output>;
}

function setup() {
  const user = userEvent.setup();
  render(<MemoryRouter><button>Previous task</button><PublicSearch /><Location /></MemoryRouter>);
  return user;
}

it('opens a named dialog, focuses search, and restores the trigger on Escape', async () => {
  const user = setup();
  const trigger = screen.getByRole('button', { name: 'Search services and guides' });
  expect(trigger).toHaveAttribute('aria-keyshortcuts', 'Control+K Meta+K');
  await user.click(trigger);
  expect(screen.getByRole('dialog', { name: 'Discover KN TRADERS' })).toBeInTheDocument();
  const input = screen.getByRole('combobox', { name: 'Search services and guides' });
  expect(input).toHaveFocus();
  await user.type(input, 'copper');
  await user.keyboard('{Escape}');
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await user.click(trigger);
  expect(screen.getByRole('combobox')).toHaveValue('');
});

it('toggles with Ctrl/Cmd+K without losing the original focus target or repeating', async () => {
  setup();
  const previousTask = screen.getByRole('button', { name: 'Previous task' });
  previousTask.focus();
  fireEvent.keyDown(document, { key: 'k', ctrlKey: true });
  const input = screen.getByRole('combobox');
  expect(input).toHaveFocus();
  fireEvent.keyDown(input, { key: 'k', ctrlKey: true, repeat: true });
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  fireEvent.keyDown(input, { key: 'k', ctrlKey: true });
  await waitFor(() => expect(previousTask).toHaveFocus());
  fireEvent.keyDown(previousTask, { key: 'k', metaKey: true });
  expect(screen.getByRole('combobox')).toHaveFocus();
  fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });
  await waitFor(() => expect(previousTask).toHaveFocus());
});

it('supports arrow-key selection and Enter navigation to an approved next step', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Search services and guides' }));
  await waitFor(() => expect(screen.getByRole('option', { name: 'Current scrap rates' })).toHaveAttribute('aria-selected', 'true'));
  await user.keyboard('{ArrowDown}{Enter}');
  expect(screen.getByLabelText('Current route')).toHaveTextContent('/enquiry?service=PICKUP');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('finds freight through public metadata and navigates without exposing private records', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Search services and guides' }));
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'freight' } });
  expect(screen.getByRole('status')).toHaveTextContent('1 matching page');
  await user.click(screen.getByRole('option', { name: /All-India Logistics & Goods Transport/ }));
  expect(screen.getByLabelText('Current route')).toHaveTextContent('/logistics');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('provides actionable recovery for an unknown query, including enquiry anchors', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Search services and guides' }));
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'admin' } });
  expect(screen.getByRole('status')).toHaveTextContent('No matching pages');
  expect(screen.getAllByRole('option')).toHaveLength(5);
  await user.click(screen.getByRole('option', { name: 'Send a property enquiry' }));
  expect(screen.getByLabelText('Current route')).toHaveTextContent('/enquiry?service=PROPERTY');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
