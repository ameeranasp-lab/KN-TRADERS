import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Link } from 'react-router-dom';
import RouteSeo from './RouteSeo';
import { publicPaths, getPageSeo } from '../lib/seo';

afterEach(() => { cleanup(); document.head.innerHTML = ''; vi.unstubAllEnvs(); });
describe('metadata on client navigation', () => {
  it('clears stale robots and googlebot exclusions when loading the homepage', () => {
    document.head.innerHTML = '<meta name="robots" content="noindex"><meta name="robots" content="noindex, nofollow"><meta name="googlebot" content="noindex"><meta name="bingbot" content="noindex">';
    render(<MemoryRouter initialEntries={['/']}><RouteSeo /></MemoryRouter>);
    expect(document.querySelectorAll('meta[name="robots"]')).toHaveLength(1);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('index, follow, max-image-preview:large');
    expect(document.querySelector('meta[name="googlebot"]')).toBeNull();
    expect(document.querySelector('meta[name="bingbot"]')).toBeNull();
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://kntraders.com/');
  });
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
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://kntraders.com/rates');
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toMatch(/^index,/);
    expect(document.querySelectorAll('script[data-seo="page"]')).toHaveLength(1);
    fireEvent.click(view.getByText('Missing'));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, follow');
  });
});

it('owns distinct service metadata and clears it on corporate and utility navigation',()=>{
 const view=render(<MemoryRouter initialEntries={['/logistics']}><RouteSeo/><Link to="/">Corporate</Link><Link to="/admin">Staff</Link></MemoryRouter>);
 expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
 expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content','index, follow, max-image-preview:large');
 fireEvent.click(view.getByText('Corporate'));
 expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
 expect(document.title).toBe(getPageSeo('/')?.title);
 expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toMatch(/^index/);
 fireEvent.click(view.getByText('Staff'));
 expect(document.querySelector('link[rel="canonical"]')).toBeNull();
 expect(document.querySelector('script[data-seo="page"]')).toBeNull();
});

it('keeps preview deployments excluded even when moving between public services', () => {
 vi.stubEnv('VITE_SEO_NOINDEX', 'true');
 const view = render(<MemoryRouter initialEntries={['/logistics']}><RouteSeo /><Link to="/real-estate">Property</Link><Link to="/">Home</Link></MemoryRouter>);
 for (const name of ['Property', 'Home']) {
  expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content','noindex, follow');
  expect(document.querySelector('script[data-seo="page"]')).toBeNull();
  fireEvent.click(view.getByText(name));
 }
 expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content','noindex, follow');
});
it('consolidates the existing services overview with the company homepage', () => {
 render(<MemoryRouter initialEntries={['/services']}><RouteSeo /></MemoryRouter>);
 expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href','https://kntraders.com/');
 expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toMatch(/^index,/);
});
