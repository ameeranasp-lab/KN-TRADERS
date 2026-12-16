import { metalRates } from '../data/metalRates';
import { blogArticles } from '../data/blogArticles';
import { serviceProfiles } from '../data/serviceProfiles';

export const SITE_URL = 'https://kntraders.com';
export const SITE_NAME = 'KN TRADERS';
export const DEFAULT_IMAGE = `${SITE_URL}/kn-traders-logo.png`;
export const INDEX_ROBOTS = 'index, follow, max-image-preview:large';
export interface PageSeo { title: string; description: string; label: string }
export const publicPages: Record<string, PageSeo> = {
  ...Object.fromEntries(metalRates.map(page => [page.path, page])),
  '/': { title: 'KN TRADERS | Scrap Buyers in Pattambi, Kerala & India', label: 'Metal scrap buying, goods transport and property enquiries.', description: 'KN TRADERS brings together metal scrap buying, goods transport and property enquiries from Pattambi, Kerala. Send a service request directly to our team.' },
  '/scrap-trading': { title: 'KN TRADERS | Scrap Dealer & Metal Buyers in India', label: 'Scrap Buyers Across India', description: 'KN TRADERS buys metal and industrial scrap, with enquiries welcome across India. Explore scrap rates and discuss copper, aluminium, brass, iron or steel lots.' },
  '/bulk-industrial-scrap': { title: 'Bulk Industrial Scrap Buyers in India | KN TRADERS', label: 'Bulk industrial scrap buyers in India', description: 'Discuss factory metal scrap, fabrication offcuts and machinery lots with KN TRADERS. Share your inventory and location to confirm buying and transport terms.' },
  '/identify-scrap': { title: 'AI Scrap Photo Identification & Related Rates | KN TRADERS', label: 'AI scrap material photo identification', description: 'Upload a scrap photo for preliminary AI material suggestions, compare related published rates, or ask KN TRADERS on WhatsApp for human identification.' },
  '/materials': { title: 'Scrap Materials & Grades | Metal, Equipment & E-waste | KN TRADERS', label: 'Scrap materials and grades', description: 'Explore copper, aluminium, iron, brass, cable, appliance, PCB and battery grades. Share your material and location with KN TRADERS for a buying assessment.' },
  '/rates': { title: 'Scrap Rates per Kg in Kerala & India | KN TRADERS', label: 'Scrap Rates per Kg in India', description: 'Compare copper, aluminium, iron and brass scrap buying rates by grade and unit. View recorded updates and request pickup assessment across India with KN TRADERS.' },
  '/booking': { title: 'Request Scrap Pickup Across India | KN TRADERS', label: 'Request Scrap Pickup', description: 'Request a scrap pickup from KN TRADERS. Share your materials, estimated quantity and location so our team can assess your enquiry anywhere in India.' },
  '/about': { title: 'About KN TRADERS | Scrap Buyers, Pattambi, Palakkad', label: 'About KN TRADERS', description: 'Learn about KN TRADERS, a scrap trading business in Pattambi, Palakkad, accepting metal and industrial scrap enquiries across India.' },
  '/contact': { title: 'Contact KN TRADERS | Service Enquiries', label: 'Contact KN TRADERS', description: 'Send KN TRADERS a scrap, logistics, property or general business enquiry directly through the website, or contact our Pattambi team by telephone and email.' },
  '/blog': { title: 'Scrap Selling Guides & Material Tips | KN TRADERS', label: 'Scrap Selling Guides', description: 'Read KN TRADERS guides to sorting scrap, preparing materials for assessment and understanding metal and industrial scrap buying.' },
  '/privacy': { title: 'Privacy & Request Information | KN TRADERS', label: 'Privacy and your information', description: 'Understand how information supplied to KN TRADERS may be used for enquiries, quotations, request tracking and communications, and how to contact the team about your data.' },
};
/** Transactional destinations have useful metadata but never enter the public catalog or sitemap. */
export const utilityPages: Record<string, PageSeo> = {
  '/enquiry': { title: 'Send a Service Request | KN TRADERS', label: 'Send a service request', description: 'Share a scrap, transport, property or business requirement with KN TRADERS. A recorded request is separate from a confirmed quotation or booking.' },
  '/track-request': { title: 'Track Your Request | KN TRADERS', label: 'Track your request', description: 'Use the private tracking information supplied with your KN TRADERS receipt to view the available request status. Keep tracking credentials private.' },
};
export const getUtilityPageSeo = (pathname: string) => utilityPages[normalizePath(pathname)];
// Preserve the legacy company overview URL without creating a competing canonical.
export const seoAliases: Record<string, string> = { '/services': '/' };
for (const [path, service] of Object.entries(serviceProfiles)) {
  publicPages[path] = { title: service.title, description: service.description, label: service.headline };
}
export function normalizePath(path: string) {
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  return clean === '/index.html' ? '/' : clean;
}
export function getPageSeo(pathname: string): PageSeo | undefined {
  const normalized = normalizePath(pathname);
  const path = seoAliases[normalized] ?? normalized;
  if (publicPages[path]) return publicPages[path];
  const article = blogArticles.find(a => `/blog/${a.slug}` === path);
  return article ? { title: `${article.title} | ${SITE_NAME}`, description: article.excerpt, label: article.title } : undefined;
}
export function canonicalFor(path: string) { const normalized = normalizePath(path); return `${SITE_URL}${seoAliases[normalized] ?? normalized}`; }
export const publicPaths = [...Object.keys(publicPages), ...blogArticles.map(a => `/blog/${a.slug}`)];
export function schemaFor(pathname: string) {
  const normalized = normalizePath(pathname);
  const path = seoAliases[normalized] ?? normalized;
  const page = getPageSeo(path);
  const service = serviceProfiles[path as keyof typeof serviceProfiles];
  if (!page) return null;
  const url = canonicalFor(path);
  const article = blogArticles.find(a => `/blog/${a.slug}` === path);
  const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: canonicalFor('/') }];
  if (metalRates.some(metal => metal.path === path)) crumbs.push({ '@type': 'ListItem', position: 2, name: 'Scrap rates', item: canonicalFor('/rates') });
  if (article) crumbs.push({ '@type': 'ListItem', position: 2, name: 'Guides', item: canonicalFor('/blog') });
  if (path !== '/') crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: page.label, item: url });
  return { '@context': 'https://schema.org', '@graph': [
    {
      '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME,
      alternateName: 'KN Traders', url: canonicalFor('/'), logo: DEFAULT_IMAGE,
      telephone: '+919497871067', email: ['info@kntraders.com', 'kntraders1975@gmail.com'],
      address: { '@type': 'PostalAddress', addressLocality: 'Pattambi', addressRegion: 'Kerala', addressCountry: 'IN' },
      areaServed: { '@type': 'Country', name: 'India' },
      contactPoint: { '@type': 'ContactPoint', telephone: '+919497871067', contactType: 'Business enquiries', url: canonicalFor('/contact') },
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE_NAME, alternateName: 'KN Traders', url: canonicalFor('/'), publisher: { '@id': `${SITE_URL}/#organization` } },
    ...(service ? [{
      '@type': 'Service',
      '@id': `${url}#service`,
      name: service.serviceType,
      serviceType: service.serviceType,
      provider: { '@id': `${SITE_URL}/#organization` },
      ...(path !== '/real-estate' ? { areaServed: { '@type': 'Country', name: 'India' } } : {}),
      description: service.description,
      url,
      availableChannel: { '@type': 'ServiceChannel', serviceUrl: `${SITE_URL}${service.actionHref}` },
    }] : []),
    { '@type': article ? 'Article' : path === '/materials' ? 'CollectionPage' : 'WebPage', '@id': `${url}#page`, url, name: page.label, description: page.description, isPartOf: { '@id': `${SITE_URL}/#website` }, ...(article ? { headline: article.title, datePublished: article.publishedDate, ...(article.modifiedDate ? { dateModified: article.modifiedDate } : {}), image: DEFAULT_IMAGE, author: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: article.author, url: canonicalFor('/about') }, publisher: { '@id': `${SITE_URL}/#organization` }, mainEntityOfPage: url } : {}) },
    ...(path !== '/' ? [{ '@type': 'BreadcrumbList', itemListElement: crumbs }] : []),
  ] };
}
export function safeJson(value: unknown) { return JSON.stringify(value).replace(/</g, '\\u003c'); }

