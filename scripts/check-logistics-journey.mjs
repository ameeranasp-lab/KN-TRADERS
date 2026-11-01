import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const base=process.env.CORPORATE_TEST_URL || 'http://127.0.0.1:4185';
const now=Date.now(),verifiedAt=new Date(now-86400000).toISOString(),validUntil=new Date(now+86400000).toISOString();
const approval={approved:true,verifiedAt,evidence:'Synthetic automated test fixture, not KN TRADERS evidence'};
const fixture={schemaVersion:1,revision:'synthetic-browser-test-only',publishedAt:verifiedAt,
 tiers:[{id:'fixture-lcv',name:'Synthetic LCV (test only)',payloadKg:1500,...approval}],
 lanes:[{id:'fixture-lane',originPin:'679303',destinationPin:'682001',tierIds:['fixture-lcv'],transitMinDays:2,transitMaxDays:4,distanceKm:200,distanceSource:'Synthetic test road distance',status:'listed',validUntil,sourceLabel:'Synthetic test route, not actual partner coverage',...approval}],
 rates:[{id:'fixture-rate',laneId:'fixture-lane',tierId:'fixture-lcv',minWeightKgExclusive:0,maxWeightKgInclusive:1500,baseMinINR:1000,baseMaxINR:1200,perKmMinINR:10,perKmMaxINR:12,minimumChargeINR:1500,validFrom:verifiedAt,validUntil,inclusions:'Synthetic freight fixture',exclusions:'Synthetic extra-charge fixture',...approval}],
 fleet:[],testimonials:[],metrics:[],
};
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const accessibility=[];
async function checkAccessibility(page,width,step){
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 accessibility.push({width,step,violations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
 await writeFile('test-results/logistics-accessibility.json',JSON.stringify(accessibility,null,2));
 assert.deepEqual(result.violations.map(v=>v.id),[],'Logistics '+step+' accessibility violations');
}
try {
 await mkdir('test-results',{recursive:true});
 for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[],writes=[];
  page.on('pageerror',error=>errors.push(error.message));
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin===base && url.pathname==='/data/logistics-capabilities.json')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fixture)});
   if(url.origin===base || ['data:','blob:'].includes(url.protocol))return route.continue();
   if(!['GET','OPTIONS'].includes(route.request().method()))writes.push(route.request().method()+' '+url.pathname);
   return route.fulfill({status:200,contentType:'application/json',body:'[]',headers:{'access-control-allow-origin':'*'}});
  });
  await page.goto(base+'/logistics',{waitUntil:'networkidle'});
  await page.getByLabel('Origin PIN code',{exact:true}).fill('679303');
  await page.getByLabel('Destination PIN code',{exact:true}).fill('682001');
  await page.getByText('Route listed in partner coverage',{exact:true}).waitFor();
  assert.match(await page.getByText(/Estimated transit:/).innerText(),/2–4 days/);
  await checkAccessibility(page,width,'route');
  await page.getByLabel('Collection address, city & PIN *',{exact:true}).fill('Synthetic collection address');
  await page.getByLabel('Delivery address, city & PIN *',{exact:true}).fill('Synthetic delivery address');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.getByLabel('Describe your goods *',{exact:true}).fill('Synthetic machine-parts consignment');
  await page.getByLabel('Approximate total weight',{exact:true}).fill('500');
  await page.getByLabel('Published vehicle option for estimate',{exact:true}).selectOption('Synthetic LCV (test only)');
  await page.locator('[data-freight-estimate]').waitFor();
  assert.match(await page.locator('[data-freight-estimate]').innerText(),/3,000.*3,600/);
  assert.equal(await page.getByLabel('Vehicle preference',{exact:true}).inputValue(),'Synthetic LCV (test only)');
  const quote=new URL(await page.getByRole('link',{name:'Discuss this freight quote on WhatsApp',exact:true}).getAttribute('href'));
  assert.match(quote.searchParams.get('text'),/Origin PIN: 679303/);
  assert.match(quote.searchParams.get('text'),/Cargo weight: 500 kg/);
  await page.getByLabel('Approximate total weight',{exact:true}).fill('2000');
  await page.getByText(/exceeds the declared payload/).waitFor();
  assert.equal(await page.locator('[data-freight-estimate]').count(),0);
  await page.getByLabel('Approximate total weight',{exact:true}).fill('500');
  await page.locator('[data-freight-estimate]').waitFor();
  const helper=page.getByRole('link',{name:'Contact us on WhatsApp',exact:true});
  assert(await helper.isVisible(),'helper is missing during cargo step');
  assert.match(new URL(await helper.getAttribute('href')).searchParams.get('text'),/logistics enquiry/);
  await page.screenshot({path:'test-results/logistics-synthetic-tools-'+width+'.png',fullPage:false});
  const layout=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].map(el=>({tag:el.tagName,class:el.getAttribute('class'),left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right})).filter(el=>el.right>innerWidth+1||el.left < -1).slice(-12)}));
  assert(layout.scrollWidth<=layout.width+1,'freight layout overflows: '+JSON.stringify(layout));
  await checkAccessibility(page,width,'cargo');
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.getByLabel('Your name *',{exact:true}).waitFor();
  assert(await helper.isVisible(),'helper is missing during contact step');
  await page.getByRole('button',{name:'Back',exact:true}).click();
  assert.equal(await page.getByLabel('Approximate total weight',{exact:true}).inputValue(),'500');
  await page.getByRole('button',{name:'Back',exact:true}).click();
  assert.equal(await page.getByLabel('Origin PIN code',{exact:true}).inputValue(),'679303');
  await page.getByRole('button',{name:'Swap locations',exact:true}).click();
  assert.equal(await page.getByLabel('Origin PIN code',{exact:true}).inputValue(),'682001');
  await page.getByText(/No current partner coverage record/).waitFor();
  assert.deepEqual(errors,[],'browser exceptions');
  assert.deepEqual(writes,[],'unexpected remote writes');
  console.log('Synthetic logistics journey passed at '+width+'px: coverage, tariff, payload, state retention, reverse direction and human help.');
  await context.close();
 }
}finally{await browser.close();}
