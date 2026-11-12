import { publicPaths, getPageSeo } from './seo';
import { serviceGuides } from '../data/serviceProfiles';

const synonyms: Record<string, string> = {
  '/rates': 'price prices pricing value calculator kg kilogram tonne estimate metal buying rate',
  '/booking': 'sell scrap pickup collection request quotation quote',
  '/scrap-trading': 'recycle recycling metal ferrous nonferrous factory machinery',
  '/logistics': 'transport freight truck trucking cargo delivery shipment route movement',
  '/real-estate': 'property house home land plot rent rental buy sell commercial space',
};
export const publicSearchCatalog = publicPaths.flatMap(path => {
  const page = getPageSeo(path);
  return page ? [{ path, ...page, keywords: `${page.title} ${page.description} ${synonyms[path] ?? ''}`.toLowerCase() }] : [];
});
export function searchPublicPages(query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return terms.length ? publicSearchCatalog.filter(entry => terms.every(term => entry.keywords.includes(term))).slice(0, 10) : [];
}
export const discoveryShortcuts = [
  { label: 'Current scrap rates', path: '/rates' }, { label: 'Sell Scrap', path: '/booking' },
  { label: 'Build a logistics brief', path: '/logistics#contact' }, { label: 'Build a property brief', path: '/real-estate#contact' },
];
export const nextSteps = {
  scrap: { name: 'Scrap Trading', intents: [
    { name: 'Check material prices', action: 'Explore current rates', href: '/rates', checklist: ['Material and grade', 'Approximate quantity and unit', 'Collection location'] },
    { name: 'Prepare a sale', action: 'Prepare your scrap enquiry', href: '/booking', checklist: ['Material, condition and approximate quantity', 'Collection address and access', 'Photos if available; final terms need confirmation'] },
    { name: 'Discuss a bulk lot', action: 'Explore industrial scrap', href: '/bulk-industrial-scrap', checklist: ['Inventory and material grades', 'Approximate weight and loading access', 'Location and preferred timing'] },
  ] },
  transport: { name: 'Logistics', intents: [
    { name: 'Move goods', action: 'Build your transport brief', href: '/logistics#contact', checklist: [...serviceGuides['/logistics'].checklist] },
    { name: 'Plan a route', action: 'Prepare route and cargo details', href: '/logistics#contact', checklist: [...serviceGuides['/logistics'].checklist] },
  ] },
  property: { name: 'Real Estate', intents: [
    { name: 'Buy or rent', action: 'Build your property brief', href: '/real-estate#contact', checklist: [...serviceGuides['/real-estate'].checklist] },
    { name: 'Sell or let', action: 'Prepare property requirements', href: '/real-estate#contact', checklist: [...serviceGuides['/real-estate'].checklist] },
  ] },
};
export type NextStepDivision = keyof typeof nextSteps;