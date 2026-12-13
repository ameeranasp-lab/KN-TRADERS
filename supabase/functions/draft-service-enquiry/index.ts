import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';
import { createDraftHandler } from './handler.ts';
const env=(key:string)=>Deno.env.get(key)||'';
serve(createDraftHandler({
 async staffSource(token,workspace,request){
  const client=createClient(env('SUPABASE_URL'),env('SUPABASE_ANON_KEY'),{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:user,error:authError}=await client.auth.getUser(token);if(authError||!user.user)return null;
  // The caller's JWT and existing RLS enforce workspace membership. Never use service role for this read.
  const {data,error}=await client.from('service_requests').select('service,status,details').eq('workspace_id',workspace).eq('id',request).maybeSingle();
  return error||!data?null:JSON.stringify(data);
 },
 async allow(req){
  const admin=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'),{auth:{persistSession:false,autoRefreshToken:false}});
  const ip=(req.headers.get('x-forwarded-for')||req.headers.get('cf-connecting-ip')||'unknown').split(',')[0].trim().slice(0,100);
  const {count,error}=await admin.from('upload_rate_limits').select('*',{count:'exact',head:true}).eq('ip_address',ip).gte('created_at',new Date(Date.now()-3600000).toISOString());
  if(error||typeof count!=='number'||!Number.isInteger(count)||count<0||count>=20)return false;
  const {error:insertError}=await admin.from('upload_rate_limits').insert({ip_address:ip,session_id:crypto.randomUUID()});return !insertError;
 },
 async complete(system,text){
  const key=env('LOVABLE_API_KEY');if(!key)throw new Error('unconfigured');
  const response=await fetch('https://ai.gateway.lovable.dev/v1/chat/completions',{method:'POST',signal:AbortSignal.timeout(45000),headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model:'openai/gpt-5.6-sol',reasoning_effort:'none',max_completion_tokens:2400,response_format:{type:'json_object'},messages:[{role:'system',content:system},{role:'user',content:text}]})});
  if(!response.ok)throw new Error('provider_unavailable');
  const data=await response.json();const content=data.choices?.[0]?.message?.content;
  if(typeof content!=='string'||content.length>20000)throw new Error('invalid_output');return JSON.parse(content);
 }
}));
