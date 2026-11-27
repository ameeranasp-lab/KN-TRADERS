import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import NextStepLauncher from './NextStepLauncher';

afterEach(cleanup);

function setup() {
  render(<MemoryRouter><NextStepLauncher /></MemoryRouter>);
  return userEvent.setup();
}

it('turns different scrap intents into relevant preparation details and real actions', async () => {
  const user = setup();
  expect(screen.getByRole('button', { name: 'Scrap Trading' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Check material prices' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('link', { name: 'Explore current rates' })).toHaveAttribute('href', '/rates');
  expect(screen.getByRole('list')).toHaveTextContent('Approximate quantity and unit');

  await user.click(screen.getByRole('button', { name: 'Prepare a sale' }));
  expect(screen.getByRole('button', { name: 'Prepare a sale' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Check material prices' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('link', { name: 'Request a scrap quote' })).toHaveAttribute('href', '/enquiry?service=SCRAP_QUOTE');
  expect(screen.getByRole('list')).toHaveTextContent('Collection address and access');
  expect(screen.getByRole('list')).toHaveTextContent('final terms need confirmation');

  await user.click(screen.getByRole('button', { name: 'Discuss a bulk lot' }));
  expect(screen.getByRole('link', { name: 'Send a bulk scrap enquiry' })).toHaveAttribute('href', '/enquiry?service=BULK');
  expect(screen.getByRole('list')).toHaveTextContent('Inventory and material grades');
  expect(screen.queryByRole('link', { name: 'Explore current rates' })).not.toBeInTheDocument();
});

it('resets the intent when changing divisions and replaces the checklist and destination', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Discuss a bulk lot' }));
  await user.click(screen.getByRole('button', { name: 'Logistics' }));
  expect(screen.getByRole('button', { name: 'Move goods' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('link', { name: 'Request a transport quote' })).toHaveAttribute('href', '/enquiry?service=LOGISTICS');
  const logisticsList = screen.getByRole('list');
  expect(logisticsList).toHaveTextContent('Origin and destination, including access restrictions.');
  expect(logisticsList).toHaveTextContent('Cargo description, weight and dimensions');
  expect(logisticsList).not.toHaveTextContent('Inventory and material grades');
  await user.click(screen.getByRole('button', { name: 'Plan a route' }));
  expect(screen.getByRole('button', { name: 'Plan a route' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('link', { name: 'Send route and cargo details' })).toHaveAttribute('href', '/enquiry?service=LOGISTICS');

  await user.click(screen.getByRole('button', { name: 'Real Estate' }));
  expect(screen.getByRole('button', { name: 'Buy or rent' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('link', { name: 'Send a property enquiry' })).toHaveAttribute('href', '/enquiry?service=PROPERTY');
  expect(screen.getByRole('list')).toHaveTextContent('Purpose, property type and preferred or actual location.');
  expect(screen.getByRole('list')).toHaveTextContent('Budget or asking price, area and the correct area unit.');
  expect(screen.getByRole('list')).not.toHaveTextContent('Cargo description');
  await user.click(screen.getByRole('button', { name: 'Sell or let' }));
  expect(screen.getByRole('link', { name: 'Share property requirements' })).toHaveAttribute('href', '/enquiry?service=PROPERTY');
  expect(screen.getByRole('list')).toHaveTextContent('avoid sensitive documents in the initial brief');

  const areaButtons = within(screen.getByRole('group', { name: 'Your business area' })).getAllByRole('button');
  expect(areaButtons.filter(button => button.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
  expect(screen.getByText('Availability, assessment and commercial terms are confirmed by the team.')).toBeVisible();
});

it('tracks readiness per intent and exports the current checklist with its correct destination', async () => {
  const user = setup();
  const material = screen.getByRole('checkbox', { name: 'Material and grade' });
  await user.click(material);
  expect(screen.getByRole('status')).toHaveTextContent('1 of 3 ready');
  expect(screen.getByRole('progressbar')).toHaveValue(1);

  await user.click(screen.getByRole('button', { name: 'Prepare a sale' }));
  expect(screen.getByRole('status')).toHaveTextContent('0 of 3 ready');
  await user.click(screen.getByRole('checkbox', { name: 'Collection address and access' }));
  const download = screen.getByRole('link', { name: 'Save checklist' });
  expect(download).toHaveAttribute('download', 'kn-traders-prepare-a-sale-checklist.txt');
  const exportText = decodeURIComponent(download.getAttribute('href')!);
  expect(exportText).toContain('[Ready] Collection address and access');
  expect(exportText).toContain('[To gather] Material, condition and approximate quantity');
  expect(exportText).toContain('https://kntraders.com/enquiry?service=SCRAP_QUOTE');

  await user.click(screen.getByRole('button', { name: 'Check material prices' }));
  const restored = screen.getByRole('checkbox', { name: 'Material and grade' });
  expect(restored).toBeChecked();
  await user.click(restored);
  expect(screen.getByRole('status')).toHaveTextContent('0 of 3 ready');
  expect(screen.getByRole('link', { name: 'Explore current rates' })).toBeVisible();
});
