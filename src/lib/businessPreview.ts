export const businessPreviewPages = {
  '/services': { title: 'KN TRADERS | Scrap Trading, Logistics & Real Estate', description: 'KN TRADERS is based in Pattambi, India, with scrap trading as its primary activity alongside logistics and real-estate enquiries. International business enquiries welcome for assessment.', heading: 'KN TRADERS' },
  '/logistics': { title: 'Logistics Enquiries | KN TRADERS', description: 'Discuss your transport requirement with KN TRADERS. Share your origin, destination, goods and preferred date; arrangements are confirmed with our team.', heading: 'Logistics' },
  '/real-estate': { title: 'Real Estate Enquiries | KN TRADERS', description: 'Discuss a property enquiry with KN TRADERS. Share your preferred location, property type and requirements directly with our team.', heading: 'Real Estate' },
} as const;
export type BusinessPath = keyof typeof businessPreviewPages;
export const businessPaths = Object.keys(businessPreviewPages) as BusinessPath[];
export function isBusinessPath(path: string): path is BusinessPath {
  return Object.prototype.hasOwnProperty.call(businessPreviewPages, path.replace(/\/+$/, ''));
}
export const businessServices = [
  { name: 'Scrap Trading', path: '/scrap-trading', description: 'Metal and industrial scrap enquiries, buying rates and material assessment.', primary: true },
  { name: 'Logistics', path: '/logistics', description: 'Discuss your transport requirement and the arrangements with our team.', primary: false },
  { name: 'Real Estate', path: '/real-estate', description: 'Start a conversation about your property requirements.', primary: false },
] as const;
export function businessWhatsApp(service: string) {
  return `https://wa.me/919497871067?text=${encodeURIComponent(`Hello KN TRADERS, I would like to discuss a ${service.toLowerCase()} enquiry.`)}`;
}