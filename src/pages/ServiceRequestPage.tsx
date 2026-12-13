import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Mail, Phone } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import ServiceRequestForm from '@/components/business/ServiceRequestForm';
import { businessDetails } from '@/lib/businessDetails';
import { requestCopy } from '@/lib/requestCopy';
import { isRequestService, requestLanguagePreference, type RequestLanguage, type RequestService } from '@/lib/serviceRequests';

import './pickup-page.css';

export default function ServiceRequestPage({ initialService, initialDetails, catalogItems }: { initialService?: RequestService; initialDetails?: Record<string, string>; catalogItems?: { rateId: string; quantity: string }[] }) {
  const { search, state } = useLocation();
  const aiDraft = state && typeof state === 'object' && state.aiDraft && typeof state.aiDraft === 'object' ? Object.fromEntries(Object.entries(state.aiDraft).filter(([,value])=>typeof value==='string').map(([key,value])=>[key,String(value).slice(0,4000)])) : undefined;
  const params = new URLSearchParams(search);
  const requestedService = params.get('service');
  const requestedLanguage = params.get('language');
  const service = initialService || (isRequestService(requestedService) ? requestedService : 'CONTACT');
  // Snapshot the incoming preference so changing the form language never remounts its draft.
  const initialLanguage = useMemo(() => requestLanguagePreference(requestedLanguage), [requestedLanguage, service]);
  const [language, setLanguage] = useState<RequestLanguage>(initialLanguage);
  useEffect(() => setLanguage(initialLanguage), [initialLanguage]);
  const copy = requestCopy[language];
  const pickup = initialService === 'PICKUP';
  if (service === 'SCRAP_QUOTE') {
    return <Navigate to="/rates" replace />;
  }
  return <div className={`min-h-screen bg-background${pickup ? ' pickup-page' : ''}`} lang={language}>
    <header className="quiet-public-header border-b"><div className="container max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4"><Link to="/" aria-label={`KN TRADERS — ${copy.home}`}><BrandMark className="kn-brand-header" /></Link><Link to={pickup ? '/rates' : '/'} className="inline-flex items-center gap-2 text-sm min-h-11"><ArrowLeft aria-hidden size={17} />{pickup ? copy.backToRates : copy.home}</Link></div></header>
    <main className="container max-w-6xl mx-auto px-5 py-10 md:py-16 grid lg:grid-cols-[minmax(0,1fr)_18rem] gap-10 lg:gap-14 items-start">
      <ServiceRequestForm key={`${service}-${initialLanguage}`} service={service} initialDetails={initialDetails ?? aiDraft} catalogItems={catalogItems} allowServiceChange={!initialService} initialLanguage={initialLanguage} onLanguageChange={setLanguage} headingAs="h1" />
      <aside className="request-page-contact rounded-xl border bg-accent/20 p-6 space-y-6 min-w-0"><div><h2 className="font-semibold">KN TRADERS</h2>{pickup && <p className="mt-3 text-sm text-muted-foreground">{language === 'hi' ? 'भारत में कहीं से भी पिकअप अनुरोध भेजें। सामग्री और स्थान की समीक्षा के बाद हम निकटतम उपलब्ध टीम से समन्वय करेंगे। उपलब्धता की पुष्टि अलग से होगी।' : language === 'ml' ? 'ഇന്ത്യയിൽ എവിടെനിന്നും പിക്കപ്പ് അഭ്യർത്ഥിക്കാം. മെറ്റീരിയലും സ്ഥലവും പരിശോധിച്ച് ഏറ്റവും അടുത്ത ലഭ്യമായ ടീമുമായി ഏകോപിപ്പിക്കും. ലഭ്യത പ്രത്യേകം സ്ഥിരീകരിക്കും.' : 'Request a pickup anywhere in India. After reviewing your material and location, we coordinate with the nearest available team. Pickup availability and arrangements are confirmed separately.'}</p>}{!pickup && <p className="mt-3 text-sm text-muted-foreground">{copy.intro}</p>}</div><div className="space-y-4"><a href={`tel:${businessDetails.telephone}`} className="flex gap-3 items-start"><Phone aria-hidden className="h-5 w-5 shrink-0 text-primary" /><span><span className="block text-sm font-medium">{copy.call}</span><span className="text-sm">{businessDetails.phone}</span></span></a><a href={`mailto:${businessDetails.email}`} className="flex gap-3 items-start break-all"><Mail aria-hidden className="h-5 w-5 shrink-0 text-primary" /><span><span className="block text-sm font-medium">{copy.emailTeam}</span><span className="text-sm">{businessDetails.email}</span></span></a></div><div className="text-sm"><h3 className="font-medium mb-2">{copy.locationTitle}</h3><p className="text-muted-foreground">{businessDetails.location}</p></div><div className="text-sm"><h3 className="font-medium mb-2">{copy.businessHours}</h3><p className="text-muted-foreground">{businessDetails.hours.days === 'Everyday' ? copy.everyday : businessDetails.hours.days}<br />{businessDetails.hours.time}</p></div><Link to="/privacy" className="block text-sm underline underline-offset-4">{copy.privacy}</Link></aside>
    </main>
    <div className="container max-w-6xl mx-auto px-5 pb-10"><Link className="text-sm underline underline-offset-4" to={`/track-request?method=code&language=${language}`}>{copy.trackingOtp.title}</Link></div>
  </div>;
}

