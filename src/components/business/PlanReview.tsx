import React, {useState} from 'react';
import {ArrowDownToLine, BookmarkPlus, Printer, Share2, Trash2} from 'lucide-react';
import {useSiteLanguage} from '../../lib/siteLanguage';

const copy = {
 en:['Compare two plans','Keep this plan, then edit the measurements above to compare.','Keep as A','Saved plan A','Current plan B','Change from A','Remove A','Download','Print / Save PDF','Share','Sharing unavailable. Download a copy instead.','Planning estimate','Weight by lot','Enter valid measurements to compare.','Replace A','This comparison lasts while this page is open.'],
 hi:['दो योजनाओं की तुलना','यह योजना रखें और तुलना के लिए ऊपर के माप बदलें।','A के रूप में रखें','सहेजी योजना A','वर्तमान योजना B','A से बदलाव','A हटाएं','डाउनलोड','प्रिंट / PDF सेव करें','साझा करें','साझा नहीं कर सकते। कॉपी डाउनलोड करें।','योजना का अनुमान','लॉट के अनुसार वजन','तुलना के लिए सही माप भरें।','A बदलें','तुलना इस पेज के खुले रहने तक उपलब्ध है।'],
 ml:['രണ്ട് പ്ലാനുകൾ താരതമ്യം ചെയ്യൂ','ഈ പ്ലാൻ സൂക്ഷിച്ച് മുകളിലെ അളവുകൾ മാറ്റി താരതമ്യം ചെയ്യൂ.','A ആയി സൂക്ഷിക്കൂ','സൂക്ഷിച്ച പ്ലാൻ A','നിലവിലെ പ്ലാൻ B','A യിൽ നിന്നുള്ള മാറ്റം','A നീക്കൂ','ഡൗൺലോഡ്','പ്രിന്റ് / PDF സേവ്','പങ്കിടൂ','പങ്കിടാനായില്ല. ഒരു പകർപ്പ് ഡൗൺലോഡ് ചെയ്യൂ.','ഏകദേശ കണക്ക്','ലോട്ട് അനുസരിച്ചുള്ള തൂക്കം','താരതമ്യത്തിന് ശരിയായ അളവുകൾ നൽകൂ.','A മാറ്റൂ','ഈ പേജ് തുറന്നിരിക്കുമ്പോൾ മാത്രം താരതമ്യം ലഭ്യമാണ്.']
};
type Snapshot={value:number; summary:string};
export default function PlanReview({service,value,unit,summary,plan,weights,format}:{
 service:string;value:number|null;unit:string;summary:string;plan:string;weights:number[];format:(n:number)=>string
}){
 const {language}=useSiteLanguage(), t=copy[language];
 const [saved,setSaved]=useState<Record<string,Snapshot|undefined>>({});
 const [error,setError]=useState(false);
 const a=saved[service], diff=a&&value!==null?value-a.value:0;
 const delta=Math.abs(diff)<=Number.EPSILON*Math.max(a?.value??0,value??0)*8?0:diff;
 const signed=(n:number)=>(n<0?'−':n>0?'+':'')+format(Math.abs(n));
 const change=a&&value!==null? signed(delta)+' '+unit+' ('+signed(delta/a.value*100)+'%)':'';
 const text=[t[11],plan,a&&t[3],a?.summary,a&&t[5],change].filter(Boolean).join('\n\n');
 function download(){
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 const link=document.createElement('a');link.href=url;link.download='KN-TRADERS-'+service+'-plan.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
 }
 async function share(){
 setError(false);
 try{await navigator.share({title:'KN TRADERS',text});}catch(e){if(!(e instanceof Error&&e.name==='AbortError'))setError(true);}
 }
 if(!a&&value===null)return null;
 return <div className="kn-review">
 <div className="kn-review-head"><div><h3>{t[0]}</h3><p>{value===null?t[13]:t[1]}</p></div>
 <button type="button" disabled={value===null} onClick={()=>value!==null&&setSaved({...saved,[service]:{value,summary}})}><BookmarkPlus size={17} aria-hidden/>{a?t[14]:t[2]}</button></div>
 {weights.length>1&&value!==null&&<figure><figcaption>{t[12]}</figcaption>{weights.map((w,i)=><div className="kn-meter" key={i}><span>0{i+1}</span><span><i style={{width:w/value*100+'%'}}/></span><span>{format(w)} kg</span></div>)}</figure>}
 {a&&<><div className="kn-pair">{[a.value,value].map((n,i)=><div key={i}><strong>{t[3+i]}</strong><p>{n===null?'—':format(n)+' '+unit}</p><div className="kn-track"><i style={{width:(n??0)/Math.max(a.value,value??0)*100+'%'}}/></div><small>{i?summary:a.summary}</small></div>)}</div>
 <div className="kn-change"><strong aria-live="polite">{change&&t[5]+' · '+change}</strong><button type="button" onClick={()=>setSaved({...saved,[service]:undefined})}><Trash2 size={16} aria-hidden/>{t[6]}</button></div><p>{t[15]}</p></>}
 {value!==null&&<><div className="kn-export"><button type="button" onClick={download}><ArrowDownToLine size={16} aria-hidden/>{t[7]}</button><button type="button" onClick={()=>window.print()}><Printer size={16} aria-hidden/>{t[8]}</button>{typeof navigator!=='undefined'&&typeof navigator.share==='function'&&<button type="button" onClick={share}><Share2 size={16} aria-hidden/>{t[9]}</button>}</div>{error&&<p role="alert">{t[10]}</p>}<div className="kn-paper">{text}</div></>}
 </div>;
}
