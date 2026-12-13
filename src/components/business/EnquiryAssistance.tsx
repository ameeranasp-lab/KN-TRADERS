import { Localized } from '../../lib/siteLanguage';
import { Check, Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function EnquiryChoices({label, values, value, onChange, multiple = false}: {label:string; values:string[]; value:string; onChange:(value:string)=>void; multiple?:boolean}) {
 const selected = multiple ? value.split(' · ').filter(Boolean) : [value];
 return <Localized>{<fieldset className="space-y-3 min-w-0"><legend className="text-sm font-medium">{label}</legend><div className="flex flex-wrap gap-2">{values.map(v=><Button variant="outline" type="button" key={v} aria-pressed={selected.includes(v)} className="enquiry-choice h-auto whitespace-normal" onClick={()=>onChange(multiple ? (selected.includes(v)?selected.filter(x=>x!==v):[...selected,v]).join(' · ') : v)}>{selected.includes(v)&&<Check className="h-3.5 w-3.5 shrink-0" aria-hidden/>}{v}</Button>)}</div></fieldset>}</Localized>;
}
export interface PreparedEnquiry { service:'Logistics'|'Real Estate'; message:string; preparedAt:string }
export function EnquiryReceipt({receipt}: {receipt:PreparedEnquiry}) {
 function download() {
  const text=`KN TRADERS — ${receipt.service}\nENQUIRY SUMMARY · AWAITING TEAM CONFIRMATION\nPrepared: ${receipt.preparedAt}\n\n${receipt.message}\n\nThis copy records the information prepared in your browser. It is not proof of submission, a payment receipt, a confirmed booking or a confirmed appointment. Send your message in WhatsApp and obtain confirmation directly from KN TRADERS.\nContact: +91 9497871067\nhttps://kntraders.com\n`;
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=`kn-traders-${receipt.service==='Logistics'?'logistics':'property'}-enquiry.txt`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <Localized>{<div role="status" className="rounded-lg border border-primary/30 bg-accent/40 p-5 mt-6"><div className="flex items-center gap-2 font-semibold"><FileText className="h-5 w-5 text-accent-foreground" aria-hidden/>Your enquiry summary is ready</div><p className="text-sm text-muted-foreground mt-3">Awaiting team confirmation. Review and send the message in WhatsApp. This summary does not confirm submission, a booking, a visit or a payment.</p><Button type="button" variant="outline" className="mt-4" onClick={download}><Download className="h-4 w-4"/>Download enquiry copy</Button><details className="mt-4 text-sm"><summary className="cursor-pointer font-medium py-2">Review prepared details</summary><pre className="whitespace-pre-wrap break-words font-sans text-sm text-muted-foreground mt-3">{receipt.message}</pre></details></div>}</Localized>;
}

