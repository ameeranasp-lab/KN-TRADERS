// Public enquiry endpoint. Only the configured business inbox can receive messages.
Deno.serve(async (req: Request) => {
  const origin = Deno.env.get('CONTACT_ALLOWED_ORIGIN') || 'https://sell-your-scrap.lovable.app';
  const headers = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin', 'Cache-Control': 'no-store' };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), {status, headers});
  if (req.headers.get('origin') && req.headers.get('origin') !== origin) return reply({error:'Origin not allowed'},403);
  if (req.method === 'OPTIONS') return new Response(null,{status:204,headers});
  if (req.method !== 'POST') return reply({error:'Method not allowed'},405);
  if (Deno.env.get('LEGACY_CONTACT_EMAIL_ENABLED') !== 'true') return reply({error:'This email-only endpoint is retired. Use the saved service-request flow.'},410);
  const apiKey = Deno.env.get('RESEND_API_KEY');
  const sender = Deno.env.get('CONTACT_FROM_EMAIL');
  const captchaSecret = Deno.env.get('TURNSTILE_SECRET_KEY');
  if (!apiKey || !sender || !captchaSecret) return reply({error:'Email enquiries are temporarily unavailable. Please call or WhatsApp our team.'},503);
  try {
    const raw = await req.text();
    if (raw.length > 12000) return reply({error:'Enquiry is too long.'},400);
    const input = JSON.parse(raw);
    const valid = (v: unknown, min: number, max: number) => typeof v === 'string' && v.trim().length >= min && v.length <= max;
    if (!valid(input.name,2,100) || !valid(input.email,3,254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) || !valid(input.phone,0,30) || !valid(input.message,10,5000) || !valid(input.token,1,2048) || !/^[\da-f-]{36}$/i.test(input.requestId)) return reply({error:'Please check your name, email and message.'},400);
    const captcha = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {method:'POST',signal:AbortSignal.timeout(10000),headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:captchaSecret,response:input.token})});
    const verification = await captcha.json();
    if (!captcha.ok || !verification.success || verification.hostname !== new URL(origin).hostname || verification.action !== 'contact') return reply({error:'Verification expired. Please verify again.'},400);
    const response = await fetch('https://api.resend.com/emails', {method:'POST',signal:AbortSignal.timeout(15000),headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json','Idempotency-Key':`contact-${input.requestId}`},body:JSON.stringify({from:sender,to:['info@kntraders.com','kntraders1975@gmail.com'],reply_to:input.email.trim(),subject:'KN TRADERS website enquiry',text:`Name: ${input.name.trim()}\nEmail: ${input.email.trim()}\nPhone: ${input.phone.trim() || 'Not supplied'}\n\n${input.message.trim()}`})});
    const result = await response.json();
    if (!response.ok || typeof result.id !== 'string') return reply({error:'We could not submit your enquiry. Please retry or contact us directly.'},502);
    return reply({accepted:true}); // Provider acceptance is not proof of inbox delivery.
  } catch { return reply({error:'Submission could not be confirmed. Please retry or contact us directly.'},502); }
});
