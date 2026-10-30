import { blogArticles } from '../data/blogArticles';

export const SITE_URL = 'https://kntraders.com';
export const SITE_NAME = 'KN TRADERS';
export const DEFAULT_IMAGE = `${SITE_URL}/kn-traders-logo.png`;
export const INDEX_ROBOTS = 'index, follow, max-image-preview:large';
export interface PageSeo { title: string; description: string; label: string }
export const publicPages: Record<string, PageSeo> = {
  '/': { title: 'KN TRADERS | Scrap Trading, Logistics & Real Estate', label: 'Connecting industries. Creating opportunities.', description: 'KN TRADERS brings together metal scrap trading, logistics and real estate enquiries from Pattambi, Kerala. Discuss scrap requirements across India and speak with our team.' },
  '/scrap-trading': { title: 'KN TRADERS | Scrap Dealer & Metal Buyers in India', label: 'Scrap Buyers Across India', description: 'KN TRADERS buys metal and industrial scrap, with enquiries welcome across India. Explore scrap rates and discuss copper, aluminium, brass, iron or steel lots.' },
  '/bulk-industrial-scrap': { title: 'Bulk Industrial Scrap Buyers in India | KN TRADERS', label: 'Bulk industrial scrap buyers in India', description: 'Discuss factory metal scrap, fabrication offcuts and machinery lots with KN TRADERS. Share your inventory and location to confirm buying and transport terms.' },
  '/rates': { title: 'Scrap Rates per Kg in India | Metal Prices | KN TRADERS', label: 'Scrap Buying Rates', description: 'Compare copper, aluminium, brass, iron and steel scrap buying rates. Check material grades, price units and quote details with KN TRADERS before selling.' },
  '/booking': { title: 'Request Scrap Pickup Across India | KN TRADERS', label: 'Request Scrap Pickup', description: 'Request a scrap pickup from KN TRADERS. Share your materials, estimated quantity and location so our team can assess your enquiry anywhere in India.' },
  '/about': { title: 'About KN TRADERS | Indian Metal Scrap Dealer', label: 'About KN TRADERS', description: 'Learn about KN TRADERS, a scrap trading business in Pattambi, Palakkad, accepting metal and industrial scrap enquiries across India.' },
  '/contact': { title: 'Contact KN TRADERS | Metal Scrap Dealer in India', label: 'Contact KN TRADERS', description: 'Call or WhatsApp KN TRADERS at +91 9497871067 for scrap buying enquiries, material assessment and pickup availability across India.' },
  '/blog': { title: 'Scrap Selling Guides & Material Tips | KN TRADERS', label: 'Scrap Selling Guides', description: 'Read KN TRADERS guides to sorting scrap, preparing materials for assessment and understanding metal and industrial scrap buying.' },
};
export function normalizePath(path: string) {
  return path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
}
export function getPageSeo(pathname: string): PageSeo | undefined {
  const path = normalizePath(pathname);
  if (publicPages[path]) return publicPages[path];
  const article = blogArticles.find(a => `/blog/${a.slug}` === path);
  return article ? { title: `${article.title} | ${SITE_NAME}`, description: article.excerpt, label: article.title } : undefined;
}
export function canonicalFor(path: string) { return `${SITE_URL}${normalizePath(path)}`; }
export const publicPaths = [...Object.keys(publicPages), ...blogArticles.map(a => `/blog/${a.slug}`)];
export function schemaFor(pathname: string) {
  const path = normalizePath(pathname);
  const page = getPageSeo(path);
  if (!page) return null;
  const url = canonicalFor(path);
  const article = blogArticles.find(a => `/blog/${a.slug}` === path);
  const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: canonicalFor('/') }];
  if (article) crumbs.push({ '@type': 'ListItem', position: 2, name: 'Guides', item: canonicalFor('/blog') });
  if (path !== '/') crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: page.label, item: url });
  return { '@context': 'https://schema.org', '@graph': [
    {
      '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME,
      alternateName: 'KN Traders Scrap Solutions', url: canonicalFor('/'), logo: DEFAULT_IMAGE,
      telephone: '+919497871067', email: ['info@kntraders.com', 'kntraders1975@gmail.com'],
      address: { '@type': 'PostalAddress', addressLocality: 'Pattambi', addressRegion: 'Kerala', addressCountry: 'IN' },
      areaServed: { '@type': 'Country', name: 'India' },
      contactPoint: { '@type': 'ContactPoint', telephone: '+919497871067', contactType: 'Business enquiries', url: canonicalFor('/contact') },
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE_NAME, alternateName: 'KN Traders Scrap Solutions', url: canonicalFor('/'), publisher: { '@id': `${SITE_URL}/#organization` } },
    ...(path === '/' || path === '/scrap-trading' ? [{
      '@type': 'Service',
      '@id': `${SITE_URL}/#metal-scrap-buying`,
      name: 'Metal and industrial scrap buying enquiries',
      serviceType: 'Metal scrap trading and bulk industrial scrap assessment',
      provider: { '@id': `${SITE_URL}/#organization` },
      areaServed: { '@type': 'Country', name: 'India' },
      description: 'KN TRADERS reviews metal and industrial scrap sale enquiries across India. Quotes, transport and collection availability are confirmed with the team.',
      availableChannel: { '@type': 'ServiceChannel', serviceUrl: canonicalFor('/contact') },
    }] : []),
    { '@type': article ? 'Article' : 'WebPage', '@id': `${url}#page`, url, name: page.label, description: page.description, isPartOf: { '@id': `${SITE_URL}/#website` }, ...(article ? { headline: article.title, datePublished: article.publishedDate, ...(article.modifiedDate ? { dateModified: article.modifiedDate } : {}), image: DEFAULT_IMAGE, author: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: article.author, url: canonicalFor('/about') }, publisher: { '@id': `${SITE_URL}/#organization` }, mainEntityOfPage: url } : {}) },
    ...(path !== '/' ? [{ '@type': 'BreadcrumbList', itemListElement: crumbs }] : []),
  ] };
}
export function safeJson(value: unknown) { return JSON.stringify(value).replace(/</g, '\\u003c'); }
