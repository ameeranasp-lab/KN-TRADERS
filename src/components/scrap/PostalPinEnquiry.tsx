import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { scrapCopy, type ScrapLanguage } from '@/lib/scrapLanguages';
import { lookupPostalPin, validPinFormat, type PostalPinResult } from '@/lib/postalPin';

const copy={
 en:{checking:'Checking postal records…',verified:'Postal PIN found.',notFound:'This PIN was not found in the postal directory. Check the number or request a manual review.',unavailable:'We could not verify this PIN right now. Our team can review the location manually.',scope:'Postal verification identifies a location. It does not confirm pickup coverage, transport availability or a booking.',manual:'Request location review',continue:'Prepare a scrap enquiry',source:'Postal data source'},
 hi:{checking:'डाक रिकॉर्ड की जांच हो रही है…',verified:'डाक पिन मिल गया।',notFound:'यह पिन डाक निर्देशिका में नहीं मिला। संख्या जांचें या टीम से स्थान की जांच करवाएं।',unavailable:'अभी इस पिन की पुष्टि नहीं हो सकी। टीम स्थान की जांच कर सकती है।',scope:'डाक पिन की पुष्टि से केवल स्थान पहचाना जाता है। इससे पिकअप, परिवहन या बुकिंग की पुष्टि नहीं होती।',manual:'स्थान की जांच का अनुरोध करें',continue:'कबाड़ की पूछताछ तैयार करें',source:'डाक डेटा का स्रोत'},
 ml:{checking:'തപാൽ രേഖകൾ പരിശോധിക്കുന്നു…',verified:'തപാൽ പിൻ കണ്ടെത്തി.',notFound:'ഈ പിൻ തപാൽ ഡയറക്ടറിയിൽ കണ്ടെത്തിയില്ല. നമ്പർ പരിശോധിക്കുക അല്ലെങ്കിൽ ടീമിന്റെ പരിശോധന ആവശ്യപ്പെടുക.',unavailable:'ഇപ്പോൾ ഈ പിൻ സ്ഥിരീകരിക്കാനായില്ല. ടീം സ്ഥലം നേരിട്ട് പരിശോധിക്കാം.',scope:'തപാൽ പിൻ സ്ഥിരീകരിക്കുന്നത് സ്ഥലം തിരിച്ചറിയാൻ മാത്രമാണ്. ഇത് ശേഖരണം, ഗതാഗത ലഭ്യത, ബുക്കിംഗ് എന്നിവ സ്ഥിരീകരിക്കുന്നില്ല.',manual:'സ്ഥലം പരിശോധിക്കാൻ ആവശ്യപ്പെടുക',continue:'സ്ക്രാപ്പ് അന്വേഷണം തയ്യാറാക്കുക',source:'തപാൽ വിവരങ്ങളുടെ ഉറവിടം'},
};
export default function PostalPinEnquiry({language='en'}:{language?:ScrapLanguage}) {
 const t=scrapCopy[language],p=copy[language],id=useId();
 const [pin,setPin]=useState(''),[busy,setBusy]=useState(false),[result,setResult]=useState<PostalPinResult|null>(null);
 const version=useRef(0),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;version.current++;};},[]);
 async function submit(event:FormEvent) {
  event.preventDefault();
  const requested=pin.trim(),request=++version.current;
  setResult(null);
  if(!validPinFormat(requested)){setBusy(false);setResult({status:'invalid-format',pin:requested});return;}
  setBusy(true);
  const value=await lookupPostalPin(requested);
  if(mounted.current && version.current===request){setResult(value);setBusy(false);}
 }
 const invalid=result?.status==='invalid-format';
 return <section id="pickup-enquiry" lang={language} className="py-8 md:py-12 scroll-mt-4"><div className="container mx-auto px-4 max-w-3xl space-y-4"><h2 className="text-xl md:text-2xl font-bold">{t.pinTitle}</h2>
  <p className="text-sm text-muted-foreground">{t.heroCoverage}</p><p id={`${id}-scope`} className="text-xs text-muted-foreground">{p.scope}</p>
  <form onSubmit={event=>void submit(event)} className="flex flex-col sm:flex-row gap-3 items-end" noValidate aria-busy={busy}>
   <div className="w-full"><label htmlFor={id} className="text-sm">{t.pin}</label><Input id={id} inputMode="numeric" autoComplete="postal-code" maxLength={6} className="h-11 mt-2" value={pin} onChange={event=>{version.current++;setPin(event.target.value);setResult(null);setBusy(false);}} aria-invalid={invalid} aria-describedby={invalid?`${id}-error`:`${id}-scope`} /></div><Button type="submit" disabled={busy} className="min-h-11 w-full sm:w-auto whitespace-normal">{busy?p.checking:t.pinCheck}</Button>
  </form>
  {invalid&&<p id={`${id}-error`} role="alert" className="text-sm text-destructive">{t.pinError}</p>}
  {result&&result.status!=='invalid-format'&&<div role="status" className="space-y-3"><p className="text-sm leading-relaxed">{result.status==='verified'?p.verified:result.status==='not-found'?p.notFound:p.unavailable}</p>
   {result.status==='verified'&&<><p className="text-sm">{[...new Set(result.postOffices.map(office=>`${office.district}, ${office.state}`))].join(' · ')}</p><a href={result.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs underline">{p.source}</a></>}
   <Button asChild variant="outline" className="min-h-11 whitespace-normal"><Link to={`/booking?pin=${encodeURIComponent(result.pin)}&locationReview=${result.status==='verified'?'required':'manual'}`}>{result.status==='verified'?p.continue:p.manual}</Link></Button>
  </div>}
 </div></section>;
}
