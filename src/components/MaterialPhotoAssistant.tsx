import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Truck } from 'lucide-react';
import { photoWhatsAppMessage } from '../lib/photoRateMatches';
import PhotoResultPrices from './PhotoResultPrices';
import PhotoUpload, { type AnalyzedItem, type PhotoAnalysis } from './PhotoUpload';
import { useFeature } from '../hooks/useSiteSettings';
import { Localized } from '../lib/siteLanguage';

export default function MaterialPhotoAssistant(_props: {initiallyOpen?:boolean} = {}) {
 const id=useId();
 const enabled=useFeature('photoUpload');
 const [photos,setPhotos]=useState<string[]>([]),[context,setContext]=useState('');
 const [analysis,setAnalysis]=useState<PhotoAnalysis|null>(null);
 const [selected,setSelected]=useState<AnalyzedItem[]>([]);
 const [review,setReview]=useState('');
 const changePhotos=(urls:string[])=>{setPhotos(urls);setAnalysis(null);setSelected([]);setReview('');};
 const choose=(items:AnalyzedItem[])=>{setSelected(items);setReview(items.map(item=>`${item.material}: ${item.description}`).join('\n').slice(0,800));};
 return <Localized><section id="photo-assistant" className="rounded-xl border border-primary/25 bg-background p-4 md:p-6 space-y-4" aria-labelledby={`${id}-heading`}>
  <h2 id={`${id}-heading`} className="text-xl font-semibold flex items-center gap-2"><Camera className="h-5 w-5 text-primary" aria-hidden="true" />Identify your scrap with AI</h2>
  <p className="text-sm text-muted-foreground">Upload a clear material photo. AI analysis starts automatically; review the suggestions before continuing.</p>
  {!enabled ? <p className="text-sm">Photo assistance is currently unavailable. <Link to="/booking" className="underline">Ask our team to identify your material</Link>.</p> : <>
    <p className="text-xs text-muted-foreground">Uploading sends your photo to our AI provider for preliminary identification. <Link to="/privacy" className="underline">Privacy information</Link></p>
    <PhotoUpload photos={photos} onPhotosChange={changePhotos} context={context} onAnalysisComplete={value=>{setAnalysis(value);setSelected([]);setReview('');}} onAddItemsToBooking={choose} maxPhotos={3} />
    <details className="text-sm"><summary className="cursor-pointer min-h-11 py-3">Add notes (optional)</summary><label className="sr-only" htmlFor={`${id}-context`}>Add notes (optional)</label><textarea id={`${id}-context`} maxLength={1500} className="w-full rounded-lg border bg-background p-3 min-h-24" placeholder="Where it came from, markings or condition…" value={context} onChange={e=>setContext(e.target.value)} /></details>
    {analysis && <PhotoResultPrices items={analysis.items} />}
    {analysis?.questions?.length ? <div className="rounded-lg border p-4"><h3 className="font-semibold">Details that would help</h3><ul className="list-disc pl-5 space-y-2 text-sm">{analysis.questions.map((question,index)=><li key={index}>{question}</li>)}</ul></div> : null}
    {analysis?.additionalPhotos?.length ? <div><h3 className="font-semibold">Useful additional photos</h3><ul className="list-disc pl-5 text-sm">{analysis.additionalPhotos.map((text,index)=><li key={index}>{text}</li>)}</ul></div> : null}
    {selected.length>0 && photos.length>0 && <div className="rounded-lg border p-4 space-y-3"><label className="block text-sm font-semibold" htmlFor={`${id}-review`}>Review your material details</label><textarea id={`${id}-review`} className="w-full rounded-lg border bg-background p-3 min-h-28" maxLength={1000} value={review} onChange={e=>setReview(e.target.value)} />{review.trim() && <Link className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-primary-foreground" to="/booking" state={{quoteMaterial:`AI-assisted preliminary description — human review required:\n${review}`.slice(0,1000)}}><Truck size={18} aria-hidden="true" />Continue to pickup request</Link>}</div>}
    <details className="text-xs text-muted-foreground"><summary className="cursor-pointer min-h-11 py-3">Photo tips &amp; privacy</summary><p>Use an overall view, a close-up or a readable equipment label. Avoid faces and private documents. Do not dismantle or test unknown materials. AI cannot confirm purity, grade, weight or final price. Removing a preview does not delete an uploaded private file. Each analysis uses provider credits.</p><Link to="/identify-scrap" className="underline">How AI photo identification works</Link></details>
  </>}
  {!analysis && <a className="inline-flex min-h-11 items-center rounded-full bg-[#096638] px-4 py-2 text-sm font-semibold text-white" target="_blank" rel="noopener noreferrer" href={photoWhatsAppMessage([])}>Need help identifying it? Message us on WhatsApp</a>}
 </section></Localized>;
}
