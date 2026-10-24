import { describe, expect, it } from 'vitest';
import { publicPaths, getPageSeo, canonicalFor, schemaFor, safeJson } from './seo';
import { headFor, contentFor } from '../../build/seoPages';

describe('public HTML SEO', () => {
  it('gives every public route a distinct title, description and self canonical', () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of publicPaths) {
      const seo = getPageSeo(path)!;
      titles.add(seo.title); descriptions.add(seo.description);
      expect(headFor(path)).toContain(`href="${canonicalFor(path)}"`);
      expect(contentFor(path)).toContain('<h1');
      expect(contentFor(path)).not.toContain('undefined');
    }
    expect(titles.size).toBe(publicPaths.length);
    expect(descriptions.size).toBe(publicPaths.length);
  });
  it('excludes private, transactional and missing routes from indexing', () => {
    for (const path of ['/auth', '/admin', '/admin/pickup/123', '/order-history', '/booking/confirmation', '/blog/missing', '/missing']) {
      expect(getPageSeo(path)).toBeUndefined();
      expect(schemaFor(path)).toBeNull();
      expect(headFor(path)).toContain('noindex, follow');
      expect(headFor(path)).not.toContain('rel="canonical"');
      expect(publicPaths).not.toContain(path);
    }
    expect(publicPaths).toContain('/booking');
    expect(publicPaths).not.toContain('/book');
  });
  it('uses actual hierarchy and never advertises static purchase prices or ratings', () => {
    const path = publicPaths.find(p => p.startsWith('/blog/'))!;
    const schema = schemaFor(path)!;
    const breadcrumb = schema['@graph'].find(n => n['@type'] === 'BreadcrumbList')!;
    expect(breadcrumb.itemListElement.map(i => i.item)).toEqual([canonicalFor('/'), canonicalFor('/blog'), canonicalFor(path)]);
    for (const p of publicPaths) {
      const json = safeJson(schemaFor(p));
      expect(json).not.toMatch(/aggregateRating|ratingValue|priceValidUntil|SearchAction/);
      expect(json).not.toContain('₹');
    }
  });
  it('renders article headings, links and tables as semantic HTML', () => {
    const html = contentFor('/blog/aluminium-scrap-selling-guide-best-rates');
    expect(html).toContain('<h2>');
    expect(html).toContain('<h3>');
    expect(html).toContain('<table>');
    expect(html).toContain('href="/booking"');
    expect(html).not.toContain('<p><h2>');
  });
  it('normalizes canonical URLs and escapes JSON script delimiters', () => {
    expect(canonicalFor('/rates/?q=copper#rates')).toBe('https://sell-your-scrap.lovable.app/rates');
    expect(safeJson({ value: '</script>' })).not.toContain('</script>');
  });
});
