import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const base=process.env.CORPORATE_TEST_URL || 'http://127.0.0.1:4185';
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),args:['--no-sandbox']});
const results=[];
try {
 await mkdir('test-results',{recursive:true});
 for(const width of [320,360,375,390,430,768,1024,1440,1920]) {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  const page=await context.newPage();
  await page.addInitScript(()=>{
    window.__corporateLab={lcp:0,cls:0};
    new PerformanceObserver(list=>{for(const e of list.getEntries())window.__corporateLab.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__corporateLab.cls+=e.value;}).observe({type:'layout-shift',buffered:true});
  });
  const exceptions=[];page.on('pageerror',e=>exceptions.push(e.message));
  // External integrations are intentionally mocked; no real enquiries or notifications.
  await page.route('**/*.supabase.co/**',route=>route.fulfill({status:200,contentType:'application/json',body:'[]'}));
  for(const path of ['/','/services','/logistics','/real-estate','/scrap-trading','/rates','/contact']) {
   await page.goto(base+path,{waitUntil:'networkidle'});
   await page.locator('h1').first().waitFor();
   assert.equal(await page.locator('h1').count(),1,`${path} h1`);
   assert.equal(await page.locator('head link[rel="canonical"]').count(),1,`${path} canonical`);
   const corporate=['/services','/logistics','/real-estate'].includes(path);
   assert.match(await page.locator('meta[name="robots"]').getAttribute('content'),/^index/);
   assert.equal(await page.locator('head link[rel="canonical"]').getAttribute('href'),'https://kntraders.com'+(path==='/services'?'/':path));
   // Rates intentionally replaces the floating widget with an inline material-help link.
   const floating=page.getByRole('link',{name:'Contact us on WhatsApp',exact:true});
   const helper=path==='/rates'
     ? page.getByRole('link',{name:'Need help identifying it? Message us on WhatsApp',exact:true})
     : floating;
   await helper.waitFor({state:'visible'}).catch(error=>{
    throw new Error(`${path}: WhatsApp help is not visible at ${width}px`,{cause:error});
   });
   const helpUrl=new URL(await helper.getAttribute('href'));
   assert.equal(helpUrl.origin+helpUrl.pathname,'https://wa.me/919497871067',`${path} WhatsApp destination at ${width}px`);
   if(path==='/rates'){
    assert.equal(await floating.count(),0,`${path} should not show a duplicate floating WhatsApp button`);
    assert.match(helpUrl.searchParams.get('text'),/help identify my material/i);
   }
   if(path==='/logistics')assert.match(helpUrl.searchParams.get('text'),/logistics enquiry/);
   if(path==='/real-estate')assert.match(helpUrl.searchParams.get('text'),/real-estate enquiry/);
   if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)) console.log('Overflow elements',await page.evaluate(()=>Array.from(document.body.querySelectorAll('*')).filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,10).map(e=>[e.tagName,e.getAttribute('class'),e.getBoundingClientRect().right,e.textContent.slice(0,35)])));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${path} overflows at ${width}`);
   await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>{i.loading='eager';return i.decode();})));
   assert.deepEqual(await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)),[],`${path} broken images`);
   if(corporate||path==='/') {
    if(width<1024){await page.getByRole('button',{name:'Open company menu'}).click();await page.getByRole('navigation',{name:'Company navigation'}).getByRole('link',{name:'Scrap trading',exact:true}).waitFor();await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'Open company menu'}).getAttribute('aria-expanded'),'false');}
    const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    results.push({path,width,lab:await page.evaluate(()=>window.__corporateLab),violations:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
    await page.screenshot({path:`test-results/corporate-${path.replaceAll('/','')||'home'}-${width}.png`,fullPage:true});
    if(path==='/logistics'){
      await page.getByLabel(/^Origin PIN code(?: \*)?$/).fill('679303');
      await page.getByLabel(/^Destination PIN code(?: \*)?$/).fill('682001');
      await page.getByText(/no automated availability or tariff is published/).waitFor();
      await page.getByLabel('Collection address, city & PIN *',{exact:true}).fill('Synthetic collection address');
      await page.getByLabel('Delivery address, city & PIN *',{exact:true}).fill('Synthetic delivery address');
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      await page.getByLabel('Describe your goods *',{exact:true}).waitFor();
      assert(await helper.isVisible(),'human helper disappeared during cargo step');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'cargo step overflows');
      await page.getByRole('button',{name:'Back',exact:true}).click();
      assert.equal(await page.getByLabel(/^Origin PIN code(?: \*)?$/).inputValue(),'679303');
    }
   }
  }
  assert.deepEqual(exceptions,[],`browser exceptions at ${width}`);await context.close();
 }
 await writeFile('test-results/corporate-accessibility.json',JSON.stringify(results,null,2));
 const failures=results.filter(r=>r.violations.length);
 assert.deepEqual(failures,[],'Accessibility violations; see test-results/corporate-accessibility.json');
 console.log('Passed 63 route/viewport checks, images, metadata, overflow and 36 corporate accessibility scans. External backend mocked.');
} finally {await browser.close();}
