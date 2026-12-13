import { useEffect, useRef, useState } from 'react';
import { Button } from '../ui/button';
import type { RequestLanguage } from '../../lib/serviceRequests';
type Recognition={lang:string;continuous:boolean;interimResults:boolean;start:()=>void;stop:()=>void;abort:()=>void;onstart:(()=>void)|null;onend:(()=>void)|null;onerror:((event:{error:string})=>void)|null;onresult:((event:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null};
type Constructor=new()=>Recognition;
export default function VoiceNotesInput({language,value,onChange,disabled,onListening}:{language:RequestLanguage;value:string;onChange:(text:string)=>void;disabled:boolean;onListening:(active:boolean)=>void}){
 const [active,setActive]=useState(false),[pending,setPending]=useState(false),[message,setMessage]=useState('');
 const recognition=useRef<Recognition|null>(null),timer=useRef<ReturnType<typeof setTimeout>>();
 useEffect(()=>{setActive(false);setPending(false);setMessage('');return ()=>{const current=recognition.current;if(current){current.onend=null;current.onstart=null;current.onresult=null;current.onerror=null;try{current.abort();}catch{/* Already stopped. */}}recognition.current=null;clearTimeout(timer.current);onListening(false);};},[language,onListening]);
 function stop(){try{recognition.current?.stop();}catch{recognition.current?.abort();setActive(false);setPending(false);onListening(false);}}
 function start(){
  const browser=window as unknown as {SpeechRecognition?:Constructor;webkitSpeechRecognition?:Constructor};const API=browser.SpeechRecognition||browser.webkitSpeechRecognition;
  if(!API){setMessage('Voice entry is not supported in this browser. Type your requirement below instead.');return;}
  try{
   setPending(true);const session=new API();recognition.current=session;session.lang={en:'en-IN',hi:'hi-IN',ml:'ml-IN'}[language];session.continuous=false;session.interimResults=true;
   session.onstart=()=>{setPending(false);setActive(true);onListening(true);setMessage('Listening. Speak your requirement, then choose Stop.');};
   session.onend=()=>{if(recognition.current!==session)return;recognition.current=null;setPending(false);setActive(false);onListening(false);clearTimeout(timer.current);setMessage(current=>current.startsWith('Listening')?'Voice entry stopped. Review the text before using it.':current);};
   session.onerror=()=>{if(recognition.current!==session)return;recognition.current=null;setPending(false);setActive(false);onListening(false);clearTimeout(timer.current);setMessage('Voice entry could not complete. Check microphone permission or type your notes.');};
   session.onresult=event=>{if(recognition.current!==session)return;let transcript='';for(let i=0;i<event.results.length;i++)transcript+=event.results[i][0]?.transcript||'';const next=[value.trim(),transcript.trim()].filter(Boolean).join('\n');if(next.length>12000){setMessage('The text limit was reached. Review your notes before continuing.');stop();}onChange(next.slice(0,12000));};
   setMessage('Your browser may ask for microphone permission.');session.start();timer.current=setTimeout(()=>{try{session.stop();}catch{session.abort();}setPending(false);},60000);
  }catch{setPending(false);setActive(false);onListening(false);setMessage('Voice entry could not start. You can type your requirement instead.');}
 }
 return <div className="space-y-2"><Button type="button" variant="outline" disabled={(disabled||pending)&&!active} onClick={active?stop:start}>{active?'Stop voice entry':'Speak your requirement'}</Button><p className="text-xs text-muted-foreground">Language follows the form selection: English, Hindi or Malayalam. Browser support varies; its speech provider may process the audio. We do not store an audio recording.</p>{message&&<p role="status" className="text-sm">{message}</p>}</div>;
}
