/** Approved public copy shared by the interactive homepage and generated HTML. */
export const companyPresentation = {
  eyebrow: 'PATTAMBI, KERALA · INDIA',
  brand: 'KN TRADERS',
  headline: ['Metal scrap buying,', 'goods transport and', 'property enquiries.'],
  tagline: 'Value. In motion.',
  description: 'Based in Pattambi, Kerala. Share your requirement with our team; availability, prices and arrangements are confirmed after review.',
  location: 'BASED IN PATTAMBI, PALAKKAD, KERALA',
  nextStepTitle: 'Find your next step.',
  nextStepDescription: 'Choose what you need. Bring the right details to the conversation.',
} as const;

export const scrapHomepage = {
  heading: 'Check scrap rates.',
  headingAccent: 'Request a pickup.',
  description: 'Compare metal buying rates or share your materials and pickup location with our team.',
  rates: { label: 'View rates', href: '/rates' },
  pickup: { label: 'Request a pickup', href: '/booking' },
  shortcuts: [
    { label: 'Bulk scrap', detail: 'Factory and industrial lots', href: '/bulk-industrial-scrap' },
    { label: 'Transport quote', detail: 'Share your route and cargo', href: '/enquiry?service=LOGISTICS' },
    { label: 'Property enquiry', detail: 'Buy, sell, rent or let', href: '/enquiry?service=PROPERTY' },
    { label: 'Track a request', detail: 'Check your enquiry status', href: '/track-request' },
  ],
} as const;

export const companyDivisions = [
  {
    name: 'Scrap Trading', number: '01', heading: 'Value in every material.',
    detail: 'Metal and industrial scrap is our core. Explore buying rates, understand your materials and prepare a lot for assessment.',
    action: 'Explore scrap rates', path: '/rates', enquiryHref: '/enquiry?service=SCRAP_QUOTE', secondary: 'Explore Scrap Trading',
    secondaryPath: '/scrap-trading', caption: 'METAL · MACHINERY · INDUSTRIAL LOTS',
  },
  {
    name: 'Logistics', number: '02', heading: 'A considered way forward.',
    detail: 'All-India transport coordination, shaped around your cargo, route and handling requirements. Discuss arrangements before dispatch.',
    action: 'Request a transport quote', path: '/enquiry?service=LOGISTICS', enquiryHref: '/enquiry?service=LOGISTICS', secondary: 'Explore Logistics',
    secondaryPath: '/logistics', caption: 'ALL INDIA · ROUTE · CARGO · HANDLING',
  },
  {
    name: 'Real Estate', number: '03', heading: 'Space for what comes next.',
    detail: 'Buying, selling, renting or letting. Bring your location, purpose and priorities together for a clearer property conversation.',
    action: 'Send a property enquiry', path: '/enquiry?service=PROPERTY', enquiryHref: '/enquiry?service=PROPERTY', secondary: 'Explore Real Estate',
    secondaryPath: '/real-estate', caption: 'PURPOSE · LOCATION · POSSIBILITIES',
  },
] as const;
