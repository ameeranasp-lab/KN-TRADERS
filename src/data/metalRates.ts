export const metalRates = [
  {
    "name": "Aluminium",
    "path": "/rates/aluminium",
    "title": "Aluminium Scrap Rate per Kg in Kerala | KN TRADERS",
    "label": "Aluminium scrap rate per kg in Kerala",
    "description": "Compare aluminium scrap rates per kg in Kerala for wire, sections, heatsinks and alloy wheels. Check grade differences and request a quote for your lot.",
    "question": "How much of a heatsink is aluminium?",
    "answer": "A heatsink may have a copper base, steel fasteners or a fan. Photograph both faces and the cut edge if already visible. Give the weight of the complete unit and flag any attached parts. Compare clean window sections separately from frames with seals and glass."
  },
  {
    "name": "Copper",
    "path": "/rates/copper",
    "title": "Copper Scrap Rate per Kg in Kerala | KN TRADERS",
    "label": "Copper scrap rate per kg in Kerala",
    "description": "Check copper scrap rates per kg in Kerala by grade. Compare fine wire, pipe and mixed copper lots and see how insulation affects your quote.",
    "question": "Why do two coils of the same weight get different quotes?",
    "answer": "Insulation and connectors add weight without adding copper. For cable, include a clear photo of the sheath markings and an existing exposed end. For pipe, mention soldered joints and brass valves. Keep the gross cable weight separate from the weight of bare wire."
  },
  {
    "name": "Iron",
    "path": "/rates/iron",
    "title": "Iron Scrap Rate per Kg in Kerala | KN TRADERS",
    "label": "Iron scrap rate per kg in Kerala",
    "description": "Explore iron scrap rates per kg in Kerala for cast iron, selected and mixed lots. Check how attachments and loading access affect a bulk quotation.",
    "question": "Should cast iron and mixed scrap be weighed together?",
    "answer": "List cast housings separately from mixed offcuts. A pump assembly can include a motor, seals and other materials, so its full weight may differ from the recoverable iron. Include a photo of the assembly and say whether a loader can reach it."
  },
  {
    "name": "Steel",
    "path": "/rates/steel",
    "title": "Steel Scrap Rate per Kg in Kerala | KN TRADERS",
    "label": "Steel scrap rate per kg in Kerala",
    "description": "Compare mild steel scrap rates per kg in Kerala for new and old MS scrap. Prepare a quote for fabrication offcuts or used structural steel in India.",
    "question": "How should I list steel offcuts and used beams?",
    "answer": "Separate unused fabrication offcuts from painted or corroded sections. For beams, include the section size, longest length and number of pieces. These details help the team assess loading and transport. Stainless steel needs a separate grade assessment."
  },
  {
    "name": "Brass",
    "path": "/rates/brass",
    "title": "Brass Scrap Rate per Kg in Kerala | KN TRADERS",
    "label": "Brass scrap rate per kg in Kerala",
    "description": "Check brass scrap rates per kg in Kerala and prepare a quotation for fittings and parts. Understand how plating and mixed components affect valuation.",
    "question": "Is a gold-coloured tap solid brass?",
    "answer": "A plated fitting can look like solid brass. Show the casting marks and any naturally worn surfaces. Count assembled taps separately from loose brass parts and mention plastic cartridges, hoses or steel fittings. A photo alone cannot confirm the alloy."
  }
];

export type MetalPage = typeof metalRates[number];

export function matchesMetal(page: MetalPage, family: string, grade = '') {
  const name = family.trim().toLowerCase();
  // The source lists mild steel grades in its Iron family.
  if (name === 'iron' && /^(ms\b|mild steel\b|crc$)/i.test(grade.trim())) return page.name === 'Steel';
  if (page.name === 'Steel') return ['steel', 'mild steel', 'ms'].includes(name);
  return name === page.name.toLowerCase();
}
