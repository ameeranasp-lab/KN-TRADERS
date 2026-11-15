import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";

const MAX_BODY_BYTES = 8192;
const MAX_ATTEMPTS = 3;
const PUBLIC_BOOKING_FIELDS = "id,created_at,name,phone,email,address,preferred_date,preferred_time,scrap_items,total_estimate,status";
const unavailable = "Tracking verification is unavailable. Please call or WhatsApp KN TRADERS.";
class InputError extends Error {}

async function readBody(req: Request): Promise<Record<string, unknown>> {
  const reader = req.body?.getReader();
  if (!reader) throw new InputError("A request body is required.");
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const result = await reader.read();
      if (result.done) break;
      length += result.value.byteLength;
      if (length > MAX_BODY_BYTES) { await reader.cancel(); throw new InputError("Request is too large."); }
      chunks.push(result.value);
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    const value: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new InputError("Invalid request.");
    return value as Record<string, unknown>;
  } catch (error) {
    if (error instanceof InputError) throw error;
    throw new InputError("Invalid request body.");
  } finally { reader.releaseLock(); }
}
function generateCode() {
  // Rejection sampling avoids modulo bias.
  const data = new Uint32Array(1);
  do { crypto.getRandomValues(data); } while (data[0] >= 4294800000);
  return String(100000 + data[0] % 900000);
}
async function digest(identifier: string, code: string, secret: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(identifier + "\0" + code));
  return "v1:" + Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2,"0")).join("");
}
function equalDigest(a: string, b: string) {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i=0;i<a.length;i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

Deno.serve(async (req: Request) => {
  const allowedOrigin = Deno.env.get("TRACKING_ALLOWED_ORIGIN") || "https://kntraders.com";
  const headers = {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "authorization,x-client-info,apikey,content-type",
    "Access-Control-Allow-Methods": "POST,OPTIONS",
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin",
  };
  const reply = (status: number, body: Record<string,unknown>) => new Response(JSON.stringify(body), {status,headers});
  if (req.headers.get("origin") && req.headers.get("origin") !== allowedOrigin) return reply(403,{error:"Origin not allowed."});
  if (req.method === "OPTIONS") return new Response(null,{headers});
  if (req.method !== "POST") return reply(405,{error:"Use POST."});
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return reply(415,{error:"Use a JSON request."});
  if (Number(req.headers.get("content-length") || 0) > MAX_BODY_BYTES) return reply(413,{error:"Request is too large."});
  try {
    const body = await readBody(req);
    const { action, method, otp, token } = body;
    if (typeof action!=="string" || !["request","verify"].includes(action) || typeof method!=="string" || !["phone","email"].includes(method)) return reply(400,{error:"Invalid action or verification method."});
    const value = method === "email" ? body.email : body.phone;
    if (typeof value !== "string" || value.length > 255) return reply(400,{error:"Invalid contact details."});
    const identifier = method === "email" ? value.trim().toLowerCase() : value.replace(/[\s\-()]/g,"").replace(/^(?:\+91|0091)/,"");
    if (method === "email" ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) : !/^[6-9]\d{9}$/.test(identifier)) return reply(400,{error:"Enter a valid email or Indian mobile number."});
    const secret = Deno.env.get("TRACKING_OTP_SECRET") || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const url = Deno.env.get("SUPABASE_URL");
    if (Deno.env.get("TRACKING_OTP_ENABLED") !== "true" || secret.length < 32 || !serviceKey || !url) return reply(503,{error:unavailable});
    const supabase = createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
    // Service-role reads bypass RLS: resolve the tenant from server configuration,
    // never from a caller-supplied workspace ID or the contact identifier.
    const {data:workspace,error:workspaceError}=await supabase.from("workspaces").select("id")
      .eq("public_origin",allowedOrigin).eq("active",true).maybeSingle();
    if(workspaceError || typeof workspace?.id!=="string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(workspace.id)) return reply(503,{error:unavailable});
    // The legacy TEXT column can namespace both delivery method and tenant.
    // Unscoped historical OTPs are intentionally unusable after this upgrade.
    const otpIdentifier=`${workspace.id}:${method}:${identifier}`;
    const now = new Date().toISOString();

    if (action === "request") {
      const captchaSecret = Deno.env.get("TURNSTILE_SECRET_KEY");
      const resendKey = Deno.env.get("RESEND_API_KEY");
      const from = Deno.env.get("TRACKING_FROM_EMAIL");
      const account = Deno.env.get("TWILIO_ACCOUNT_SID");
      const auth = Deno.env.get("TWILIO_AUTH_TOKEN");
      const messagingService = Deno.env.get("TWILIO_MESSAGING_SERVICE_SID");
      if (!captchaSecret || (method === "email"
        ? !resendKey || !from || /@resend\.dev\b/i.test(from)
        : !/^AC[0-9a-f]{32}$/i.test(account || "") || !auth || !/^MG[0-9a-f]{32}$/i.test(messagingService || ""))) return reply(503,{error:unavailable});
      if (typeof token !== "string" || !token || token.length > 2048) return reply(400,{error:"Complete verification before requesting a code."});
      const verificationResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({secret:captchaSecret,response:token}),signal:AbortSignal.timeout(8000),
      });
      const verification = await verificationResponse.json();
      if (!verificationResponse.ok || verification.success !== true || verification.hostname !== new URL(allowedOrigin).hostname || verification.action !== "tracking_otp") return reply(400,{error:"Verification failed. Please verify again."});
      const {count,error:limitError} = await supabase.from("order_tracking_otp")
        .select("id",{count:"exact",head:true}).eq("phone",otpIdentifier).gte("created_at",new Date(Date.now()-3600000).toISOString());
      // This legacy per-identifier limit is not an atomic global quota. Keep provider spend/fraud limits enabled.
      if (limitError || count === null || !Number.isFinite(count)) return reply(503,{error:unavailable});
      if (count >= 5) return reply(429,{error:"Too many requests. Please try again later."});
      const code = generateCode();
      const {data:record,error:insertError} = await supabase.from("order_tracking_otp")
        .insert({phone:otpIdentifier,otp_code:await digest(otpIdentifier,code,secret)})
        .select("id").single();
      if (insertError || !record?.id) return reply(503,{error:unavailable});
      let accepted = false;
      try {
        if (method === "email") {
          const response = await fetch("https://api.resend.com/emails",{
            method:"POST",headers:{"Authorization":"Bearer "+resendKey,"Content-Type":"application/json","Idempotency-Key":"tracking-"+record.id},
            body:JSON.stringify({from,to:[identifier],subject:"Your KN TRADERS tracking verification code",text:"Your KN TRADERS verification code is "+code+". It expires in 10 minutes. Do not share it. If you did not request it, ignore this message."}),
            signal:AbortSignal.timeout(8000),
          });
          const receipt = await response.json();
          accepted = response.ok && typeof receipt.id === "string" && receipt.id.length > 0;
        } else {
          const response = await fetch("https://api.twilio.com/2010-04-01/Accounts/"+account+"/Messages.json",{
            method:"POST",headers:{"Authorization":"Basic "+btoa(account+":"+auth),"Content-Type":"application/x-www-form-urlencoded"},
            body:new URLSearchParams({To:"+91"+identifier,MessagingServiceSid:messagingService!,Body:"Your KN TRADERS tracking code is "+code+". Valid for 10 minutes. Do not share it."}),
            signal:AbortSignal.timeout(8000),
          });
          const receipt = await response.json();
          accepted = response.ok && /^SM[0-9a-f]{32}$/i.test(receipt.sid || "") && ["accepted","queued","sending","sent","delivered"].includes(receipt.status);
        }
      } catch { accepted = false; }
      if (!accepted) {
        // Retain the attempt for rate limiting, but make a failed delivery unusable.
        await supabase.from("order_tracking_otp").update({verified_at:now}).eq("id",record.id).eq("phone",otpIdentifier).is("verified_at",null);
        return reply(502,{error:"The verification provider did not confirm the request. Please try again or contact us."});
      }
      // Do not reveal whether the identifier has bookings. Provider acknowledgement is not delivery confirmation.
      return reply(200,{success:true,accepted:true,message:"Verification provider accepted the request. Check your "+(method === "email"?"email":"SMS")+".",expiresIn:600});
    }

    if (typeof otp !== "string" || !/^\d{6}$/.test(otp)) return reply(400,{error:"Enter the six-digit verification code."});
    // Inspect the latest request, even if already used: older requests must never resurface.
    const {data:record,error:lookupError} = await supabase.from("order_tracking_otp")
      .select("id,otp_code,attempts,verified_at,expires_at").eq("phone",otpIdentifier)
      .order("created_at",{ascending:false}).order("id",{ascending:false}).limit(1).maybeSingle();
    if (lookupError) return reply(503,{error:unavailable});
    if (!record || record.verified_at || !Number.isFinite(new Date(record.expires_at).getTime()) || new Date(record.expires_at).getTime() <= Date.now() || record.attempts >= MAX_ATTEMPTS || !String(record.otp_code).startsWith("v1:")) return reply(400,{error:"Code expired or unavailable. Request a new code."});
    const attempt = record.attempts + 1;
    const {data:claim,error:claimError} = await supabase.from("order_tracking_otp")
      .update({attempts:attempt}).eq("id",record.id).eq("phone",otpIdentifier).eq("attempts",record.attempts).is("verified_at",null).gt("expires_at",now).select("id").maybeSingle();
    if (claimError) return reply(503,{error:unavailable});
    if (!claim) return reply(409,{error:"Verification changed. Please try again."});
    if (!equalDigest(record.otp_code,await digest(otpIdentifier,otp,secret))) return reply(400,{error:"Invalid code. Please try again or request a new code."});
    const {data:consumed,error:consumeError} = await supabase.from("order_tracking_otp")
      .update({verified_at:now}).eq("id",record.id).eq("phone",otpIdentifier).eq("attempts",attempt).is("verified_at",null).gt("expires_at",now).select("id").maybeSingle();
    if (consumeError) return reply(503,{error:unavailable});
    if (!consumed) return reply(409,{error:"This code has already been used. Request a new code."});
    const {data:bookings,error:bookingError} = await supabase.from("bookings").select(PUBLIC_BOOKING_FIELDS)
      .eq("workspace_id",workspace.id).eq(method === "email"?"email":"phone",identifier).order("created_at",{ascending:false}).limit(100);
    if (bookingError) return reply(503,{error:"History could not be loaded. Request a new code to retry, or contact us."});
    return reply(200,{success:true,verified:true,bookings:bookings || []});
  } catch (error) {
    if (error instanceof InputError) return reply(400,{error:error.message});
    console.error("Tracking verification failed; no code or contact details logged.");
    return reply(503,{error:unavailable});
  }
});
