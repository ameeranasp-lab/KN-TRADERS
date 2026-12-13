import { describe, expect, it } from 'vitest';
import { publicPaths, getPageSeo, canonicalFor, schemaFor, safeJson } from './seo';
import { headFor, contentFor } from '../../build/seoPages';
import { materialGuides } from '../data/materialGuides';
import { getArticleBySlug } from '../data/blogArticles';

describe('public HTML SEO', () => {
  it('renders the same planning tools on the homepage and their relevant service pages', () => {
    for (const [path, title] of [['/', 'Build your scrap lot'], ['/scrap-trading', 'Build your scrap lot'], ['/logistics', 'Know your cargo volume'], ['/real-estate', 'Put your area in perspective']]) {
      const html = contentFor(path);
      expect(html).toContain(title);
      expect(html.match(/id="planning-studio"/g)).toHaveLength(1);
      expect(html).not.toContain('NaN');
    }
    expect(contentFor('/logistics')).not.toContain('Build your scrap lot');
    expect(contentFor('/real-estate')).not.toContain('Know your cargo volume');
  });
  it('makes the bulk buying page discoverable and useful before JavaScript loads', () => {
    const path = '/bulk-industrial-scrap';
    expect(publicPaths).toContain(path);
    for (const source of ['/', '/blog/industrial-scrap-collection-kerala-factories']) {
      expect(contentFor(source)).toContain(`href="${path}"`);
    }
    const html = contentFor(path);
    expect(html).toContain('What to send for a factory scrap assessment');
    expect(html).toContain('Weighing and deductions');
    expect(html).toContain('href="/enquiry?service=BULK"');
    expect(html).toContain('href="https://wa.me/919497871067"');
    expect(headFor(path)).toContain(`href="https://kntraders.com${path}"`);
    for (const guide of materialGuides) {
      expect(html).toContain(`href="${guide.href}"`);
      expect(contentFor(guide.href)).toContain('arithmetic examples only');
      expect(contentFor(guide.href)).toContain(`href="${path}"`);
    }
  });
  it('keeps all public pages indexable with custom-domain canonicals', () => {
    for (const path of publicPaths) {
      const head = headFor(path);
      expect(head).toContain('name="robots" content="index, follow, max-image-preview:large"');
      expect(head).not.toMatch(/noindex|name="googlebot"/i);
      expect(head).toContain(`rel="canonical" href="https://kntraders.com${path}"`);
      expect(head).not.toContain('sell-your-scrap.lovable.app');
    }
  });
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
  it('targets scrap dealer searches with accurate nationwide service metadata', () => {
    const home = getPageSeo('/scrap-trading')!;
    expect(home.title.toLowerCase()).toContain('scrap dealer');
    expect(home.description.toLowerCase()).toContain('across india');
    const homeHtml = contentFor('/scrap-trading');
    expect(homeHtml.toLowerCase()).toContain('metal scrap dealer');
    expect(homeHtml).toContain('href="/blog/industrial-scrap-collection-kerala-factories"');
    const service = schemaFor('/scrap-trading')!['@graph'].find(node => node['@type'] === 'Service');
    expect(service).toBeDefined();
    expect(JSON.stringify(service)).toContain('"India"');
  });
  it('gives non-home routes unique crawlable content without the repeated homepage overview', () => {
    for (const path of ['/rates', '/booking', '/about', '/contact']) {
      const html = contentFor(path);
      expect(html).toContain('<h2');
      expect(html).toContain('href=');
      expect(html).not.toContain('Do you work with scrap sellers across India?');
    }
    expect(contentFor('/rates')).toContain('Pickup');
    expect(contentFor('/rates')).not.toContain('Understanding metal scrap buying rates');
    expect(contentFor('/rates')).toContain('href="/booking"');
    expect(contentFor('/contact')).toContain('Speak with KN TRADERS');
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
    expect(canonicalFor('/rates/?q=copper#rates')).toBe('https://kntraders.com/rates');
    expect(safeJson({ value: '</script>' })).not.toContain('</script>');
  });
  it('keeps material guides reachable from the homepage while rates focus on pickup', () => {
    for (const guide of materialGuides) {
      expect(publicPaths).toContain(guide.href);
      expect(contentFor('/')).toContain(`href="${guide.href}"`);
      expect(contentFor(guide.href)).toContain('href="/rates"');
      expect(contentFor(guide.href)).toContain('href="/contact"');
    }
  });
  it('keeps article revision dates and author identity consistent with visible content', () => {
    const slug = 'how-to-get-best-price-for-scrap-copper-kerala';
    const article = getArticleBySlug(slug)!;
    const node = schemaFor(`/blog/${slug}`)!['@graph'].find(n => n['@type'] === 'Article')!;
    expect(node).toMatchObject({
      datePublished: article.publishedDate,
      dateModified: article.modifiedDate,
      author: { url: canonicalFor('/about') },
    });
    expect(contentFor(`/blog/${slug}`)).toContain(`dateTime="${article.modifiedDate}"`);
    expect(getArticleBySlug('complete-guide-selling-ewaste-kerala-2026')?.modifiedDate).toBeUndefined();
  });
});


it('renders the complete rate catalogue and grade-specific enquiry links before JavaScript', () => {
  const html = contentFor('/rates');
  expect(html).toContain('Scrap material and grade catalogue');
  expect((html.match(/Request a quotation/g) || []).length).toBe(155);
  expect(html).toContain('Company Ingot');
  expect(html).toContain('/booking?material=');
});
it('keeps service search intent distinct and includes the verified headquarters', () => {
  expect(getPageSeo('/')?.title).toContain('Pattambi');
  expect(getPageSeo('/logistics')?.title).toContain('Goods Transport');
  expect(getPageSeo('/real-estate')?.title).toContain('Real Estate');
  expect(getPageSeo('/scrap-trading')?.title).toContain('Scrap');
});

it('answers Kerala price intent with the same visible guidance and material links', () => {
  const html = contentFor('/rates');
  expect(html).toContain('Understanding scrap rates in Kerala');
  expect(html).toContain('What is the price of 1 kg of scrap?');
  for (const guide of materialGuides) expect(html).toContain(`href="${guide.href}"`);
  expect(getPageSeo('/rates')?.title).toContain('Kerala');
});
it('canonicalizes legacy index.html and keeps public service pages indexable', () => {
 expect(canonicalFor('/index.html')).toBe('https://kntraders.com/');
 for(const path of ['/logistics','/real-estate']) {
  expect(headFor(path)).toContain('index, follow');
  expect(headFor(path)).not.toContain('noindex');
 }
});

it('serves the actual homepage opening before JavaScript without an intermediate loading document',()=>{
 const doc=new DOMParser().parseFromString(contentFor('/'),'text/html');
 expect(doc.querySelector('.company-home .home-opening h1')?.textContent).toContain('Check scrap rates.');
 expect(doc.querySelector('.home-opening-primary')?.getAttribute('href')).toBe('/booking');
 expect(doc.querySelector('.home-opening-secondary')?.getAttribute('href')).toBe('/rates');
 expect(doc.querySelectorAll('h1')).toHaveLength(1);
 expect(doc.body.textContent).not.toMatch(/Loading KN TRADERS|Loading…/);
});
it('makes photo identification discoverable with a public guide and a homepage action',()=>{
 expect(publicPaths).toContain('/identify-scrap');
 expect(contentFor('/')).toContain('href="/identify-scrap"');
 expect(contentFor('/identify-scrap')).toContain('If the photo is unclear');
 expect(headFor('/identify-scrap')).toContain('AI Scrap Photo Identification');
});
it('keeps the crawlable homepage opening unique and includes the same preparation tool as the customer page',()=>{
 const doc=new DOMParser().parseFromString(contentFor('/'),'text/html');
 expect(doc.querySelectorAll('[aria-label="Quick actions"]')).toHaveLength(1);
 const intro=doc.querySelector('.home-opening-description')!.textContent!;
 expect(doc.body.textContent!.split(intro).length-1).toBe(1);
 expect(doc.querySelectorAll('#prepare-enquiry')).toHaveLength(1);
 expect(doc.querySelector('#prepare-enquiry')?.textContent).toContain('Estimate the quantity and choose the correct unit.');
 expect(getPageSeo('/rates')?.title).toContain('per Kg in Kerala & India');
 expect(canonicalFor('/rates?compare=anything')).toBe('https://kntraders.com/rates');
});
