import { serviceProfiles } from '../data/serviceProfiles';

export const businessPreviewPages = {
  '/services': { title: 'KN TRADERS | Scrap Trading, Logistics & Real Estate', description: 'KN TRADERS is based in Pattambi, India, with scrap trading as its primary activity alongside logistics and real-estate enquiries. International business enquiries welcome for assessment.', heading: 'KN TRADERS' },
  '/logistics': { title: serviceProfiles['/logistics'].title, description: serviceProfiles['/logistics'].description, heading: serviceProfiles['/logistics'].headline },
  '/real-estate': { title: serviceProfiles['/real-estate'].title, description: serviceProfiles['/real-estate'].description, heading: serviceProfiles['/real-estate'].headline },
} as const;
export type BusinessPath = keyof typeof businessPreviewPages;
export const businessPaths = Object.keys(businessPreviewPages) as BusinessPath[];
export function isBusinessPath(path: string): path is BusinessPath {
  return Object.prototype.hasOwnProperty.call(businessPreviewPages, path.replace(/\/+$/, ''));
}
export const businessServices = [
  { name: 'Scrap Trading', path: '/scrap-trading', description: 'Metal and industrial scrap enquiries, buying rates and material assessment.', primary: true },
  { name: 'Logistics', path: '/logistics', description: 'Route, cargo and handling requirements for transport-partner assessment.', primary: false },
  { name: 'Real Estate', path: '/real-estate', description: 'Buying, selling, rental or letting requirements, shaped around purpose and location.', primary: false },
] as const;
export function businessWhatsApp(service: string) {
  return `https://wa.me/919497871067?text=${encodeURIComponent(`Hello KN TRADERS, I would like to discuss a ${service.toLowerCase()} enquiry.`)}`;
}