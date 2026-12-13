/** Local Chromium smoke test. External providers are intercepted; no live AI, uploads, messages or bookings. */
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const base='http://127.0.0.1:5176';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5176','--strictPort'],{stdio:['ignore','ignore','inherit'],env:{...process.env,VITE_SUPABASE_URL:'https://db.example',VITE_SUPABASE_PUBLISHABLE_KEY:'preview-public-key',VITE_SERVICE_REQUESTS_ENABLED:'true',VITE_TURNSTILE_SITE_KEY:'local-test-only'}});
let browser;const evidence=[];
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}await delay(200);if(i===99)throw Error('Vite unavailable');}
 await mkdir('test-results',{recursive:true});browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block',reducedMotion:'reduce'});let analyses=0;const errors=[];
  await context.addInitScript(()=>{window.turnstile={render:(_node,options)=>{queueMicrotask(()=>options.callback('mock-verification'));return 'test';},remove:()=>{}};});
  await context.routeWebSocket('**',socket=>socket.close());
  await context.route('**/*',async route=>{const req=route.request(),url=new URL(req.url());if(url.origin===base)return route.continue();const headers={'Access-Control-Allow-Origin':base,'Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};const json=value=>route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(value)});
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   if(url.pathname.endsWith('/upload-scrap-photo'))return json({urls:['https://db.example/storage/photo.png']});
   if(url.pathname.endsWith('/analyze-scrap-photo')){analyses++;assert.equal(req.postDataJSON().language,'hi');return json({items:[{material:'Copper',description:'संभावित तांबे का तार',confidence:'medium',category:'Metal'}],overallDescription:'जांच के लिए सुझाव',questions:[],additionalPhotos:[]});}
   if(url.pathname.endsWith('/ai-price-chat')){assert.equal(req.postDataJSON().language,'ml');return route.fulfill({status:200,headers,contentType:'text/event-stream',body:'data: '+JSON.stringify({choices:[{delta:{content:'പരിശോധനാ മറുപടി'}}]})+'\n\ndata: [DONE]\n\n'});}
   if(url.pathname.endsWith('/draft-service-enquiry')){assert.equal(req.postDataJSON().language,'ml');return json({mode:'enquiry',summary:'ഗതാഗത ആവശ്യം',details:{origin:'Kochi',destination:'Mumbai'},questions:[]});}
   if(url.pathname.includes('/rest/v1/site_settings'))return json({id:1,features:{photoUpload:true,bookingsOpen:true,showRates:true,cinematicAnimations:false}});
   if(url.pathname.includes('/rest/v1/'))return json([]);
   if(url.pathname==='/storage/photo.png')return route.fulfill({status:200,contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jG1cAAAAASUVORK5CYII=','base64')});
   return route.fulfill({status:200,headers,contentType:'application/javascript',body:''});
  });
  const page=await context.newPage();page.setDefaultTimeout(15000);page.setDefaultNavigationTimeout(15000);page.on('pageerror',error=>errors.push(error.message));await page.goto(base,{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Upload & identify',exact:true}).waitFor();assert.equal(analyses,0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No English overflow');await page.getByRole('button',{name:'हिंदी',exact:true}).click();
  await page.locator('#photo-assistant input[type=file]').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:Buffer.from('synthetic fixture')});await page.getByRole('heading',{name:'फोटो से जुड़ी प्रकाशित दरें',exact:true}).waitFor();assert.equal(analyses,1);if(width===390){await page.locator('#ai-tools').scrollIntoViewIfNeeded();await page.screenshot({path:'test-results/homepage-ai-390.png'});}assert.equal(await page.locator('#photo-assistant input[type=checkbox]').count(),0);
  await page.getByRole('button',{name:'English',exact:true}).click();await page.getByRole('button',{name:/AI price assistant/}).click();await page.getByRole('textbox',{name:'Ask about scrap prices'}).fill('10 kg copper');await page.getByRole('button',{name:'മലയാളം',exact:true}).click();await page.getByRole('button',{name:'സന്ദേശം അയയ്ക്കൂ',exact:true}).click();await page.getByText('പരിശോധനാ മറുപടി',{exact:true}).waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No inline chat overflow');await page.getByRole('button',{name:'English',exact:true}).click();await page.getByRole('button',{name:/Voice or typed notes/}).click();await page.getByRole('combobox').selectOption('LOGISTICS');await page.getByLabel('Your requirement or transcript').fill('Goods from Kochi to Mumbai');await page.getByRole('button',{name:'മലയാളം',exact:true}).click();assert.equal(await page.locator('#home-ai-panel textarea:visible').first().inputValue(),'Goods from Kochi to Mumbai');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No Malayalam overflow');await page.getByRole('button',{name:'അന്വേഷണം ക്രമപ്പെടുത്തൂ',exact:true}).click();await page.getByRole('button',{name:'പരിശോധിച്ച ഡ്രാഫ്റ്റ് ഒഴിഞ്ഞ ഇടങ്ങളിൽ ചേർക്കൂ',exact:true}).waitFor();await page.getByRole('button',{name:'പരിശോധിച്ച ഡ്രാഫ്റ്റ് ഒഴിഞ്ഞ ഇടങ്ങളിൽ ചേർക്കൂ',exact:true}).click();await page.waitForURL(url=>url.pathname==='/enquiry'&&url.searchParams.get('service')==='LOGISTICS');assert.equal(await page.locator('input[id$="-origin"]').inputValue(),'Kochi');assert.equal(await page.locator('#request-tracking-language').count(),0);assert.deepEqual(errors,[]);
  evidence.push({width,automaticAnalysisCalls:analyses,priceAssistant:true,languagePersistence:true,draftPreserved:true,draftHandoff:true,noOverflow:true,pageErrors:errors});await context.close();
 }
 await writeFile('test-results/homepage-ai.json',JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence));
}finally{await browser?.close();server.kill('SIGTERM');}
