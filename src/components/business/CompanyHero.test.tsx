import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { useFeature } from '@/hooks/useSiteSettings';
import CompanyHero from './CompanyHero';
import NextStepLauncher from './NextStepLauncher';
import type { NextStepDivision } from '@/lib/publicDiscovery';

vi.mock('@/hooks/useSiteSettings', () => ({ useFeature: vi.fn() }));
vi.mock('framer-motion', async importOriginal => {
  const actual = await importOriginal<typeof import('framer-motion')>();
  return { ...actual, useReducedMotion: vi.fn() };
});

beforeEach(() => {
  vi.mocked(useFeature).mockReturnValue(true);
  vi.mocked(useReducedMotion).mockReturnValue(false);
});
afterEach(cleanup);

function setup() {
  render(<MemoryRouter><CompanyHero /></MemoryRouter>);
  return userEvent.setup();
}

describe('company division showcase', () => {
  it('keeps every tab associated with its existing panel, including hidden divisions', async () => {
    const user = setup();
    const tablist = screen.getByRole('tablist', { name: 'Choose a business division' });
    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(screen.getAllByRole('tabpanel', { hidden: true })).toHaveLength(3);

    for (const selected of tabs) {
      await user.click(selected);
      for (const tab of tabs) {
        const panel = document.getElementById(tab.getAttribute('aria-controls')!);
        expect(panel).toHaveAttribute('role', 'tabpanel');
        expect(panel).toHaveAttribute('aria-labelledby', tab.id);
        expect(tab).toHaveAttribute('aria-selected', String(tab === selected));
        expect(tab).toHaveAttribute('tabindex', tab === selected ? '0' : '-1');
        if (tab === selected) expect(panel).toBeVisible();
        else expect(panel).not.toBeVisible();
      }
      expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
    }
  });

  it('supports automatic keyboard selection, wrapping, Home and End while moving focus', async () => {
    const user = setup();
    const scrap = screen.getByRole('tab', { name: /Scrap Trading/ });
    const logistics = screen.getByRole('tab', { name: /Logistics/ });
    const property = screen.getByRole('tab', { name: /Real Estate/ });
    scrap.focus();
    for (const [key, selected] of [
      ['{ArrowRight}', logistics], ['{ArrowRight}', property], ['{ArrowRight}', scrap],
      ['{ArrowLeft}', property], ['{Home}', scrap], ['{End}', property],
    ] as const) {
      await user.keyboard(key);
      expect(selected).toHaveFocus();
      expect(selected).toHaveAttribute('aria-selected', 'true');
      expect(document.getElementById(selected.getAttribute('aria-controls')!)).toBeVisible();
    }
  });

  it('offers the relevant rates, transport and property actions for the selected division', async () => {
    const user = setup();
    expect(screen.getByRole('link', { name: 'Explore scrap rates' })).toHaveAttribute('href', '/rates');
    expect(screen.getByRole('link', { name: 'Explore Scrap Trading' })).toHaveAttribute('href', '/scrap-trading');
    expect(screen.getByRole('link', { name: 'Start an enquiry' })).toHaveAttribute('href', '/booking');
    await user.click(screen.getByRole('tab', { name: /Logistics/ }));
    expect(screen.getByRole('link', { name: 'Send a transport enquiry' })).toHaveAttribute('href', '/enquiry?service=LOGISTICS');
    expect(screen.getByRole('link', { name: 'Explore Logistics' })).toHaveAttribute('href', '/logistics');
    expect(screen.queryByRole('link', { name: 'Explore scrap rates' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Real Estate/ }));
    expect(screen.getByRole('link', { name: 'Send a property enquiry' })).toHaveAttribute('href', '/enquiry?service=PROPERTY');
    expect(screen.getByRole('link', { name: 'Explore Real Estate' })).toHaveAttribute('href', '/real-estate');
    expect(screen.queryByRole('link', { name: 'Send a transport enquiry' })).not.toBeInTheDocument();
  });

  it.each([
    { reduced: true, cinematic: true, reason: 'reduced motion is requested' },
    { reduced: false, cinematic: false, reason: 'cinematic animations are disabled' },
  ])('keeps the brand, content and actions visible when $reason', async ({ reduced, cinematic }) => {
    vi.mocked(useReducedMotion).mockReturnValue(reduced);
    vi.mocked(useFeature).mockReturnValue(cinematic);
    const user = setup();
    const title = screen.getByRole('heading', { level: 1 });
    expect(title).toBeVisible();
    expect(title).toHaveTextContent(/KN TRADERS Metal scrap buying, goods transport and property enquiries\./);
    expect(screen.getByRole('heading', { name: 'Value in every material.' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Explore scrap rates' })).toBeVisible();
    await user.click(screen.getByRole('tab', { name: /Real Estate/ }));
    expect(screen.getByRole('heading', { name: 'Space for what comes next.' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Send a property enquiry' })).toBeVisible();
  });
});

function CoordinatedHome() {
  const [division, setDivision] = useState<NextStepDivision>('scrap');
  return <><CompanyHero selectedDivision={division} onDivisionChange={setDivision} /><NextStepLauncher selectedDivision={division} onDivisionChange={setDivision} /></>;
}

it('keeps the hero and request launcher on the same service and sends the matching enquiry', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><CoordinatedHome /></MemoryRouter>);
  const hero = screen.getByRole('region', { name: /KN TRADERS Metal scrap buying/ });
  await user.click(within(hero).getByRole('tab', { name: /Logistics/ }));
  expect(screen.getByRole('button', { name: 'Logistics' })).toHaveAttribute('aria-pressed', 'true');
  expect(within(hero).getByRole('link', { name: 'Start an enquiry' })).toHaveAttribute('href', '/enquiry?service=LOGISTICS');
  await user.click(screen.getByRole('button', { name: 'Real Estate' }));
  expect(within(hero).getByRole('tab', { name: /Real Estate/ })).toHaveAttribute('aria-selected', 'true');
  expect(within(hero).getByRole('link', { name: 'Start an enquiry' })).toHaveAttribute('href', '/enquiry?service=PROPERTY');
  expect(screen.getByText('Value. In motion.')).toBeVisible();
});
