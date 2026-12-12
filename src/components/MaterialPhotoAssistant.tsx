import { lazy, Suspense, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Truck } from 'lucide-react';
import { photoWhatsAppMessage } from '../lib/photoRateMatches';
import PhotoResultPrices from './PhotoResultPrices';
import { Button } from './ui/button';
import type { AnalyzedItem, PhotoAnalysis } from './PhotoUpload';
import { useFeature } from '../hooks/useSiteSettings';
const PhotoUpload = lazy(() => import('./PhotoUpload'));

export default function MaterialPhotoAssistant({initiallyOpen=false}:{initiallyOpen?:boolean} = {}) {
 const id=useId();
 const enabled=useFeature('photoUpload');
 const [open,setOpen]=useState(initiallyOpen),[consent,setConsent]=useState(false);
 const [photos,setPhotos]=useState<string[]>([]),[context,setContext]=useState('');
 const [analysis,setAnalysis]=useState<PhotoAnalysis|null>(null);
 const [selected,setSelected]=useState<AnalyzedItem[]>([]);
 const [review,setReview]=useState('');
 const changePhotos=(urls:string[])=>{setPhotos(urls);setAnalysis(null);setSelected([]);setReview('');};
 const choose=(items:AnalyzedItem[])=>{setSelected(items);setReview(items.map(item=>`Possible ${item.material} (${item.confidence} confidence): ${item.description}`).join('\n').slice(0,800));};
 return <section id="photo-assistant" className="my-6 rounded-xl border-2 border-primary/30 bg-accent/20 p-5 md:p-7 space-y-4" aria-labelledby={`${id}-heading`}>
  <h2 id={`${id}-heading`} className="text-xl font-semibold flex items-center gap-2"><Camera className="h-5 w-5 text-primary" aria-hidden="true" />Identify your scrap with AI</h2>
  <p className="text-sm text-muted-foreground">Upload a clear photo for preliminary AI suggestions, visible condition details and questions that help prepare your enquiry.</p>
  {!enabled ? <p className="text-sm">Photo assistance is currently unavailable. <Link to="/booking" className="underline">Ask our team to identify your material</Link>.</p> : <>
   <Button variant="default" aria-expanded={open} aria-controls={`${id}-panel`} onClick={()=>setOpen(value=>!value)}>{open?'Close photo assistance':'Identify material from a photo'}</Button>
   {open && <div id={`${id}-panel`} className="space-y-4">
    <p className="text-sm">Use an overall view, a close-up and any readable equipment label. Avoid faces, addresses and documents. Do not dismantle, burn, cut or test unknown material for the photo.</p>
    <label className="block text-sm font-medium" htmlFor={`${id}-context`}>What do you already know? <span className="font-normal">(optional)</span></label>
    <textarea id={`${id}-context`} maxLength={1500} className="w-full rounded-lg border bg-background p-3 min-h-24" placeholder="Where it came from, visible markings, condition, or answers to the AI questions…" value={context} onChange={e=>setContext(e.target.value)} />
    <label className="flex items-start gap-3 text-sm"><input className="mt-1 h-4 w-4" type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} /><span>I agree to upload my photos for material assessment. Clicking Analyze with AI sends the selected photo and my notes to the configured AI provider. Suggestions require human confirmation.</span></label>
    {consent && <Suspense fallback={<p role="status">Loading photo controls…</p>}><PhotoUpload photos={photos} onPhotosChange={changePhotos} context={context} onAnalysisComplete={value=>{setAnalysis(value);setSelected([]);setReview('');}} onAddItemsToBooking={choose} maxPhotos={3} /></Suspense>}
    {analysis && <PhotoResultPrices items={analysis.items} />}
    {analysis?.questions?.length ? <div className="rounded-lg border p-4"><h3 className="font-semibold">Details that would help</h3><ul className="list-disc pl-5 space-y-2 text-sm">{analysis.questions.map((question,index)=><li key={index}>{question}</li>)}</ul><p className="mt-3 text-xs text-muted-foreground">Add your answers above and analyse the photo again if useful. Each analysis uses AI credits.</p></div> : null}
    {analysis?.additionalPhotos?.length ? <div><h3 className="font-semibold">Useful additional photos</h3><ul className="list-disc pl-5 text-sm">{analysis.additionalPhotos.map((text,index)=><li key={index}>{text}</li>)}</ul></div> : null}
    {selected.length>0 && photos.length>0 && <div className="rounded-lg border p-4 space-y-3"><label className="block text-sm font-semibold" htmlFor={`${id}-review`}>Review your material details</label><textarea id={`${id}-review`} className="w-full rounded-lg border bg-background p-3 min-h-28" maxLength={1000} value={review} onChange={e=>setReview(e.target.value)} /><p className="text-xs text-muted-foreground">Edit anything that looks incorrect. The next step asks for your quantity, location and timing. Photos are not automatically attached to the pickup request; add relevant images in its secure attachment step.</p>{review.trim() && <Link className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-primary-foreground" to="/booking" state={{quoteMaterial:`AI-assisted preliminary description — human review required:\n${review}`.slice(0,1000)}}><Truck size={18} aria-hidden="true" />Continue to pickup request</Link>}</div>}
    <p className="text-xs text-muted-foreground">A photo cannot confirm purity, exact grade, weight, value, legal handling requirements or acceptance. There may be multiple materials or no identifiable scrap. Contact the team when uncertain. Removing a preview does not itself delete an already uploaded private file.</p>
   </div>}
  </>}
  {!analysis && <a className="inline-flex min-h-11 items-center rounded-full bg-[#128c4a] px-4 py-2 text-sm font-semibold text-white" target="_blank" rel="noopener noreferrer" href={photoWhatsAppMessage([])}>Need help identifying it? Message us on WhatsApp</a>}
  <p className="text-sm"><Link to="/identify-scrap" className="underline underline-offset-4">How AI photo identification works</Link></p>
  <p className="text-sm"><Link to="/booking" className="underline underline-offset-4">Prefer human help? Send a material enquiry</Link>.</p>
 </section>;
}
