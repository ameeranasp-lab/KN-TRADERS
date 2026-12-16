import { useEffect, useRef, useState } from 'react';
type Turnstile = {render:(element:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void};
declare global { interface Window { turnstile?: Turnstile } }
export default function ContactVerification({onToken,action = 'contact'}:{onToken:(token:string)=>void;action?:'contact'|'business_enquiry'|'tracking_otp'|'scrap_photo_upload'}) {
  const node = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken); callback.current = onToken;
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    let widget: string | undefined;
    let cancelled = false;
    const render = () => {
      if(cancelled || widget !== undefined || !node.current || !window.turnstile)return;
      widget = window.turnstile.render(node.current,{sitekey:import.meta.env.VITE_TURNSTILE_SITE_KEY,action,size:'flexible',callback:(token:string)=>callback.current(token),'expired-callback':()=>callback.current(''),'error-callback':()=>{callback.current('');setFailed(true);}});
    };
    let script = document.querySelector<HTMLScriptElement>('script[data-contact-verification]');
    if(!script){script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.dataset.contactVerification='true';document.head.appendChild(script);}
    const fail=()=>setFailed(true);
    script.addEventListener('load',render);script.addEventListener('error',fail);render();
    return ()=>{cancelled=true;script?.removeEventListener('load',render);script?.removeEventListener('error',fail);if(widget !== undefined)window.turnstile?.remove(widget);};
  },[action]);
  return <div><div ref={node}/>{failed && <p role="status" className="text-sm text-muted-foreground">Verification could not load. Please reload or contact us by phone or WhatsApp.</p>}</div>;
}
