import approvedCatalogue from '../../config/approved-material-rates.json';

const guidance: Record<string, string> = {
  Copper: 'Identify the wire, pipe, winding or rod grade. Describe insulation, coatings and attached material before requesting a buying quotation.',
  Aluminium: 'Separate wire, sections, sheets, cast parts and alloy components. Share photographs and any known alloy or product markings.',
  Iron: 'Describe thickness, preparation and the source of the lot. Keep cast material, fabrication offcuts and mixed iron separate where possible.',
  Brass: 'Describe the parts and any attached metals. Share the approximate weight and photographs of a representative sample.',
  Wire: 'Provide conductor and cable markings, the approximate quantity and photographs. Metal recovery and insulation affect assessment.',
  Compressor: 'Share the compressor type, quantity, approximate weight and equipment photographs. Confirm preparation and handling with the team.',
  Geyser: 'Describe the tank, attachments and condition. Share photographs and confirm preparation requirements before arranging movement.',
  Magnet: 'Share the equipment source and any known magnet specification. The team needs to assess material identity and handling arrangements.',
  'Washing Machine': 'Identify front-load, top-load or semi-automatic equipment and the number of units. Keep per-piece quotations separate from weight-based prices.',
  Fridge: 'Share the appliance size, condition and quantity. The team will confirm the relevant assessment and preparation arrangements.',
  'AC Window': 'Share the capacity, unit condition and available labels. Confirm the preparation and handling arrangements before a collection.',
  'AC Split': 'Identify indoor and outdoor units, capacity and quantity. Share photographs of the components included in your lot.',
  'E-waste': 'Describe equipment type and quantity. Confirm data removal, accepted components and the appropriate handling arrangements with the team.',
  'Li-ion Battery': 'Describe the original device and battery condition. Report damage before any movement and confirm acceptance and handling with the team.',
  PCB: 'Separate boards by equipment type where possible. Share clear photographs of both sides and describe attachments.',
  Display: 'Identify the display technology, size and condition. Confirm accepted components and handling arrangements before movement.',
  'Home Appliance': 'List appliance types, quantities and condition. Confirm whether assessment is by piece or by accepted weight.',
};

export const materialFamilies = [...new Set(approvedCatalogue.rows.map(row => row.material))].map(material => ({
  material,
  description: guidance[material] || 'Share the exact material, grade, quantity and location for assessment.',
  grades: [...new Set(approvedCatalogue.rows.filter(row => row.material === material).map(row => row.grade))].map(grade => ({
    grade,
    units: [...new Set(approvedCatalogue.rows.filter(row => row.material === material && row.grade === grade).map(row => row.unit))],
  })),
}));
