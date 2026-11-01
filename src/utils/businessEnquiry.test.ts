import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBusinessEnquiryHandler, validateEnquiry } from '../../supabase/functions/business-enquiry/handler';
const reference='KN-0123456789ABCDEF0123';
const input={requestId:'12345678-1234-4234-8234-123456789012',division:'LOGISTICS',name:'Test Customer',phone:'+91 9999999999',email:'customer@example.test',company:'Test business',details:{origin:'Pattambi',destination:'Kochi',cargo:'Packed machine',unit:'kg'},consent:true,token:'test-token'};
const env:Record<string,string>={};
const fetchMock=vi.fn();
const digest=vi.fn(async()=> 'a'.repeat(64));
const handler=createBusinessEnquiryHandler({env:k=>env[k],fetch:fetchMock,digest});
const request=(body:unknown=input,origin='https://kntraders.com')=>new Request('https://example.test/business-enquiry',{method:'POST',headers:{Origin:origin},body:JSON.stringify(body)});
const verified=()=>fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({success:true,hostname:'kntraders.com',action:'business_enquiry'})));
beforeEach(()=>{vi.resetAllMocks();digest.mockResolvedValue('a'.repeat(64));for(const k in env)delete env[k];Object.assign(env,{BUSINESS_ALLOWED_ORIGIN:'https://kntraders.com',BUSINESS_ENQUIRIES_ENABLED:'true',TURNSTILE_SECRET_KEY:'test-only',SUPABASE_URL:'https://example.test',SUPABASE_SERVICE_ROLE_KEY:'test-only'});});
describe('business enquiry boundary',()=>{
 it('rejects consent omission, unknown division, unsafe details and malformed inputs',()=>{
  for(const bad of [{...input,consent:false},{...input,division:'SCRAP'},{...input,details:{...input.details,status:'closed'}},{...input,details:[]},{...input,phone:'arbitrary text'},{...input,name:'\u0000bad'},{...input,email:'bad-email'},{...input,requestId:'not-a-uuid'},{...input,details:{...input.details,weight:'-1'}},{...input,details:{...input.details,date:'2026-02-31'}}])expect(validateEnquiry(bad)).toBeNull();
  expect(validateEnquiry(input)?.name).toBe(input.name);
 });
 it('validates each specialized requirement independently',()=>{
  expect(validateEnquiry({...input,division:'REAL_ESTATE',details:{intent:'Discuss buying',type:'Land',location:'Pattambi',area:'10',areaUnit:'cents'}})).not.toBeNull();
  expect(validateEnquiry({...input,division:'REAL_ESTATE',details:{intent:'Discuss buying'}})).toBeNull();
  expect(validateEnquiry({...input,division:'INTERNATIONAL',details:{country:'India',requirement:'Business enquiry'}})).not.toBeNull();
  expect(validateEnquiry({...input,division:'CORPORATE',details:{service:'General',requirement:'A company enquiry'}})).not.toBeNull();
 });
 it('fails closed when activation or credentials are missing',async()=>{
  delete env.BUSINESS_ENQUIRIES_ENABLED;expect((await handler(request())).status).toBe(503);
  env.BUSINESS_ENQUIRIES_ENABLED='true';delete env.TURNSTILE_SECRET_KEY;expect((await handler(request())).status).toBe(503);expect(fetchMock).not.toHaveBeenCalled();
 });
 it('restricts origins, methods and body size',async()=>{
  expect((await handler(request(input,'https://unrelated.example'))).status).toBe(403);
  expect((await handler(new Request('https://example.test',{headers:{Origin:env.BUSINESS_ALLOWED_ORIGIN}}))).status).toBe(405);
  expect((await handler(request({...input,token:'x'.repeat(25000)}))).status).toBe(413);
  expect(fetchMock).not.toHaveBeenCalled();
 });
 it.each([{success:false},{success:true,hostname:'wrong.example',action:'business_enquiry'},{success:true,hostname:'kntraders.com',action:'contact'}])('rejects CAPTCHA result %j before storage',async result=>{
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(result)));expect((await handler(request())).status).toBe(400);expect(fetchMock).toHaveBeenCalledTimes(1);
 });
 it('returns a reference only after database acceptance, without sending notifications',async()=>{
  verified();fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({reference})));
  expect(await (await handler(request())).json()).toEqual({stored:true,reference});
  expect(fetchMock).toHaveBeenCalledTimes(2);
  const sent=JSON.parse(fetchMock.mock.calls[1][1].body);
  expect(sent.p_payload).not.toHaveProperty('token');expect(sent.p_payload.consent).toBe(true);expect(sent.p_request_id).toBe(input.requestId);expect(sent.p_sender_hash).toBe('a'.repeat(64));
 });
 it.each([{code:'P0001',message:'rate_limit',status:429},{code:'P0001',message:'request_conflict',status:409},{code:'XX000',message:'private database detail',status:502}])('handles database failure $status without success or leaking details',async failure=>{
  verified();fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(failure),{status:400}));const response=await handler(request());expect(response.status).toBe(failure.status);const result=await response.json();expect(result).not.toHaveProperty('stored');expect(JSON.stringify(result)).not.toContain('private database detail');
 });
 it('rejects malformed database acknowledgement',async()=>{
  verified();fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({reference:'fake'})));expect((await handler(request())).status).toBe(502);
 });
 it('handles network exceptions without reporting submission',async()=>{
  fetchMock.mockRejectedValue(new Error('unavailable'));expect((await handler(request())).status).toBe(502);
 });
});

it('retains optional logistics PINs but rejects malformed codes before storage',()=>{
 const withPins={...input,details:{...input.details,originPin:'679303',destinationPin:'682001'}};
 expect(validateEnquiry(withPins)?.details).toMatchObject({originPin:'679303',destinationPin:'682001'});
 expect(validateEnquiry({...withPins,details:{...withPins.details,originPin:'012345'}})).toBeNull();
 expect(validateEnquiry({...withPins,details:{...withPins.details,destinationPin:'682'}})).toBeNull();
});
