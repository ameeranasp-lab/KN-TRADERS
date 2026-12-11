import { indiaDateKey } from './businessDetails';
import type { RequestLanguage } from './serviceRequests';

export const pickupTimeSlots = Array.from({ length: 12 }, (_, index) => {
  const hour = index + 10;
  return `${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00`;
});
export const pickupChoiceValues = {
  condition: ['sorted', 'mixed', 'equipment', 'unsure'],
  access: ['ground', 'upper', 'yard', 'restricted'],
  loading: ['ready', 'help', 'equipment', 'unsure'],
  contactMethod: ['phone', 'whatsapp', 'email'],
} as const;
export interface PickupPreferences {
  timeSlot: string;
  pincode: string;
  condition: string;
  access: string;
  loading: string;
  contactMethod: string;
}
export const emptyPickupPreferences: PickupPreferences = {
  timeSlot: '', pincode: '', condition: '', access: '', loading: '', contactMethod: 'phone',
};
export const pickupCopy = {
  en: {
    materialSection: '1. Your scrap', locationSection: '2. Collection & timing', contactSection: '3. Your contact details',
    materialHint: 'Choose a material or describe a mixed lot. Include grades if known.',
    quantityHint: 'For example, 50 kg, 2 tonnes or 10 pieces. Choose “Not sure” if you need an assessment.',
    unsure: 'Not sure', date: 'Preferred pickup date', timeSlot: 'Preferred time window (IST)',
    timeHint: 'These are requested windows. The team confirms collection availability and timing.',
    pincode: 'Collection PIN code', condition: 'Material condition', access: 'Where is the scrap?', loading: 'Loading assistance', contactMethod: 'Preferred contact method',
    notes: 'Anything else we should know? (optional)', company: 'Company (optional)', review: 'Review your pickup request', editHint: 'Check your details below before submitting. You can still edit every answer.',
    receipt: 'Pickup request receipt', summary: 'Submitted pickup details', print: 'Print / Save PDF', next: 'What happens next?',
    nextText: 'Our team reviews your material, location and requested window, then contacts you to confirm the rate and collection arrangements.',
    submit: 'Send pickup request',
    choices: {
      condition: ['Sorted material', 'Mixed scrap', 'Machinery / equipment', 'Not sure'],
      access: ['Ground floor', 'Upper floor / stairs', 'Open yard / factory', 'Narrow road / restricted access'],
      loading: ['Material ready to load', 'Need loading help', 'Crane / forklift may be needed', 'Please assess'],
      contactMethod: ['Phone call', 'WhatsApp', 'Email'],
    },
  },
  hi: {
    materialSection: '1. आपके कबाड़ की जानकारी', locationSection: '2. पता और पसंदीदा समय', contactSection: '3. संपर्क की जानकारी',
    materialHint: 'सामग्री चुनें या मिश्रित कबाड़ का विवरण दें। ग्रेड पता हो तो लिखें।',
    quantityHint: 'जैसे 50 kg, 2 tonnes या 10 pieces। मात्रा पता न हो तो “पता नहीं” चुनें।',
    unsure: 'पता नहीं', date: 'कबाड़ उठाने की पसंदीदा तारीख', timeSlot: 'पसंदीदा समय (IST)',
    timeHint: 'यह आपकी पसंद का समय है। टीम उपलब्धता और समय की पुष्टि करेगी।',
    pincode: 'उठाने की जगह का पिन कोड', condition: 'सामग्री की स्थिति', access: 'कबाड़ कहाँ रखा है?', loading: 'माल चढ़ाने में सहायता', contactMethod: 'संपर्क का पसंदीदा माध्यम',
    notes: 'अन्य जानकारी (वैकल्पिक)', company: 'कंपनी (वैकल्पिक)', review: 'अपने अनुरोध की जाँच करें', editHint: 'भेजने से पहले जानकारी जाँचें। आप सभी उत्तर बदल सकते हैं।',
    receipt: 'कबाड़ उठाने के अनुरोध की रसीद', summary: 'भेजे गए अनुरोध की जानकारी', print: 'प्रिंट / PDF सहेजें', next: 'आगे क्या होगा?',
    nextText: 'टीम सामग्री, जगह और पसंदीदा समय की समीक्षा करके भाव और उठाने की व्यवस्था की पुष्टि के लिए आपसे संपर्क करेगी।',
    submit: 'कबाड़ उठाने का अनुरोध भेजें',
    choices: {
      condition: ['अलग की गई सामग्री', 'मिश्रित कबाड़', 'मशीनरी / उपकरण', 'पता नहीं'],
      access: ['भूतल', 'ऊपरी मंज़िल / सीढ़ियाँ', 'खुला यार्ड / कारखाना', 'सँकरी सड़क / सीमित पहुँच'],
      loading: ['माल चढ़ाने के लिए तैयार', 'माल चढ़ाने में मदद चाहिए', 'क्रेन / फोर्कलिफ्ट की जरूरत हो सकती है', 'कृपया जाँच करें'],
      contactMethod: ['फ़ोन कॉल', 'WhatsApp', 'ईमेल'],
    },
  },
  ml: {
    materialSection: '1. വസ്തുക്കളുടെ വിവരങ്ങൾ', locationSection: '2. ശേഖരണ സ്ഥലവും സമയവും', contactSection: '3. ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ',
    materialHint: 'വസ്തു തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ കലർന്ന വസ്തുക്കൾ വിവരിക്കുക. ഗ്രേഡ് അറിയാമെങ്കിൽ ചേർക്കുക.',
    quantityHint: 'ഉദാഹരണം 50 kg, 2 tonnes അല്ലെങ്കിൽ 10 pieces. അളവ് അറിയില്ലെങ്കിൽ “അറിയില്ല” തിരഞ്ഞെടുക്കുക.',
    unsure: 'അറിയില്ല', date: 'ശേഖരണത്തിന് ഇഷ്ടപ്പെടുന്ന തീയതി', timeSlot: 'ഇഷ്ടപ്പെടുന്ന സമയം (IST)',
    timeHint: 'ഇത് നിങ്ങൾ ആവശ്യപ്പെടുന്ന സമയമാണ്. ലഭ്യതയും സമയവും സംഘം സ്ഥിരീകരിക്കും.',
    pincode: 'ശേഖരണ സ്ഥലത്തിന്റെ പിൻ കോഡ്', condition: 'വസ്തുക്കളുടെ അവസ്ഥ', access: 'വസ്തുക്കൾ എവിടെയാണ്?', loading: 'കയറ്റുന്നതിനുള്ള സഹായം', contactMethod: 'ബന്ധപ്പെടേണ്ട മാർഗം',
    notes: 'കൂടുതൽ വിവരങ്ങൾ (നിർബന്ധമില്ല)', company: 'സ്ഥാപനം (നിർബന്ധമില്ല)', review: 'നിങ്ങളുടെ അപേക്ഷ പരിശോധിക്കുക', editHint: 'സമർപ്പിക്കുന്നതിന് മുമ്പ് വിവരങ്ങൾ പരിശോധിക്കുക. ഉത്തരങ്ങൾ തിരുത്താം.',
    receipt: 'ശേഖരണ അപേക്ഷയുടെ കൈപ്പറ്റ് പകർപ്പ്', summary: 'സമർപ്പിച്ച ശേഖരണ വിവരങ്ങൾ', print: 'പ്രിന്റ് / PDF സൂക്ഷിക്കുക', next: 'അടുത്ത നടപടി',
    nextText: 'വസ്തുക്കൾ, സ്ഥലം, ആവശ്യപ്പെട്ട സമയം എന്നിവ പരിശോധിച്ച ശേഷം നിരക്കും ശേഖരണ ക്രമീകരണങ്ങളും സ്ഥിരീകരിക്കാൻ സംഘം ബന്ധപ്പെടും.',
    submit: 'ശേഖരണ അപേക്ഷ സമർപ്പിക്കുക',
    choices: {
      condition: ['വേർതിരിച്ച വസ്തുക്കൾ', 'കലർന്ന പാഴ്‌വസ്തുക്കൾ', 'യന്ത്രങ്ങൾ / ഉപകരണങ്ങൾ', 'അറിയില്ല'],
      access: ['താഴത്തെ നില', 'മുകളിലെ നില / പടികൾ', 'തുറന്ന യാർഡ് / ഫാക്ടറി', 'ഇടുങ്ങിയ വഴി / പ്രവേശന നിയന്ത്രണം'],
      loading: ['കയറ്റാൻ തയ്യാറാണ്', 'കയറ്റാൻ സഹായം വേണം', 'ക്രെയിൻ / ഫോർക്ക്‌ലിഫ്റ്റ് ആവശ്യമായേക്കാം', 'പരിശോധിക്കണം'],
      contactMethod: ['ഫോൺ വിളി', 'WhatsApp', 'ഇമെയിൽ'],
    },
  },
};

export function pickupSlotAvailable(date: string, slot: string, now = new Date()) {
  if (!pickupTimeSlots.includes(slot) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const start = new Date(`${date}T${slot.slice(0, 5)}:00+05:30`);
  return Number.isFinite(start.getTime()) && indiaDateKey(start) === date && start.getTime() > now.getTime() && date >= indiaDateKey(now);
}

/** Options become part of the existing validated requirement, visible to staff and retry-safe. */
export function pickupRequirement(preferences: PickupPreferences, notes: string, language: RequestLanguage) {
  const copy = pickupCopy[language];
  const rows = [`${copy.timeSlot}: ${preferences.timeSlot} IST`];
  for (const key of Object.keys(pickupChoiceValues) as (keyof typeof pickupChoiceValues)[]) {
    const index = (pickupChoiceValues[key] as readonly string[]).indexOf(preferences[key]);
    rows.push(`${copy[key]}: ${copy.choices[key][index] ?? ''}`);
  }
  if (notes.trim()) rows.push(`${copy.notes}: ${notes.trim()}`);
  return rows.join('\n');
}
