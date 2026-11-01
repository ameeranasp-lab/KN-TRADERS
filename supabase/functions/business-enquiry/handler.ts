export type Division = 'LOGISTICS' | 'REAL_ESTATE' | 'CORPORATE' | 'INTERNATIONAL';
export type EnquiryInput = {
  requestId: string; division: Division; name: string; phone: string; email: string;
  company: string; consent: true; details: Record<string, string>; token: string;
};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fields: Record<Division, string[]> = {
  LOGISTICS: ['origin','destination','originPin','destinationPin','date','flexibility','cargo','weight','unit','dimensions','packages','loading','unloading','notes','category','packaging','vehicle','frequency','access','handling'],
  REAL_ESTATE: ['intent','type','location','budget','area','areaUnit','bedrooms','timing','features','visitDate','visitTime','role','notes','priorities','furnishing','readiness'],
  CORPORATE: ['service','location','requirement'],
  INTERNATIONAL: ['service','country','timezone','requirement'],
};
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export function validateEnquiry(raw: unknown): EnquiryInput | null {
  if (!object(raw) || typeof raw.division !== 'string' || !Object.prototype.hasOwnProperty.call(fields, raw.division)) return null;
  const division = raw.division as Division;
  const text = (v: unknown, min: number, max: number) => typeof v === 'string' && v.trim().length >= min && v.length <= max && !Array.from(v).some(c => { const code=c.charCodeAt(0); return code<32 && ![9,10,13].includes(code); });
  if (!text(raw.requestId,36,36) || !uuid.test(raw.requestId as string) || !text(raw.name,2,100) || !text(raw.phone,7,30) || !/^[+\d ()-]+$/.test(raw.phone as string) || (raw.phone as string).replace(/\D/g,'').length < 7 || !text(raw.email,0,254) || (raw.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.email as string)) || !text(raw.company,0,160) || raw.consent !== true || !text(raw.token,1,2048) || !object(raw.details)) return null;
  const details: Record<string,string> = {};
  for (const [key,value] of Object.entries(raw.details)) {
    if (!fields[division].includes(key) || !text(value,0,1200)) return null;
    details[key] = (value as string).trim();
  }
  const required = division === 'LOGISTICS' ? ['origin','destination','cargo'] : division === 'REAL_ESTATE' ? ['intent','type','location'] : division === 'INTERNATIONAL' ? ['country','requirement'] : ['service','requirement'];
  if (required.some(k => !details[k] || details[k].length < 2)) return null;
  for (const k of ['weight','area']) if (details[k] && (!Number.isFinite(Number(details[k])) || Number(details[k]) <= 0)) return null;
  if (division === 'LOGISTICS' && ['originPin','destinationPin'].some(key=>details[key] && !/^[1-9]\d{5}$/.test(details[key]))) return null;
  if (division === 'LOGISTICS' && details.unit && !['kg','tonnes'].includes(details.unit)) return null;
  if (division === 'REAL_ESTATE' && details.areaUnit && !['sq ft','sq m','cents','acres'].includes(details.areaUnit)) return null;
  for (const k of ['date','visitDate']) if (details[k] && (!/^\d{4}-\d{2}-\d{2}$/.test(details[k]) || !Number.isFinite(Date.parse(details[k])) || new Date(details[k]).toISOString().slice(0,10) !== details[k])) return null;
  return {requestId:raw.requestId as string,division,name:(raw.name as string).trim(),phone:(raw.phone as string).trim(),email:(raw.email as string).trim(),company:(raw.company as string).trim(),consent:true,details,token:raw.token as string};
}
export type Dependencies = {
  env: (name: string) => string | undefined;
  fetch: typeof fetch;
  digest: (value: string) => Promise<string>;
};
/** No public read API; returns a reference only after the database acknowledges storage. */
export function createBusinessEnquiryHandler(deps: Dependencies) {
  return async (req: Request): Promise<Response> => {
    const origin = deps.env('BUSINESS_ALLOWED_ORIGIN');
    const headers = { 'Content-Type':'application/json', 'Access-Control-Allow-Origin':origin || 'null', 'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods':'POST, OPTIONS', 'Vary':'Origin', 'Cache-Control':'no-store' };
    const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body),{status,headers});
    if (!origin || deps.env('BUSINESS_ENQUIRIES_ENABLED') !== 'true') return reply({error:'Online enquiries are unavailable. Please call or WhatsApp our team.'},503);
    if (req.headers.get('origin') !== origin) return reply({error:'Origin not allowed.'},403);
    if (req.method === 'OPTIONS') return new Response(null,{status:204,headers});
    if (req.method !== 'POST') return reply({error:'Method not allowed.'},405);
    const secret = deps.env('TURNSTILE_SECRET_KEY');
    const dbUrl = deps.env('SUPABASE_URL');
    const serviceKey = deps.env('SUPABASE_SERVICE_ROLE_KEY');
    if (!secret || !dbUrl || !serviceKey) return reply({error:'Online enquiries are unavailable. Please contact us directly.'},503);
    try {
      // Bound the stream as well as Content-Length, which a client can omit.
      const reader = req.body?.getReader();
      if (!reader) return reply({error:'Missing enquiry.'},400);
      const chunks: Uint8Array[] = []; let size = 0;
      while (true) { const part = await reader.read(); if (part.done) break; size += part.value.byteLength; if (size > 24000) { await reader.cancel(); return reply({error:'Enquiry is too long.'},413); } chunks.push(part.value); }
      const bytes = new Uint8Array(size); let offset=0; for (const chunk of chunks) { bytes.set(chunk,offset); offset+=chunk.byteLength; }
      let raw: unknown;
      try { raw=JSON.parse(new TextDecoder().decode(bytes)); } catch { return reply({error:'Invalid enquiry.'},400); }
      const input = validateEnquiry(raw);
      if (!input) return reply({error:'Please check your contact details, requirement and consent.'},400);
      const captcha = await deps.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',signal:AbortSignal.timeout(10000),headers:{'Content-Type':'application/json'},body:JSON.stringify({secret,response:input.token})});
      const verification = await captcha.json();
      if (!captcha.ok || !verification.success || verification.hostname !== new URL(origin).hostname || verification.action !== 'business_enquiry') return reply({error:'Verification expired. Please verify again.'},400);
      const { token: _token, ...payload } = input;
      const senderHash = await deps.digest(`${serviceKey}:${input.phone.replace(/\D/g,'')}`);
      const stored = await deps.fetch(`${dbUrl}/rest/v1/rpc/submit_business_enquiry`,{method:'POST',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json',apikey:serviceKey,Authorization:`Bearer ${serviceKey}`},body:JSON.stringify({p_request_id:input.requestId,p_payload:payload,p_sender_hash:senderHash})});
      const result = await stored.json();
      if (!stored.ok) {
        if (result.code === 'P0001' && result.message === 'rate_limit') return reply({error:'Too many enquiries. Please call us or try again later.'},429);
        if (result.code === 'P0001' && result.message === 'request_conflict') return reply({error:'This request has already been used. Please start a new enquiry.'},409);
        return reply({error:'Storage could not be confirmed. Your form is unchanged; please retry or contact us.'},502);
      }
      if (typeof result.reference !== 'string' || !/^KN-[0-9A-F]{20}$/.test(result.reference)) return reply({error:'Storage could not be confirmed. Please contact us.'},502);
      return reply({stored:true,reference:result.reference});
    } catch { return reply({error:'Submission could not be confirmed. Your form is unchanged; please retry or contact us.'},502); }
  };
}
