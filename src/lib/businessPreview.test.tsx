import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import { businessPaths, businessServices, businessWhatsApp } from './businessPreview';
import { publicPaths } from './seo';
import { businessPreviewAssets } from '../../scripts/businessPreviewPages';
import BusinessSeo from '../components/business/BusinessSeo';
import RouteSeo from '../components/RouteSeo';

afterEach(() => { cleanup(); document.head.innerHTML = ''; });
describe('business expansion isolation', () => {
  it('keeps Scrap Trading primary and preserves its homepage destination', () => {
    expect(businessServices.map(s => s.name)).toEqual(['Scrap Trading', 'Logistics', 'Real Estate']);
    expect(businessServices[0]).toMatchObject({ primary: true, path: '/scrap-trading' });
  });
  it.each(businessPaths)('excludes %s from the production sitemap registry and generated indexing', path => {
    expect(publicPaths).not.toContain(path);
    const assets = businessPreviewAssets('<!-- SEO:START --><!-- SEO:END --><div id="root"></div>');
    const asset = assets.find(a => a.fileName === `${path.slice(1)}/index.html`);
    expect(asset?.source).toContain('content="noindex, follow"');
    expect(asset?.source).toContain(`rel="canonical" href="https://kntraders.com${path}"`);
  });
  it('hands the selected service to the verified WhatsApp number', () => {
    const url = new URL(businessWhatsApp('Logistics'));
    expect(url.origin + url.pathname).toBe('https://wa.me/919497871067');
    expect(url.searchParams.get('text')).toBe('Hello KN TRADERS, I would like to discuss a logistics enquiry.');
  });
  it('restores public indexing after leaving the preview', () => {
    function SeoForRoute() { return <><BusinessSeo /></>; }
    const preview = render(<MemoryRouter initialEntries={['/logistics']}><SeoForRoute /></MemoryRouter>);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, follow');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://kntraders.com/logistics');
    preview.unmount();
    const home = render(<MemoryRouter initialEntries={['/']}><RouteSeo /><Link to="/admin">Admin</Link></MemoryRouter>);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toMatch(/^index,/);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://kntraders.com/');
    fireEvent.click(home.getByText('Admin'));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, follow');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
  });
});