import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import EnquirySubmission from './EnquirySubmission';
import { onlineEnquiriesEnabled } from '@/lib/onlineEnquiries';

export default function CorporateEnquiry({ sectionId = 'contact' }: { sectionId?: string } = {}) {
  const [values,setValues] = useState({service:'General business',name:'',phone:'',email:'',company:'',location:'',requirement:''});
  const change=(key:keyof typeof values,value:string)=>setValues(v=>({...v,[key]:value}));
  const message=`Hello KN TRADERS, I have a ${values.service.toLowerCase()} enquiry.\nName: ${values.name}\nPhone: ${values.phone}\nEmail: ${values.email}\nCompany: ${values.company}\nLocation: ${values.location}\nRequirement: ${values.requirement}`;
  return <section id={sectionId} className="bg-accent/40 border-t border-border scroll-mt-24"><div className="container mx-auto px-5 md:px-8 grid lg:grid-cols-2 gap-10 lg:gap-20"><div><p className="business-eyebrow">LET’S TALK</p><h2 className="text-3xl md:text-5xl font-bold mb-6">The next opportunity<br/>starts with a conversation.</h2><p className="text-muted-foreground leading-relaxed mb-6">Choose a division and tell us what you have in mind. For a detailed requirement, use our <Link to="/logistics#contact" className="underline">logistics brief</Link>, <Link to="/real-estate#contact" className="underline">property brief</Link> or <Link to="/booking" className="underline">scrap enquiry</Link>.</p><a className="business-text-link" href="tel:+919497871067"><Phone size={18}/>+91 9497871067</a><p className="mt-4 text-sm text-muted-foreground">Pattambi, Palakkad, Kerala, India</p><a href="mailto:info@kntraders.com" className="business-text-link">info@kntraders.com</a></div>
    <form className="bg-card border border-border rounded-2xl p-5 md:p-8 space-y-5" onSubmit={e=>{e.preventDefault();window.open(`https://wa.me/919497871067?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');}}>
      <div className="space-y-2"><Label htmlFor="corporate-service">Area of enquiry</Label><select className="logistics-select" id="corporate-service" value={values.service} onChange={e=>change('service',e.target.value)}>{['General business','Scrap Trading','Logistics','Real Estate','International Enquiry'].map(v=><option key={v}>{v}</option>)}</select></div>
      <div className="grid sm:grid-cols-2 gap-4">{(['name','phone','email','company','location'] as const).map(key=><div key={key} className="space-y-2"><Label htmlFor={`corporate-${key}`}>{({name:'Your name',phone:'Contact number',email:'Email (optional)',company:'Company (optional)',location:'Location (optional)'})[key]}</Label><Input id={`corporate-${key}`} autoComplete={({name:'name',phone:'tel',email:'email',company:'organization',location:'off'})[key]} type={key==='phone'?'tel':key==='email'?'email':'text'} value={values[key]} required={key==='name'||key==='phone'} minLength={key==='name'?2:key==='phone'?7:undefined} maxLength={key==='email'?254:key==='phone'?30:100} onChange={e=>change(key,e.target.value)}/></div>)}</div>
      <div className="space-y-2"><Label htmlFor="corporate-requirement">Your requirement</Label><Textarea id="corporate-requirement" required minLength={2} maxLength={1200} rows={4} value={values.requirement} onChange={e=>change('requirement',e.target.value)}/></div>
      <Button type="submit" variant="outline"><MessageCircle size={18}/>Review in WhatsApp</Button><p className="text-xs text-muted-foreground">Review the message and tap Send in WhatsApp. This action does not store an enquiry on this website.</p>
      {onlineEnquiriesEnabled && <EnquirySubmission division="CORPORATE" values={values}/>}
    </form></div></section>;
}
