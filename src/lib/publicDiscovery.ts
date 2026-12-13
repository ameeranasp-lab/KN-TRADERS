import { publicPaths, getPageSeo } from './seo';
import { serviceGuides } from '../data/serviceProfiles';

const synonyms: Record<string, string> = {
  '/identify-scrap': 'ai photo image identify identification material unknown scrap upload camera assistant',
  '/materials': 'material grade grades copper aluminium iron brass cables pcb batteries components appliances',
  '/rates': 'current price prices pricing value calculator kg kilogram tonne estimate metal buying rate',
  '/booking': 'sell scrap pickup collection request quotation quote book booking',
  '/scrap-trading': 'recycle recycling metal ferrous nonferrous factory machinery weight planner kilograms tonnes conversion planning studio',
  '/logistics': 'transport freight truck trucking cargo delivery shipment shipping route movement quote quotation estimate price volume cubic cbm dimensions packages planning studio calculator',
  '/real-estate': 'property house home land plot rent rental buy sell let villa apartment commercial space real estate area converter square feet metres cents acres sqft sqm planning studio',
};

// Match common spellings and punctuation without inventing public records or answers.
function normalizeSearch(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/\bpick[\s-]+up\b/g, 'pickup')
    .replace(/\bnon[\s-]+ferrous\b/g, 'nonferrous')
    .replace(/\baluminum\b/g, 'aluminium')
    .replace(/\b(?:rates?|prices?|pricing)\b/g, 'price')
    .replace(/\b(?:quotations?|quotes?)\b/g, 'quote')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export type SearchCategory = 'Scrap & material guides' | 'Logistics' | 'Real estate' | 'Company';
export const searchCategories: SearchCategory[] = ['Scrap & material guides', 'Logistics', 'Real estate', 'Company'];

function categoryFor(path: string): SearchCategory {
  if (path === '/logistics') return 'Logistics';
  if (path === '/real-estate') return 'Real estate';
  return ['/scrap-trading', '/bulk-industrial-scrap', '/rates', '/materials', '/identify-scrap', '/booking', '/blog'].includes(path) || path.startsWith('/blog/')
    ? 'Scrap & material guides' : 'Company';
}

export const publicSearchCatalog = publicPaths.flatMap(path => {
  const page = getPageSeo(path);
  return page ? [{ path, ...page, category: categoryFor(path), keywords: normalizeSearch(`${page.title} ${page.label} ${page.description} ${synonyms[path] ?? ''}`) }] : [];
});

export function searchPublicPages(query: string) {
  const normalized = normalizeSearch(query.slice(0, 100));
  if (!normalized) return [];
  const terms = [...new Set(normalized.split(' '))];
  const matches = (text: string, term: string) => text.split(' ').some(word => word.startsWith(term));
  return publicSearchCatalog
    .filter(entry => terms.every(term => matches(entry.keywords, term)))
    .map(entry => {
      const label = normalizeSearch(entry.label);
      const title = normalizeSearch(entry.title);
      const score = (label === normalized ? 20 : label.startsWith(normalized) ? 10 : 0)
        + terms.reduce((total, term) => total + (matches(label, term) ? 4 : matches(title, term) ? 2 : 0), 0);
      return { entry, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(({ entry }) => entry);
}
export const discoveryShortcuts = [
  { label: 'Current scrap rates', path: '/rates' }, { label: 'Request a pickup', path: '/booking' },
  { label: 'Send a transport enquiry', path: '/enquiry?service=LOGISTICS' }, { label: 'Send a property enquiry', path: '/enquiry?service=PROPERTY' },
  { label: 'Track a request', path: '/track-request' },
];
export const nextSteps = {
  scrap: { name: 'Scrap Trading', intents: [
    { name: 'Check material prices', action: 'Explore current rates', href: '/rates', checklist: ['Material and grade', 'Approximate quantity and unit', 'Collection location'] },
    { name: 'Request a pickup', action: 'Send a pickup request', href: '/booking', checklist: ['Material and approximate quantity', 'Collection address and loading access', 'Preferred date and contact details'] },
    { name: 'Discuss a bulk lot', action: 'Send a bulk scrap enquiry', href: '/enquiry?service=BULK', checklist: ['Inventory and material grades', 'Approximate weight and loading access', 'Location and preferred timing'] },
  ] },
  transport: { name: 'Logistics', intents: [
    { name: 'Move goods', action: 'Send a transport enquiry', href: '/enquiry?service=LOGISTICS', checklist: [...serviceGuides['/logistics'].checklist] },
    { name: 'Plan a route', action: 'Send route and cargo details', href: '/enquiry?service=LOGISTICS', checklist: [...serviceGuides['/logistics'].checklist] },
  ] },
  property: { name: 'Real Estate', intents: [
    { name: 'Buy or rent', action: 'Send a property enquiry', href: '/enquiry?service=PROPERTY', checklist: [...serviceGuides['/real-estate'].checklist] },
    { name: 'Sell or let', action: 'Share property requirements', href: '/enquiry?service=PROPERTY', checklist: [...serviceGuides['/real-estate'].checklist] },
  ] },
};
export type NextStepDivision = keyof typeof nextSteps;

