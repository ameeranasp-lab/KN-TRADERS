import {useEffect, useState} from 'react';
import {Target} from 'lucide-react';
import type {ScrapRate} from '../../data/scrapRates';
import {canEstimateRate} from '../../lib/rateFreshness';
import {materialKey} from '../../lib/materialShortlist';
import {useSiteLanguage} from '../../lib/siteLanguage';

const words = {
 en:['My target','Target reached','Still needed','Above target','Waiting for a current rate','Clear target','Checked here only. No alerts or price lock.','Enter ₹0.01 to ₹10,00,000 with up to two decimals.','Saved on this browser for 30 days','This visit only'],
 hi:['मेरा लक्ष्य','लक्ष्य पूरा हुआ','अभी बाकी','लक्ष्य से ऊपर','नई दर का इंतज़ार','लक्ष्य हटाएं','सिर्फ यहाँ तुलना होती है। कोई अलर्ट या तय कीमत नहीं।','₹0.01 से ₹10,00,000 तक दो दशमलव तक भरें।','इस ब्राउज़र में 30 दिन तक सुरक्षित','केवल इस बार'],
 ml:['എന്റെ ലക്ഷ്യം','ലക്ഷ്യം എത്തി','ഇനി വേണ്ടത്','ലക്ഷ്യത്തിന് മുകളിൽ','പുതിയ നിരക്കിനായി കാത്തിരിക്കുന്നു','ലക്ഷ്യം നീക്കൂ','ഇവിടെ മാത്രം താരതമ്യം ചെയ്യാം. അറിയിപ്പോ വില ഉറപ്പോ ഇല്ല.','₹0.01 മുതൽ ₹10,00,000 വരെ രണ്ട് ദശാംശം വരെ നൽകൂ.','ഈ ബ്രൗസറിൽ 30 ദിവസത്തേക്ക് സൂക്ഷിക്കും','ഈ സന്ദർശനത്തിൽ മാത്രം']
};
const valid=(s:string)=>/^\d{1,7}(?:\.\d{1,2})?$/.test(s)&&Number(s)>0&&Number(s)<=1000000;
function read(key:string){
 try{
 const saved=JSON.parse(localStorage.getItem(key)||'null');
 if(saved&&typeof saved.amount==='string'&&valid(saved.amount)&&Number.isFinite(saved.until)&&saved.until>Date.now()&&saved.until<=Date.now()+2592000000)return saved.amount;
 }catch{/* Storage may be disabled. */}
 return '';
}
export default function PriceTarget({rate}:{rate:ScrapRate}){
 const key='kn-target-v1:'+materialKey(rate);
 const {language}=useSiteLanguage(),t=words[language];
 const [value,set]=useState(()=>read(key));
 const [stored,remember]=useState(true);
 const [now,tick]=useState(Date.now);
 useEffect(()=>{
 const refresh=()=>tick(Date.now());
 refresh();
 const timer=setInterval(refresh,15000);
 window.addEventListener('focus',refresh);
 return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh)};
 },[rate.lastUpdated,rate.validUntil]);
 function update(amount:string){
 set(amount);tick(Date.now());
 try{
 if(valid(amount))localStorage.setItem(key,JSON.stringify({amount,until:Date.now()+2592000000}));
 else localStorage.removeItem(key);
 remember(true);
 }catch{remember(false)}
 }
 const target=Math.round(Number(value)*100);
 const current=Math.round(rate.rate*100);
 const diff=current-target;
 const percentage=Math.min(100,Math.floor(current/target*100));
 return <div className="mt-4 rounded-xl bg-[#101d2f] p-4 text-white" translate="no">
 <label className="block text-sm font-medium"><span className="flex items-center gap-2"><Target size={17} aria-hidden/>{t[0]} (₹/{rate.unit})</span>
 <input className="mt-2 w-full min-w-0 rounded-lg bg-white p-3 text-base text-[#101d2f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300" inputMode="decimal" maxLength={10} value={value} onChange={e=>update(e.target.value)} aria-invalid={!!value&&!valid(value)}/></label>
 {value&&<div className="mt-3 text-sm" aria-live="polite">{!valid(value)?t[7]:!canEstimateRate(rate,Math.max(now,Date.now()))?t[4]:<>
 <strong className="text-emerald-200">{diff>=0?t[1]:percentage+'%'}</strong>
 <div className="my-2 h-2 rounded-full bg-slate-600"><div className="h-full rounded-full bg-emerald-300 motion-safe:transition-[width]" style={{width:percentage+'%'}}/></div>
 {diff!==0&&<span>{diff>0?t[3]:t[2]} · ₹{(Math.abs(diff)/100).toFixed(2)}/{rate.unit}</span>}
 </>}</div>}
 {value&&<button type="button" className="min-h-11 underline underline-offset-4 text-sm" onClick={()=>update('')}>{t[5]}</button>}
 <p className="mt-2 text-xs leading-relaxed text-slate-200">{valid(value)&&t[stored?8:9]+'. '}{t[6]}</p>
 </div>
}
