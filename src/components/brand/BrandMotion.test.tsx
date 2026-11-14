import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useReducedMotion } from 'framer-motion';
import { useFeature } from '@/hooks/useSiteSettings';
import BrandReveal from './BrandMotion';

vi.mock('@/hooks/useSiteSettings', () => ({ useFeature: vi.fn() }));
vi.mock('framer-motion', async importOriginal => {
  const actual = await importOriginal<typeof import('framer-motion')>();
  return { ...actual, useReducedMotion: vi.fn() };
});

const observe = vi.fn();
const unobserve = vi.fn();

beforeEach(() => {
  vi.mocked(useFeature).mockReturnValue(true);
  vi.mocked(useReducedMotion).mockReturnValue(false);
  observe.mockClear();
  unobserve.mockClear();
  vi.stubGlobal('IntersectionObserver', class {
    observe = observe;
    unobserve = unobserve;
    disconnect = vi.fn();
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function renderContent() {
  render(<BrandReveal as="section" aria-labelledby="reveal-title">
    <h2 id="reveal-title">Explore the right service</h2>
    <button type="button">Start an enquiry</button>
  </BrandReveal>);
}

describe('brand section motion accessibility', () => {
  it('keeps the section readable and focusable before entering the viewport', () => {
    renderContent();
    expect(screen.getByRole('region', { name: 'Explore the right service' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Explore the right service' })).toBeVisible();
    const action = screen.getByRole('button', { name: 'Start an enquiry' });
    action.focus();
    expect(action).toHaveFocus();
    expect(observe).toHaveBeenCalledOnce();
  });

  it('keeps content usable without a viewport observer', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    expect(() => renderContent()).not.toThrow();
    expect(screen.getByRole('region', { name: 'Explore the right service' })).toBeVisible();
    const action = screen.getByRole('button', { name: 'Start an enquiry' });
    action.focus();
    expect(action).toHaveFocus();
    expect(observe).not.toHaveBeenCalled();
  });

  it.each([
    { cinematic: false, reduced: false, reason: 'the site animation feature is off' },
    { cinematic: true, reduced: true, reason: 'the visitor prefers reduced motion' },
  ])('avoids animation observers while retaining content when $reason', ({ cinematic, reduced }) => {
    vi.mocked(useFeature).mockReturnValue(cinematic);
    vi.mocked(useReducedMotion).mockReturnValue(reduced);
    renderContent();
    expect(screen.getByRole('heading', { name: 'Explore the right service' })).toBeVisible();
    const action = screen.getByRole('button', { name: 'Start an enquiry' });
    action.focus();
    expect(action).toHaveFocus();
    expect(observe).not.toHaveBeenCalled();
  });
});
