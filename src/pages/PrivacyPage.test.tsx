import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import PrivacyPage from './PrivacyPage';
import { businessDetails } from '@/lib/businessDetails';
import { contentFor, headFor } from '../../build/seoPages';
import { getPageSeo, getUtilityPageSeo, publicPaths, schemaFor } from '@/lib/seo';

afterEach(cleanup);
it('provides the same useful privacy information in the page and initial HTML', () => {
  render(<MemoryRouter><PrivacyPage /></MemoryRouter>);
  expect(screen.getByRole('heading', { level: 1, name: 'Privacy and your information' })).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Questions, correction and deletion requests' })).toBeVisible();
  expect(screen.getByRole('link', { name: businessDetails.email })).toHaveAttribute('href', `mailto:${businessDetails.email}`);
  expect(contentFor('/privacy')).toContain('Questions, correction and deletion requests');
  expect(contentFor('/privacy')).toContain(businessDetails.email);
  expect(getPageSeo('/privacy')).toBeDefined();
  expect(publicPaths).toContain('/privacy');
  expect(headFor('/privacy')).toContain('href="https://kntraders.com/privacy"');
});

it('keeps request and tracking tools out of search indexing without leaking tracking query values', () => {
  for (const path of ['/enquiry', '/track-request']) {
    const input = `${path}?reference=private-example&key=private-tracking-secret`;
    expect(getUtilityPageSeo(input)).toBeDefined();
    expect(getPageSeo(input)).toBeUndefined();
    expect(publicPaths).not.toContain(path);
    expect(schemaFor(input)).toBeNull();
    expect(headFor(input)).toContain('noindex, follow');
    expect(headFor(input)).not.toContain('rel="canonical"');
    expect(headFor(input)).not.toContain('private-tracking-secret');
    expect(contentFor(input)).not.toContain('private-tracking-secret');
  }
});
