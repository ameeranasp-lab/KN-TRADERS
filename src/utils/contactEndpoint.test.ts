import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { beforeEach, describe, expect, it, vi } from 'vitest';
let handler:(req:Request)=>Promise<Response>;
const fetchMock=vi.fn();
const env:Record<string,string>={};
const input={name:'Test Customer',email:'customer@example.com',phone:'1234567890',message:'Copper scrap enquiry for a bulk lot',token:'verified-test-token',requestId:'12345678-1234-1234-1234-123456789012'};
const request=(body:unknown=input)=>new Request('https://example.test/contact-enquiry',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
beforeEach(()=>{
 vi.resetAllMocks();for(const key of Object.keys(env))delete env[key];Object.assign(env,{LEGACY_CONTACT_EMAIL_ENABLED:'true',RESEND_API_KEY:'test',CONTACT_FROM_EMAIL:'test@example.com',TURNSTILE_SECRET_KEY:'test'});
 const code=ts.transpileModule(readFileSync('supabase/functions/contact-enquiry/index.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 new Function('Deno','fetch',code)({env:{get:(k:string)=>env[k]},serve:(h:typeof handler)=>{handler=h;}},fetchMock);
});
describe('legacy contact email acceptance',()=>{
 it('is retired by default and cannot send an unsaved enquiry',async()=>{delete env.LEGACY_CONTACT_EMAIL_ENABLED;expect((await handler(request())).status).toBe(410);expect(fetchMock).not.toHaveBeenCalled();});
 it('fails closed when setup or input is missing',async()=>{
  delete env.RESEND_API_KEY;
  expect((await handler(request())).status).toBe(503);expect(fetchMock).not.toHaveBeenCalled();
  env.RESEND_API_KEY='test';expect((await handler(request({...input,email:'bad'}))).status).toBe(400);
 });
 it('rejects failed verification without sending email',async()=>{
  fetchMock.mockResolvedValue(new Response(JSON.stringify({success:false})));
  expect((await handler(request())).status).toBe(400);expect(fetchMock).toHaveBeenCalledTimes(1);
 });
 it('sends only to the confirmed inbox and reports provider acceptance',async()=>{
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({success:true,hostname:'sell-your-scrap.lovable.app',action:'contact'}))).mockResolvedValueOnce(new Response(JSON.stringify({id:'email-id'})));
  expect(await (await handler(request())).json()).toEqual({accepted:true});
  const sent=JSON.parse(fetchMock.mock.calls[1][1].body);expect(sent.to).toEqual(['info@kntraders.com','kntraders1975@gmail.com']);expect(sent.reply_to).toBe(input.email);
 });
 it('does not claim success when the provider fails',async()=>{
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({success:true,hostname:'sell-your-scrap.lovable.app',action:'contact'}))).mockResolvedValueOnce(new Response('{}',{status:500}));
  const response=await handler(request());expect(response.status).toBe(502);expect(await response.json()).not.toHaveProperty('accepted');
 });
});
