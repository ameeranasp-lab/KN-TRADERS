import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Link } from 'react-router-dom';
import RouteSeo from './RouteSeo';
import { publicPaths, getPageSeo } from '../lib/seo';

afterEach(() => { cleanup(); document.head.innerHTML = ''; });
describe('metadata on client navigation', () => {
  it('replaces article metadata, removes utility canonicals, and restores public indexing', () => {
    const article = publicPaths.find(p => p.startsWith('/blog/'))!;
    const view = render(<MemoryRouter initialEntries={[article]}><RouteSeo /><Link to="/rates">Rates</Link><Link to="/order-history">Orders</Link><Link to="/blog/missing">Missing</Link></MemoryRouter>);
    expect(document.querySelector('meta[property="article:published_time"]')).not.toBeNull();
    fireEvent.click(view.getByText('Orders'));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, follow');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.querySelector('script[data-seo="page"]')).toBeNull();
    expect(document.querySelector('meta[property="article:published_time"]')).toBeNull();
    fireEvent.click(view.getByText('Rates'));
    expect(document.title).toBe(getPageSeo('/rates')?.title);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://sell-your-scrap.lovable.app/rates');
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toMatch(/^index,/);
    expect(document.querySelectorAll('script[data-seo="page"]')).toHaveLength(1);
    fireEvent.click(view.getByText('Missing'));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, follow');
  });
});
