import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import { businessPaths, businessServices, businessWhatsApp } from './businessPreview';
import { publicPaths, canonicalFor } from './seo';
import { businessPreviewAssets } from '../../scripts/businessPreviewPages';
import RouteSeo from '../components/RouteSeo';
afterEach(() => { cleanup(); document.head.innerHTML = ''; });
describe('distinct services with a shared brand', () => {
 it('keeps scrap primary and its established destination intact', () => {
  expect(businessServices.map(s => s.name)).toEqual(['Scrap Trading','Logistics','Real Estate']);
  expect(businessServices[0]).toMatchObject({primary:true,path:'/scrap-trading'});
 });
 it.each(businessPaths)('uses the common canonical policy for %s', path => {
  const asset = businessPreviewAssets('<!-- SEO:START --><!-- SEO:END --><div id="root"></div>')
   .find(a => a.fileName === path.slice(1) + '/index.html');
  expect(asset?.source).toContain('content="index, follow, max-image-preview:large"');
  expect(asset?.source).toContain('rel="canonical" href="' + canonicalFor(path) + '"');
  expect(asset?.source).not.toContain('Business expansion preview');
  expect(publicPaths.includes(path)).toBe(path !== '/services');
 });
 it('uses the official number and the selected service in a customer controlled handoff', () => {
  const url = new URL(businessWhatsApp('Logistics'));
  expect(url.origin + url.pathname).toBe('https://wa.me/919497871067');
  expect(url.searchParams.get('text')).toContain('logistics enquiry');
 });
 it('removes service metadata on private navigation', () => {
  const view = render(<MemoryRouter initialEntries={['/logistics']}><RouteSeo /><Link to="/admin">Admin</Link></MemoryRouter>);
  expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href','https://kntraders.com/logistics');
  expect(document.querySelector('script[data-seo="page"]')?.textContent).toContain('Goods transport coordination');
  fireEvent.click(view.getByText('Admin'));
  expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content','noindex, follow');
  expect(document.querySelector('link[rel="canonical"]')).toBeNull();
  expect(document.querySelector('script[data-seo="page"]')).toBeNull();
 });
});
