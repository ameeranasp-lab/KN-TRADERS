/** Browser contract smoke test: synthetic data and intercepted providers only. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {requestCopy} from '../src/lib/requestCopy.ts';
const base=process.env.SERVICE_SMOKE_BASE_URL||'http://127.0.0.1:5175';
assert.ok(['127.0.0.1','localhost'].includes(new URL(base).hostname),'Smoke tests require a local Vite server');
const services=['CONTACT','PICKUP','BULK','LOGISTICS','PROPERTY','INTERNATIONAL'];
const cases=[...services.flatMap(service=>[390,1440].map(width=>({service,width,language:'en'}))),...['hi','ml'].map(language=>({service:'CONTACT',width:390,language}))];
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const evidence=[];
try{for(const [index,test] of cases.entries()){
 const context=await browser.newContext({viewport:{width:test.width,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
 const copy=requestCopy[test.language];const submitLabel=test.service==='PICKUP'?'Send pickup request':copy.submit;let submitted=null,trackingCalls=0;const reference=`KN-${index.toString(16).toUpperCase().padStart(20,'0')}`;
 await context.addInitScript(()=>{window.turnstile={render:(_node,options)=>{queueMicrotask(()=>options.callback('mock-verification'));return 'smoke-widget';},remove:()=>{}};});
 await context.routeWebSocket('**',socket=>socket.close());
 await context.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());if(url.origin===new URL(base).origin)return route.continue();
  const headers={'Access-Control-Allow-Origin':base,'Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};
  const json=(value,status=200)=>route.fulfill({status,headers,contentType:'application/json',body:JSON.stringify(value)});
  if(url.hostname==='challenges.cloudflare.com')return route.fulfill({status:200,contentType:'application/javascript',body:''});
  if(url.pathname.endsWith('/service-request')&&req.method()==='POST'){
   submitted=req.postDataJSON();return json({stored:true,reference,requestId:submitted.requestId,createdAt:new Date().toISOString(),replayed:false});
  }
  if(url.pathname.endsWith('/service-request-track')&&req.method()==='POST'){
   trackingCalls++;const input=req.postDataJSON();assert.equal(input.reference,reference);assert.equal(input.secret,submitted.receiptSecret);
   return json({reference,service:test.service,status:'reviewing',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),history:[{event:'reviewing',public_message:'',created_at:new Date().toISOString()}],quotes:[]});
  }
  if(url.pathname.includes('/rest/v1/site_settings'))return json({id:1,features:{bookingsOpen:true,photoUpload:true,showRates:true,cinematicAnimations:true}});
  if(url.pathname.includes('/rest/v1/'))return json([]);
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
  return route.fulfill({status:404,body:'Unexpected external request blocked by local smoke test'});
 });
 const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
 const path=test.service==='CONTACT'?'/contact':test.service==='PICKUP'?'/booking':`/enquiry?service=${test.service}`;
 await page.goto(`${base}${path}${path.includes('?')?'&':'?'}language=${test.language}`,{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:submitLabel,exact:true}).waitFor();
 const required=page.locator('input[required]:not([type=checkbox]),textarea[required]');
 for(let i=0;i<await required.count();i++){
  const field=required.nth(i),id=await field.getAttribute('id');let value='Synthetic browser test requirement';
  if(id?.endsWith('-date'))value='2099-12-12';else if(id?.endsWith('-pincode'))value='679303';else if(id?.endsWith('-name'))value='Browser fixture';else if(id?.endsWith('-phone'))value='9999999999';else if(id?.endsWith('-quantity'))value='10 tonnes';
  await field.fill(value);
 }
 const requiredSelects=page.locator('select[required]');for(let i=0;i<await requiredSelects.count();i++){const select=requiredSelects.nth(i);const values=await select.locator('option').evaluateAll(options=>options.filter(option=>!option.disabled).map(option=>option.value).filter(Boolean));await select.selectOption(values.includes('BUY')?'BUY':values.includes('OTHER')?'OTHER':values[0]);}
 await page.getByRole('checkbox').first().check();
 await page.getByRole('button',{name:submitLabel,exact:true}).click();
 await page.getByRole('heading',{name:copy.received,exact:true}).waitFor({timeout:15000});
 assert.ok(submitted);assert.equal(submitted.service,test.service);assert.equal(submitted.language,test.language);assert.equal(submitted.consent,true);
 assert.ok(await page.getByRole('button',{name:copy.download,exact:true}).count());
 const link=await page.getByRole('link',{name:copy.track,exact:true}).getAttribute('href');assert.ok(link.startsWith('/track-request#'));assert.ok(!link.includes('?'));assert.equal(trackingCalls,0);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No receipt overflow');
 await page.getByRole('link',{name:copy.track,exact:true}).click();await page.getByRole('button',{name:copy.check,exact:true}).click();
 await page.getByText(copy.statuses.reviewing,{exact:true}).first().waitFor();assert.equal(trackingCalls,1);assert.deepEqual(errors,[]);
 evidence.push({...test,storedAcknowledgement:true,receipt:true,explicitPrivateTracking:true,overflow:false});await context.close();
}
console.log(JSON.stringify({browser:'Chromium',providerMode:'intercepted; no live writes/messages',cases:evidence},null,2));
}finally{await browser.close();}

