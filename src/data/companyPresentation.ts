/** Approved public copy shared by the interactive homepage and generated HTML. */
export const companyPresentation = {
  eyebrow: 'PATTAMBI, KERALA · INDIA',
  brand: 'KN TRADERS',
  headline: ['A considered', 'way forward.'],
  description: 'Scrap trading, logistics and real estate. Distinct services, brought together by KN TRADERS in Pattambi, Kerala.',
  location: 'BASED IN PATTAMBI, PALAKKAD, KERALA',
  nextStepTitle: 'Find your next step.',
  nextStepDescription: 'Choose what you need. Bring the right details to the conversation.',
} as const;

export const companyDivisions = [
  {
    name: 'Scrap Trading', number: '01', heading: 'Value in every material.',
    detail: 'Metal and industrial scrap is our core. Explore buying rates, understand your materials and prepare a lot for assessment.',
    action: 'Explore scrap rates', path: '/rates', secondary: 'Explore Scrap Trading',
    secondaryPath: '/scrap-trading', caption: 'METAL · MACHINERY · INDUSTRIAL LOTS',
  },
  {
    name: 'Logistics', number: '02', heading: 'A considered way forward.',
    detail: 'All-India transport coordination, shaped around your cargo, route and handling requirements. Discuss arrangements before dispatch.',
    action: 'Build your transport brief', path: '/logistics#contact', secondary: 'Explore Logistics',
    secondaryPath: '/logistics', caption: 'ALL INDIA · ROUTE · CARGO · HANDLING',
  },
  {
    name: 'Real Estate', number: '03', heading: 'Space for what comes next.',
    detail: 'Buying, selling, renting or letting. Bring your location, purpose and priorities together for a clearer property conversation.',
    action: 'Build your property brief', path: '/real-estate#contact', secondary: 'Explore Real Estate',
    secondaryPath: '/real-estate', caption: 'PURPOSE · LOCATION · POSSIBILITIES',
  },
] as const;
