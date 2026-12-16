import { expect, it } from 'vitest';
import { metalRates, matchesMetal } from '../data/metalRates';
import { allMaterialListings } from './materialListings';
import { schemaFor } from './seo';

it('keeps core catalogue grades on exactly one metal page', () => {
  for (const row of allMaterialListings([])) {
    if (!['Copper', 'Aluminium', 'Brass', 'Iron', 'Steel'].includes(row.material)) continue;
    const pages = metalRates.filter(page => matchesMetal(page, row.material, row.grade));
    expect(pages).toHaveLength(1);
    if (row.grade?.startsWith('MS Scrap')) expect(pages[0].name).toBe('Steel');
  }
});

it('connects the rate hub to each metal in structured data', () => {
  for (const page of metalRates) {
    const crumbs = schemaFor(page.path)!['@graph'].find(node => node['@type'] === 'BreadcrumbList');
    expect(crumbs).toMatchObject({ itemListElement: [
      { position: 1, item: 'https://kntraders.com/' },
      { position: 2, item: 'https://kntraders.com/rates' },
      { position: 3, item: 'https://kntraders.com' + page.path },
    ] });
  }
});
