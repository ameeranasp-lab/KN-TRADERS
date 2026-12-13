import { requestCopy } from './requestCopy';
import { scrapCopy } from './scrapLanguages';
import type { SiteLanguage } from './siteLanguage';
const extra: Record<string, [string,string]> = {
 "Website language": [
  "वेबसाइट की भाषा",
  "വെബ്സൈറ്റിന്റെ ഭാഷ"
 ],
 "AI tools": [
  "AI टूल",
  "AI സഹായങ്ങൾ"
 ],
 "Upload a photo. We’ll help identify it.": [
  "फोटो अपलोड करें। पहचानने में हम मदद करेंगे।",
  "ഒരു ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യൂ. തിരിച്ചറിയാൻ സഹായിക്കാം."
 ],
 "Choose how you want to start.": [
  "शुरू करने का तरीका चुनें।",
  "എങ്ങനെ തുടങ്ങണമെന്ന് തിരഞ്ഞെടുക്കൂ."
 ],
 "Photo identification": [
  "फोटो से पहचान",
  "ഫോട്ടോയിൽ നിന്ന് തിരിച്ചറിയാം"
 ],
 "Upload & identify": [
  "अपलोड करें और पहचानें",
  "അപ്‌ലോഡ് ചെയ്ത് തിരിച്ചറിയുക"
 ],
 "Analysis starts automatically after upload.": [
  "अपलोड के बाद विश्लेषण अपने आप शुरू होगा।",
  "അപ്‌ലോഡിന് ശേഷം വിശകലനം സ്വയം ആരംഭിക്കും."
 ],
 "Speak your requirement": [
  "अपनी जरूरत बोलें",
  "നിങ്ങളുടെ ആവശ്യം പറയൂ"
 ],
 "Talk or type, review the draft, then continue.": [
  "बोलें या लिखें, मसौदा जांचें और आगे बढ़ें।",
  "പറയുകയോ എഴുതുകയോ ചെയ്യൂ. വിവരങ്ങൾ പരിശോധിച്ച് തുടരൂ."
 ],
 "Voice or typed notes": [
  "बोलकर या लिखकर जानकारी",
  "ശബ്ദമോ എഴുത്തോ ഉപയോഗിക്കാം"
 ],
 "Bulk inventory reader": [
  "बड़ी सामग्री सूची पढ़ें",
  "ബൾക്ക് മെറ്റീരിയൽ പട്ടിക വായിക്കുക"
 ],
 "Import a material list": [
  "सामग्री की सूची जोड़ें",
  "മെറ്റീരിയൽ പട്ടിക ചേർക്കുക"
 ],
 "Upload a CSV or paste your material list.": [
  "CSV अपलोड करें या सामग्री की सूची पेस्ट करें।",
  "CSV അപ്‌ലോഡ് ചെയ്യൂ, അല്ലെങ്കിൽ മെറ്റീരിയൽ പട്ടിക പേസ്റ്റ് ചെയ്യൂ."
 ],
 "Use voice or a material list": [
  "बोलें या सामग्री सूची दें",
  "പറഞ്ഞോ പട്ടിക നൽകിയോ തുടങ്ങാം"
 ],
 "Your enquiry": [
  "आपकी पूछताछ",
  "നിങ്ങളുടെ അന്വേഷണം"
 ],
 "How can we help?": [
  "हम कैसे मदद करें?",
  "എങ്ങനെ സഹായിക്കാം?"
 ],
 "Scrap trading": [
  "कबाड़ व्यापार",
  "സ്ക്രാപ്പ് വ്യാപാരം"
 ],
 "Scrap Trading": [
  "कबाड़ व्यापार",
  "സ്ക്രാപ്പ് വ്യാപാരം"
 ],
 "Logistics": [
  "लॉजिस्टिक्स",
  "ലോജിസ്റ്റിക്സ്"
 ],
 "Real Estate": [
  "रियल एस्टेट",
  "റിയൽ എസ്റ്റേറ്റ്"
 ],
 "Property": [
  "संपत्ति",
  "പ്രോപ്പർട്ടി"
 ],
 "Home": [
  "होम",
  "ഹോം"
 ],
 "Rates": [
  "दरें",
  "നിരക്കുകൾ"
 ],
 "Pickup": [
  "पिकअप",
  "പിക്കപ്പ്"
 ],
 "Orders": [
  "अनुरोध",
  "അഭ്യർത്ഥനകൾ"
 ],
 "Contact": [
  "संपर्क",
  "ബന്ധപ്പെടുക"
 ],
 "Contact us": [
  "संपर्क करें",
  "ബന്ധപ്പെടൂ"
 ],
 "Scrap rates": [
  "कबाड़ की दरें",
  "സ്ക്രാപ്പ് നിരക്കുകൾ"
 ],
 "Track a request": [
  "अनुरोध ट्रैक करें",
  "അഭ്യർത്ഥനയുടെ നില"
 ],
 "All businesses": [
  "सभी सेवाएं",
  "എല്ലാ സേവനങ്ങളും"
 ],
 "Explore all our services": [
  "हमारी सभी सेवाएं देखें",
  "ഞങ്ങളുടെ എല്ലാ സേവനങ്ങളും കാണൂ"
 ],
 "What can we help you with?": [
  "आपको किस सेवा में मदद चाहिए?",
  "ഏത് സേവനത്തിലാണ് സഹായം വേണ്ടത്?"
 ],
 "Based in Pattambi, Kerala": [
  "मुख्यालय: पट्टांबी, केरल",
  "ആസ്ഥാനം: പട്ടാമ്പി, കേരളം"
 ],
 "Book your pickup": [
  "पिकअप का अनुरोध करें",
  "പിക്കപ്പ് അഭ്യർത്ഥിക്കൂ"
 ],
 "Request a scrap pickup.": [
  "कबाड़ पिकअप का अनुरोध करें।",
  "സ്ക്രാപ്പ് പിക്കപ്പ് അഭ്യർത്ഥിക്കൂ."
 ],
 "View scrap rates": [
  "कबाड़ की दरें देखें",
  "സ്ക്രാപ്പ് നിരക്കുകൾ കാണൂ"
 ],
 "View all scrap rates": [
  "कबाड़ की सभी दरें देखें",
  "എല്ലാ സ്ക്രാപ്പ് നിരക്കുകളും കാണൂ"
 ],
 "Materials & grades": [
  "सामग्री और ग्रेड",
  "മെറ്റീരിയലുകളും ഗ്രേഡുകളും"
 ],
 "Material guides": [
  "सामग्री गाइड",
  "മെറ്റീരിയൽ ഗൈഡുകൾ"
 ],
 "Privacy": [
  "गोपनीयता",
  "സ്വകാര്യത"
 ],
 "Privacy information": [
  "गोपनीयता की जानकारी",
  "സ്വകാര്യതാ വിവരങ്ങൾ"
 ],
 "Everyday": [
  "हर दिन",
  "എല്ലാ ദിവസവും"
 ],
 "Skip to content": [
  "मुख्य जानकारी पर जाएं",
  "പ്രധാന ഉള്ളടക്കത്തിലേക്ക് പോകൂ"
 ],
 "Open company menu": [
  "मेन्यू खोलें",
  "മെനു തുറക്കൂ"
 ],
 "Close company menu": [
  "मेन्यू बंद करें",
  "മെനു അടയ്ക്കൂ"
 ],
 "Company navigation": [
  "कंपनी का नेविगेशन",
  "കമ്പനി നാവിഗേഷൻ"
 ],
 "Mobile navigation": [
  "मोबाइल नेविगेशन",
  "മൊബൈൽ നാവിഗേഷൻ"
 ],
 "Indicative buying prices": [
  "सांकेतिक खरीद दरें",
  "ഏകദേശ വാങ്ങൽ നിരക്കുകൾ"
 ],
 "Current rates": [
  "वर्तमान दरें",
  "നിലവിലെ നിരക്കുകൾ"
 ],
 "Recorded prices": [
  "दर्ज दरें",
  "രേഖപ്പെടുത്തിയ നിരക്കുകൾ"
 ],
 "Awaiting updates": [
  "नई दरों की प्रतीक्षा",
  "പുതിയ നിരക്കുകൾ കാത്തിരിക്കുന്നു"
 ],
 "Feed unavailable": [
  "दरें अभी उपलब्ध नहीं",
  "നിരക്കുകൾ ഇപ്പോൾ ലഭ്യമല്ല"
 ],
 "Request quote": [
  "भाव मांगें",
  "നിരക്ക് ചോദിക്കൂ"
 ],
 "Copper": [
  "तांबा",
  "ചെമ്പ്"
 ],
 "Aluminium": [
  "एल्युमिनियम",
  "അലുമിനിയം"
 ],
 "Brass": [
  "पीतल",
  "പിച്ചള"
 ],
 "Iron": [
  "लोहा",
  "ഇരുമ്പ്"
 ],
 "Retry rates": [
  "दरें फिर जांचें",
  "നിരക്കുകൾ വീണ്ടും പരിശോധിക്കൂ"
 ],
 "General enquiry": [
  "सामान्य पूछताछ",
  "പൊതുവായ അന്വേഷണം"
 ],
 "International enquiry": [
  "अंतरराष्ट्रीय पूछताछ",
  "അന്താരാഷ്ട്ര അന്വേഷണം"
 ],
 "LET’S TALK": [
  "बात करें",
  "സംസാരിക്കാം"
 ],
 "Let’s get your": [
  "आपकी जरूरत",
  "നിങ്ങളുടെ ആവശ്യം"
 ],
 "requirement moving.": [
  "पर चर्चा करें।",
  "അറിയിക്കൂ."
 ],
 "Speak with KN TRADERS about materials, transport, property or a business proposal.": [
  "सामग्री, परिवहन, संपत्ति या व्यापार प्रस्ताव पर KN TRADERS से बात करें।",
  "മെറ്റീരിയൽ, ഗതാഗതം, പ്രോപ്പർട്ടി, ബിസിനസ് നിർദേശങ്ങൾ എന്നിവയെക്കുറിച്ച് KN TRADERS-നോട് സംസാരിക്കൂ."
 ],
 "Send a requirement directly through this website.": [
  "इसी वेबसाइट से अपनी जरूरत भेजें।",
  "ഈ വെബ്സൈറ്റ് വഴി ആവശ്യം നേരിട്ട് അയയ്ക്കൂ."
 ],
 "Discuss countries, scope and feasibility.": [
  "देश, कार्यक्षेत्र और व्यवहार्यता पर चर्चा करें।",
  "രാജ്യം, പ്രവർത്തന പരിധി, സാധ്യത എന്നിവ ചർച്ച ചെയ്യൂ."
 ],
 "Identify your scrap with AI": [
  "AI से अपने कबाड़ की पहचान करें",
  "AI ഉപയോഗിച്ച് സ്ക്രാപ്പ് തിരിച്ചറിയൂ"
 ],
 "Upload a clear photo for preliminary AI suggestions, visible condition details and questions that help prepare your enquiry.": [
  "शुरुआती पहचान और दिखने वाली स्थिति समझने के लिए साफ फोटो अपलोड करें।",
  "പ്രാഥമിക തിരിച്ചറിയലിനും കാണാവുന്ന അവസ്ഥ മനസ്സിലാക്കാനും വ്യക്തമായ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യൂ."
 ],
 "Upload a clear material photo. AI analysis starts automatically; review the suggestions before continuing.": [
  "सामग्री की साफ फोटो अपलोड करें। AI विश्लेषण अपने आप शुरू होगा; आगे बढ़ने से पहले सुझाव जांचें।",
  "മെറ്റീരിയലിന്റെ വ്യക്തമായ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യൂ. AI വിശകലനം സ്വയം തുടങ്ങും. തുടരുന്നതിന് മുമ്പ് നിർദേശങ്ങൾ പരിശോധിക്കൂ."
 ],
 "Uploading sends your photo to our AI provider for preliminary identification.": [
  "अपलोड करने पर शुरुआती पहचान के लिए फोटो हमारे AI प्रदाता को भेजी जाती है।",
  "അപ്‌ലോഡ് ചെയ്യുമ്പോൾ പ്രാഥമിക തിരിച്ചറിയലിനായി ഫോട്ടോ ഞങ്ങളുടെ AI സേവനത്തിലേക്ക് അയയ്ക്കും."
 ],
 "Photo tips & privacy": [
  "फोटो सुझाव और गोपनीयता",
  "ഫോട്ടോ നിർദേശങ്ങളും സ്വകാര്യതയും"
 ],
 "Add notes (optional)": [
  "जानकारी जोड़ें (वैकल्पिक)",
  "വിവരങ്ങൾ ചേർക്കാം (ഐച്ഛികം)"
 ],
 "Where it came from, markings or condition…": [
  "कहां से मिला, निशान या स्थिति…",
  "എവിടെ നിന്നുള്ളതാണ്, അടയാളങ്ങൾ, അവസ്ഥ…"
 ],
 "Choose a clear JPEG, PNG or WebP, up to 5 MB.": [
  "साफ JPEG, PNG या WebP चुनें, अधिकतम 5 MB।",
  "വ്യക്തമായ JPEG, PNG അല്ലെങ്കിൽ WebP തിരഞ്ഞെടുക്കൂ. പരമാവധി 5 MB."
 ],
 "Add Photos": [
  "फोटो जोड़ें",
  "ഫോട്ടോകൾ ചേർക്കൂ"
 ],
 "Uploading...": [
  "अपलोड हो रहा है…",
  "അപ്‌ലോഡ് ചെയ്യുന്നു…"
 ],
 "Analyzing with AI...": [
  "AI विश्लेषण कर रहा है…",
  "AI വിശകലനം ചെയ്യുന്നു…"
 ],
 "Preliminary suggestions": [
  "शुरुआती सुझाव",
  "പ്രാഥമിക നിർദേശങ്ങൾ"
 ],
 "Review suggested materials": [
  "सुझाई सामग्री जांचें",
  "നിർദേശിച്ച മെറ്റീരിയലുകൾ പരിശോധിക്കൂ"
 ],
 "Added": [
  "जोड़ दिया गया",
  "ചേർത്തു"
 ],
 "Possible material only · quantity, grade and price need confirmation.": [
  "केवल संभावित सामग्री है; मात्रा, ग्रेड और मूल्य की पुष्टि जरूरी है।",
  "സാധ്യമായ മെറ്റീരിയൽ മാത്രമാണ്. അളവ്, ഗ്രേഡ്, വില എന്നിവ സ്ഥിരീകരിക്കണം."
 ],
 "Analyse again with notes": [
  "जानकारी के साथ फिर जांचें",
  "വിവരങ്ങൾ ചേർത്ത് വീണ്ടും പരിശോധിക്കൂ"
 ],
 "Analyze with AI": [
  "AI से जांचें",
  "AI ഉപയോഗിച്ച് പരിശോധിക്കൂ"
 ],
 "Retry": [
  "फिर कोशिश करें",
  "വീണ്ടും ശ്രമിക്കൂ"
 ],
 "Analysis failed": [
  "विश्लेषण नहीं हो पाया",
  "വിശകലനം സാധിച്ചില്ല"
 ],
 "Failed to analyze image": [
  "फोटो की जांच नहीं हो पाई",
  "ഫോട്ടോ പരിശോധിക്കാൻ കഴിഞ്ഞില്ല"
 ],
 "Photos Uploaded": [
  "फोटो अपलोड हो गई",
  "ഫോട്ടോകൾ അപ്‌ലോഡ് ചെയ്തു"
 ],
 "AI Analysis Complete": [
  "AI विश्लेषण पूरा हुआ",
  "AI വിശകലനം പൂർത്തിയായി"
 ],
 "Upload Failed": [
  "अपलोड नहीं हुआ",
  "അപ്‌ലോഡ് പരാജയപ്പെട്ടു"
 ],
 "Failed to upload photos. Please try again.": [
  "फोटो अपलोड नहीं हुई। फिर कोशिश करें।",
  "ഫോട്ടോകൾ അപ്‌ലോഡ് ചെയ്തില്ല. വീണ്ടും ശ്രമിക്കൂ."
 ],
 "Upload Error": [
  "अपलोड में त्रुटि",
  "അപ്‌ലോഡ് പിശക്"
 ],
 "An error occurred while uploading photos": [
  "फोटो अपलोड करते समय त्रुटि हुई",
  "ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുമ്പോൾ പിശകുണ്ടായി"
 ],
 "Too Many Photos": [
  "बहुत अधिक फोटो",
  "ഫോട്ടോകൾ കൂടുതലാണ്"
 ],
 "Invalid File": [
  "अमान्य फाइल",
  "അസാധുവായ ഫയൽ"
 ],
 "File Too Large": [
  "फाइल बहुत बड़ी है",
  "ഫയൽ വളരെ വലുതാണ്"
 ],
 "Upload Warning": [
  "अपलोड संबंधी सूचना",
  "അപ്‌ലോഡ് അറിയിപ്പ്"
 ],
 "Items Added": [
  "सामग्री जोड़ दी गई",
  "മെറ്റീരിയലുകൾ ചേർത്തു"
 ],
 "Details that would help": [
  "मददगार जानकारी",
  "സഹായകമായ വിവരങ്ങൾ"
 ],
 "Useful additional photos": [
  "मददगार अतिरिक्त फोटो",
  "സഹായകമായ അധിക ഫോട്ടോകൾ"
 ],
 "Review your material details": [
  "अपनी सामग्री की जानकारी जांचें",
  "മെറ്റീരിയൽ വിവരങ്ങൾ പരിശോധിക്കൂ"
 ],
 "Continue to pickup request": [
  "पिकअप अनुरोध में आगे बढ़ें",
  "പിക്കപ്പ് അഭ്യർത്ഥനയിലേക്ക് തുടരൂ"
 ],
 "Need help identifying it? Message us on WhatsApp": [
  "पहचानने में मदद चाहिए? WhatsApp पर संपर्क करें",
  "തിരിച്ചറിയാൻ സഹായം വേണോ? WhatsApp-ൽ ബന്ധപ്പെടൂ"
 ],
 "How AI photo identification works": [
  "AI फोटो पहचान कैसे काम करती है",
  "AI ഫോട്ടോ തിരിച്ചറിയൽ എങ്ങനെ പ്രവർത്തിക്കുന്നു"
 ],
 "Prefer human help? Send a material enquiry": [
  "टीम की मदद चाहिए? सामग्री की पूछताछ भेजें",
  "ടീമിന്റെ സഹായം വേണോ? മെറ്റീരിയൽ അന്വേഷണം അയയ്ക്കൂ"
 ],
 "Published prices related to your photo": [
  "फोटो से जुड़ी प्रकाशित दरें",
  "ഫോട്ടോയുമായി ബന്ധപ്പെട്ട പ്രസിദ്ധീകരിച്ച നിരക്കുകൾ"
 ],
 "These are catalogue references, not confirmed photo grades or a valuation. Compare the exact grade and unit with the team.": [
  "ये सूची की संदर्भ दरें हैं। सही ग्रेड और इकाई की पुष्टि टीम से करें।",
  "ഇവ കാറ്റലോഗിലെ റഫറൻസ് നിരക്കുകളാണ്. കൃത്യമായ ഗ്രേഡും യൂണിറ്റും ടീമുമായി സ്ഥിരീകരിക്കൂ."
 ],
 "Checking published catalogue prices…": [
  "प्रकाशित दरें जांच रहे हैं…",
  "പ്രസിദ്ധീകരിച്ച നിരക്കുകൾ പരിശോധിക്കുന്നു…"
 ],
 "Published prices could not be verified. Ask our team for a current quotation.": [
  "प्रकाशित दरें सत्यापित नहीं हो सकीं। वर्तमान भाव टीम से मांगें।",
  "പ്രസിദ്ധീകരിച്ച നിരക്കുകൾ ഉറപ്പാക്കാനായില്ല. നിലവിലെ നിരക്കിന് ടീമിനെ ബന്ധപ്പെടൂ."
 ],
 "Updated": [
  "अपडेट किया गया",
  "പുതുക്കിയത്"
 ],
 "Historical reference · confirm current rate": [
  "पुराना संदर्भ; वर्तमान दर की पुष्टि करें",
  "പഴയ റഫറൻസ്; നിലവിലെ നിരക്ക് സ്ഥിരീകരിക്കൂ"
 ],
 "This suggestion is uncertain. Please ask our team to identify it.": [
  "यह सुझाव अनिश्चित है। टीम से पहचान की पुष्टि कराएं।",
  "ഈ നിർദേശം ഉറപ്പില്ലാത്തതാണ്. തിരിച്ചറിയാൻ ടീമിനെ ബന്ധപ്പെടൂ."
 ],
 "No verified published price matches this suggestion. Please request a current quote.": [
  "इस सुझाव के लिए सत्यापित प्रकाशित दर नहीं है। वर्तमान भाव मांगें।",
  "ഈ നിർദേശത്തിന് സ്ഥിരീകരിച്ച പ്രസിദ്ധീകരിച്ച നിരക്കില്ല. നിലവിലെ നിരക്ക് ചോദിക്കൂ."
 ],
 "The AI could not reliably identify your material. Our team can review it on WhatsApp.": [
  "AI सामग्री की भरोसेमंद पहचान नहीं कर पाया। हमारी टीम WhatsApp पर देख सकती है।",
  "AI-ക്ക് വിശ്വസനീയമായി തിരിച്ചറിയാനായില്ല. WhatsApp വഴി ടീമിന് പരിശോധിക്കാം."
 ],
 "Ask KN TRADERS on WhatsApp": [
  "KN TRADERS से WhatsApp पर पूछें",
  "KN TRADERS-നോട് WhatsApp-ൽ ചോദിക്കൂ"
 ],
 "Review the message before sending. Attach your photo in WhatsApp; it is not sent automatically.": [
  "भेजने से पहले संदेश जांचें। फोटो WhatsApp में खुद जोड़ें।",
  "അയയ്ക്കുന്നതിന് മുമ്പ് സന്ദേശം പരിശോധിക്കൂ. WhatsApp-ൽ ഫോട്ടോ സ്വയം ചേർക്കൂ."
 ],
 "AI scrap material photo identification": [
  "AI से कबाड़ की फोटो पहचान",
  "AI ഉപയോഗിച്ച് സ്ക്രാപ്പ് ഫോട്ടോ തിരിച്ചറിയൽ"
 ],
 "Need help preparing this enquiry?": [
  "पूछताछ तैयार करने में मदद चाहिए?",
  "അന്വേഷണം തയ്യാറാക്കാൻ സഹായം വേണോ?"
 ],
 "Close draft assistant": [
  "ड्राफ्ट सहायक बंद करें",
  "ഡ്രാഫ്റ്റ് സഹായി അടയ്ക്കൂ"
 ],
 "Speak or import your requirement": [
  "बोलें या अपनी सूची जोड़ें",
  "ആവശ്യം പറയൂ അല്ലെങ്കിൽ പട്ടിക ചേർക്കൂ"
 ],
 "Original inventory text": [
  "मूल सामग्री सूची",
  "യഥാർത്ഥ മെറ്റീരിയൽ പട്ടിക"
 ],
 "Your requirement or transcript": [
  "आपकी जरूरत या बोली गई जानकारी",
  "നിങ്ങളുടെ ആവശ്യം അല്ലെങ്കിൽ പറഞ്ഞ വിവരങ്ങൾ"
 ],
 "Preparing draft…": [
  "मसौदा तैयार हो रहा है…",
  "ഡ്രാഫ്റ്റ് തയ്യാറാക്കുന്നു…"
 ],
 "Extract inventory items": [
  "सूची से सामग्री निकालें",
  "പട്ടികയിൽ നിന്ന് മെറ്റീരിയലുകൾ വേർതിരിക്കൂ"
 ],
 "Organise my enquiry": [
  "मेरी पूछताछ व्यवस्थित करें",
  "അന്വേഷണം ക്രമപ്പെടുത്തൂ"
 ],
 "Review the draft": [
  "मसौदा जांचें",
  "ഡ്രാഫ്റ്റ് പരിശോധിക്കൂ"
 ],
 "Use reviewed draft in empty fields": [
  "जांचा हुआ मसौदा खाली खानों में भरें",
  "പരിശോധിച്ച ഡ്രാഫ്റ്റ് ഒഴിഞ്ഞ ഇടങ്ങളിൽ ചേർക്കൂ"
 ],
 "Add inventory item": [
  "सामग्री जोड़ें",
  "മെറ്റീരിയൽ ചേർക്കൂ"
 ],
 "Confirm unit": [
  "इकाई की पुष्टि करें",
  "യൂണിറ്റ് സ്ഥിരീകരിക്കൂ"
 ],
 "Grade": [
  "ग्रेड",
  "ഗ്രേഡ്"
 ],
 "Quantity": [
  "मात्रा",
  "അളവ്"
 ],
 "Unit": [
  "इकाई",
  "യൂണിറ്റ്"
 ],
 "Notes": [
  "जानकारी",
  "വിവരങ്ങൾ"
 ],
 "Material": [
  "सामग्री",
  "മെറ്റീരിയൽ"
 ],
 "Remove": [
  "हटाएं",
  "നീക്കൂ"
 ],
 "Stop voice entry": [
  "बोलना बंद करें",
  "ശബ്ദം നൽകുന്നത് നിർത്തൂ"
 ],
 "Listening. Speak your requirement, then choose Stop.": [
  "सुन रहे हैं। अपनी जरूरत बोलें, फिर बंद करें।",
  "കേൾക്കുന്നു. ആവശ്യം പറഞ്ഞ ശേഷം നിർത്തുക തിരഞ്ഞെടുക്കൂ."
 ],
 "Your browser may ask for microphone permission.": [
  "ब्राउज़र माइक्रोफोन की अनुमति मांग सकता है।",
  "ബ്രൗസർ മൈക്രോഫോൺ അനുമതി ചോദിച്ചേക്കാം."
 ],
 "Voice entry stopped. Review the text before using it.": [
  "बोलना बंद हुआ। इस्तेमाल से पहले जानकारी जांचें।",
  "ശബ്ദം നൽകുന്നത് നിർത്തി. ഉപയോഗിക്കുന്നതിന് മുമ്പ് വിവരങ്ങൾ പരിശോധിക്കൂ."
 ],
 "Voice entry is not supported in this browser. Type your requirement below instead.": [
  "यह ब्राउज़र बोलकर जानकारी देने का समर्थन नहीं करता। नीचे लिखें।",
  "ഈ ബ്രൗസറിൽ ശബ്ദം നൽകാനാകില്ല. താഴെ ആവശ്യം എഴുതൂ."
 ],
 "Voice entry could not complete. Check microphone permission or type your notes.": [
  "बोलकर जानकारी पूरी नहीं हुई। अनुमति जांचें या लिखें।",
  "ശബ്ദം നൽകൽ പൂർത്തിയായില്ല. അനുമതി പരിശോധിക്കൂ അല്ലെങ്കിൽ എഴുതൂ."
 ],
 "Voice entry could not start. You can type your requirement instead.": [
  "बोलना शुरू नहीं हुआ। अपनी जरूरत लिखें।",
  "ശബ്ദം നൽകൽ തുടങ്ങിയില്ല. ആവശ്യം എഴുതാം."
 ],
 "The text limit was reached. Review your notes before continuing.": [
  "टेक्स्ट सीमा पूरी हो गई। आगे बढ़ने से पहले जांचें।",
  "എഴുത്തിന്റെ പരിധിയിലെത്തി. തുടരുന്നതിന് മുമ്പ് പരിശോധിക്കൂ."
 ],
 "Sending this text uses AI credits. Review the draft before continuing.": [
  "यह जानकारी भेजने पर AI क्रेडिट इस्तेमाल होंगे। आगे बढ़ने से पहले मसौदा जांचें।",
  "ഈ വിവരങ്ങൾ അയയ്ക്കുമ്പോൾ AI ക്രെഡിറ്റുകൾ ഉപയോഗിക്കും. തുടരുന്നതിന് മുമ്പ് ഡ്രാഫ്റ്റ് പരിശോധിക്കൂ."
 ],
 "Voice uses your browser’s speech service. You can always type instead.": [
  "बोलने की सुविधा ब्राउज़र की सेवा इस्तेमाल करती है। आप लिख भी सकते हैं।",
  "ശബ്ദം നൽകാൻ ബ്രൗസറിന്റെ സേവനം ഉപയോഗിക്കുന്നു. പകരം എഴുതാനും കഴിയും."
 ],
 "More about privacy": [
  "गोपनीयता की अधिक जानकारी",
  "സ്വകാര്യതയെക്കുറിച്ച് കൂടുതൽ"
 ],
 "See the full enquiry form": [
  "पूरी पूछताछ का फॉर्म देखें",
  "പൂർണ്ണ അന്വേഷണ ഫോം കാണൂ"
 ],
 "Use this draft": [
  "यह मसौदा इस्तेमाल करें",
  "ഈ ഡ്രാഫ്റ്റ് ഉപയോഗിക്കൂ"
 ],
 "Choose a service": [
  "सेवा चुनें",
  "സേവനം തിരഞ്ഞെടുക്കൂ"
 ],
 "Scrap buyers.": [
  "कबाड़ खरीदार।",
  "സ്ക്രാപ്പ് വാങ്ങുന്നവർ."
 ],
 "Across India.": [
  "पूरे भारत में।",
  "ഇന്ത്യയിലുടനീളം."
 ],
 "Request pickup anywhere in India": [
  "भारत में कहीं भी पिकअप का अनुरोध करें",
  "ഇന്ത്യയിൽ എവിടെനിന്നും പിക്കപ്പ് അഭ്യർത്ഥിക്കൂ"
 ],
 "Request a pickup": [
  "पिकअप का अनुरोध करें",
  "പിക്കപ്പ് അഭ്യർത്ഥിക്കൂ"
 ],
 "Share your material and location details so our team can assess your pickup request.": [
  "सामग्री और स्थान बताएं ताकि टीम पिकअप अनुरोध की समीक्षा कर सके।",
  "പിക്കപ്പ് അഭ്യർത്ഥന പരിശോധിക്കാൻ മെറ്റീരിയൽ, സ്ഥലം എന്നിവ അറിയിക്കൂ."
 ],
 "Not sure what you have? Identify scrap with AI": [
  "क्या सामग्री है, पता नहीं? AI से पहचानें",
  "കയ്യിലുള്ളത് എന്താണെന്നറിയില്ലേ? AI ഉപയോഗിച്ച് തിരിച്ചറിയൂ"
 ],
 "No customer account is required. Availability and terms are confirmed separately.": [
  "ग्राहक खाते की जरूरत नहीं। उपलब्धता और शर्तों की पुष्टि अलग से होगी।",
  "അക്കൗണ്ട് ആവശ്യമില്ല. ലഭ്യതയും വ്യവസ്ഥകളും പ്രത്യേകം സ്ഥിരീകരിക്കും."
 ],
 "Different requirements.": [
  "अलग-अलग जरूरतें।",
  "വ്യത്യസ്ത ആവശ്യങ്ങൾ."
 ],
 "One place to begin.": [
  "शुरुआत की एक जगह।",
  "തുടങ്ങാൻ ഒരിടം."
 ],
 "KN TRADERS brings together scrap trading, logistics and real estate under one business identity.": [
  "KN TRADERS में कबाड़ व्यापार, लॉजिस्टिक्स और रियल एस्टेट की सेवाएं एक साथ उपलब्ध हैं।",
  "സ്ക്രാപ്പ് വ്യാപാരം, ലോജിസ്റ്റിക്സ്, റിയൽ എസ്റ്റേറ്റ് സേവനങ്ങൾ KN TRADERS എന്ന പേരിൽ ഒരുമിക്കുന്നു."
 ],
 "Metal and industrial scrap trading remains our core business. We welcome enquiries across India for material assessment, buying rates and bulk lots. For transport and property requirements, speak with us about scope, availability and arrangements.": [
  "धातु और औद्योगिक कबाड़ हमारा मुख्य व्यवसाय है। सामग्री की जांच, खरीद दरों और बड़ी खेपों के लिए पूरे भारत से पूछताछ करें। परिवहन और संपत्ति की जरूरतों पर कार्यक्षेत्र और उपलब्धता के लिए हमसे बात करें।",
  "ലോഹ, വ്യാവസായിക സ്ക്രാപ്പ് വ്യാപാരമാണ് പ്രധാന പ്രവർത്തനം. മെറ്റീരിയൽ പരിശോധന, വാങ്ങൽ നിരക്കുകൾ, ബൾക്ക് ലോറ്റുകൾ എന്നിവയ്ക്ക് ഇന്ത്യയിലുടനീളം അന്വേഷണങ്ങൾ സ്വീകരിക്കുന്നു. ഗതാഗതം, പ്രോപ്പർട്ടി ആവശ്യങ്ങൾക്കുള്ള ലഭ്യതയും ക്രമീകരണങ്ങളും ഞങ്ങളുമായി ചർച്ച ചെയ്യൂ."
 ],
 "Industrial scrap enquiries": [
  "औद्योगिक कबाड़ की पूछताछ",
  "വ്യാവസായിക സ്ക്രാപ്പ് അന്വേഷണങ്ങൾ"
 ],
 "About KN TRADERS": [
  "KN TRADERS के बारे में",
  "KN TRADERS-നെക്കുറിച്ച്"
 ],
 "Share the requirement": [
  "जरूरत बताएं",
  "ആവശ്യം അറിയിക്കൂ"
 ],
 "Discuss the details": [
  "जानकारी पर चर्चा करें",
  "വിവരങ്ങൾ ചർച്ച ചെയ്യൂ"
 ],
 "Confirm the next step": [
  "अगले कदम की पुष्टि करें",
  "അടുത്ത നടപടി സ്ഥിരീകരിക്കൂ"
 ],
 "Material, route or property; location and timing.": [
  "सामग्री, मार्ग या संपत्ति; स्थान और समय।",
  "മെറ്റീരിയൽ, റൂട്ട്, പ്രോപ്പർട്ടി; സ്ഥലം, സമയം."
 ],
 "Review scope, availability and questions with the team.": [
  "कार्य-दायरा, उपलब्धता और सवालों पर टीम से चर्चा करें।",
  "പ്രവർത്തന പരിധി, ലഭ്യത, സംശയങ്ങൾ എന്നിവ ടീമുമായി ചർച്ച ചെയ്യൂ."
 ],
 "Agree terms before proceeding. An enquiry alone is not a booking.": [
  "आगे बढ़ने से पहले शर्तें तय करें। पूछताछ बुकिंग नहीं है।",
  "തുടരുന്നതിന് മുമ്പ് വ്യവസ്ഥകൾ സമ്മതിക്കൂ. അന്വേഷണം മാത്രം ബുക്കിംഗല്ല."
 ],
 "Metal and industrial scrap enquiries, buying rates and material assessment.": [
  "धातु और औद्योगिक कबाड़ की पूछताछ, खरीद दरें और सामग्री की जांच।",
  "ലോഹ, വ്യാവസായിക സ്ക്രാപ്പ് അന്വേഷണങ്ങൾ, വാങ്ങൽ നിരക്കുകൾ, മെറ്റീരിയൽ പരിശോധന."
 ],
 "Route, cargo and handling requirements for transport-partner assessment.": [
  "परिवहन साझेदार की समीक्षा के लिए मार्ग, माल और हैंडलिंग की जरूरतें।",
  "ഗതാഗത പങ്കാളിയുടെ പരിശോധനയ്ക്കായി റൂട്ട്, ചരക്ക്, കൈകാര്യം ചെയ്യൽ വിവരങ്ങൾ."
 ],
 "Buying, selling, rental or letting requirements, shaped around purpose and location.": [
  "स्थान और उद्देश्य के अनुसार खरीदने, बेचने या किराए की जरूरतें।",
  "സ്ഥലവും ഉദ്ദേശ്യവും അനുസരിച്ചുള്ള വാങ്ങൽ, വിൽപ്പന, വാടക ആവശ്യങ്ങൾ."
 ],
 "Explore": [
  "देखें",
  "കാണൂ"
 ],
 "A conversation": [
  "बातचीत",
  "ഒരു സംഭാഷണം"
 ],
 "worth starting.": [
  "से शुरुआत करें।",
  "തുടങ്ങാം."
 ],
 "Logistics. Plan the journey around your goods.": [
  "लॉजिस्टिक्स। अपने माल के अनुसार यात्रा की योजना बनाएं।",
  "ലോജിസ്റ്റിക്സ്. ചരക്കിന് അനുയോജ്യമായ യാത്ര ആസൂത്രണം ചെയ്യൂ."
 ],
 "All-India transport coordination from KN TRADERS in Pattambi, Kerala. Share your cargo, collection, delivery, vehicle preferences and handling requirements.": [
  "केरल के पट्टांबी से KN TRADERS का पूरे भारत में परिवहन समन्वय। माल, पिकअप, डिलीवरी, वाहन और हैंडलिंग की जरूरतें बताएं।",
  "കേരളത്തിലെ പട്ടാമ്പിയിൽ നിന്ന് ഇന്ത്യയിലുടനീളം ഗതാഗത ഏകോപനം. ചരക്ക്, പിക്കപ്പ്, ഡെലിവറി, വാഹനം, കൈകാര്യം ചെയ്യൽ ആവശ്യങ്ങൾ അറിയിക്കൂ."
 ],
 "Send a transport enquiry": [
  "परिवहन पूछताछ भेजें",
  "ഗതാഗത അന്വേഷണം അയയ്ക്കൂ"
 ],
 "Real Estate. Start with the space you need.": [
  "रियल एस्टेट। अपनी जरूरत की जगह से शुरुआत करें।",
  "റിയൽ എസ്റ്റേറ്റ്. നിങ്ങൾക്കാവശ്യമായ ഇടത്തിൽ നിന്ന് തുടങ്ങൂ."
 ],
 "Discuss buying, selling, renting or letting with KN TRADERS in Pattambi, Kerala. Prepare a property brief with your location, purpose, budget and priorities.": [
  "KN TRADERS के साथ संपत्ति खरीदने, बेचने और किराए पर चर्चा करें। स्थान, उद्देश्य, बजट और प्राथमिकताएं बताएं।",
  "വാങ്ങൽ, വിൽപ്പന, വാടക ആവശ്യങ്ങൾ KN TRADERS-നോട് ചർച്ച ചെയ്യൂ. സ്ഥലം, ഉദ്ദേശ്യം, ബജറ്റ്, മുൻഗണനകൾ എന്നിവ അറിയിക്കൂ."
 ],
 "Send a Property Enquiry": [
  "संपत्ति की पूछताछ भेजें",
  "പ്രോപ്പർട്ടി അന്വേഷണം അയയ്ക്കൂ"
 ],
 "ROUTE · CARGO · HANDLING": [
  "मार्ग · माल · हैंडलिंग",
  "റൂട്ട് · ചരക്ക് · കൈകാര്യം ചെയ്യൽ"
 ],
 "PURPOSE · LOCATION · YOUR PRIORITIES": [
  "उद्देश्य · स्थान · प्राथमिकताएं",
  "ഉദ്ദേശ്യം · സ്ഥലം · മുൻഗണനകൾ"
 ],
 "MATERIAL KNOWLEDGE": [
  "सामग्री की जानकारी",
  "മെറ്റീരിയൽ അറിവുകൾ"
 ],
 "Prepare a better scrap enquiry.": [
  "कबाड़ की पूछताछ बेहतर तैयार करें।",
  "മെച്ചപ്പെട്ട സ്ക്രാപ്പ് അന്വേഷണം തയ്യാറാക്കൂ."
 ],
 "View material rates & calculator": [
  "सामग्री की दरें और कैलकुलेटर देखें",
  "മെറ്റീരിയൽ നിരക്കുകളും കാൽക്കുലേറ്ററും കാണൂ"
 ],
 "Preparing factory scrap for assessment": [
  "फैक्टरी कबाड़ की जांच की तैयारी",
  "ഫാക്ടറി സ്ക്രാപ്പ് പരിശോധനയ്ക്ക് തയ്യാറാക്കൽ"
 ],
 "THE JOURNEY": [
  "यात्रा",
  "യാത്ര"
 ],
 "Collection": [
  "पिकअप",
  "ശേഖരണം"
 ],
 "Location & access": [
  "स्थान और पहुंच",
  "സ്ഥലവും പ്രവേശനവും"
 ],
 "Planning": [
  "योजना",
  "ആസൂത്രണം"
 ],
 "Cargo & handling": [
  "माल और हैंडलिंग",
  "ചരക്കും കൈകാര്യം ചെയ്യലും"
 ],
 "Delivery": [
  "डिलीवरी",
  "ഡെലിവറി"
 ],
 "Destination & timing": [
  "गंतव्य और समय",
  "ലക്ഷ്യസ്ഥാനവും സമയവും"
 ],
 "PLAN YOUR TRANSPORT": [
  "परिवहन की योजना बनाएं",
  "ഗതാഗതം ആസൂത്രണം ചെയ്യൂ"
 ],
 "Every move starts with the details.": [
  "हर परिवहन की शुरुआत जानकारी से होती है।",
  "ഓരോ യാത്രയും വിവരങ്ങളിൽ നിന്ന് തുടങ്ങുന്നു."
 ],
 "From your collection point to your delivery point.": [
  "आपके पिकअप स्थान से डिलीवरी स्थान तक।",
  "ശേഖരണ സ്ഥലത്തുനിന്ന് ഡെലിവറി സ്ഥലത്തേക്ക്."
 ],
 "Swap locations": [
  "स्थान बदलें",
  "സ്ഥലങ്ങൾ പരസ്പരം മാറ്റൂ"
 ],
 "What are you moving?": [
  "आप क्या भेज रहे हैं?",
  "എന്താണ് കൊണ്ടുപോകേണ്ടത്?"
 ],
 "A useful description includes": [
  "इनकी जानकारी दें",
  "ഈ വിവരങ്ങൾ നൽകാം"
 ],
 "Describe your goods *": [
  "अपने माल का विवरण दें *",
  "ചരക്കിന്റെ വിവരങ്ങൾ നൽകൂ *"
 ],
 "Access restrictions or other notes": [
  "पहुंच की सीमाएं या अन्य जानकारी",
  "പ്രവേശന നിയന്ത്രണങ്ങൾ അല്ലെങ്കിൽ മറ്റു വിവരങ്ങൾ"
 ],
 "Read enquiry conditions": [
  "पूछताछ की शर्तें पढ़ें",
  "അന്വേഷണ വ്യവസ്ഥകൾ വായിക്കൂ"
 ],
 "Continue": [
  "आगे बढ़ें",
  "തുടരൂ"
 ],
 "Back": [
  "वापस",
  "പിന്നിലേക്ക്"
 ],
 "Review in WhatsApp": [
  "WhatsApp पर जांचें",
  "WhatsApp-ൽ പരിശോധിക്കൂ"
 ],
 "YOUR REQUEST, AT A GLANCE": [
  "आपका अनुरोध एक नजर में",
  "നിങ്ങളുടെ അഭ്യർത്ഥന ഒറ്റനോട്ടത്തിൽ"
 ],
 "Your journey brief": [
  "आपकी यात्रा की जानकारी",
  "യാത്രയുടെ വിവരങ്ങൾ"
 ],
 "Prefer to speak?": [
  "बात करना चाहेंगे?",
  "സംസാരിക്കണോ?"
 ],
 "Talk through your route and requirements with our team.": [
  "मार्ग और जरूरतों पर टीम से बात करें।",
  "റൂട്ടും ആവശ്യങ്ങളും ടീമിനോട് ചർച്ച ചെയ്യൂ."
 ],
 "A clear plan.": [
  "एक स्पष्ट योजना।",
  "വ്യക്തമായ ആസൂത്രണം."
 ],
 "From collection to delivery.": [
  "पिकअप से डिलीवरी तक।",
  "ശേഖരണം മുതൽ ഡെലിവറി വരെ."
 ],
 "Plan your transport": [
  "परिवहन की योजना बनाएं",
  "ഗതാഗതം ആസൂത്രണം ചെയ്യൂ"
 ],
 "Prepare your shipment": [
  "खेप तैयार करें",
  "ചരക്ക് തയ്യാറാക്കൂ"
 ],
 "The details that shape the move.": [
  "परिवहन तय करने वाली जानकारी।",
  "യാത്ര നിർണയിക്കുന്ന വിവരങ്ങൾ."
 ],
 "BEFORE COLLECTION": [
  "पिकअप से पहले",
  "ശേഖരണത്തിന് മുമ്പ്"
 ],
 "Ready goods.": [
  "तैयार माल।",
  "തയ്യാറായ ചരക്ക്."
 ],
 "Fewer surprises.": [
  "कम परेशानी।",
  "ആശങ്കകൾ കുറയട്ടെ."
 ],
 "ENQUIRY CONDITIONS": [
  "पूछताछ की शर्तें",
  "അന്വേഷണ വ്യവസ്ഥകൾ"
 ],
 "Agree the details.": [
  "जानकारी पर सहमति बनाएं।",
  "വിവരങ്ങൾ സമ്മതിക്കൂ."
 ],
 "Then arrange the move.": [
  "फिर परिवहन तय करें।",
  "ശേഷം ഗതാഗതം ക്രമീകരിക്കൂ."
 ],
 "USEFUL ANSWERS": [
  "मददगार जवाब",
  "സഹായകമായ ഉത്തരങ്ങൾ"
 ],
 "Before you make your move.": [
  "परिवहन से पहले जानें।",
  "യാത്രയ്ക്ക് മുമ്പ് അറിയാം."
 ],
 "SPACE FOR YOUR NEXT CHAPTER": [
  "अगले कदम के लिए जगह",
  "അടുത്ത അധ്യായത്തിനുള്ള ഇടം"
 ],
 "Purpose": [
  "उद्देश्य",
  "ഉദ്ദേശ്യം"
 ],
 "Possibilities": [
  "संभावनाएं",
  "സാധ്യതകൾ"
 ],
 "YOUR PROPERTY BRIEF": [
  "आपकी संपत्ति की जरूरत",
  "നിങ്ങളുടെ പ്രോപ്പർട്ടി വിവരങ്ങൾ"
 ],
 "Tell us what matters to you.": [
  "अपनी प्राथमिकताएं बताएं।",
  "നിങ്ങളുടെ മുൻഗണനകൾ അറിയിക്കൂ."
 ],
 "Requirements or property description": [
  "जरूरतें या संपत्ति का विवरण",
  "ആവശ്യങ്ങൾ അല്ലെങ്കിൽ പ്രോപ്പർട്ടി വിവരണം"
 ],
 "Anything else we should know?": [
  "कोई और जानकारी?",
  "മറ്റെന്തെങ്കിലും അറിയിക്കണോ?"
 ],
 "Your property brief": [
  "आपकी संपत्ति की जानकारी",
  "നിങ്ങളുടെ പ്രോപ്പർട്ടി വിവരങ്ങൾ"
 ],
 "A conversation comes first.": [
  "पहले बात करें।",
  "ആദ്യം സംസാരിക്കാം."
 ],
 "Talk through your property requirement with our team.": [
  "संपत्ति की जरूरत टीम से साझा करें।",
  "പ്രോപ്പർട്ടി ആവശ്യം ടീമിനോട് ചർച്ച ചെയ്യൂ."
 ],
 "Your next space.": [
  "आपकी अगली जगह।",
  "നിങ്ങളുടെ അടുത്ത ഇടം."
 ],
 "A thoughtful first step.": [
  "सोच-समझकर पहला कदम।",
  "ആലോചിച്ചൊരു ആദ്യ ചുവട്."
 ],
 "Build your property brief": [
  "संपत्ति की जानकारी तैयार करें",
  "പ്രോപ്പർട്ടി വിവരങ്ങൾ തയ്യാറാക്കൂ"
 ],
 "Before you proceed": [
  "आगे बढ़ने से पहले",
  "തുടരുന്നതിന് മുമ്പ്"
 ],
 "The details behind a good decision.": [
  "सही फैसले के लिए जानकारी।",
  "നല്ല തീരുമാനത്തിനുള്ള വിവരങ്ങൾ."
 ],
 "Look beyond the photograph.": [
  "फोटो से आगे की जांच करें।",
  "ഫോട്ടോയ്ക്കപ്പുറം പരിശോധിക്കൂ."
 ],
 "Clear expectations.": [
  "स्पष्ट अपेक्षाएं।",
  "വ്യക്തമായ പ്രതീക്ഷകൾ."
 ],
 "From the first conversation.": [
  "पहली बातचीत से।",
  "ആദ്യ സംഭാഷണം മുതൽ."
 ],
 "Search": [
  "खोजें",
  "തിരയൂ"
 ],
 "Discover KN TRADERS": [
  "KN TRADERS को जानें",
  "KN TRADERS-നെ അറിയൂ"
 ],
 "Services, material guides and your next step.": [
  "सेवाएं, सामग्री गाइड और अगला कदम।",
  "സേവനങ്ങൾ, മെറ്റീരിയൽ ഗൈഡുകൾ, അടുത്ത നടപടി."
 ],
 "Your enquiry summary is ready": [
  "पूछताछ का सार तैयार है",
  "അന്വേഷണ സംഗ്രഹം തയ്യാറായി"
 ],
 "Download enquiry copy": [
  "पूछताछ की प्रति डाउनलोड करें",
  "അന്വേഷണ പകർപ്പ് ഡൗൺലോഡ് ചെയ്യൂ"
 ],
 "Review prepared details": [
  "तैयार जानकारी जांचें",
  "തയ്യാറാക്കിയ വിവരങ്ങൾ പരിശോധിക്കൂ"
 ],
 "Send securely to KN TRADERS": [
  "KN TRADERS को सुरक्षित भेजें",
  "KN TRADERS-ലേക്ക് സുരക്ഷിതമായി അയയ്ക്കൂ"
 ],
 "high": [
  "अधिक",
  "ഉയർന്നത്"
 ],
 "medium": [
  "मध्यम",
  "ഇടത്തരം"
 ],
 "low": [
  "कम",
  "കുറഞ്ഞത്"
 ],
 "File read locally. Review it before requesting AI extraction.": [
  "फाइल स्थानीय रूप से पढ़ी गई। AI को भेजने से पहले जांचें।",
  "ഫയൽ ഈ ഉപകരണത്തിൽ വായിച്ചു. AI-ലേക്ക് അയയ്ക്കുന്നതിന് മുമ്പ് പരിശോധിക്കൂ."
 ],
 "Reviewed draft applied to empty fields only. Existing answers are unchanged. Check the full form before submitting.": [
  "जांचा मसौदा केवल खाली खानों में भरा गया। भेजने से पहले पूरा फॉर्म जांचें।",
  "പരിശോധിച്ച ഡ്രാഫ്റ്റ് ഒഴിഞ്ഞ ഇടങ്ങളിൽ മാത്രം ചേർത്തു. അയയ്ക്കുന്നതിന് മുമ്പ് പൂർണ്ണ ഫോം പരിശോധിക്കൂ."
 ],
 "AI draft unavailable. Continue manually.": [
  "AI मसौदा उपलब्ध नहीं। खुद जानकारी भरें।",
  "AI ഡ്രാഫ്റ്റ് ലഭ്യമല്ല. വിവരങ്ങൾ സ്വയം നൽകൂ."
 ],
 "The file could not be read. Paste the list instead.": [
  "फाइल नहीं पढ़ी गई। सूची पेस्ट करें।",
  "ഫയൽ വായിക്കാനായില്ല. പകരം പട്ടിക പേസ്റ്റ് ചെയ്യൂ."
 ],
 "Use CSV, TSV or TXT up to 50 KB. Export Excel or Google Sheets as CSV first.": [
  "50 KB तक CSV, TSV या TXT इस्तेमाल करें। Excel या Google Sheets को पहले CSV बनाएं।",
  "50 KB വരെയുള്ള CSV, TSV, TXT ഉപയോഗിക്കൂ. Excel അല്ലെങ്കിൽ Google Sheets ആദ്യം CSV ആക്കൂ."
 ],
 "Use 5–12,000 characters. Split longer lists into smaller batches.": [
  "5–12,000 अक्षर इस्तेमाल करें। लंबी सूची छोटे भागों में दें।",
  "5–12,000 അക്ഷരങ്ങൾ ഉപയോഗിക്കൂ. നീണ്ട പട്ടിക ചെറു ഭാഗങ്ങളാക്കൂ."
 ],
 "Editable inventory · quantities and units remain separate": [
  "बदलने योग्य सूची; मात्रा और इकाइयां अलग हैं",
  "തിരുത്താവുന്ന പട്ടിക; അളവും യൂണിറ്റും വേർതിരിച്ചിരിക്കുന്നു"
 ],
 "AI can miss or misunderstand details. Compare every item with the original source. Missing information must be supplied manually; no price or pickup has been confirmed.": [
  "AI से जानकारी छूट सकती है। हर सामग्री को मूल सूची से जांचें। कीमत या पिकअप की पुष्टि नहीं हुई है।",
  "AI വിവരങ്ങൾ തെറ്റിദ്ധരിച്ചേക്കാം. ഓരോ ഇനവും യഥാർത്ഥ പട്ടികയുമായി പരിശോധിക്കൂ. വിലയോ പിക്കപ്പോ സ്ഥിരീകരിച്ചിട്ടില്ല."
 ],
 "CSV, TSV or TXT · 50 KB · up to 60 items. Export Excel/Google Sheets as CSV. Files are read into the text box; nothing is submitted automatically.": [
  "CSV, TSV या TXT · 50 KB · अधिकतम 60 सामग्री। Excel/Google Sheets से CSV बनाएं। फाइल सिर्फ टेक्स्ट बॉक्स में पढ़ी जाती है; अपने आप भेजी नहीं जाती।",
  "CSV, TSV, TXT · 50 KB · പരമാവധി 60 ഇനങ്ങൾ. Excel/Google Sheets CSV ആക്കൂ. ഫയൽ ടെക്സ്റ്റ് ബോക്സിൽ വായിക്കും; സ്വയം അയയ്ക്കില്ല."
 ],
 "Check scrap rates.": [
  "कबाड़ की दरें देखें।",
  "സ്ക്രാപ്പ് നിരക്കുകൾ കാണൂ."
 ],
 "Pickup requests across India.": [
  "पूरे भारत में पिकअप अनुरोध।",
  "ഇന്ത്യയിലുടനീളം പിക്കപ്പ് അഭ്യർത്ഥനകൾ."
 ],
 "Compare metal buying rates and request a pickup anywhere in India. We review your lot and coordinate with the nearest available team; collection is confirmed separately.": [
  "धातु की खरीद दरें देखें और भारत में कहीं से भी पिकअप अनुरोध करें। हम सामग्री की समीक्षा करके निकटतम उपलब्ध टीम से समन्वय करेंगे; पिकअप की पुष्टि अलग से होगी।",
  "ലോഹങ്ങളുടെ വാങ്ങൽ നിരക്കുകൾ താരതമ്യം ചെയ്ത് ഇന്ത്യയിൽ എവിടെനിന്നും പിക്കപ്പ് അഭ്യർത്ഥിക്കൂ. ലോറ്റ് പരിശോധിച്ച് ഏറ്റവും അടുത്ത ലഭ്യമായ ടീമുമായി ഏകോപിപ്പിക്കും. ശേഖരണം പ്രത്യേകം സ്ഥിരീകരിക്കും."
 ],
 "View rates": [
  "दरें देखें",
  "നിരക്കുകൾ കാണൂ"
 ],
 "Request pickup across India": [
  "पूरे भारत में पिकअप का अनुरोध करें",
  "ഇന്ത്യയിലുടനീളം പിക്കപ്പ് അഭ്യർത്ഥിക്കൂ"
 ],
 "Bulk scrap": [
  "बड़ी मात्रा में कबाड़",
  "ബൾക്ക് സ്ക്രാപ്പ്"
 ],
 "Factory and industrial lots": [
  "फैक्टरी और औद्योगिक खेप",
  "ഫാക്ടറി, വ്യാവസായിക ലോറ്റുകൾ"
 ],
 "Transport enquiry": [
  "परिवहन की पूछताछ",
  "ഗതാഗത അന്വേഷണം"
 ],
 "Share your route and cargo": [
  "मार्ग और माल की जानकारी दें",
  "റൂട്ടും ചരക്കും അറിയിക്കൂ"
 ],
 "Property enquiry": [
  "संपत्ति की पूछताछ",
  "പ്രോപ്പർട്ടി അന്വേഷണം"
 ],
 "Buy, sell, rent or let": [
  "खरीदें, बेचें या किराए पर दें/लें",
  "വാങ്ങൽ, വിൽപ്പന, വാടക"
 ],
 "Check your enquiry status": [
  "पूछताछ की स्थिति देखें",
  "അന്വേഷണത്തിന്റെ നില കാണൂ"
 ],
 "Photo assistance is currently unavailable.": [
  "फोटो सहायता अभी उपलब्ध नहीं है।",
  "ഫോട്ടോ സഹായം ഇപ്പോൾ ലഭ്യമല്ല."
 ],
 "Ask our team to identify your material": [
  "सामग्री की पहचान के लिए टीम से पूछें",
  "മെറ്റീരിയൽ തിരിച്ചറിയാൻ ടീമിനെ ബന്ധപ്പെടൂ"
 ],
 "Last recorded": [
  "अंतिम दर्ज दर",
  "അവസാനം രേഖപ്പെടുത്തിയത്"
 ],
 "· confirm current price": [
  "· वर्तमान दर की पुष्टि करें",
  "· നിലവിലെ നിരക്ക് സ്ഥിരീകരിക്കൂ"
 ],
 "Metal": [
  "धातु",
  "ലോഹം"
 ],
 "Industrial": [
  "औद्योगिक",
  "വ്യാവസായികം"
 ],
 "Paper": [
  "कागज",
  "പേപ്പർ"
 ],
 "Plastic": [
  "प्लास्टिक",
  "പ്ലാസ്റ്റിക്"
 ],
 "Electronics": [
  "इलेक्ट्रॉनिक्स",
  "ഇലക്ട്രോണിക്സ്"
 ],
 "All": [
  "सभी",
  "എല്ലാം"
 ],
 "Steel": [
  "स्टील",
  "സ്റ്റീൽ"
 ],
 "Stainless Steel": [
  "स्टेनलेस स्टील",
  "സ്റ്റെയിൻലെസ് സ്റ്റീൽ"
 ],
 "Wire": [
  "तार",
  "വയർ"
 ],
 "Compressor": [
  "कंप्रेसर",
  "കംപ്രസർ"
 ],
 "E-waste": [
  "ई-कचरा",
  "ഇ-വേസ്റ്റ്"
 ],
 "Fridge": [
  "फ्रिज",
  "ഫ്രിഡ്ജ്"
 ],
 "Washing Machine": [
  "वॉशिंग मशीन",
  "വാഷിംഗ് മെഷീൻ"
 ],
 "Motor": [
  "मोटर",
  "മോട്ടോർ"
 ],
 "kg": [
  "किग्रा",
  "കിലോ"
 ],
 "tonne": [
  "टन",
  "ടൺ"
 ],
 "piece": [
  "नग",
  "എണ്ണം"
 ],
 "Photo identification uses AI and requires review.": [
  "फोटो की पहचान AI से होती है; सुझाव जांचें।",
  "ഫോട്ടോ തിരിച്ചറിയൽ AI ഉപയോഗിച്ചാണ്. നിർദേശങ്ങൾ പരിശോധിക്കൂ."
 ],
 "Use AI: photo, voice or material list": [
  "AI मदद: फोटो, आवाज या सामग्री सूची",
  "AI സഹായം: ഫോട്ടോ, ശബ്ദം, മെറ്റീരിയൽ പട്ടിക"
 ],
 "Origin": [
  "आरंभ स्थान",
  "പുറപ്പെടുന്ന സ്ഥലം"
 ],
 "Destination": [
  "गंतव्य",
  "ലക്ഷ്യസ്ഥാനം"
 ],
 "Location": [
  "स्थान",
  "സ്ഥലം"
 ],
 "Requirement": [
  "जरूरत",
  "ആവശ്യം"
 ],
 "Inventory": [
  "सामग्री सूची",
  "മെറ്റീരിയൽ പട്ടിക"
 ],
 "Budget": [
  "बजट",
  "ബജറ്റ്"
 ],
 "Date": [
  "तारीख",
  "തീയതി"
 ],
 "Draft": [
  "मसौदा",
  "ഡ്രാഫ്റ്റ്"
 ],
 "Photo limit": [
  "फोटो की सीमा",
  "ഫോട്ടോ പരിധി"
 ],
 "AI price assistant": [
  "AI कीमत सहायक",
  "AI വില സഹായി"
 ],
 "Ask about materials, published rates and estimates.": [
  "सामग्री, प्रकाशित दरों और अनुमानों के बारे में पूछें।",
  "മെറ്റീരിയൽ, പ്രസിദ്ധീകരിച്ച നിരക്കുകൾ, ഏകദേശ വില എന്നിവ ചോദിക്കൂ."
 ],
 "KN Traders Price Assistant": [
  "KN TRADERS कीमत सहायक",
  "KN TRADERS വില സഹായി"
 ],
 "Indicative estimates • confirm with our team": [
  "सांकेतिक अनुमान • टीम से पुष्टि करें",
  "ഏകദേശ കണക്ക് • ടീമുമായി സ്ഥിരീകരിക്കൂ"
 ],
 "Ask about scrap prices": [
  "कबाड़ की कीमतों के बारे में पूछें",
  "സ്ക്രാപ്പ് വിലകളെക്കുറിച്ച് ചോദിക്കൂ"
 ],
 "Send message": [
  "संदेश भेजें",
  "സന്ദേശം അയയ്ക്കൂ"
 ],
 "Thinking": [
  "सोच रहे हैं",
  "പരിശോധിക്കുന്നു"
 ],
 "What do you pay for 10 kg copper?": [
  "10 kg तांबे की कीमत क्या है?",
  "10 kg ചെമ്പിന്റെ വില എത്രയാണ്?"
 ],
 "Value of 2 old laptops + 5 kg cables?": [
  "2 पुराने लैपटॉप और 5 kg केबल का मूल्य?",
  "2 പഴയ ലാപ്ടോപ്പും 5 kg കേബിളും എത്ര വില വരും?"
 ],
 "Best price for 50 kg newspaper?": [
  "50 kg अखबार की कीमत क्या है?",
  "50 kg പത്രത്തിന്റെ വില എത്രയാണ്?"
 ],
 "e.g. 12 kg brass and 3 kg copper": [
  "जैसे 12 kg पीतल और 3 kg तांबा",
  "ഉദാ. 12 kg പിച്ചളയും 3 kg ചെമ്പും"
 ],
 "Request a pickup →": [
  "पिकअप का अनुरोध करें →",
  "പിക്കപ്പ് അഭ്യർത്ഥിക്കൂ →"
 ],
 "Hi! I'm the KN TRADERS price assistant. Tell me what scrap you have — with rough weights — and I'll help estimate its value. Our team confirms the final grade, weight, price and collection arrangements.": [
  "नमस्ते! सामग्री और अनुमानित मात्रा बताएं। प्रकाशित दरों के आधार पर अनुमान में मदद करूंगा। अंतिम ग्रेड, वजन, कीमत और पिकअप की पुष्टि टीम करेगी।",
  "നമസ്കാരം! മെറ്റീരിയലും ഏകദേശ അളവും അറിയിക്കൂ. പ്രസിദ്ധീകരിച്ച നിരക്കുകൾ അടിസ്ഥാനമാക്കി വില കണക്കാക്കാൻ സഹായിക്കാം. അന്തിമ ഗ്രേഡ്, ഭാരം, വില, ശേഖരണം എന്നിവ ടീം സ്ഥിരീകരിക്കും."
 ],
 "Your material shortlist": [
  "आपकी चुनी हुई सामग्री",
  "നിങ്ങൾ തിരഞ്ഞെടുത്ത മെറ്റീരിയലുകൾ"
 ],
 "Save grades, compare their units and return to the latest published records.": [
  "ग्रेड सहेजें, इकाइयां मिलाएं और नई प्रकाशित दरें देखें।",
  "ഗ്രേഡുകൾ സൂക്ഷിക്കൂ, യൂണിറ്റുകൾ താരതമ്യം ചെയ്യൂ, പുതുതായി പ്രസിദ്ധീകരിച്ച നിരക്കുകൾ കാണൂ."
 ],
 "Choose Save & compare on any material below.": [
  "नीचे सामग्री पर सहेजें और तुलना करें चुनें।",
  "താഴെയുള്ള മെറ്റീരിയലിൽ സൂക്ഷിച്ച് താരതമ്യം ചെയ്യൂ എന്നത് തിരഞ്ഞെടുക്കൂ."
 ],
 "Save & compare": [
  "सहेजें और तुलना करें",
  "സൂക്ഷിച്ച് താരതമ്യം ചെയ്യൂ"
 ],
 "Save material": [
  "सामग्री सहेजें",
  "മെറ്റീരിയൽ സൂക്ഷിക്കൂ"
 ],
 "Unsave material": [
  "सहेजी सामग्री हटाएं",
  "സൂക്ഷിച്ച മെറ്റീരിയൽ നീക്കൂ"
 ],
 "Saved": [
  "सहेजा गया",
  "സൂക്ഷിച്ചു"
 ],
 "Copy comparison link": [
  "तुलना का लिंक कॉपी करें",
  "താരതമ്യ ലിങ്ക് പകർത്തൂ"
 ],
 "Download shortlist": [
  "सूची डाउनलोड करें",
  "പട്ടിക ഡൗൺലോഡ് ചെയ്യൂ"
 ],
 "Request pickup for these materials": [
  "इन सामग्रियों के पिकअप का अनुरोध करें",
  "ഈ മെറ്റീരിയലുകൾക്കായി പിക്കപ്പ് അഭ്യർത്ഥിക്കൂ"
 ],
 "Clear shortlist": [
  "सूची खाली करें",
  "പട്ടിക മായ്ക്കൂ"
 ],
 "Current indicative rate": [
  "वर्तमान सांकेतिक दर",
  "നിലവിലെ ഏകദേശ നിരക്ക്"
 ],
 "Recorded price — confirm current rate": [
  "दर्ज कीमत — वर्तमान दर की पुष्टि करें",
  "രേഖപ്പെടുത്തിയ വില — നിലവിലെ നിരക്ക് സ്ഥിരീകരിക്കൂ"
 ],
 "Prices are shown in their own units. Per-piece and per-kg prices are not interchangeable.": [
  "दरें अपनी इकाई में दी गई हैं। प्रति नग और प्रति किलो की दरें एक जैसी नहीं हैं।",
  "ഓരോ നിരക്കും അതിന്റെ യൂണിറ്റിലാണ്. ഓരോന്നിനും കിലോയ്ക്കുമുള്ള നിരക്കുകൾ ഒരുപോലെയല്ല."
 ],
 "Saved on this browser for up to 30 days. Prices are loaded again when you return; no price is locked in.": [
  "इस ब्राउज़र में अधिकतम 30 दिन सहेजेंगे। लौटने पर दरें फिर लोड होंगी; कोई कीमत तय नहीं होती।",
  "ഈ ബ്രൗസറിൽ 30 ദിവസം വരെ സൂക്ഷിക്കും. മടങ്ങിവരുമ്പോൾ നിരക്കുകൾ വീണ്ടും ലഭ്യമാക്കും. വില ഉറപ്പിക്കുന്നില്ല."
 ],
 "Save up to six materials. Remove one to add another.": [
  "अधिकतम छह सामग्री सहेजें। नई जोड़ने के लिए एक हटाएं।",
  "പരമാവധി ആറ് മെറ്റീരിയലുകൾ സൂക്ഷിക്കാം. മറ്റൊന്ന് ചേർക്കാൻ ഒന്ന് നീക്കൂ."
 ],
 "Material saved for comparison.": [
  "सामग्री तुलना के लिए सहेजी गई।",
  "താരതമ്യത്തിനായി മെറ്റീരിയൽ സൂക്ഷിച്ചു."
 ],
 "Comparison link copied. It contains material identities, not your personal information.": [
  "तुलना का लिंक कॉपी हुआ। इसमें सामग्री की पहचान है; आपकी निजी जानकारी नहीं।",
  "താരതമ്യ ലിങ്ക് പകർത്തി. ഇതിൽ മെറ്റീരിയലിന്റെ വിവരങ്ങൾ മാത്രമാണ്, വ്യക്തിവിവരങ്ങളില്ല."
 ],
 "Copy is unavailable. You can save these materials on this device.": [
  "कॉपी उपलब्ध नहीं है। सामग्री इस डिवाइस पर सहेज सकते हैं।",
  "പകർത്താൻ കഴിയുന്നില്ല. ഈ ഉപകരണത്തിൽ മെറ്റീരിയലുകൾ സൂക്ഷിക്കാം."
 ],
 "Some saved materials are not in the available catalogue. Your saved choices are retained.": [
  "कुछ सहेजी सामग्री उपलब्ध सूची में नहीं है। आपके विकल्प सहेजे रहेंगे।",
  "സൂക്ഷിച്ച ചില മെറ്റീരിയലുകൾ ലഭ്യമായ കാറ്റലോഗിലില്ല. തിരഞ്ഞെടുത്തവ സൂക്ഷിച്ചിരിക്കും."
 ],
 "Final grade, weight, price and pickup require team confirmation.": [
  "अंतिम ग्रेड, वजन, कीमत और पिकअप की पुष्टि टीम करेगी।",
  "അന്തിമ ഗ്രേഡ്, ഭാരം, വില, പിക്കപ്പ് എന്നിവ ടീം സ്ഥിരീകരിക്കണം."
 ],
 "Prepare a better enquiry": [
  "बेहतर पूछताछ तैयार करें",
  "മെച്ചപ്പെട്ട അന്വേഷണം തയ്യാറാക്കൂ"
 ],
 "A practical checklist for your material, transport or property requirement.": [
  "सामग्री, परिवहन या संपत्ति की जरूरत के लिए उपयोगी चेकलिस्ट।",
  "മെറ്റീരിയൽ, ഗതാഗതം, പ്രോപ്പർട്ടി ആവശ്യങ്ങൾക്ക് സഹായകമായ ചെക്ക്‌ലിസ്റ്റ്."
 ],
 "Choose a checklist": [
  "चेकलिस्ट चुनें",
  "ചെക്ക്‌ലിസ്റ്റ് തിരഞ്ഞെടുക്കൂ"
 ],
 "preparation steps completed": [
  "तैयारी के चरण पूरे",
  "തയ്യാറെടുപ്പ് ഘട്ടങ്ങൾ പൂർത്തിയായി"
 ],
 "Checklist progress": [
  "चेकलिस्ट की प्रगति",
  "ചെക്ക്‌ലിസ്റ്റിന്റെ പുരോഗതി"
 ],
 "Continue with this service": [
  "इस सेवा के साथ आगे बढ़ें",
  "ഈ സേവനവുമായി തുടരൂ"
 ],
 "This checklist prepares your enquiry. It does not confirm a booking, inspection or pickup.": [
  "यह चेकलिस्ट पूछताछ की तैयारी है। बुकिंग, निरीक्षण या पिकअप की पुष्टि नहीं है।",
  "അന്വേഷണം തയ്യാറാക്കാനുള്ള ചെക്ക്‌ലിസ്റ്റാണിത്. ബുക്കിംഗ്, പരിശോധന, പിക്കപ്പ് എന്നിവ സ്ഥിരീകരിക്കുന്നില്ല."
 ],
 "List the materials and grades you know.": [
  "ज्ञात सामग्री और ग्रेड लिखें।",
  "അറിയാവുന്ന മെറ്റീരിയലുകളും ഗ്രേഡുകളും എഴുതൂ."
 ],
 "Estimate the quantity and choose the correct unit.": [
  "अनुमानित मात्रा और सही इकाई चुनें।",
  "ഏകദേശ അളവും ശരിയായ യൂണിറ്റും തിരഞ്ഞെടുക്കൂ."
 ],
 "Take an overall photo and a close-up of visible markings.": [
  "पूरा फोटो और दिखाई देने वाले निशानों का क्लोज-अप लें।",
  "മുഴുവൻ ചിത്രവും കാണുന്ന അടയാളങ്ങളുടെ അടുത്ത ചിത്രവും എടുക്കൂ."
 ],
 "Note the collection address and loading access.": [
  "पिकअप का पता और लोडिंग की पहुंच लिखें।",
  "ശേഖരണ വിലാസവും ലോഡിംഗിനുള്ള പ്രവേശനവും രേഖപ്പെടുത്തൂ."
 ],
 "Note the origin and destination with PIN codes.": [
  "आरंभ और गंतव्य स्थान पिन सहित लिखें।",
  "പുറപ്പെടുന്ന സ്ഥലവും ലക്ഷ്യസ്ഥാനവും പിൻ കോഡോടെ രേഖപ്പെടുത്തൂ."
 ],
 "List the cargo weight, dimensions and packaging.": [
  "माल का वजन, आकार और पैकिंग बताएं।",
  "ചരക്കിന്റെ ഭാരം, അളവുകൾ, പാക്കിംഗ് എന്നിവ അറിയിക്കൂ."
 ],
 "Describe loading, unloading and access requirements.": [
  "लोडिंग, अनलोडिंग और पहुंच की जरूरतें बताएं।",
  "ലോഡിംഗ്, അൺലോഡിംഗ്, പ്രവേശന ആവശ്യങ്ങൾ വിവരിക്കൂ."
 ],
 "Choose a preferred date and note any flexibility.": [
  "पसंदीदा तारीख और समय में लचीलापन बताएं।",
  "ഇഷ്ടപ്പെട്ട തീയതിയും മാറ്റാവുന്ന സമയവും അറിയിക്കൂ."
 ],
 "Choose buying, selling, renting or letting.": [
  "खरीदना, बेचना या किराए पर लेना/देना चुनें।",
  "വാങ്ങൽ, വിൽപ്പന, വാടകയ്ക്ക് എടുക്കൽ അല്ലെങ്കിൽ നൽകൽ തിരഞ്ഞെടുക്കൂ."
 ],
 "Note the location, area and correct area unit.": [
  "स्थान, क्षेत्रफल और सही इकाई लिखें।",
  "സ്ഥലം, വിസ്തീർണം, ശരിയായ യൂണിറ്റ് എന്നിവ രേഖപ്പെടുത്തൂ."
 ],
 "Prepare a budget or asking-price range.": [
  "बजट या मांगी गई कीमत की सीमा तैयार करें।",
  "ബജറ്റ് അല്ലെങ്കിൽ ആവശ്യപ്പെടുന്ന വിലയുടെ പരിധി തയ്യാറാക്കൂ."
 ],
 "List the questions and verification needs to discuss.": [
  "चर्चा के सवाल और जांच की जरूरतें लिखें।",
  "ചർച്ച ചെയ്യേണ്ട ചോദ്യങ്ങളും പരിശോധനാ ആവശ്യങ്ങളും എഴുതൂ."
 ]
};
const key=(text:string)=>text.replace(/\s+/g,' ').trim().toLowerCase();
const dictionary=new Map<string,[string,string]>();
function collect(en:unknown,hi:unknown,ml:unknown){
 if(typeof en==='string'&&typeof hi==='string'&&typeof ml==='string'){dictionary.set(key(en),[hi,ml]);return;}
 if(en&&hi&&ml&&typeof en==='object'&&typeof hi==='object'&&typeof ml==='object')for(const name of Object.keys(en))collect((en as Record<string,unknown>)[name],(hi as Record<string,unknown>)[name],(ml as Record<string,unknown>)[name]);
}
collect(requestCopy.en,requestCopy.hi,requestCopy.ml);collect(scrapCopy.en,scrapCopy.hi,scrapCopy.ml);
for(const [en,pair] of Object.entries(extra))dictionary.set(key(en),pair);
export function translateSiteText(text:string,language:SiteLanguage){if(language==='en')return text;const found=dictionary.get(key(text))?.[language==='hi'?0:1];return found?text.replace(/\S[\s\S]*\S|\S/,found):text;}
