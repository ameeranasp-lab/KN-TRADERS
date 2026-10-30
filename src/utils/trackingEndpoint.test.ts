import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import ts from 'typescript';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Row = Record<string, unknown>;
type Result = {data?:unknown;count?:number;error:unknown};
let handler:(request:Request)=>Promise<Response>;
let rows:Row[];
let bookingReads:number;
let failLimit:boolean;
let failClaim:boolean;
let providerFails:boolean;
let captcha:Row;
const env:Record<string,string>={};
const fetchMock=vi.fn();
const fields:string[]=[];
class Query {
 operation:'read'|'insert'|'update'='read'; payload:Row={}; filters:((row:Row)=>boolean)[]=[];
 selected=''; count=false; limitCount=Infinity; orders:{key:string;ascending:boolean}[]=[];
 constructor(readonly table:string){}
 select(value:string,options?:{count?:string}){this.selected=value;fields.push(value);this.count=options?.count==='exact';return this;}
 eq(key:string,value:unknown){this.filters.push(row=>row[key]===value);return this;}
 is(key:string,value:unknown){this.filters.push(row=>(row[key]??null)===value);return this;}
 gte(key:string,value:unknown){this.filters.push(row=>String(row[key])>=String(value));return this;}
 gt(key:string,value:unknown){this.filters.push(row=>String(row[key])>String(value));return this;}
 order(key:string,options?:{ascending?:boolean}){this.orders.push({key,ascending:options?.ascending!==false});return this;}
 limit(value:number){this.limitCount=value;return this;}
 insert(value:Row){this.operation='insert';this.payload=value;return this;}
 update(value:Row){this.operation='update';this.payload=value;return this;}
 async execute(single=false):Promise<Result>{
  if(this.table==='bookings'){bookingReads++;return {data:[],error:null};}
  if(this.count && failLimit)return {count:0,error:{message:'private database error'}};
  if(this.operation==='insert'){
   const row={id:String(rows.length+1),attempts:0,verified_at:null,created_at:new Date().toISOString(),expires_at:new Date(Date.now()+600000).toISOString(),...this.payload};
   rows.push(row);return {data:single?{id:row.id}:[{id:row.id}],error:null};
  }
  let matches=rows.filter(row=>this.filters.every(filter=>filter(row)));
  for(const {key,ascending} of [...this.orders].reverse())matches.sort((a,b)=>String(a[key]).localeCompare(String(b[key]))*(ascending?1:-1));
  matches=matches.slice(0,this.limitCount);
  if(this.operation==='update'){
   if(failClaim && Object.prototype.hasOwnProperty.call(this.payload,'attempts'))matches=[];
   for(const row of matches)Object.assign(row,this.payload);
  }
  return {data:single?(matches[0]?{...matches[0]}:null):matches.map(row=>({...row})),count:matches.length,error:null};
 }
 single(){return this.execute(true);}
 maybeSingle(){return this.execute(true);}
 then(resolve:(value:Result)=>unknown,reject?:(reason:unknown)=>unknown){return this.execute().then(resolve,reject);}
}
const request=(body:unknown,origin='https://kntraders.com')=>new Request('https://example.test/tracking',{method:'POST',headers:{'content-type':'application/json',origin},body:JSON.stringify(body)});
const input={action:'request',method:'email',email:' Customer@Example.test ',token:'synthetic-token'};
const verify=()=>handler(request({action:'verify',method:'email',email:'customer@example.test',otp:'223456'}));
beforeEach(()=>{
 rows=[];bookingReads=0;fields.length=0;failLimit=false;failClaim=false;providerFails=false;
 captcha={success:true,hostname:'kntraders.com',action:'tracking_otp'};
 vi.resetAllMocks();for(const key of Object.keys(env))delete env[key];
 Object.assign(env,{TRACKING_OTP_ENABLED:'true',TRACKING_OTP_SECRET:'synthetic-hmac-secret-at-least-32-bytes',SUPABASE_URL:'https://example.test',SUPABASE_SERVICE_ROLE_KEY:'synthetic-service-key',TURNSTILE_SECRET_KEY:'test-captcha',RESEND_API_KEY:'test-resend',TRACKING_FROM_EMAIL:'KN TRADERS <test@verified.example.test>'});
 fetchMock.mockImplementation(async(url:string)=>{
  if(url.includes('siteverify'))return new Response(JSON.stringify(captcha));
  if(providerFails)return new Response(JSON.stringify({message:'private provider failure'}),{status:500});
  return new Response(JSON.stringify(url.includes('twilio')?{sid:'SM'+'a'.repeat(32),status:'queued'}:{id:'synthetic-message'}));
 });
 const source=readFileSync('supabase/functions/send-tracking-otp/index.ts','utf8').replace(/^import .*;\n/gm,'');
 const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 const random={subtle:webcrypto.subtle,getRandomValues:(data:Uint32Array)=>{data[0]=123456;return data;}};
 new Function('Deno','createClient','fetch','crypto',js)({env:{get:(key:string)=>env[key]},serve:(value:typeof handler)=>{handler=value;}},()=>({from:(table:string)=>new Query(table)}),fetchMock,random);
});
describe('tracking never fakes delivery or bypasses verification',()=>{
 it('fails closed without activation, a verified sender or an SMS provider',async()=>{
  delete env.TRACKING_OTP_ENABLED;expect((await handler(request(input))).status).toBe(503);
  env.TRACKING_OTP_ENABLED='true';env.TRACKING_FROM_EMAIL='onboarding@resend.dev';
  expect((await handler(request(input))).status).toBe(503);
  expect((await handler(request({action:'request',method:'phone',phone:'9497871067',token:'test'}))).status).toBe(503);
  expect(fetchMock).not.toHaveBeenCalled();expect(rows).toHaveLength(0);
 });
 it('validates method, origin, body, identifier and CAPTCHA before storing/sending',async()=>{
  expect((await handler(new Request('https://example.test/tracking'))).status).toBe(405);
  expect((await handler(request(input,'https://unapproved.test'))).status).toBe(403);
  expect((await handler(request({...input,email:3}))).status).toBe(400);
  expect((await handler(request({...input,token:'x'.repeat(9000)}))).status).toBe(400);
  captcha.action='contact';expect((await handler(request(input))).status).toBe(400);
  expect(rows).toHaveLength(0);expect(bookingReads).toBe(0);
 });
 it('never sends when the abuse-limit query fails',async()=>{
  failLimit=true;
  const response=await handler(request(input));expect(response.status).toBe(503);
  expect(fetchMock).toHaveBeenCalledTimes(1);expect(rows).toHaveLength(0);
  expect(await response.text()).not.toContain('private database');
 });
 it('returns failure and invalidates a request when delivery is not acknowledged',async()=>{
  providerFails=true;const response=await handler(request(input));
  expect(response.status).toBe(502);expect(await response.json()).not.toHaveProperty('success');
  expect(rows[0].verified_at).not.toBeNull();expect(bookingReads).toBe(0);
 });
 it('requires provider acknowledgement, stores only a keyed digest and avoids account enumeration',async()=>{
  const response=await handler(request(input));
  expect(await response.json()).toMatchObject({success:true,accepted:true});
  expect(rows[0].phone).toBe('customer@example.test');
  expect(rows[0].otp_code).toMatch(/^v1:[a-f0-9]{64}$/);
  expect(JSON.stringify(rows)).not.toContain('223456');
  const sent=JSON.parse(fetchMock.mock.calls[1][1].body);
  expect(sent.to).toEqual(['customer@example.test']);expect(sent.text).toContain('223456');
  expect(bookingReads).toBe(0);
 });
 it('supports configured SMS with an explicit queued acknowledgement',async()=>{
  Object.assign(env,{TWILIO_ACCOUNT_SID:'AC'+'a'.repeat(32),TWILIO_AUTH_TOKEN:'synthetic-token',TWILIO_MESSAGING_SERVICE_SID:'MG'+'b'.repeat(32)});
  const response=await handler(request({action:'request',method:'phone',phone:'+91 9497871067',token:'test'}));
  expect(response.status).toBe(200);
  expect(fetchMock.mock.calls[1][1].body.get('To')).toBe('+919497871067');
 });
 it('limits new requests and counts failed deliveries',async()=>{
  for(let i=0;i<5;i++)await handler(request(input));
  expect((await handler(request(input))).status).toBe(429);expect(rows).toHaveLength(5);
 });
 it('consumes a code once, projects only customer-visible fields and rejects replay',async()=>{
  await handler(request(input));
  expect(await (await verify()).json()).toEqual({success:true,verified:true,bookings:[]});
  expect(bookingReads).toBe(1);
  expect((await verify()).status).toBe(400);expect(bookingReads).toBe(1);
  expect(fields[fields.length-1]).not.toBe('*');expect(fields.join(',')).not.toMatch(/photo_urls|internal_notes/);
 });
 it('does not resurrect an older code after the latest request is consumed',async()=>{
  await handler(request(input));await handler(request(input));
  expect((await verify()).status).toBe(200);
  expect((await verify()).status).toBe(400);expect(bookingReads).toBe(1);
 });
 it('uses conditional attempt claims and never reads bookings on claim failure',async()=>{
  await handler(request(input));failClaim=true;
  expect((await verify()).status).toBe(409);expect(bookingReads).toBe(0);
  failClaim=false;
  for(let i=0;i<3;i++)expect((await handler(request({action:'verify',method:'email',email:'customer@example.test',otp:'000000'}))).status).toBe(400);
  expect(rows[0].attempts).toBe(3);expect((await verify()).status).toBe(400);expect(bookingReads).toBe(0);
 });
});
