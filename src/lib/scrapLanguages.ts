export type ScrapLanguage = 'en' | 'hi' | 'ml';
const en = {
  quote: 'Request quote', sell: 'Sell Now', sellScrap: 'Sell Scrap', heroSell: 'Sell Scrap Now', checkRates: 'Check Rates', heroTitle: 'Scrap Buyers Across India',
  quantity: 'Quantity', estimate: 'Indicative estimate', reset: 'Clear / reset', unavailable: 'Estimate unavailable',
  disclaimer: 'Subject to actual material grade, weight and final agreed price.',
  quantityError: 'Enter 0–1,000,000. Kilograms: up to 3 decimals; pieces: whole numbers only.',
  process: 'How it works', step1: 'Describe your material', detail1: 'Share the material, quantity and pickup location.', step2: 'Confirm grade & weight', detail2: 'Our team discusses the actual grade and weight with you.', step3: 'Agree price & payment', detail3: 'Agree the final price and payment terms before proceeding.',
  categories: 'Metal covers material types; Industrial covers machinery, cables and production scrap that may contain several metals.',
  location: 'Pickup location', details: 'Optional details', material: 'Material', materials: 'Selected materials', noSelection: 'Describe your materials in the optional details, or select a material below.',
  photo: 'Optional photo', photoHelp: 'One JPEG, PNG or WebP, up to 5MB. Attach the photo manually in WhatsApp; this preview does not upload or send it.',
  photoType: 'Choose one JPEG, PNG or WebP image.', photoSize: 'The photo must be 5MB or smaller.', removePhoto: 'Remove photo',
  locationError: 'Enter your pickup location (2–300 characters).', detailsError: 'Keep details within 2,000 characters.',
  handoff: 'Continue in WhatsApp', notBooking: 'Opening WhatsApp sends no booking confirmation. Review and send your enquiry there.', fullBooking: 'Use the full Sell Scrap form',
  pinTitle: 'Pickup enquiry', pin: 'Indian PIN code', pinCheck: 'Check enquiry options', pinError: 'Enter a six-digit Indian PIN starting with 1–9.',
  pinResult: 'Nationwide enquiries accepted. Our Pattambi team confirms pickup availability and freight arrangement.', pinEnquiry: 'Enquire with PIN',
  scope: 'Scrap tools language', preview: 'Selected photo preview', close: 'Close',
};
export type CopyKey = keyof typeof en;
const hi: typeof en = {
  quote: 'भाव पूछें', sell: 'अभी बेचें', sellScrap: 'कबाड़ बेचें', heroSell: 'अभी कबाड़ बेचें', checkRates: 'भाव देखें', heroTitle: 'भारत भर में कबाड़ खरीदार',
  quantity: 'मात्रा', estimate: 'सांकेतिक अनुमान', reset: 'साफ़ करें', unavailable: 'अनुमान उपलब्ध नहीं', disclaimer: 'असली सामग्री की गुणवत्ता, वजन और अंतिम सहमत कीमत के अधीन।', quantityError: '0–10,00,000 दर्ज करें। किलो: अधिकतम 3 दशमलव; नग: पूर्ण संख्या।',
  process: 'प्रक्रिया', step1: 'सामग्री बताएं', detail1: 'सामग्री, मात्रा और उठाने का स्थान बताएं।', step2: 'गुणवत्ता और वजन तय करें', detail2: 'हमारी टीम आपसे वास्तविक गुणवत्ता और वजन पर चर्चा करेगी।', step3: 'कीमत और भुगतान तय करें', detail3: 'आगे बढ़ने से पहले अंतिम कीमत और भुगतान शर्तों पर सहमति दें।',
  categories: 'Metal में धातु के प्रकार हैं; Industrial में मशीनें, केबल और उत्पादन का कबाड़ है, जिसमें कई धातुएं हो सकती हैं।',
  location: 'उठाने का स्थान', details: 'अतिरिक्त जानकारी (वैकल्पिक)', material: 'सामग्री', materials: 'चुनी गई सामग्री', noSelection: 'अतिरिक्त जानकारी में सामग्री बताएं या नीचे चुनें।',
  photo: 'फोटो (वैकल्पिक)', photoHelp: 'एक JPEG, PNG या WebP, अधिकतम 5MB। WhatsApp में फोटो स्वयं लगाएं; यह पूर्वावलोकन फोटो अपलोड या भेजता नहीं है।', photoType: 'एक JPEG, PNG या WebP फोटो चुनें।', photoSize: 'फोटो 5MB या उससे छोटी होनी चाहिए।', removePhoto: 'फोटो हटाएं',
  locationError: 'उठाने का स्थान दर्ज करें (2–300 अक्षर)।', detailsError: 'जानकारी 2,000 अक्षरों तक रखें।', handoff: 'WhatsApp में जारी रखें', notBooking: 'WhatsApp खोलना बुकिंग की पुष्टि नहीं है। वहां पूछताछ पढ़कर भेजें।', fullBooking: 'पूरा कबाड़ बिक्री फॉर्म खोलें',
  pinTitle: 'पिकअप पूछताछ', pin: 'भारतीय पिन कोड', pinCheck: 'पूछताछ विकल्प देखें', pinError: '1–9 से शुरू होने वाला छह अंकों का भारतीय पिन दर्ज करें।', pinResult: 'भारत भर से पूछताछ स्वीकार है। हमारी पट्टांबी टीम पिकअप की उपलब्धता और माल ढुलाई व्यवस्था की पुष्टि करेगी।', pinEnquiry: 'पिन के साथ पूछें', scope: 'कबाड़ टूल की भाषा', preview: 'चुनी गई फोटो का पूर्वावलोकन', close: 'बंद करें',
};
const ml: typeof en = {
  quote: 'വില ചോദിക്കുക', sell: 'ഇപ്പോൾ വിൽക്കുക', sellScrap: 'സ്ക്രാപ്പ് വിൽക്കുക', heroSell: 'സ്ക്രാപ്പ് ഇപ്പോൾ വിൽക്കുക', checkRates: 'നിരക്കുകൾ കാണുക', heroTitle: 'ഇന്ത്യയിലുടനീളം സ്ക്രാപ്പ് വാങ്ങുന്നവർ',
  quantity: 'അളവ്', estimate: 'സൂചനാ കണക്ക്', reset: 'മായ്ക്കുക', unavailable: 'കണക്ക് ലഭ്യമല്ല', disclaimer: 'യഥാർത്ഥ ഗ്രേഡ്, ഭാരം, അന്തിമമായി സമ്മതിച്ച വില എന്നിവയ്ക്ക് വിധേയം.', quantityError: '0–10,00,000 നൽകുക. കിലോ: 3 ദശാംശം വരെ; എണ്ണം: പൂർണ്ണ സംഖ്യ മാത്രം.',
  process: 'പ്രവർത്തന ക്രമം', step1: 'മെറ്റീരിയൽ വിവരിക്കുക', detail1: 'മെറ്റീരിയൽ, അളവ്, ശേഖരണ സ്ഥലം എന്നിവ അറിയിക്കുക.', step2: 'ഗ്രേഡും ഭാരവും ഉറപ്പാക്കുക', detail2: 'യഥാർത്ഥ ഗ്രേഡും ഭാരവും ഞങ്ങളുടെ ടീം നിങ്ങളുമായി ചർച്ച ചെയ്യും.', step3: 'വിലയും പേയ്മെന്റും സമ്മതിക്കുക', detail3: 'മുന്നോട്ട് പോകുന്നതിന് മുമ്പ് അന്തിമ വിലയും പേയ്മെന്റ് വ്യവസ്ഥകളും സമ്മതിക്കുക.',
  categories: 'Metal ലോഹങ്ങളുടെ തരം സൂചിപ്പിക്കുന്നു; Industrial യന്ത്രങ്ങൾ, കേബിളുകൾ, ഉൽപ്പാദന സ്ക്രാപ്പ് എന്നിവയാണ്. ഇവയിൽ പല ലോഹങ്ങളും ഉണ്ടാകാം.',
  location: 'ശേഖരണ സ്ഥലം', details: 'മറ്റ് വിവരങ്ങൾ (ഐച്ഛികം)', material: 'മെറ്റീരിയൽ', materials: 'തിരഞ്ഞെടുത്ത മെറ്റീരിയലുകൾ', noSelection: 'മറ്റ് വിവരങ്ങളിൽ മെറ്റീരിയൽ വിവരിക്കുക അല്ലെങ്കിൽ താഴെ തിരഞ്ഞെടുക്കുക.',
  photo: 'ഫോട്ടോ (ഐച്ഛികം)', photoHelp: 'ഒരു JPEG, PNG അല്ലെങ്കിൽ WebP, പരമാവധി 5MB. WhatsApp ൽ ഫോട്ടോ സ്വയം ചേർക്കുക; ഈ പ്രിവ്യൂ അപ്‌ലോഡ് ചെയ്യുകയോ അയയ്ക്കുകയോ ഇല്ല.', photoType: 'ഒരു JPEG, PNG അല്ലെങ്കിൽ WebP ചിത്രം തിരഞ്ഞെടുക്കുക.', photoSize: 'ഫോട്ടോ 5MB അല്ലെങ്കിൽ അതിൽ കുറവായിരിക്കണം.', removePhoto: 'ഫോട്ടോ നീക്കുക',
  locationError: 'ശേഖരണ സ്ഥലം നൽകുക (2–300 അക്ഷരങ്ങൾ).', detailsError: 'വിവരങ്ങൾ 2,000 അക്ഷരങ്ങളിൽ ഒതുക്കുക.', handoff: 'WhatsApp ൽ തുടരുക', notBooking: 'WhatsApp തുറക്കുന്നത് ബുക്കിംഗ് സ്ഥിരീകരണമല്ല. അവിടെ വായിച്ച് നിങ്ങളുടെ അന്വേഷണം അയയ്ക്കുക.', fullBooking: 'പൂർണ്ണ സ്ക്രാപ്പ് വിൽപ്പന ഫോം',
  pinTitle: 'ശേഖരണ അന്വേഷണം', pin: 'ഇന്ത്യൻ പിൻ കോഡ്', pinCheck: 'അന്വേഷണ ഓപ്ഷനുകൾ', pinError: '1–9 ൽ തുടങ്ങുന്ന ആറക്ക ഇന്ത്യൻ പിൻ നൽകുക.', pinResult: 'ഇന്ത്യയിലുടനീളം അന്വേഷണങ്ങൾ സ്വീകരിക്കുന്നു. പട്ടാമ്പി ടീം ശേഖരണ ലഭ്യതയും ചരക്ക് ഗതാഗത ക്രമീകരണവും സ്ഥിരീകരിക്കും.', pinEnquiry: 'പിൻ ഉപയോഗിച്ച് അന്വേഷിക്കുക', scope: 'സ്ക്രാപ്പ് ടൂളുകളുടെ ഭാഷ', preview: 'തിരഞ്ഞെടുത്ത ഫോട്ടോ പ്രിവ്യൂ', close: 'അടയ്ക്കുക',
};
export const scrapCopy = { en, hi, ml };
const labels: Record<string, [string, string]> = {
  Aluminium: ['एल्युमिनियम', 'അലുമിനിയം'], Copper: ['तांबा', 'ചെമ്പ്'], Brass: ['पीतल', 'പിച്ചള'], Steel: ['स्टील', 'സ്റ്റീൽ'], Iron: ['लोहा', 'ഇരുമ്പ്'],
  'MS Scrap': ['माइल्ड स्टील कबाड़', 'മൈൽഡ് സ്റ്റീൽ സ്ക്രാപ്പ്'], Transformers: ['ट्रांसफॉर्मर', 'ട്രാൻസ്ഫോർമറുകൾ'], 'Machinery Scrap': ['मशीन कबाड़', 'യന്ത്ര സ്ക്രാപ്പ്'], 'Industrial Cables': ['औद्योगिक केबल', 'വ്യാവസായിക കേബിളുകൾ'], Motors: ['मोटर', 'മോട്ടോറുകൾ'], Radiators: ['रेडिएटर', 'റേഡിയേറ്ററുകൾ'], 'Lead Batteries': ['लेड बैटरी', 'ലെഡ് ബാറ്ററികൾ'],
  Newspaper: ['अखबार', 'പത്രം'], Cardboard: ['गत्ता', 'കാർഡ്ബോർഡ്'], Books: ['किताबें', 'പുസ്തകങ്ങൾ'], 'Office Paper': ['ऑफिस कागज', 'ഓഫീസ് പേപ്പർ'], 'PET Bottles': ['पीईटी बोतलें', 'പിഇടി കുപ്പികൾ'], HDPE: ['एचडीपीई', 'എച്ച്ഡിപിഇ'], PVC: ['पीवीसी', 'പിവിസി'], 'Mobile Phones': ['मोबाइल फोन', 'മൊബൈൽ ഫോണുകൾ'], Laptops: ['लैपटॉप', 'ലാപ്ടോപ്പുകൾ'], 'Computer Scrap': ['कंप्यूटर कबाड़', 'കമ്പ്യൂട്ടർ സ്ക്രാപ്പ്'], 'PCB Boards': ['पीसीबी बोर्ड', 'പിസിബി ബോർഡുകൾ'],
};
export function materialTranslation(material: string, language: ScrapLanguage) { return language === 'en' ? '' : labels[material]?.[language === 'hi' ? 0 : 1] ?? ''; }
