import React from 'react';
import { readFileSync } from 'node:fs';
import { logisticsCapabilitiesSchema } from '../src/lib/logisticsCapabilities';
import LogisticsEvidence from '../src/components/business/LogisticsEvidence';
import { StaticRouter } from 'react-router-dom/server';
import CompanyIntroduction from '../src/components/business/CompanyIntroduction';
import { businessServices } from '../src/lib/businessPreview';
import ServiceOverview from '../src/components/business/ServiceOverview';
import BulkScrapContent from '../src/components/BulkScrapContent';
import { renderToStaticMarkup } from 'react-dom/server';
import ArticleContent from '../src/components/ArticleContent';
import type { Plugin } from 'vite';
import { blogArticles } from '../src/data/blogArticles';
import PublicSeoContent from '../src/components/PublicSeoContent';
import RatesGuideContent, { RatesIntroContent } from '../src/components/RatesGuideContent';
import { publicPaths, getPageSeo, canonicalFor, DEFAULT_IMAGE, INDEX_ROBOTS, schemaFor, safeJson, SITE_NAME, seoAliases } from '../src/lib/seo';

export function publishedLogisticsData() {
  const raw=readFileSync('public/data/logistics-capabilities.json','utf8');
  if(raw.length>2_000_000)throw new Error('Published logistics data exceeds the supported snapshot size. Use a scoped server integration.');
  const source=JSON.parse(raw);
  const result=logisticsCapabilitiesSchema.safeParse(source);
  if(!result.success)throw new Error('Published logistics data failed approval/schema validation.');
  for(const kind of ['tiers','lanes','rates','fleet','testimonials','metrics'] as const) {
    if(result.data[kind].some(row=>/synthetic|automated.test|test.fixture|sample.data/i.test(JSON.stringify(row))))throw new Error('Test fixtures cannot be published as logistics evidence.');
  }
  return result.data;
}
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function headFor(path: string, noindex = false) {
  const page = getPageSeo(path);
  const title = page?.title ?? `Page Not Found | ${SITE_NAME}`;
  const description = page?.description ?? 'This page could not be found. Visit KN TRADERS for scrap buying enquiries.';
  const url = canonicalFor(path);
  const schema = schemaFor(path);
  return `<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="robots" content="${page && !noindex ? INDEX_ROBOTS : 'noindex, follow'}">
${page ? `<link rel="canonical" href="${url}">` : ''}
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="${path.startsWith('/blog/') && page ? 'article' : 'website'}">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:image" content="${DEFAULT_IMAGE}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${DEFAULT_IMAGE}">
${schema && !noindex ? `<script type="application/ld+json" data-seo="page">${safeJson(schema)}</script>` : ''}`;
}
/** Unique, useful initial HTML for non-home public pages; React replaces this shell on load. */
function PublicRouteInfo({ path }: { path: string }) {
  switch (path) {
    case '/bulk-industrial-scrap':
      return <BulkScrapContent />;
    case '/rates':
      return <><RatesIntroContent /><RatesGuideContent /></>;
    case '/booking':
      return <section aria-label="Scrap selling enquiry">
        <h2 className="text-2xl font-bold">Request an assessment of your scrap lot</h2>
        <p>Tell KN TRADERS the scrap material, approximate weight, state, city and collection address. Photos and details of loading access can help the team assess metal and industrial scrap consignments. Requests can be submitted from across India; availability and transport charges are confirmed separately.</p>
        <p>A request is not a confirmed pickup or guaranteed rate. You can also <a href="/contact">contact KN TRADERS</a> before arranging a bulk scrap sale.</p>
      </section>;
    case '/about':
      return <section aria-label="Company information">
        <h2 className="text-2xl font-bold">About our scrap trading business</h2>
        <p>KN TRADERS is a metal and industrial scrap trading business based in Pattambi, Palakkad, Kerala. The team reviews enquiries from sellers across India for materials such as copper, aluminium, brass, iron, steel and industrial machinery scrap.</p>
        <p>Customers can share material specifications, photos and approximate quantity to discuss a purchase. The team confirms acceptance, weighing, rates and transport based on the individual lot. <a href="/contact">Contact KN TRADERS</a> for business enquiries.</p>
      </section>;
    case '/contact':
      return <section aria-label="Contact information">
        <h2 className="text-2xl font-bold">Speak with KN TRADERS about your scrap</h2>
        <p>KN TRADERS is located in Pattambi, Palakkad, Kerala, and receives enquiries about buying metal and industrial scrap from across India. For copper, aluminium, brass, mild steel, iron or bulk factory scrap, share your material grade, estimated weight and location.</p>
        <p>Call <a href="tel:+919497871067">+91 9497871067</a> or <a href="https://wa.me/919497871067">send a WhatsApp message</a>. Ask the team to confirm pickup options, transport costs and current quotes before agreeing to a sale.</p>
      </section>;
    default:
      return null;
  }
}
export function contentFor(inputPath: string) {
  const path = seoAliases[inputPath] ?? inputPath;
  const page = getPageSeo(path);
  const article = blogArticles.find(a => `/blog/${a.slug}` === path);
  return renderToStaticMarkup(<main className="container mx-auto px-4 py-10 max-w-4xl">
    <a href="/">KN TRADERS</a>
    <h1 className="text-3xl font-bold my-6">{page?.label ?? 'Page not found'}</h1>
    <p>{page?.description ?? 'Return to the homepage to find scrap buying information.'}</p>
    {article ? <article><p>By <a href="/about">{article.author}</a> · Published <time dateTime={article.publishedDate}>{article.publishedDate}</time>{article.modifiedDate && <> · Updated <time dateTime={article.modifiedDate}>{article.modifiedDate}</time></>}</p><ArticleContent content={article.content} /></article> : path === '/blog' ? <ul>{blogArticles.map(a => <li key={a.slug}><h2><a href={`/blog/${a.slug}`}>{a.title}</a></h2><p>{a.excerpt}</p></li>)}</ul> : path === '/' ? <StaticRouter location="/"><p>Scrap Trading · Logistics · Real Estate</p><p>From metal and industrial scrap to transport and property requirements. Start a conversation with KN TRADERS, based in Pattambi, Kerala.</p><h2>Three areas. One company.</h2><ul>{businessServices.map(s => <li key={s.name}><a href={s.path}>{s.name}</a><p>{s.description}</p></li>)}</ul><CompanyIntroduction /><a href="/contact">Discuss your enquiry</a></StaticRouter> : path === '/scrap-trading' ? <PublicSeoContent /> : path === '/logistics' || path === '/real-estate' ? <StaticRouter location={path}><ServiceOverview path={path} />{path === '/logistics' && <LogisticsEvidence data={publishedLogisticsData()}/>}<p><a href={`${path}#contact`}>Prepare your enquiry</a> or <a href="tel:+919497871067">call +91 9497871067</a>.</p></StaticRouter> : page ? <PublicRouteInfo path={path} /> : null}
    {page && <noscript><p>Enable JavaScript for the interactive price list and booking form, or <a href="tel:+919497871067">call our team</a>.</p></noscript>}
  </main>);
}
export function seoPages({ noindex = false }: { noindex?: boolean } = {}): Plugin {
  return { name: 'kn-traders-public-html', enforce: 'post', generateBundle(_options, bundle) {
    publishedLogisticsData(); // Fail the build before unapproved or conflicting data can ship.
    const entry = bundle['index.html'];
    if (!entry || entry.type !== 'asset') throw new Error('Missing Vite index.html output');
    const template = String(entry.source);
    const render = (path: string) => template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, `<!-- SEO:START -->${headFor(path, noindex)}<!-- SEO:END -->`).replace('<div id="root"></div>', `<div id="root">${contentFor(path)}</div>`);
    if (!template.includes('<!-- SEO:START -->') || !template.includes('<div id="root"></div>')) throw new Error('SEO template markers are missing');
    for (const path of [...publicPaths, ...Object.keys(seoAliases)]) {
      if (path === '/') entry.source = render(path);
      else this.emitFile({ type: 'asset', fileName: `${path.slice(1)}/index.html`, source: render(path) });
    }
    this.emitFile({ type: 'asset', fileName: '404.html', source: render('/404') });
    // Transactional pages must not inherit the homepage canonical/index directive.
    for (const path of ['/auth', '/admin', '/order-history', '/booking/confirmation', '/.lovable/oauth/consent']) {
      this.emitFile({ type: 'asset', fileName: `${path.slice(1)}/index.html`, source: template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, `<title>KN TRADERS</title><meta name="robots" content="noindex, follow">`) });
    }
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(noindex ? [] : publicPaths).map(path => {
      const article = blogArticles.find(a => `/blog/${a.slug}` === path);
      const lastModified = article?.modifiedDate ?? article?.publishedDate;
      return `<url><loc>${canonicalFor(path)}</loc>${lastModified ? `<lastmod>${lastModified}</lastmod>` : ''}</url>`;
    }).join('\n')}\n</urlset>\n` });
  } };
}
