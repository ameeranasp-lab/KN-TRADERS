import { Localized } from '../../lib/siteLanguage';
import { useScrapExperience } from './ScrapExperience';
const content = {
  en: {title:'Clear answers before you sell', intro:'Discuss the terms with our Pattambi team before arranging a collection.', questions:[
    ['Is the calculator a guaranteed payout?','It is an indicative estimate from the displayed rates. Material grade, actual quantity and collection requirements affect the final buying price. Confirm the price with our team before handing over material.'],
    ['How are grade and weight agreed?','Ask which grading and weighing method will be used, how the result will be recorded, and whether any deductions apply. Resolve differences with the team before agreeing the final value.'],
    ['When and how will I be paid?','Agree the payment method, timing and recipient details directly with KN TRADERS before handing over material. An online estimate does not promise an advance payment or instant settlement.'],
    ['Can you collect from any PIN in India?','We accept nationwide enquiries from Pattambi. Collection is assessed for each lot based on material, volume, location, access and transport arrangements. A valid PIN alone does not confirm pickup.'],
    ['How do I request pickup?','Select Request pickup from your estimate, add your collection details and submit the form. Our team will review the request and confirm availability separately.']
  ]},
  hi: {title:'बेचने से पहले स्पष्ट जानकारी', intro:'संग्रह तय करने से पहले पट्टांबी टीम से शर्तें समझें।',questions:[
    ['क्या कैलकुलेटर की रकम पक्की है?','यह दिखाई गई दरों का सांकेतिक अनुमान है। अंतिम भाव सामग्री की गुणवत्ता, वास्तविक मात्रा और संग्रह की जरूरतों पर निर्भर है। आगे बढ़ने से पहले टीम से पुष्टि करें।'],
    ['गुणवत्ता और वजन कैसे तय होंगे?','ग्रेडिंग और तौल का तरीका, उसका रिकॉर्ड और किसी कटौती के बारे में पूछें। अंतिम मूल्य तय करने से पहले टीम से अंतर स्पष्ट करें।'],
    ['भुगतान कब और कैसे होगा?','सामग्री सौंपने से पहले KN TRADERS से भुगतान का तरीका, समय और प्राप्तकर्ता विवरण तय करें। ऑनलाइन अनुमान अग्रिम या तुरंत भुगतान का वादा नहीं है।'],
    ['क्या भारत के हर पिन से पिकअप होता है?','पट्टांबी से भारत भर की पूछताछ स्वीकार है। सामग्री, मात्रा, स्थान, पहुंच और परिवहन के आधार पर हर लॉट की जांच होती है। सही पिन पिकअप की पुष्टि नहीं करता।'],
    ['पिकअप का अनुरोध कैसे करें?','अपने अनुमान से पिकअप का अनुरोध खोलें, संग्रह की जानकारी भरें और फ़ॉर्म जमा करें। हमारी टीम अनुरोध की समीक्षा करके उपलब्धता की अलग से पुष्टि करेगी।']
  ]},
  ml: {title:'വിൽക്കുന്നതിന് മുമ്പ് വ്യക്തമായ ഉത്തരങ്ങൾ',intro:'ശേഖരണം ക്രമീകരിക്കുന്നതിന് മുമ്പ് പട്ടാമ്പി ടീമുമായി വ്യവസ്ഥകൾ ചർച്ച ചെയ്യുക.',questions:[
    ['കാൽക്കുലേറ്ററിലെ തുക ഉറപ്പാണോ?','കാണിച്ച നിരക്കുകളിൽ നിന്നുള്ള സൂചനാ കണക്കാണ്. ഗ്രേഡ്, യഥാർത്ഥ അളവ്, ശേഖരണ ആവശ്യങ്ങൾ എന്നിവ അനുസരിച്ചാണ് അന്തിമ വില. മുന്നോട്ട് പോകുന്നതിന് മുമ്പ് ടീം സ്ഥിരീകരിക്കണം.'],
    ['ഗ്രേഡും ഭാരവും എങ്ങനെ ഉറപ്പാക്കും?','ഗ്രേഡിംഗ്, തൂക്കം പരിശോധിക്കുന്ന രീതി, രേഖപ്പെടുത്തൽ, എന്തെങ്കിലും കുറവുകൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കുക. അന്തിമ വില സമ്മതിക്കുന്നതിന് മുമ്പ് സംശയങ്ങൾ പരിഹരിക്കുക.'],
    ['പണം എപ്പോൾ, എങ്ങനെ ലഭിക്കും?','മെറ്റീരിയൽ കൈമാറുന്നതിന് മുമ്പ് KN TRADERS മായി പേയ്മെന്റ് രീതി, സമയം, സ്വീകരിക്കുന്ന വ്യക്തിയുടെ വിവരങ്ങൾ എന്നിവ സമ്മതിക്കുക. ഓൺലൈൻ കണക്ക് മുൻകൂർ അല്ലെങ്കിൽ തൽക്ഷണ പണമടയ്ക്കൽ ഉറപ്പല്ല.'],
    ['ഇന്ത്യയിലെ എല്ലാ പിൻ കോഡിലും ശേഖരണമുണ്ടോ?','പട്ടാമ്പിയിൽ നിന്ന് ഇന്ത്യയിലുടനീളം അന്വേഷണങ്ങൾ സ്വീകരിക്കുന്നു. മെറ്റീരിയൽ, അളവ്, സ്ഥലം, പ്രവേശന സൗകര്യം, ഗതാഗതം എന്നിവ പരിഗണിക്കും. സാധുവായ പിൻ മാത്രം ശേഖരണം ഉറപ്പാക്കുന്നില്ല.'],
    ['ശേഖരണം എങ്ങനെ അഭ്യർത്ഥിക്കാം?','നിങ്ങളുടെ കണക്കിൽ നിന്ന് ശേഖരണത്തിനുള്ള ഫോം തുറക്കുക. ശേഖരണ വിവരങ്ങൾ ചേർത്ത് ഫോം സമർപ്പിക്കുക. ഞങ്ങളുടെ ടീം അപേക്ഷ പരിശോധിച്ച് ലഭ്യത പ്രത്യേകം സ്ഥിരീകരിക്കും.']
  ]}
};
export default function SellerFaq() {
  const {language}=useScrapExperience();
  const copy=content[language];
  return <Localized>{<section lang={language} className="py-10 md:py-16 bg-accent/20" aria-labelledby="seller-faq-title"><div className="container mx-auto px-4 max-w-4xl">
    <h2 id="seller-faq-title" className="text-2xl md:text-3xl font-bold mb-3">{copy.title}</h2>
    <p className="text-sm text-muted-foreground mb-6">{copy.intro}</p>
    <div className="divide-y divide-border">{copy.questions.map(([question,answer])=><details key={question} className="py-4"><summary className="cursor-pointer min-h-11 font-semibold text-sm md:text-base flex items-center">{question}</summary><p className="text-sm leading-relaxed text-muted-foreground mt-3">{answer}</p></details>)}</div>
  </div></section>}</Localized>;
}

