import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Loader2, RefreshCw, Phone, Mail } from "lucide-react";
import ContactVerification from "./ContactVerification";

type Method = 'phone' | 'email';
interface OTPVerificationProps {
  phone?: string;
  email?: string;
  onVerified: (bookings: unknown[]) => void;
  onBack: () => void;
  isLoading: boolean;
  onRequestOTP: (method: Method, identifier: string, token: string) => Promise<{success:boolean;accepted?:boolean;error?:string}>;
  onVerifyOTP: (otp: string, method: Method, identifier: string) => Promise<{success:boolean;bookings?:unknown[];error?:string}>;
}

export default function OTPVerification({phone,email,onVerified,onBack,isLoading,onRequestOTP,onVerifyOTP}:OTPVerificationProps) {
  const [otp,setOtp] = useState("");
  const [requested,setRequested] = useState<{method:Method;identifier:string}|null>(null);
  const [activeMethod,setMethod] = useState<Method>(phone?'phone':'email');
  const [phoneInput,setPhoneInput] = useState(phone || "");
  const [emailInput,setEmailInput] = useState(email || "");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState<'request'|'verify'|null>(null);
  const [cooldown,setCooldown] = useState(0);
  const [token,setToken] = useState("");
  const [verificationKey,setVerificationKey] = useState(0);
  const pending = useRef(false);
  const mounted = useRef(true);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  useEffect(()=>{
    if(!cooldown)return;
    const timer=window.setTimeout(()=>setCooldown(value=>Math.max(0,value-1)),1000);
    return()=>window.clearTimeout(timer);
  },[cooldown]);
  const enabled=import.meta.env.VITE_TRACKING_OTP_ENABLED==='true' && !!import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const locked=!!busy || isLoading;
  function reset() { setRequested(null);setOtp("");setError("");setCooldown(0);setToken("");setVerificationKey(k=>k+1); }
  async function requestCode() {
    if(pending.current || !enabled || !token || cooldown>0)return;
    const method=requested?.method || activeMethod;
    const identifier=requested?.identifier || (method==='phone'?phoneInput.replace(/[\s\-()]/g,"").replace(/^(?:\+91|0091)/,""):emailInput.trim().toLowerCase());
    if(method==='phone'?!/^[6-9]\d{9}$/.test(identifier):!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)){
      setError(method==='phone'?'Enter a valid 10-digit Indian mobile number.':'Enter a valid email address.');return;
    }
    pending.current=true;setBusy('request');setError("");
    try {
      const result=await onRequestOTP(method,identifier,token);
      if(!mounted.current)return;
      if(result.success===true && result.accepted===true) { setRequested({method,identifier});setOtp("");setCooldown(60); }
      else setError(result.error || 'The verification request was not confirmed. Please try again or contact us.');
    } catch { if(mounted.current)setError('Verification is unavailable. Your details are unchanged; try again or contact us.'); }
    finally {
      pending.current=false;
      if(mounted.current){setBusy(null);setToken("");setVerificationKey(k=>k+1);}
    }
  }
  async function verifyCode() {
    if(pending.current || !requested)return;
    if(!/^\d{6}$/.test(otp)){setError('Enter the complete six-digit code.');return;}
    pending.current=true;setBusy('verify');setError("");
    try {
      const result=await onVerifyOTP(otp,requested.method,requested.identifier);
      if(!mounted.current)return;
      if(result.success && Array.isArray(result.bookings))onVerified(result.bookings);
      else setError(result.error || 'Verification was not confirmed. Please try again.');
    } catch { if(mounted.current)setError('Verification could not be completed. Please try again or request a new code.'); }
    finally {pending.current=false;if(mounted.current)setBusy(null);}
  }
  const mask=requested?.method==='phone'
    ? requested.identifier.slice(0,2)+'••••'+requested.identifier.slice(-4)
    : requested?.identifier.replace(/^(.{1,2})[^@]*@/,'$1•••@');
  if(!enabled)return <div className="space-y-4">
    <p role="status" className="text-sm text-muted-foreground">Online tracking verification is not available at the moment. Contact our team about your enquiry; we will verify your details before sharing its status.</p>
    <div className="flex flex-wrap gap-3"><Button asChild><a href="tel:+919497871067">Call KN TRADERS</a></Button><Button asChild variant="outline"><a href="https://wa.me/919497871067" target="_blank" rel="noopener noreferrer">WhatsApp</a></Button><Button variant="ghost" onClick={onBack}>Back</Button></div>
  </div>;
  return <div className="space-y-6" aria-busy={locked}>
    <div className="flex items-start gap-3 p-4 bg-primary/10 rounded-lg"><Shield className="w-7 h-7 text-primary shrink-0" aria-hidden="true"/><div><h3 className="font-semibold">Secure Verification</h3><p className="text-sm text-muted-foreground">Verify the contact used in your enquiry to view its history. Never share your code.</p></div></div>
    {!requested?<div className="space-y-4">
      <Tabs value={activeMethod} onValueChange={v=>{if(!locked){setMethod(v as Method);setError("");}}}>
        <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="phone" disabled={locked}><Phone className="h-4 w-4 mr-2" aria-hidden="true"/>Phone</TabsTrigger><TabsTrigger value="email" disabled={locked}><Mail className="h-4 w-4 mr-2" aria-hidden="true"/>Email</TabsTrigger></TabsList>
        <TabsContent value="phone" className="space-y-2 mt-4"><Label htmlFor="tracking-phone">Phone number used in your enquiry</Label><Input id="tracking-phone" type="tel" autoComplete="tel-national" inputMode="tel" maxLength={25} value={phoneInput} disabled={locked} onChange={e=>{setPhoneInput(e.target.value);setError("");}}/></TabsContent>
        <TabsContent value="email" className="space-y-2 mt-4"><Label htmlFor="tracking-email">Email used in your enquiry</Label><Input id="tracking-email" type="email" autoComplete="email" maxLength={255} value={emailInput} disabled={locked} onChange={e=>{setEmailInput(e.target.value);setError("");}}/></TabsContent>
      </Tabs>
      <ContactVerification key={verificationKey} action="tracking_otp" onToken={setToken}/>
      <div className="flex gap-3"><Button variant="outline" onClick={onBack} disabled={locked}>Back</Button><Button onClick={()=>void requestCode()} disabled={locked || !token}>{busy==='request'?<><Loader2 className="h-4 w-4 mr-2 animate-spin" aria-hidden="true"/>Requesting…</>:'Request code'}</Button></div>
    </div>:<div className="space-y-4">
      <p role="status" className="text-sm">Code requested for {mask} by {requested.method==='phone'?'SMS':'email'}. Delivery may take a moment.</p>
      <div><Label htmlFor="tracking-code">Six-digit verification code</Label><div className="flex justify-center mt-3"><InputOTP id="tracking-code" aria-describedby="tracking-code-help" maxLength={6} pattern="[0-9]*" inputMode="numeric" autoComplete="one-time-code" disabled={locked} value={otp} onChange={value=>{setOtp(value);setError("");}}><InputOTPGroup>{[0,1,2,3,4,5].map(index=><InputOTPSlot key={index} index={index}/>)}</InputOTPGroup></InputOTP></div><p id="tracking-code-help" className="text-xs text-muted-foreground mt-2">Codes expire after 10 minutes and can be used once.</p></div>
      <Button className="w-full" onClick={()=>void verifyCode()} disabled={locked || !/^\d{6}$/.test(otp)}>{busy==='verify'?'Verifying…':'Verify code'}</Button>
      {cooldown>0?<p className="text-sm text-muted-foreground">Request another code in {cooldown}s.</p>:<><ContactVerification key={verificationKey} action="tracking_otp" onToken={setToken}/><Button variant="outline" onClick={()=>void requestCode()} disabled={locked || !token}><RefreshCw className="h-4 w-4 mr-2" aria-hidden="true"/>Request a new code</Button></>}
      <div className="flex flex-wrap gap-2"><Button variant="ghost" disabled={locked} onClick={reset}>Use a different contact</Button><Button variant="link" disabled={locked} onClick={onBack}>Back</Button></div>
    </div>}
    {error&&<p role="alert" className="text-sm text-destructive rounded-md bg-destructive/10 p-3">{error}</p>}
  </div>;
}
