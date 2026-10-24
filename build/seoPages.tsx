import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Plugin } from 'vite';
import { blogArticles } from '../src/data/blogArticles';
import PublicSeoContent from '../src/components/PublicSeoContent';
import { publicPaths, getPageSeo, canonicalFor, DEFAULT_IMAGE, INDEX_ROBOTS, schemaFor, safeJson, SITE_NAME } from '../src/lib/seo';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function headFor(path: string) {
  const page = getPageSeo(path);
  const title = page?.title ?? `Page Not Found | ${SITE_NAME}`;
  const description = page?.description ?? 'This page could not be found. Visit KN TRADERS for scrap buying enquiries.';
  const url = canonicalFor(path);
  const schema = schemaFor(path);
  return `<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="robots" content="${page ? INDEX_ROBOTS : 'noindex, follow'}">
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
${schema ? `<script type="application/ld+json" data-seo="page">${safeJson(schema)}</script>` : ''}`;
}
export function contentFor(path: string) {
  const page = getPageSeo(path);
  const article = blogArticles.find(a => `/blog/${a.slug}` === path);
  return renderToStaticMarkup(<main className="container mx-auto px-4 py-10 max-w-4xl">
    <a href="/">KN TRADERS</a>
    <h1 className="text-3xl font-bold my-6">{page?.label ?? 'Page not found'}</h1>
    <p>{page?.description ?? 'Return to the homepage to find scrap buying information.'}</p>
    {article ? <article className="prose max-w-none"><p>By {article.author} · <time dateTime={article.publishedDate}>{article.publishedDate}</time></p><ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown></article> : path === '/blog' ? <ul>{blogArticles.map(a => <li key={a.slug}><h2><a href={`/blog/${a.slug}`}>{a.title}</a></h2><p>{a.excerpt}</p></li>)}</ul> : page ? <PublicSeoContent /> : null}
    {page && <noscript><p>Enable JavaScript for the interactive price list and booking form, or <a href="tel:+919497871067">call our team</a>.</p></noscript>}
  </main>);
}
export function seoPages(): Plugin {
  return { name: 'kn-traders-public-html', enforce: 'post', generateBundle(_options, bundle) {
    const entry = bundle['index.html'];
    if (!entry || entry.type !== 'asset') throw new Error('Missing Vite index.html output');
    const template = String(entry.source);
    const render = (path: string) => template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, `<!-- SEO:START -->${headFor(path)}<!-- SEO:END -->`).replace('<div id="root"></div>', `<div id="root">${contentFor(path)}</div>`);
    if (!template.includes('<!-- SEO:START -->') || !template.includes('<div id="root"></div>')) throw new Error('SEO template markers are missing');
    for (const path of publicPaths) {
      if (path === '/') entry.source = render(path);
      else this.emitFile({ type: 'asset', fileName: `${path.slice(1)}/index.html`, source: render(path) });
    }
    this.emitFile({ type: 'asset', fileName: '404.html', source: render('/404') });
    // Transactional pages must not inherit the homepage canonical/index directive.
    for (const path of ['/auth', '/admin', '/order-history', '/booking/confirmation', '/.lovable/oauth/consent']) {
      this.emitFile({ type: 'asset', fileName: `${path.slice(1)}/index.html`, source: template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, `<title>KN TRADERS</title><meta name="robots" content="noindex, follow">`) });
    }
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicPaths.map(path => `<url><loc>${canonicalFor(path)}</loc></url>`).join('\n')}\n</urlset>\n` });
  } };
}
