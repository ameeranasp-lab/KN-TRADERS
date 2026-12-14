import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import ts from 'typescript';
import { beforeEach, describe, expect, it, vi } from 'vitest';
let handler:(req:Request)=>Promise<Response>;
const env:Record<string,string>={};
const provider=vi.fn(),getUser=vi.fn(),rpc=vi.fn(),read=vi.fn(),createClient=vi.fn();
const id='11111111-1111-4111-8111-111111111111';
let booking:Record<string,unknown>;
const request=(body:unknown={booking:{id},status:'accepted'},token='server-secret')=>new Request('https://example.test/notification',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(body)});
beforeEach(()=>{
 vi.resetAllMocks();for(const key of Object.keys(env))delete env[key];
 Object.assign(env,{SUPABASE_URL:'https://example.test',SUPABASE_SERVICE_ROLE_KEY:'server-secret',SUPABASE_ANON_KEY:'publishable',RESEND_API_KEY:'synthetic-resend',BOOKING_FROM_EMAIL:'KN TRADERS <test@verified.example.test>'});
 booking={id,status:'accepted',email:'stored-customer@example.test',name:'Stored Customer',address:'Pattambi test yard',preferred_date:'2026-11-01',preferred_time:'10:00 AM - 12:00 PM',scrap_items:[{category:'Electronics',material:'Laptop',quantity:2,weight:2,unit:'piece',rate:1000}],total_estimate:2000};
 read.mockImplementation(async()=>({data:booking,error:null}));
 provider.mockImplementation(async()=>new Response('{"id":"synthetic-message"}'));
 getUser.mockResolvedValue({data:{user:{id:'staff'}},error:null});rpc.mockResolvedValue({data:true,error:null});
 const client={auth:{getUser},rpc,from:()=>({select:()=>({eq:()=>({maybeSingle:read})})})};
 createClient.mockReturnValue(client);
 const source=readFileSync('supabase/functions/send-customer-notification/index.ts','utf8').replace(/^import .*;\n/gm,'');
 const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 new Function('Deno','createClient','fetch','crypto',js)({env:{get:(key:string)=>env[key]},serve:(value:typeof handler)=>{handler=value;}},createClient,provider,webcrypto);
});
describe('authorized customer notification acknowledgement',()=>{
 it('rejects unauthenticated requests before reading customer records',async()=>{
  expect((await handler(new Request('https://example.test/notification',{method:'POST'}))).status).toBe(401);
  getUser.mockResolvedValue({data:{user:null},error:{message:'invalid session'}});
  expect((await handler(request(undefined,'ordinary-user'))).status).toBe(401);
  expect(read).not.toHaveBeenCalled();expect(provider).not.toHaveBeenCalled();
 });
 it('uses the authenticated caller JWT for the booking RLS read and rejects an invisible booking',async()=>{
  read.mockResolvedValue({data:null,error:null});
  expect((await handler(request(undefined,'workspace-member'))).status).toBe(403);
  expect(getUser).toHaveBeenCalledOnce();
  expect(createClient).toHaveBeenCalledOnce();
  expect(createClient).toHaveBeenCalledWith('https://example.test','publishable',expect.objectContaining({global:{headers:{Authorization:'Bearer workspace-member'}}}));
  expect(read).toHaveBeenCalledOnce();expect(rpc).not.toHaveBeenCalled();expect(provider).not.toHaveBeenCalled();
 });
 it('permits a booking visible through caller RLS without relying on a global admin role',async()=>{
  rpc.mockResolvedValue({data:false,error:null});
  expect(await (await handler(request(undefined,'workspace-member'))).json()).toEqual({accepted:true});
  expect(getUser).toHaveBeenCalledOnce();expect(rpc).not.toHaveBeenCalled();
  expect(createClient.mock.calls[0][1]).toBe('publishable');
 });
 it('requires an administrator before sending a custom message to a customer',async()=>{
  rpc.mockResolvedValue({data:false,error:null});
  const customRequest=request({booking:{id},status:'accepted',customMessage:'Please call our office.'},'workspace-member');
  expect((await handler(customRequest)).status).toBe(403);
  expect(rpc).toHaveBeenCalledWith('has_role',{_user_id:'staff',_role:'admin'});
  expect(provider).not.toHaveBeenCalled();
  rpc.mockResolvedValue({data:true,error:null});
  expect((await handler(request({booking:{id},status:'accepted',customMessage:'Please call our office.'},'workspace-member'))).status).toBe(200);
  expect(provider).toHaveBeenCalledOnce();
 });
 it('reserves privileged booking reads for an exact service-role request',async()=>{
  expect((await handler(request())).status).toBe(200);
  expect(getUser).not.toHaveBeenCalled();expect(rpc).not.toHaveBeenCalled();
  expect(createClient).toHaveBeenCalledWith('https://example.test','server-secret',expect.objectContaining({global:{headers:{Authorization:'Bearer server-secret'}}}));
 });
 it('requires a saved matching decision and configured verified sender',async()=>{
  booking.status='pending';expect((await handler(request())).status).toBe(409);
  booking.status='accepted';delete env.BOOKING_FROM_EMAIL;expect((await handler(request())).status).toBe(503);
  expect(provider).not.toHaveBeenCalled();
 });
 it('sends canonical stored details with correct units and a deterministic provider idempotency key',async()=>{
  const body={booking:{id,email:'injected@example.test',name:'Wrong name'},status:'accepted',customMessage:'<script>untrusted text</script>'};
  expect(await (await handler(request(body))).json()).toEqual({accepted:true});
  const first=provider.mock.calls[0][1],payload=JSON.parse(first.body);
  expect(payload.to).toEqual(['stored-customer@example.test']);
  expect(payload.html).toContain('KN TRADERS');expect(payload.html).toContain('2 piece');
  expect(payload.html).not.toContain('Kerala Scrap App');expect(payload.html).not.toContain('<script>');
  expect(payload.html).toContain('&lt;script&gt;');
  await handler(request(body));
  expect(provider.mock.calls[1][1].headers['Idempotency-Key']).toBe(first.headers['Idempotency-Key']);
 });
 it('does not report success on provider failure or missing customer email',async()=>{
  provider.mockImplementation(async()=>new Response('{"message":"private failure"}',{status:422}));
  const response=await handler(request());expect(response.status).toBe(502);expect(await response.json()).not.toHaveProperty('accepted');
  booking.email=null;expect(await (await handler(request())).json()).toEqual({accepted:false,reason:'no_email'});
  expect(provider).toHaveBeenCalledTimes(1);
 });
});
