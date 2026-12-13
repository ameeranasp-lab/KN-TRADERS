import { Localized } from '../../lib/siteLanguage';
import EnquirySubmission from './EnquirySubmission';
import { LogisticsRouteChecker, LogisticsFreightEstimator } from './LogisticsRouteTools';
import LogisticsEvidence from './LogisticsEvidence';
import { useLogisticsCapabilities, type LogisticsDataState } from '@/hooks/useLogisticsCapabilities';
import { onlineEnquiriesEnabled } from '@/lib/onlineEnquiries';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowLeftRight, Boxes, Building2, HelpCircle, Home as HomeIcon, Check, ClipboardList, MapPin, MessageCircle, Package, Phone, Route, ShieldCheck, Truck } from 'lucide-react';
import { useFeature } from '@/hooks/useSiteSettings';
import { useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { EnquiryChoices as ChoiceGroup, EnquiryReceipt, type PreparedEnquiry } from './EnquiryAssistance';

const container = 'container mx-auto px-5 md:px-8';
const steps = ['Your route', 'Your cargo', 'Contact & review'];
const initial = { origin: '', destination: '', originPin: '', destinationPin: '', date: '', flexibility: 'Flexible', cargo: '', weight: '', unit: 'kg', dimensions: '', packages: '', loading: 'Please discuss with me', unloading: 'Please discuss with me', name: '', phone: '', email: '', company: '', notes: '', category: '', packaging: 'Help me decide', vehicle: 'Help me choose', loadPreference:'Help me decide', frequency: 'One-time requirement', access: 'Please discuss with me', handling: '' };
type RequestDetails = typeof initial;
export function logisticsMessage(d: RequestDetails) {
  return ['Hello KN TRADERS, I would like to discuss a transport request.', '', `FROM: ${d.origin}`, ...(d.originPin ? [`Origin PIN: ${d.originPin}`] : []), `TO: ${d.destination}`, ...(d.destinationPin ? [`Destination PIN: ${d.destinationPin}`] : []), `Preferred date: ${d.date || 'To discuss'} (${d.flexibility})`, '', `Goods: ${d.cargo}`, `Cargo category: ${d.category || 'Other / to discuss'}`, `Packaging: ${d.packaging}`, `Vehicle preference: ${d.vehicle}`, `Frequency: ${d.frequency}`, `Site access: ${d.access}`, `Handling flags: ${d.handling || 'None specified'}`, `Approximate weight: ${d.weight ? `${d.weight} ${d.unit}` : 'To confirm'}`, `Dimensions (cm): ${d.dimensions || 'To confirm'}`, `Packages / units: ${d.packages || 'To confirm'}`, `Loading: ${d.loading}`, `Unloading: ${d.unloading}`, '', `Name: ${d.name}`, `Phone: ${d.phone}`, ...(d.email ? [`Email: ${d.email}`] : []), ...(d.company ? [`Business: ${d.company}`] : []), ...(d.notes ? [`Notes: ${d.notes}`] : []), '', 'This is an enquiry. Please confirm serviceability, vehicle arrangements, charges and booking terms with me.'].join('\n');
}

const locationSuggestions = ['Pattambi, Kerala','Palakkad, Kerala','Kochi, Kerala','Kozhikode, Kerala','Thrissur, Kerala','Thiruvananthapuram, Kerala','Coimbatore, Tamil Nadu','Chennai, Tamil Nadu','Bengaluru, Karnataka','Mangaluru, Karnataka','Hyderabad, Telangana','Mumbai, Maharashtra','Pune, Maharashtra','Ahmedabad, Gujarat','Delhi','Jaipur, Rajasthan','Kolkata, West Bengal','Lucknow, Uttar Pradesh','Bhubaneswar, Odisha','Guwahati, Assam'];
const cargoCategories = [
 {name:'Metal & industrial', icon:Boxes, hint:'Material, grade, loose or bundled, and approximate quantity.'},
 {name:'Machinery & equipment', icon:Truck, hint:'Machine type, weight, largest dimensions and lifting points.'},
 {name:'Building materials', icon:Building2, hint:'Material, package count, dimensions and loading arrangements.'},
 {name:'Packaged goods', icon:Package, hint:'Contents, number of cartons or pallets, weight and stacking needs.'},
 {name:'Household goods', icon:HomeIcon, hint:'Item list, fragile pieces, floor level and access at both ends.'},
 {name:'Other / not sure', icon:HelpCircle, hint:'Describe the goods in your own words. Our team can help with the details.'},
];

function JourneyGraphic() {
  const cinematic = useFeature('cinematicAnimations');
  const reduced = useReducedMotion();
  return <Localized>{<div className="logistics-journey rounded-lg border border-primary/20 bg-accent/40 p-6 md:p-10 overflow-hidden" aria-label="Illustration of a transport journey from collection to delivery">
    <div className="flex justify-between items-center text-xs font-semibold text-accent-foreground"><span>THE JOURNEY</span><Route className="h-5 w-5" /></div>
    <svg viewBox="0 0 560 190" role="img" aria-label="Collection, route planning and delivery" className="w-full my-5 text-primary">
      <path d="M40 130 C130 130 110 50 230 50 S370 130 510 65" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="18" />
      <path className={cinematic && !reduced ? 'logistics-route-line' : undefined} d="M40 130 C130 130 110 50 230 50 S370 130 510 65" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="8 10" />
      {[{x:40,y:130,n:'01'},{x:265,y:55,n:'02'},{x:510,y:65,n:'03'}].map(p=><g key={p.n}><circle cx={p.x} cy={p.y} r="22" fill="hsl(var(--background))" stroke="currentColor" strokeWidth="2"/><text x={p.x} y={p.y+5} textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700">{p.n}</text></g>)}
    </svg>
    <div className="grid grid-cols-3 gap-4 text-sm"><div><p className="font-semibold">Collection</p><p className="text-xs text-muted-foreground mt-1">Location & access</p></div><div><p className="font-semibold">Planning</p><p className="text-xs text-muted-foreground mt-1">Cargo & handling</p></div><div><p className="font-semibold">Delivery</p><p className="text-xs text-muted-foreground mt-1">Destination & timing</p></div></div>
    <p className="text-xs text-muted-foreground mt-6">Journey illustration. Route and availability are confirmed with our team.</p>
  </div>}</Localized>;
}

function LogisticsRequest({source}:{source:LogisticsDataState}) {
  const [step, setStep] = useState(0);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (step > 0) stepHeading.current?.focus({ preventScroll: true }); }, [step]);
  const [details, setDetails] = useState(initial);
  const [acknowledged, setAcknowledged] = useState(false);
  const [receipt, setReceipt] = useState<PreparedEnquiry | null>(null);
  useEffect(() => setReceipt(null), [details]);
  const update = (field: keyof RequestDetails, value: string) => setDetails(d => ({ ...d, [field]: value }));
  const field = (key: keyof RequestDetails, label: string, options: {required?: boolean; type?: string; placeholder?: string} = {}) => {
    const address = key === 'origin' || key === 'destination';
    const postal = key === 'originPin' || key === 'destinationPin';
    const hintId = `logistics-${key}-hint`;
    return <Localized>{<div className="space-y-2 min-w-0"><Label htmlFor={`logistics-${key}`}>{label}{options.required ? ' *' : ''}</Label><Input id={`logistics-${key}`} name={key} value={details[key]} onChange={e=>update(key,e.target.value)} required={options.required} type={options.type || 'text'} placeholder={options.placeholder} maxLength={postal?6:address?300:120} inputMode={postal?'numeric':undefined} pattern={postal?'[1-9][0-9]{5}':undefined} title={postal?'Enter a six-digit Indian PIN code starting with 1–9':undefined} min={options.type==='number'?'0.01':undefined} step={options.type==='number'?'any':undefined}
      list={address?'logistics-locations':undefined} aria-describedby={address?hintId:undefined} autoComplete={({name:'name',phone:'tel',email:'email',company:'organization'} as Record<string,string>)[key] || 'off'} />
      {address&&<p id={hintId} className="text-xs text-muted-foreground">Start with a city, then add the address and PIN. Any Indian location can be entered; suggestions are not a coverage check.</p>}
    </div>}</Localized>;
  };
  const select = (key: keyof RequestDetails, label: string, values: string[]) => <Localized>{<div className="space-y-2"><Label htmlFor={`logistics-${key}`}>{label}</Label><select id={`logistics-${key}`} value={details[key]} onChange={e=>update(key,e.target.value)} className="logistics-select">{values.map(v=><option key={v}>{v}</option>)}</select></div>}</Localized>;
  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < 2) { setStep(s=>s+1); return; }
    if (!acknowledged) return;
    const message = logisticsMessage(details);
    setReceipt({service:'Logistics',message,preparedAt:new Date().toLocaleString('en-IN')});
    window.open(`https://wa.me/919497871067?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }
  return <Localized>{<section id="contact" className="bg-accent/40 border-y border-border scroll-mt-24"><div className={container}>
    <div className="max-w-2xl mb-8"><p className="text-sm font-semibold text-accent-foreground mb-3">PLAN YOUR TRANSPORT</p><h2 className="text-3xl md:text-4xl font-bold mb-4">Every move starts with the details.</h2><p className="text-muted-foreground">Build your transport enquiry, review it, then send it to our team on WhatsApp. Availability and commercial terms are discussed directly.</p></div>
    <datalist id="logistics-locations">{locationSuggestions.map(location=><option key={location} value={location}/>)}</datalist>
    <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8 items-start">
      <div className="rounded-lg border border-border bg-card shadow-card p-5 md:p-8 min-w-0">
        <ol className="grid grid-cols-3 gap-2 border-b border-border pb-6 mb-6" aria-label="Request progress">{steps.map((s,i)=><li key={s} aria-current={step===i?'step':undefined} className={`text-xs sm:text-sm ${step===i?'text-accent-foreground font-semibold':'text-muted-foreground'}`}><span className={`inline-flex w-7 h-7 rounded-full items-center justify-center mr-2 mb-2 ${i<=step?'bg-primary text-primary-foreground':'bg-secondary'}`}>{i<step?<Check className="h-4 w-4"/>:i+1}</span><span className="block sm:inline">{s}</span></li>)}</ol>
        <form onSubmit={next} key={step}>
          <h3 ref={stepHeading} className="font-semibold text-xl mb-6 focus:outline-none" tabIndex={-1}>{steps[step]}</h3>
          {step===0 && <div className="grid sm:grid-cols-2 gap-5">
            {source.data?.lanes.length?<div className="sm:col-span-2"><LogisticsRouteChecker source={source} originPin={details.originPin} destinationPin={details.destinationPin} onChange={update}/></div>:<>{field('originPin','Origin PIN code',{required:true})}{field('destinationPin','Destination PIN code',{required:true})}<p className="sm:col-span-2 text-sm text-muted-foreground">All-India logistics. Share exact addresses and PINs for our team to assess vehicle arrangements; no automated availability or tariff is published.</p></>}
            {field('origin','Collection address, city & PIN',{required:true,placeholder:'Street, city, state, PIN'})}{field('destination','Delivery address, city & PIN',{required:true,placeholder:'Street, city, state, PIN'})}
            <div className="sm:col-span-2 flex flex-wrap justify-between gap-3 items-center"><p className="text-xs text-muted-foreground">From your collection point to your delivery point.</p><Button type="button" variant="outline" size="sm" disabled={!details.origin && !details.destination} onClick={()=>setDetails(d=>({...d,origin:d.destination,destination:d.origin,originPin:d.destinationPin,destinationPin:d.originPin}))}><ArrowLeftRight className="h-4 w-4"/>Swap locations</Button></div>
            {field('date','Preferred collection date',{type:'date'})}{select('flexibility','Timing',['Flexible','Preferred date','Please call to arrange'])}
            <div className="sm:col-span-2"><ChoiceGroup label="How often do you need transport?" values={['One-time requirement','Recurring requirement','Still planning']} value={details.frequency} onChange={v=>update('frequency',v)}/></div>
            <p className="sm:col-span-2 text-sm text-muted-foreground">Share both locations to help us review the journey. Entering a location does not confirm coverage.</p>
          </div>}
          {step===1 && <div className="grid sm:grid-cols-2 gap-5">
            <fieldset className="sm:col-span-2 min-w-0"><legend className="text-sm font-medium mb-3">What are you moving?</legend><p className="text-xs text-muted-foreground mb-4">Choose the closest category to tailor the guidance. Your exact goods still need assessment.</p><div className="grid grid-cols-2 lg:grid-cols-3 gap-3">{cargoCategories.map(({name,icon:Icon})=><button key={name} type="button" className="logistics-cargo-option" aria-pressed={details.category===name} onClick={()=>update('category',name)}><Icon className="h-5 w-5 text-accent-foreground" aria-hidden/><span>{name}</span>{details.category===name&&<Check className="h-4 w-4 ml-auto shrink-0" aria-hidden/>}</button>)}</div></fieldset>
            <div className="sm:col-span-2 logistics-guidance rounded-lg border border-primary/20 bg-accent/40 p-4"><p className="text-sm font-medium flex gap-2 items-center"><ClipboardList className="h-4 w-4 text-accent-foreground" aria-hidden/>A useful description includes</p><p id="logistics-cargo-hint" className="text-sm text-muted-foreground mt-2">{cargoCategories.find(c=>c.name===details.category)?.hint || 'The goods, their condition, packaging and any special handling. Choose a category above for more specific guidance.'}</p></div>
            <div className="sm:col-span-2 space-y-2"><Label htmlFor="logistics-cargo">Describe your goods *</Label><Textarea id="logistics-cargo" required maxLength={800} value={details.cargo} onChange={e=>update('cargo',e.target.value)} aria-describedby="logistics-cargo-hint logistics-cargo-count" placeholder={details.category==='Machinery & equipment'?'For example: one used lathe, secured on a base, lifting assistance needed':details.category==='Packaged goods'?'For example: cartons of packaged products, palletised and ready for collection':'Describe the goods, condition, packaging and any handling needs'} /><p id="logistics-cargo-count" className="text-xs text-muted-foreground text-right">{details.cargo.length}/800 characters</p></div>
            <div className="sm:col-span-2"><ChoiceGroup label="How are the goods packed?" values={['Loose / unpacked','Cartons / boxes','Palletised','Crated','Bundled','Mixed packaging','Help me decide']} value={details.packaging} onChange={v=>update('packaging',v)}/></div>
            {field('weight','Approximate total weight',{type:'number'})}{select('unit','Weight unit',['kg','tonnes'])}{field('dimensions','Largest item: L × W × H (cm)',{placeholder:'For example: 120 × 80 × 100'})}{field('packages','Number of packages / units',{placeholder:'For example: 8 pallets'})}
            {select('loadPreference','Load preference',['Help me decide','Full load','Part load'])}
            <div className="sm:col-span-2 grid sm:grid-cols-2 gap-5">{select('vehicle','Vehicle preference',[...new Set(['Help me choose','Open-body vehicle','Covered-body vehicle','Small goods vehicle','Flatbed / trailer','Other requirement',...(source.data?.tiers.filter(t=>t.approved===true).map(t=>t.name)||[]),details.vehicle])])}{select('access','Site access',['Please discuss with me','Ground-level vehicle access','Narrow road / restricted access','Upper floor / stairs','Loading bay / commercial site','Different access at each end'])}<p className="sm:col-span-2 text-xs text-muted-foreground">Preferences help our team plan. Vehicle types, capacity and equipment are subject to partner availability.</p></div>
            <div className="sm:col-span-2"><LogisticsFreightEstimator source={source} originPin={details.originPin} destinationPin={details.destinationPin} vehicle={details.vehicle} weight={details.weight} unit={details.unit==='tonnes'?'tonnes':'kg'} onVehicle={value=>update('vehicle',value)}/></div>
            {select('loading','Loading at collection',['Please discuss with me','Arranged by sender','Equipment assistance requested'])}{select('unloading','Unloading at delivery',['Please discuss with me','Arranged by receiver','Equipment assistance requested'])}
            <div className="sm:col-span-2"><ChoiceGroup label="Anything requiring extra attention? (optional)" multiple values={['Fragile','Oversized','Heavy lifting','Keep dry','Do not stack','Temperature-sensitive','Potentially restricted goods']} value={details.handling} onChange={v=>update('handling',v)}/></div>
            <p className="sm:col-span-2 text-sm text-muted-foreground">Declare fragile, oversized or potentially restricted goods. Acceptance and equipment availability require team confirmation. You can share photos directly in WhatsApp.</p>
          </div>}
          {step===2 && <div className="space-y-5"><div className="grid sm:grid-cols-2 gap-5">{field('name','Your name',{required:true})}{field('phone','Contact number',{required:true,type:'tel',placeholder:'Include country code'})}{field('email','Email (optional)',{type:'email'})}{field('company','Company (optional)')}</div>
            <div className="space-y-2"><Label htmlFor="logistics-notes">Access restrictions or other notes</Label><Textarea id="logistics-notes" maxLength={1000} value={details.notes} onChange={e=>update('notes',e.target.value)} placeholder="Narrow access, loading hours, special handling or questions" /></div>
            <label className="flex items-start gap-3 text-sm leading-relaxed"><input type="checkbox" required checked={acknowledged} onChange={e=>setAcknowledged(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-primary"/> <span>I understand this is a transport enquiry. Availability, charges, handling and booking terms must be agreed with KN TRADERS. Cancellation is not available after booking confirmation. <a href="#logistics-conditions" className="underline text-accent-foreground">Read enquiry conditions</a>.</span></label>
            <p className="text-xs text-muted-foreground">{onlineEnquiriesEnabled ? 'Choose secure submission below or share the prepared message in WhatsApp.' : 'Your details stay in this form until you open WhatsApp.'} Review the message and tap Send there. No booking is created or confirmed on this website.</p>
          </div>}
          <div className="flex flex-wrap justify-between gap-3 mt-8 pt-5 border-t border-border">{step>0?<Button type="button" variant="outline" onClick={()=>setStep(s=>s-1)}><ArrowLeft/>Back</Button>:<span/>}{step<2?<Button type="submit">Continue<ArrowRight/></Button>:<Button type="submit"><MessageCircle/>Review in WhatsApp</Button>}</div>
          {step===2 && receipt && <EnquiryReceipt receipt={receipt}/>}{step===2 && <EnquirySubmission division="LOGISTICS" values={details} />}
        </form>
      </div>
      <aside className="space-y-5 min-w-0"><div className="rounded-lg border border-primary/20 bg-accent/40 p-5"><p className="text-xs font-semibold text-accent-foreground mb-2">YOUR REQUEST, AT A GLANCE</p><p className="text-sm text-muted-foreground">Choose what you know. Use “Help me choose” for the rest. You can review every detail before opening WhatsApp.</p></div><div className="rounded-lg border border-border bg-card shadow-card p-6"><div className="flex items-center gap-2 mb-5"><ClipboardList className="text-accent-foreground h-5 w-5"/><h3 className="font-semibold">Your journey brief</h3></div><dl className="space-y-4 text-sm break-words">{[['From',[details.origin,details.originPin].filter(Boolean).join(' · ')||'Add collection location'],['To',[details.destination,details.destinationPin].filter(Boolean).join(' · ')||'Add delivery location'],['Category',details.category||'Choose or describe your goods'],['Goods',details.cargo||'Add cargo details'],['Packaging',details.packaging],['Vehicle preference',details.vehicle],['Weight',details.weight?`${details.weight} ${details.unit}`:'To confirm'],['Collection',details.date||'To discuss']].map(([label,value])=><div key={label}><dt className="text-xs text-muted-foreground mb-1">{label}</dt><dd className="font-medium whitespace-pre-wrap">{value}</dd></div>)}</dl></div><div className="rounded-lg border border-border p-6"><h3 className="font-semibold mb-2">Prefer to speak?</h3><p className="text-sm text-muted-foreground mb-4">Talk through your route and requirements with our team.</p><a className="inline-flex items-center gap-2 font-semibold text-accent-foreground" href="tel:+919497871067"><Phone className="h-4 w-4"/>+91 9497871067</a></div></aside>
    </div>
  </div></section>}</Localized>;
}

const faqs = [
 ['Where do you arrange transport?', 'We welcome transport enquiries across India through our transport partners. The specific route, vehicle, dates and site access must be confirmed before booking.'],
 ['What goods can I enquire about?', 'Share any type of goods for assessment. Acceptance depends on applicable law, carrier restrictions, suitable vehicles, permits and handling requirements. Disclose dangerous or restricted goods before making arrangements.'],
 ['Which payment methods can I use?', 'Confirm available payment methods, the payee and payment schedule directly with our team. Online payment is not collected through this enquiry form.'],
 ['Can I cancel a confirmed booking?', 'Cancellation and refund terms must be agreed before confirmation. Sending an enquiry does not confirm a booking. Contact our team about changes to an existing arrangement.'],
 ['Is this an instant booking?', 'No. Send your requirements and our team will discuss availability, the transport arrangement and commercial terms. A form or WhatsApp message alone does not confirm a booking.'],
 ['Can I check whether my route is covered?', 'Enter the origin and destination PINs at the first step. Current approved partner records show listed tiers and indicative transit days where published. Unlisted or expired routes need a team check; a listed route is not a reserved vehicle or confirmed booking.'],
 ['What information helps you assess the cargo?', 'Describe the goods, approximate weight, package count and dimensions. Mention fragile items, access restrictions and loading or unloading equipment needs. Photos can be sent in WhatsApp.'],
 ['How are transport charges agreed?', 'Where an approved route distance and rate bracket are published, the cargo step shows an indicative range for your weight and selected tier. Send your cargo and route details to discuss availability, scope and the final price with the team.'],
 ['Is insurance included?', 'Do not assume insurance is included. Ask the team to confirm the carrier, any available cover, exclusions and responsibility for loss or damage before agreeing to transport.'],
 ['Can I track or change an existing request?', 'Contact our team with the name, route and date used for your enquiry, or your confirmed booking reference if one was issued. Tracking and rescheduling arrangements are confirmed directly.'],
];
export default function LogisticsExperience() {
 const source=useLogisticsCapabilities();
 return <Localized>{<>
  <section><div className={`${container} grid lg:grid-cols-2 gap-10 items-center`}><div><p className="text-sm font-semibold text-accent-foreground mb-3">KN TRADERS · LOGISTICS</p><h2 className="text-3xl md:text-4xl font-bold mb-5">A clear plan.<br/>From collection to delivery.</h2><p className="text-muted-foreground leading-relaxed max-w-xl">Transport enquiries across India, arranged through our transport partners. Bring your route, cargo and timing together in one request so our team can discuss suitable arrangements.</p><div className="flex flex-wrap gap-3 mt-6"><Button asChild><a href="#contact">Plan your transport<ArrowRight/></a></Button><Button variant="outline" asChild><a href="#logistics-guide">Prepare your shipment</a></Button></div></div><JourneyGraphic/></div></section>
  <section className="bg-secondary/60 border-y border-border"><div className={container}><p className="text-sm font-semibold text-accent-foreground mb-3">A REQUEST BUILT AROUND YOUR GOODS</p><h2 className="text-3xl md:text-4xl font-bold mb-8">The details that shape the move.</h2><div className="grid md:grid-cols-3 gap-5">{[{icon:Route,title:'Route & timing',text:'Collection and delivery locations, preferred dates and site access.'},{icon:Package,title:'Cargo & dimensions',text:'Goods description, approximate weight, packaging and item size.'},{icon:Truck,title:'Handling & arrangements',text:'Loading, unloading and equipment requirements to discuss with the team.'}].map(({icon:Icon,title,text})=><article key={title} className="rounded-lg border border-border bg-card p-6 shadow-card"><Icon className="h-7 w-7 text-accent-foreground mb-5"/><h3 className="text-xl font-semibold mb-3">{title}</h3><p className="text-sm text-muted-foreground leading-relaxed">{text}</p></article>)}</div></div></section>
  <LogisticsRequest source={source}/>
  <LogisticsEvidence data={source.data}/>
  <section id="logistics-guide" className="scroll-mt-24"><div className={`${container} grid md:grid-cols-2 gap-10`}><div><p className="text-sm font-semibold text-accent-foreground mb-3">BEFORE COLLECTION</p><h2 className="text-3xl md:text-4xl font-bold mb-5">Ready goods.<br/>Fewer surprises.</h2><p className="text-muted-foreground">Discuss the shipment requirements before dispatch. Suitable preparation depends on the goods and the agreed transport arrangement.</p></div><ul className="space-y-5">{['Prepare an accurate goods description, weight and dimensions.','Discuss suitable packaging, securing and labels for your cargo.','Confirm access, loading hours and who provides handling equipment.','Ask which invoices, permits or other documents are needed for your shipment.','Disclose dangerous, fragile, perishable, high-value or restricted goods before making arrangements.'].map(s=><li key={s} className="flex gap-3 text-sm leading-relaxed"><ShieldCheck className="h-5 w-5 text-accent-foreground shrink-0"/>{s}</li>)}</ul></div></section>
  <section id="logistics-conditions" className="bg-secondary/60 border-y border-border scroll-mt-24"><div className={`${container} grid md:grid-cols-2 gap-10`}><div><p className="text-sm font-semibold text-accent-foreground mb-3">ENQUIRY CONDITIONS</p><h2 className="text-3xl md:text-4xl font-bold mb-5">Agree the details.<br/>Then arrange the move.</h2><p className="text-muted-foreground">These conditions explain this enquiry process. The applicable transport contract and carrier terms must be confirmed separately before dispatch.</p></div><div className="space-y-4 text-sm text-muted-foreground leading-relaxed"><p><strong className="text-foreground">Request and acceptance.</strong> Sending an enquiry does not reserve a vehicle or confirm collection, delivery timing or service coverage.</p><p><strong className="text-foreground">Cargo and handling.</strong> Give accurate information and disclose special handling or restricted goods. The team must confirm acceptance and arrangements.</p><p><strong className="text-foreground">Commercial terms.</strong> Transport is arranged through transport partners. Confirm the carrier, charges, payment method and schedule, loading, unloading, waiting time and any additional charges before agreeing to proceed. Cancellation is not available after booking confirmation. Sending this enquiry is not booking confirmation. Review the applicable booking and refund terms with our team before confirming.</p><p><strong className="text-foreground">Cover and claims.</strong> Confirm insurance, exclusions, liability and the process for reporting damage or loss with the team and applicable carrier. No cover or compensation is promised by this page.</p><p><strong className="text-foreground">Contact details.</strong> Share only information you are authorised to provide. Opening WhatsApp transfers the prepared message to WhatsApp; you choose whether to send it.</p></div></div></section>
  <section id="logistics-faq"><div className={`${container} max-w-4xl`}><p className="text-sm font-semibold text-accent-foreground mb-3">USEFUL ANSWERS</p><h2 className="text-3xl md:text-4xl font-bold mb-8">Before you make your move.</h2><div className="divide-y divide-border">{faqs.map(([q,a])=><details key={q} className="py-5"><summary className="font-semibold cursor-pointer py-2 pr-5">{q}</summary><p className="text-sm text-muted-foreground leading-relaxed mt-3 pb-2">{a}</p></details>)}</div></div></section>
 </>}</Localized>;
}

