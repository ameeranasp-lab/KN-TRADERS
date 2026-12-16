import { lazy, Suspense } from 'react';
const PriceChat = lazy(() => import('./PriceChat'));
import { useFeature } from '../hooks/useSiteSettings';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Mic, FileSpreadsheet, Bot } from 'lucide-react';
import MaterialPhotoAssistant from './MaterialPhotoAssistant';
import EnquiryDraftAssistant from './business/EnquiryDraftAssistant';
import { Localized, useSiteLanguage } from '../lib/siteLanguage';
import type { RequestService } from '../lib/serviceRequests';
const tools=[{id:'price',title:'AI price assistant',description:'Ask about materials, published rates and estimates.',Icon:Bot},{id:'photo',title:'Photo identification',description:'Upload a photo. We’ll help identify it.',Icon:Camera},{id:'enquiry',title:'Voice or typed notes',description:'Talk or type, review the draft, then continue.',Icon:Mic},{id:'inventory',title:'Bulk inventory reader',description:'Upload a CSV or paste your material list.',Icon:FileSpreadsheet}] as const;
export default function HomeAiTools(){
 const [tool,setTool]=useState<'photo'|'enquiry'|'inventory'|'price'>('photo');
 const [service,setService]=useState<RequestService>('BULK');
 const priceEnabled=useFeature('priceChat');
 const {language}=useSiteLanguage();const navigate=useNavigate();
 function continueDraft(aiDraft:Record<string,string>){navigate(`/enquiry?service=${service}`,{state:{aiDraft}});}
 return <Localized><section id="ai-tools" className="container mx-auto px-5 md:px-8 py-8 md:py-12 scroll-mt-24" aria-labelledby="home-ai-title"><div className="mb-5"><p className="business-eyebrow">AI tools</p><h2 id="home-ai-title" className="text-2xl md:text-3xl font-semibold">Choose how you want to start.</h2></div><div role="group" aria-label="AI tools" className="grid gap-3 md:grid-cols-2 xl:grid-cols-4 mb-5">{tools.filter(item=>item.id!=='price'||priceEnabled).map(({id,title,description,Icon})=><button type="button" key={id} aria-pressed={tool===id} aria-controls="home-ai-panel" onClick={()=>{setTool(id);if(id==='inventory')setService('BULK');}} className={`min-h-28 rounded-xl border p-4 text-left flex gap-3 ${tool===id?'border-primary bg-accent':'bg-background hover:bg-accent/40'}`}><Icon className="h-6 w-6 text-primary shrink-0" aria-hidden/><span><strong className="block">{title}</strong><span className="block text-sm text-muted-foreground mt-1">{description}</span></span></button>)}</div><div id="home-ai-panel"><div hidden={tool!=='photo'}><MaterialPhotoAssistant/></div>{tool==='price'&&priceEnabled&&<Suspense fallback={null}><PriceChat embedded/></Suspense>}{(tool==='enquiry'||tool==='inventory')&&<div className="space-y-4"><label className="block text-sm font-medium">Choose a service<select className="block w-full sm:w-auto min-h-11 border rounded-lg bg-background p-2 mt-2" value={service} onChange={event=>setService(event.target.value as RequestService)}><option value="BULK">Scrap trading</option>{tool==='enquiry'&&<><option value="LOGISTICS">Logistics</option><option value="PROPERTY">Property</option></>}</select></label><EnquiryDraftAssistant key={`${tool}-${service}`} embedded initiallyOpen initialMode={tool} service={tool==='inventory'?'BULK':service} language={language} onApply={continueDraft}/></div>}</div></section></Localized>;
}
