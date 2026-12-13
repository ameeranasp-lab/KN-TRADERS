/** Local-only customer-tool smoke test. External providers are intercepted; no real enquiries or price writes. */
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base='http://127.0.0.1:5177',evidence=[];
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5177','--strictPort'],{stdio:['ignore','ignore','inherit'],env:{...process.env,VITE_SUPABASE_URL:'https://db.example',VITE_SUPABASE_PUBLISHABLE_KEY:'preview-key'}});let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}await delay(200);if(i===99)throw Error('Vite unavailable');}
 await mkdir('test-results',{recursive:true});browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true,serviceWorkers:'block'});let copperPrice=200;const errors=[];
  await context.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.__comparison=value;}}});});
  await context.routeWebSocket('**',socket=>socket.close());
  await context.route('**/*',route=>{const req=route.request(),url=new URL(req.url());if(url.origin===base)return route.continue();const headers={'Access-Control-Allow-Origin':base,'Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};const json=value=>route.fulfill({status:200,headers,contentType:'application/json',body:JSON.stringify(value)});
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   if(url.pathname.includes('/rest/v1/site_settings'))return json({id:1,features:{showRates:true,photoUpload:true,rateHistoryChart:false,cinematicAnimations:false}});
   if(url.pathname.includes('/rest/v1/live_scrap_rates'))return json([{id:'11111111-1111-4111-8111-111111111111',category:'Metal',material:'Copper',unit:'kg',rate:copperPrice,description:'Synthetic browser fixture',is_active:true,sort_order:0,updated_at:new Date(Date.now()-3600000).toISOString()},{id:'22222222-2222-4222-8222-222222222222',category:'Industrial',material:'Motor',unit:'piece',rate:50,description:'Synthetic browser fixture',is_active:true,sort_order:1,updated_at:new Date(Date.now()-48*3600000).toISOString()}]);
   if(url.pathname.includes('/rest/v1/'))return json([]);
   return route.fulfill({status:404,headers,body:'Unexpected external request blocked'});
  });
  const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'/rates',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Save material: Copper',exact:true}).click();await page.getByRole('button',{name:'Save material: Motor',exact:true}).click();
  const shortlist=page.locator('#saved-materials');assert.ok(await shortlist.getByText('₹200.00/kg',{exact:true}).isVisible());assert.ok(await shortlist.getByText(/Recorded price — confirm current rate/).isVisible());
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Download shortlist',exact:true}).click();const download=await downloadPromise;const text=await readFile(await download.path(),'utf8');assert.match(text,/Copper/);assert.match(text,/Motor/);assert.match(text,/Recorded price/);
  copperPrice=210;await page.reload();await shortlist.getByText('₹210.00/kg',{exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Unsave material: Copper',exact:true}).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'Copy comparison link',exact:true}).click();const link=await page.evaluate(()=>window.__comparison);assert.ok(link.includes('compare='));assert.ok(!link.includes('price='));assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://kntraders.com/rates');
  await page.getByRole('button',{name:'മലയാളം',exact:true}).click();await shortlist.getByRole('heading',{name:'നിങ്ങൾ തിരഞ്ഞെടുത്ത മെറ്റീരിയലുകൾ'}).waitFor();await shortlist.scrollIntoViewIfNeeded();if(width===320)await page.screenshot({path:'test-results/shortlist-320.png'});if(!await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))console.error(await page.locator('body *').evaluateAll(nodes=>nodes.filter(node=>node.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(node=>({tag:node.tagName,class:node.className,text:node.textContent.slice(0,80),right:node.getBoundingClientRect().right}))));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No shortlist overflow');
  await page.goto(base);await page.getByRole('button',{name:'English',exact:true}).click();await page.getByText('Prepare a better enquiry',{exact:true}).click();await page.getByRole('button',{name:'Logistics',exact:true}).click();await page.getByRole('checkbox').first().check();assert.equal(await page.getByRole('progressbar').getAttribute('value'),'1');await page.getByRole('button',{name:'Property',exact:true}).click();assert.equal(await page.getByRole('link',{name:'Continue with this service',exact:true}).getAttribute('href'),'/enquiry?service=PROPERTY');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No checklist overflow');assert.deepEqual(errors,[]);
  evidence.push({width,savedAcrossReload:true,newPriceLoaded:true,comparisonLink:true,textDownload:true,malayalam:true,serviceChecklists:true,noOverflow:true,pageErrors:errors});await context.close();
 }
 await writeFile('test-results/shortlist-browser.json',JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence));
}finally{await browser?.close();server.kill('SIGTERM');}
