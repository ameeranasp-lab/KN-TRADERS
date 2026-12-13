import { describe, expect, it } from 'vitest';
import { publicPaths, getPageSeo, getUtilityPageSeo } from './seo';
import { discoveryShortcuts, publicSearchCatalog, searchPublicPages } from './publicDiscovery';

describe('public service discovery', () => {
  it('returns no results for empty, whitespace or punctuation-only queries', () => {
    for (const query of ['', '   \n\t', '---?!']) expect(searchPublicPages(query)).toEqual([]);
  });

  it('finds the real service pages through common customer terms', () => {
    for (const query of ['freight', 'trucking quote', 'shipping estimate']) {
      expect(searchPublicPages(query)[0]?.path).toBe('/logistics');
    }
    expect(searchPublicPages('land rental')[0]?.path).toBe('/real-estate');
    expect(searchPublicPages('pick-up quote')[0]?.path).toBe('/booking');
    expect(searchPublicPages('  PICK UP  ')[0]?.path).toBe('/booking');
  });
  it('finds the new physical planning tools without publishing duplicate utility routes', () => {
    expect(searchPublicPages('cargo volume')[0]?.path).toBe('/logistics');
    expect(searchPublicPages('area converter')[0]?.path).toBe('/real-estate');
    expect(searchPublicPages('weight planner')[0]?.path).toBe('/scrap-trading');
  });

  it('accepts common material spellings while requiring every search term', () => {
    const paths = searchPublicPages('aluminum rates').map(page => page.path);
    expect(paths).toContain('/rates');
    expect(paths).toContain('/blog/aluminium-scrap-selling-guide-best-rates');
    expect(searchPublicPages('freight villa')).toEqual([]);
    expect(searchPublicPages('logist')[0]?.path).toBe('/logistics');
  });

  it('derives its entire catalog and approved shortcuts from public routes', () => {
    expect(publicSearchCatalog.map(page => page.path)).toEqual(publicPaths);
    for (const page of publicSearchCatalog) {
      expect(page.title).toBe(getPageSeo(page.path)?.title);
      expect(page.path).not.toMatch(/^\/(admin|auth|order-history|booking\/confirmation)(\/|$)/);
    }
    for (const shortcut of discoveryShortcuts) {
      const path = new URL(shortcut.path, 'https://kntraders.com').pathname;
      expect(publicPaths.includes(path) || Boolean(getUtilityPageSeo(path))).toBe(true);
    }
    for (const query of ['admin', 'password', 'order history', 'booking confirmation']) {
      expect(searchPublicPages(query)).toEqual([]);
    }
  });
});

