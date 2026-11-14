import EnquirySubmission from './EnquirySubmission';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Globe2, MapPin, MessageCircle, Phone } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useFeature } from '@/hooks/useSiteSettings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const initial = {service:'Metal & industrial scrap',country:'',company:'',name:'',phone:'',email:'',timezone:'',requirement:''};
type InternationalDetails = typeof initial;
export function internationalEnquiryMessage(d:InternationalDetails) {
 return ['Hello KN TRADERS, I would like to discuss an international business enquiry.', '', `Area: ${d.service}`, `My country / region: ${d.country}`, `Name: ${d.name}`, ...(d.company?[`Company: ${d.company}`]:[]), `Phone with country code: ${d.phone}`, ...(d.email?[`Email: ${d.email}`]:[]), ...(d.timezone?[`Preferred contact time and time zone: ${d.timezone}`]:[]), '', `Requirement: ${d.requirement}`, '', 'Please review the countries, service scope and feasibility with me. This is an enquiry, not a confirmed cross-border service or transaction.'].join('\n');
}
export default function InternationalEnquiry({ sectionId = 'international-enquiries' }: { sectionId?: string } = {}) {
 const [details,setDetails]=useState(initial);
 const [prepared,setPrepared]=useState(false);
 const cinematic=useFeature('cinematicAnimations');
 const reduced=useReducedMotion();
 const update=(key:keyof InternationalDetails,value:string)=>{setDetails(d=>({...d,[key]:value}));setPrepared(false);};
 const field=(key:keyof InternationalDetails,label:string,required=false,type='text',placeholder?:string)=><div className="space-y-2 min-w-0"><Label htmlFor={`international-${key}`}>{label}{required?' *':''}</Label><Input id={`international-${key}`} name={key} value={details[key]} onChange={e=>update(key,e.target.value)} required={required} type={type} maxLength={160} placeholder={placeholder} autoComplete={({name:'name',company:'organization',phone:'tel',email:'email',country:'country-name'} as Record<string,string>)[key]||'off'}/></div>;
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setPrepared(true);window.open(`https://wa.me/919497871067?text=${encodeURIComponent(internationalEnquiryMessage(details))}`,'_blank','noopener,noreferrer');}
 return <section id={sectionId} className="bg-secondary/60 border-y border-border scroll-mt-24"><div className="container mx-auto px-5 md:px-8 grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
  <div><p className="text-sm font-semibold text-accent-foreground mb-3 inline-flex gap-2 items-center"><Globe2 className="h-4 w-4" aria-hidden/>INTERNATIONAL BUSINESS ENQUIRIES</p><h2 className="text-3xl md:text-4xl font-bold mb-5">Based in India.<br/>Open to your next opportunity.</h2><p className="text-muted-foreground leading-relaxed">India remains our primary market, with metal and industrial scrap trading at the heart of KN TRADERS. Overseas businesses and customers can share requirements for our team to assess.</p>
   <div className="rounded-lg border border-primary/20 bg-accent/40 p-5 mt-7"><svg viewBox="0 0 420 220" role="img" aria-label="Illustration of an international outlook, not a service coverage map" className="w-full max-w-md mx-auto text-primary"><g fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="210" cy="110" r="85" opacity=".45"/><ellipse cx="210" cy="110" rx="40" ry="85" opacity=".25"/><ellipse cx="210" cy="110" rx="85" ry="30" opacity=".25"/><path d="M125 110H295M210 25V195" opacity=".25"/><motion.ellipse cx="210" cy="110" rx="175" ry="48" transform="rotate(-18 210 110)" strokeDasharray="5 8" animate={cinematic&&!reduced?{strokeDashoffset:[0,-52]}:undefined} transition={{duration:10,repeat:Infinity,ease:'linear'}}/><circle cx="210" cy="110" r="8" fill="hsl(var(--primary))"/></g></svg><p className="text-xs text-muted-foreground text-center">An international outlook. Service scope is reviewed for each enquiry.</p></div>
   <div className="flex flex-wrap gap-x-6 gap-y-3 mt-6 text-sm"><span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-accent-foreground"/>Pattambi, Kerala, India</span><a href="tel:+919497871067" className="inline-flex gap-2 items-center text-accent-foreground font-semibold"><Phone className="h-4 w-4"/>+91 9497871067</a></div>
   <p className="text-sm text-muted-foreground leading-relaxed mt-6">Tell us the countries, material or service involved and the intended arrangement. Cross-border work is subject to feasibility, partner availability and applicable requirements confirmed by our team.</p>
  </div>
  <form onSubmit={submit} className="rounded-lg border border-border bg-card shadow-card p-5 md:p-8 min-w-0"><h3 className="text-xl font-semibold mb-2">Start a business conversation</h3><p className="text-sm text-muted-foreground mb-6">Share the essentials. Review and send the prepared message in WhatsApp.</p><div className="grid sm:grid-cols-2 gap-5">
   <div className="sm:col-span-2 space-y-2"><Label htmlFor="international-service">Area of enquiry</Label><select id="international-service" value={details.service} onChange={e=>update('service',e.target.value)} className="logistics-select"><option>Metal & industrial scrap</option><option>Transport / logistics feasibility</option><option>Property requirement in India</option><option>Business partnership proposal</option><option>Other business enquiry</option></select></div>
   {field('country','Your country / region',true,'text','Country where you are based')}{field('company','Company (optional)')}{field('name','Your name',true)}{field('phone','Phone with country code',true,'tel','For example: +91 …')}{field('email','Email (optional)',false,'email')}{field('timezone','Contact time & time zone (optional)',false,'text','For example: 10 am–1 pm, UTC+4')}
   <div className="sm:col-span-2 space-y-2"><Label htmlFor="international-requirement">Your requirement *</Label><Textarea id="international-requirement" value={details.requirement} onChange={e=>update('requirement',e.target.value)} required maxLength={1200} placeholder="Describe the goods or service, relevant countries, quantity and preferred timing. Do not include sensitive documents."/><p className="text-xs text-muted-foreground text-right">{details.requirement.length}/1200 characters</p></div>
  </div><Button type="submit" className="mt-6 w-full sm:w-auto"><MessageCircle className="h-4 w-4"/>Review international enquiry<ArrowRight className="h-4 w-4"/></Button><p className="text-xs text-muted-foreground leading-relaxed mt-4">This form prepares a WhatsApp message. It does not submit a booking, confirm overseas availability or collect a payment.</p>{prepared&&<p role="status" className="text-sm text-accent-foreground mt-4">Your enquiry is prepared. Review it in WhatsApp and tap Send. Our team must confirm the scope and next steps.</p>}<EnquirySubmission division="INTERNATIONAL" values={details} /></form>
 </div></section>;
}
