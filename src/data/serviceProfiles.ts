export type DivisionPath = '/scrap-trading' | '/logistics' | '/real-estate';

/** Approved enquiry scope, not a claim of fleet, inventory or guaranteed service. */
export const serviceProfiles = {
  '/scrap-trading': {
    name: 'Scrap Trading',
    title: 'Scrap Dealer & Industrial Metal Buyers in India | KN TRADERS',
    headline: 'Industrial Scrap Trading. Built on Trust.',
    description: 'KN TRADERS reviews metal scrap, industrial machinery and bulk scrap enquiries from across India. Quotations depend on grade, quantity, condition and location.',
    serviceType: 'Metal and industrial scrap buying enquiries',
    action: 'Get a Scrap Quotation',
    actionHref: '/enquiry?service=SCRAP_QUOTE',
  },
  '/logistics': {
    name: 'Logistics',
    title: 'All-India Logistics & Goods Transport | KN TRADERS, Kerala',
    headline: 'Logistics. Plan the journey around your goods.',
    description: 'All-India transport coordination from KN TRADERS in Pattambi, Kerala. Discuss cargo, collection, delivery, vehicle preferences and handling for a tailored quote.',
    serviceType: 'Goods transport coordination enquiries',
    action: 'Request a Transport Quote',
    actionHref: '/enquiry?service=LOGISTICS',
  },
  '/real-estate': {
    name: 'Real Estate',
    title: 'Property Buying, Selling & Rental Enquiries | KN TRADERS',
    headline: 'Real Estate. Start with the space you need.',
    description: 'Discuss buying, selling, renting or letting with KN TRADERS in Pattambi, Kerala. Prepare a property brief with your location, purpose, budget and priorities.',
    serviceType: 'Property requirement and real estate enquiries',
    action: 'Send a Property Enquiry',
    actionHref: '/enquiry?service=PROPERTY',
  },
} as const;

export const serviceGuides = {
  '/logistics': {
    eyebrow: 'ROUTE · CARGO · HANDLING',
    heading: 'A transport plan starts with the load.',
    introduction: 'A machinery movement needs different preparation from packed commercial goods. Give our team the details needed to discuss a suitable transport partner and the practical arrangements.',
    steps: [
      { title: 'Describe the consignment', text: 'List the goods, approximate weight, dimensions, packaging and any handling restrictions. Flag special or regulated goods for assessment before proceeding.' },
      { title: 'Map the requirement', text: 'Share the origin, destination, preferred date, vehicle preference, loading help and access conditions at both ends.' },
      { title: 'Confirm the arrangements', text: 'Discuss partner availability, scope, charges, payment, documents and responsibility before accepting a transport arrangement.' },
    ],
    checklistHeading: 'Useful details for a transport enquiry',
    checklist: ['Origin and destination, including access restrictions.', 'Cargo description, weight and dimensions; note whether estimates are approximate.', 'Packaging, loading and unloading requirements.', 'Vehicle preference and timing, including any flexibility.'],
    limitation: 'All India is our logistics service area. Specific vehicles, dates and site access require assessment. A request is not a dispatch, confirmed vehicle or delivery commitment. Acceptance depends on cargo, availability and agreed terms.',
  },
  '/real-estate': {
    eyebrow: 'PURPOSE · LOCATION · PRIORITIES',
    heading: 'A property brief built around your decision.',
    introduction: 'Looking for a home, offering land and discussing commercial space are different conversations. Start with your purpose and location, then describe the details that will help the team assess whether it can assist.',
    steps: [
      { title: 'Choose your purpose', text: 'Tell us whether you want to buy, sell, rent, let a property or explore a requirement. Identify the property type and preferred locality.' },
      { title: 'Set your priorities', text: 'Add your budget or asking price, area and unit, access, intended use, readiness and the features that matter to you.' },
      { title: 'Discuss and verify', text: 'Confirm the scope of assistance and any visit separately. Review property information, authority, fees and agreements before making a commitment.' },
    ],
    checklistHeading: 'Useful details for a property enquiry',
    checklist: ['Purpose, property type and preferred or actual location.', 'Budget or asking price, area and the correct area unit.', 'Road access, intended use, features and timing.', 'Your role and authority to share the information; avoid sensitive documents in the initial brief.'],
    limitation: 'This page gathers requirements and does not advertise verified property inventory. An enquiry is not a reservation, confirmed visit, title certification or promise of returns. Availability and fees require confirmation; obtain independent advice where appropriate.',
  },
} as const;
