import { metalRates, matchesMetal } from '../src/data/metalRates';
import MetalLinks from '../src/components/MetalLinks';
import PreparationChecklist from '../src/components/business/PreparationChecklist';
import PlanningStudio from '../src/components/business/PlanningStudio';
import SiteLanguageBar from '../src/components/SiteLanguageBar';
import React from 'react';
import PhotoAssistantGuide from '../src/components/PhotoAssistantGuide';
import HomeFrontDoorView from '../src/components/business/HomeFrontDoorView';
import ScrapRateGuidance from '../src/components/ScrapRateGuidance';
import { groupMaterialRates } from '../src/lib/materialGrouping';
import { allMaterialListings } from '../src/lib/materialListings';
import { readFileSync } from 'node:fs';
import { logisticsCapabilitiesSchema } from '../src/lib/logisticsCapabilities';
import LogisticsEvidence from '../src/components/business/LogisticsEvidence';
import { StaticRouter } from 'react-router-dom/server';
import CompanyIntroduction from '../src/components/business/CompanyIntroduction';
import { companyDivisions, companyPresentation, scrapHomepage } from '../src/data/companyPresentation';
import ServiceOverview from '../src/components/business/ServiceOverview';
import MaterialsContent from '../src/components/MaterialsContent';
import BulkScrapContent from '../src/components/BulkScrapContent';
import { renderToStaticMarkup } from 'react-dom/server';
import ArticleContent from '../src/components/ArticleContent';
import PrivacyContent from '../src/components/PrivacyContent';
import type { Plugin } from 'vite';
import { blogArticles } from '../src/data/blogArticles';
import PublicSeoContent from '../src/components/PublicSeoContent';

import { publicPaths, getPageSeo, getUtilityPageSeo, utilityPages, canonicalFor, DEFAULT_IMAGE, INDEX_ROBOTS, schemaFor, safeJson, SITE_NAME, seoAliases } from '../src/lib/seo';
import { serviceProfiles } from '../src/data/serviceProfiles';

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
  const utility = getUtilityPageSeo(path);
  const title = page?.title ?? utility?.title ?? `Page Not Found | ${SITE_NAME}`;
  const description = page?.description ?? utility?.description ?? 'This page could not be found. Visit KN TRADERS for scrap buying enquiries.';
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
  const metal = metalRates.find(item => item.path === path);
  if (metal) return <>
    <MetalLinks page={metal} />
    <h2>{metal.name} grades and rates</h2>
    <p>Prices appear when published by KN TRADERS. Request a quotation to confirm the current rate.</p>
    <ul>{allMaterialListings([]).filter(row => matchesMetal(metal, row.material, row.grade ?? '')).map(row =>
      <li key={row.id}>{row.material} · {row.grade} · per {row.unit} <a href={'/booking?material=' + encodeURIComponent([row.material,row.grade].join(' · '))}>Request pickup</a></li>
    )}</ul>
    <a href="/booking">Pickup</a>
  </>;
  switch (path) {
    case '/bulk-industrial-scrap':
      return <BulkScrapContent />;
    case '/identify-scrap':
      return <PhotoAssistantGuide />;
    case '/materials':
      return <MaterialsContent />;
    case '/rates':
      return <section aria-label="Scrap rates"><MetalLinks /><h2>Published rates</h2><p>Browse material families and their grades. Request a pickup anywhere in India. We coordinate with the nearest available team after reviewing your material and location.</p><p>Recorded prices load from the published rate feed. Final rates and collection arrangements require team confirmation.</p><a href="/booking">Pickup</a><p><a href="/materials">Explore material grades</a></p><div aria-label="Scrap material and grade catalogue">{groupMaterialRates(allMaterialListings([])).map(family => <section key={family.id}><h3>{family.name}</h3><ul>{family.rates.map(row => <li key={row.id}><strong>{row.material}{row.grade ? ` · ${row.grade}` : ''}</strong> · per {row.unit} · <a href={`/booking?material=${encodeURIComponent(row.material + (row.grade ? ' · ' + row.grade : ''))}`}>Request a quotation</a></li>)}</ul></section>)}</div><ScrapRateGuidance /></section>;
    case '/booking':
      return <section aria-label="Scrap selling enquiry">
        <h2 className="text-2xl font-bold">Request an assessment of your scrap lot</h2>
        <p>Tell KN TRADERS the scrap material, approximate weight, state, city and collection address. Photos and details of loading access can help the team assess metal and industrial scrap consignments. Availability and transport charges are confirmed separately.</p>
        <p>Online pickup requests are currently unavailable. Share your lot details via <a href="https://wa.me/919497871067">WhatsApp</a>, call <a href="tel:+919497871067">+91 94978 71067</a>, or email <a href="mailto:info@kntraders.com">info@kntraders.com</a>.</p>
        <p>An enquiry is not a confirmed pickup or guaranteed rate.</p>
      </section>;
    case '/about':
      return <section aria-label="Company information">
        <h2 className="text-2xl font-bold">About our scrap trading business</h2>
        <p>KN TRADERS is a metal and industrial scrap trading business based in Pattambi, Palakkad, Kerala. The team reviews enquiries from sellers across India for materials such as copper, aluminium, brass, iron, steel and industrial machinery scrap.</p>
        <p>Customers can share material specifications, photos and approximate quantity to discuss a purchase. The team confirms acceptance, weighing, rates and transport based on the individual lot. <a href="/contact">Contact KN TRADERS</a> for business enquiries.</p>
      </section>;
    case '/contact':
      return <section aria-label="Contact information">
        <h2 className="text-2xl font-bold">Speak with KN TRADERS about your requirement</h2>
        <p>KN TRADERS is located in Pattambi, Palakkad, Kerala. Contact the team about metal and industrial scrap, goods transport, property requirements or a business proposal.</p>
        <p><a href="/enquiry?service=CONTACT">Send a website enquiry</a> without a customer account, or call <a href="tel:+919497871067">+91 9497871067</a>. You can also choose an optional <a href="https://wa.me/919497871067">WhatsApp message</a>. Service scope, quotations and arrangements require confirmation.</p>
        <p><a href="/privacy">Read how enquiry information may be used</a> or <a href="/track-request">track a request using your private receipt information</a>.</p>
      </section>;
    case '/privacy':
      return <PrivacyContent />;
    default:
      return null;
  }
}
/** Shared business details, preparation guide and material links for the homepage. */
function CompanyHomepageContent() {
  return <>
    <p><a href="/materials">Browse scrap materials and grades</a></p>
    <p>{companyPresentation.location}</p>
    <section aria-labelledby="initial-businesses-title">
      <h2 id="initial-businesses-title">Three disciplines. One point of contact.</h2>
      {companyDivisions.map(division => <article key={division.name}>
        <h3><a href={division.secondaryPath}>{division.name}</a></h3>
        <p><strong>{division.heading}</strong> {division.detail}</p>
        <p><a href={division.path}>{division.action}</a></p>
      </article>)}
    </section>
    <PlanningStudio />
    <PreparationChecklist />
    <CompanyIntroduction />
    <p><a href="/enquiry?service=CONTACT">Send an enquiry</a>, <a href="/track-request">track a request</a>, or <a href="/contact">contact the team</a>.</p>
    <p><a href="tel:+919497871067">Call +91 9497871067</a> · <a href="/privacy">Privacy information</a>.</p>
  </>;
}
export function contentFor(inputPath: string, logo = '/kn-traders-logo.png') {
  const path = seoAliases[inputPath] ?? inputPath;
  const page = getPageSeo(path);
  const utility = getUtilityPageSeo(path);
  const article = blogArticles.find(a => `/blog/${a.slug}` === path);
  if (path === '/') return renderToStaticMarkup(<StaticRouter location="/"><><SiteLanguageBar/><div className="business-preview corporate-experience company-home min-h-screen bg-background text-foreground">
    <a className="corporate-skip" href="#company-main">Skip to content</a>
    <header className="corporate-header"><div className="container mx-auto px-5 md:px-8"><div className="corporate-topbar"><a href="/" aria-label="KN TRADERS home" className="corporate-brand"><span className="kn-brand-stage kn-brand-compact"><img src={logo} alt="KN TRADERS" width="900" height="650" /></span></a><nav className="corporate-menu service-navigation" aria-label="Company navigation"><a href="/rates">Scrap rates</a><a href="/scrap-trading">Scrap trading</a><a href="/logistics">Logistics</a><a href="/real-estate">Property</a><a href="/contact">Contact us</a></nav></div></div></header>
    <main id="company-main"><HomeFrontDoorView showRates ratesPanel={<section className="home-scrap-rates" aria-labelledby="initial-rates-title"><div className="home-scrap-rates__heading"><div><h2 id="initial-rates-title">Scrap rates</h2><p>Indicative buying prices</p></div></div><ul className="home-scrap-rates__list">{[['Copper','Cu'],['Aluminium','Al'],['Brass','CuZn'],['Iron','Fe']].map(([material,symbol])=><li className="home-scrap-rates__row" key={material}><span className="home-scrap-rates__symbol" data-metal={symbol}>{symbol}</span><div className="home-scrap-rates__material">{material}</div><span className="home-scrap-rates__pending">Request quote</span></li>)}</ul><div className="home-scrap-rates__foot"><a className="home-scrap-rates__catalog" href="/rates">View all scrap rates</a></div></section>} /><section id="ai-tools" className="container mx-auto px-5 py-8"><h2>AI tools</h2><p>Choose how you want to start.</p><p><a href="/identify-scrap">Photo identification — upload and identify</a></p><p><a href="/enquiry?service=BULK">Voice or typed notes</a></p><p><a href="/enquiry?service=BULK">Bulk inventory reader</a></p><p>AI price assistant — ask about published scrap rates.</p></section><CompanyHomepageContent /></main>
  </div></></StaticRouter>);
  return renderToStaticMarkup(<main className="kn-initial-page container mx-auto px-4 py-10 max-w-4xl">
    <a href="/">KN TRADERS</a>
    <h1 className="text-3xl font-bold my-6">{path === '/' ? `${scrapHomepage.heading} ${scrapHomepage.headingAccent}` : page?.label ?? utility?.label ?? 'Page not found'}</h1>
    <p>{page?.description ?? utility?.description ?? 'Return to the homepage to find scrap buying information.'}</p>
    {article ? <article><p>By <a href="/about">{article.author}</a> · Published <time dateTime={article.publishedDate}>{article.publishedDate}</time>{article.modifiedDate && <> · Updated <time dateTime={article.modifiedDate}>{article.modifiedDate}</time></>}</p><ArticleContent content={article.content} /></article> : path === '/blog' ? <ul>{blogArticles.map(a => <li key={a.slug}><h2><a href={`/blog/${a.slug}`}>{a.title}</a></h2><p>{a.excerpt}</p></li>)}</ul> : path === '/' ? <CompanyHomepageContent /> : path === '/scrap-trading' ? <StaticRouter location={path}><PublicSeoContent /><PlanningStudio only="scrap" /></StaticRouter> : path === '/logistics' || path === '/real-estate' ? <StaticRouter location={path}><ServiceOverview path={path} /><PlanningStudio only={path === '/logistics' ? 'logistics' : 'property'} />{path === '/logistics' && <LogisticsEvidence data={publishedLogisticsData()}/>}<p><a href={serviceProfiles[path].actionHref}>Prepare your enquiry</a> or <a href="tel:+919497871067">call +91 9497871067</a>.</p></StaticRouter> : page ? <PublicRouteInfo path={path} /> : null}
    {utility && <section><h2>Customer request services</h2><p>Interactive request and tracking tools require JavaScript. <a href="/privacy">Read the privacy information</a> or <a href="/contact">contact the team</a> if you need assistance.</p></section>}
    {(page || utility) && <noscript><p>Enable JavaScript for interactive features, or <a href="tel:+919497871067">call our team</a>.</p></noscript>}
  </main>);
}

// Critical presentation is scoped to the initial HTML and removed naturally when React mounts.
const initialPageStyles = `
@font-face{font-family:Inter;src:url('/fonts/inter-latin.woff2') format('woff2');font-display:swap;font-weight:100 900}
.kn-initial-page{font-family:Inter,Arial,sans-serif;color:#102338;max-width:1120px;margin:auto;padding:32px 24px;line-height:1.65}.kn-initial-page>a:first-child{display:inline-flex;padding:10px 0;color:#102338;font-size:22px;font-weight:750;text-decoration:none}.kn-initial-page h1{font-size:clamp(32px,5vw,60px);line-height:1.12;letter-spacing:-.035em;max-width:850px;margin:48px 0 24px}.kn-initial-page>p{max-width:760px;font-size:17px;color:#43546a}.kn-initial-page a{color:#176bb7;text-underline-offset:4px}.kn-initial-page section{margin:32px 0;padding:24px;border:1px solid #dce3ea;border-radius:16px;background:#fff}.kn-initial-page h2{line-height:1.3;font-size:25px}.kn-initial-page h3{font-size:19px}.kn-initial-page li{padding:8px 0}.kn-initial-page article{margin:20px 0}.kn-initial-page img{max-width:100%;height:auto}@media(max-width:480px){.kn-initial-page{padding:20px 16px}.kn-initial-page h1{margin-top:28px}.kn-initial-page section{padding:18px}}
`;

export function seoPages({ noindex = false }: { noindex?: boolean } = {}): Plugin {
  return { name: 'kn-traders-public-html', enforce: 'post', generateBundle(_options, bundle) {
    publishedLogisticsData(); // Fail the build before unapproved or conflicting data can ship.
    const entry = bundle['index.html'];
    if (!entry || entry.type !== 'asset') throw new Error('Missing Vite index.html output');
    const template = String(entry.source);
    const brandAsset = Object.values(bundle).find(asset => asset.fileName.includes('kn-metal-wordmark') && asset.fileName.endsWith('.webp'));
    const render = (path: string) => template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, `<!-- SEO:START -->${headFor(path, noindex)}<style>${initialPageStyles}</style><!-- SEO:END -->`).replace('<div id="root"></div>', `<div id="root">${contentFor(path, brandAsset ? '/' + brandAsset.fileName : undefined)}</div>`);
    if (!template.includes('<!-- SEO:START -->') || !template.includes('<div id="root"></div>')) throw new Error('SEO template markers are missing');
    for (const path of [...publicPaths, ...Object.keys(seoAliases)]) {
      if (path === '/') entry.source = render(path);
      else this.emitFile({ type: 'asset', fileName: `${path.slice(1)}/index.html`, source: render(path) });
    }
    for (const path of Object.keys(utilityPages)) this.emitFile({ type: 'asset', fileName: `${path.slice(1)}/index.html`, source: render(path) });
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

