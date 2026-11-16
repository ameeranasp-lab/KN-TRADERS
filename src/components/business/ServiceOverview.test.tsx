import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ServiceOverview from './ServiceOverview';
import { serviceGuides, serviceProfiles } from '../../data/serviceProfiles';
import { contentFor, headFor } from '../../../build/seoPages';
import { schemaFor, publicPaths } from '../../lib/seo';
afterEach(cleanup);
describe('service-specific customer and search content', () => {
 for (const path of ['/logistics','/real-estate'] as const) {
  it(path + ' keeps its own scope, process and enquiry path consistent before and after JavaScript', () => {
   render(<MemoryRouter><ServiceOverview path={path} /></MemoryRouter>);
   const guide = serviceGuides[path];
   expect(screen.getByRole('heading',{name:guide.heading})).toBeInTheDocument();
   expect(screen.getByRole('link',{name:serviceProfiles[path].action})).toHaveAttribute('href',serviceProfiles[path].actionHref);
   const html = contentFor(path);
   expect(html).toContain(`href="${serviceProfiles[path].actionHref}"`);
   expect(html).not.toContain(`href="${path}#contact"`);
   for(const step of guide.steps) expect(html).toContain(step.title);
   expect(html).toContain(guide.limitation.replace(/&/g,'&amp;'));
   expect(publicPaths).toContain(path);
   const schema = schemaFor(path)!['@graph'].find(n=>n['@type']==='Service')!;
   expect(schema).toMatchObject({url:'https://kntraders.com'+path,serviceType:serviceProfiles[path].serviceType});
   expect(JSON.stringify(schema)).not.toMatch(/ratingValue|priceCurrency|RealEstateAgent/);
  });
 }
 it('does not give the two services interchangeable copy or fake inventory', () => {
  expect(contentFor('/logistics')).toContain('loading and unloading');
  expect(contentFor('/real-estate')).toContain('Budget or asking price');
  expect(contentFor('/logistics')).not.toContain('Budget or asking price');
  expect(contentFor('/real-estate')).not.toContain('Cargo description');
  expect(headFor('/logistics',true)).toContain('noindex, follow');
  expect(headFor('/logistics',true)).not.toContain('application/ld+json');
 });
});
