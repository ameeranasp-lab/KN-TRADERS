import type { ScrapRate } from '@/data/scrapRates';
import type { ScrapLanguage } from '@/lib/scrapLanguages';
import { rateFreshness, rateEstimateExpiry } from '@/lib/rateFreshness';

const copy = {
 en: {grade:'Grade',unspecified:'Not recorded',updated:'Updated',undated:'No verified update date',expired:'This recorded rate is too old for a current estimate.',future:'The recorded date needs review.',unavailable:'A current estimate is unavailable.',until:'Calculator reference until',policy:'Without a source expiry, estimates use records less than 24 hours old. The final buying price depends on confirmed grade, weight and collection terms.'},
 hi: {grade:'ग्रेड',unspecified:'दर्ज नहीं है — टीम से पुष्टि करें',updated:'इस सामग्री का अपडेट',undated:'सत्यापित अपडेट तिथि नहीं है',expired:'इस दर्ज दर से मौजूदा अनुमान नहीं दिया जा सकता।',future:'दर्ज तिथि की जांच आवश्यक है।',unavailable:'मौजूदा अनुमान उपलब्ध नहीं है।',until:'कैलकुलेटर संदर्भ की समय सीमा',policy:'स्रोत की समाप्ति तिथि न होने पर अनुमान में केवल 24 घंटे से कम पुराने रिकॉर्ड इस्तेमाल होते हैं। यह कैलकुलेटर की सावधानी है; वास्तविक ग्रेड और भाव टीम तय करेगी।'},
 ml: {grade:'ഗ്രേഡ്',unspecified:'രേഖപ്പെടുത്തിയിട്ടില്ല — ടീമുമായി സ്ഥിരീകരിക്കുക',updated:'ഈ ഇനത്തിന്റെ പുതുക്കൽ',undated:'സ്ഥിരീകരിച്ച പുതുക്കൽ തീയതിയില്ല',expired:'ഈ പഴയ നിരക്കിൽ നിലവിലെ കണക്ക് നൽകാനാവില്ല.',future:'രേഖപ്പെടുത്തിയ തീയതി പരിശോധിക്കണം.',unavailable:'നിലവിലെ കണക്ക് ലഭ്യമല്ല.',until:'കാൽക്കുലേറ്റർ സൂചനയുടെ സമയപരിധി',policy:'സ്രോതസ്സിൽ കാലാവധി ഇല്ലെങ്കിൽ 24 മണിക്കൂറിൽ താഴെ പഴക്കമുള്ള രേഖകളാണ് കണക്കിൽ ഉപയോഗിക്കുക. ഇത് കാൽക്കുലേറ്ററിന്റെ മുൻകരുതലാണ്; യഥാർത്ഥ ഗ്രേഡും വിലയും ടീം സ്ഥിരീകരിക്കും.'},
};
export function RateFreshnessPolicy({language = 'en'}:{language?:ScrapLanguage}) {
 return <p lang={language} className="text-xs text-muted-foreground mt-3">{copy[language].policy}</p>;
}
export default function RateFreshnessDetails({rate,language = 'en',compact = false}:{rate:ScrapRate;language?:ScrapLanguage;compact?:boolean}) {
 const t=copy[language], status=rateFreshness(rate), expiry=rateEstimateExpiry(rate);
 const locale=language==='ml'?'ml-IN':language==='hi'?'hi-IN':'en-IN';
 const format=(date:string)=>new Date(date).toLocaleString(locale,{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST';
 return <div lang={language} className="text-xs text-muted-foreground space-y-1 mt-3">
  {!compact && <p>{t.grade}: {rate.grade || t.unspecified}</p>}
  <p>{rate.lastUpdated && Number.isFinite(Date.parse(rate.lastUpdated)) ? <>{t.updated}: <time dateTime={rate.lastUpdated}>{format(rate.lastUpdated)}</time></> : t.undated}</p>
  {status==='current' && expiry && (!compact || rate.validUntil) && <p>{t.until}: <time dateTime={expiry}>{format(expiry)}</time></p>}
  {status!=='current' && status!=='undated' && <p>{status==='expired'?t.expired:status==='future-dated'?t.future:t.unavailable}</p>}
 </div>;
}
