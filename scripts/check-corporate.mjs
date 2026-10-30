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
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${path} overflows at ${width}`);
   await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>{i.loading='eager';return i.decode();})));
   assert.deepEqual(await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)),[],`${path} broken images`);
   if(corporate||path==='/') {
    if(width<1024){await page.getByRole('button',{name:'Open company menu'}).click();await page.getByRole('navigation',{name:'Company navigation'}).getByRole('link',{name:'Home',exact:true}).waitFor();await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'Open company menu'}).getAttribute('aria-expanded'),'false');}
    const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    results.push({path,width,lab:await page.evaluate(()=>window.__corporateLab),violations:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
    await page.screenshot({path:`test-results/corporate-${path.replaceAll('/','')||'home'}-${width}.png`,fullPage:true});
   }
  }
  assert.deepEqual(exceptions,[],`browser exceptions at ${width}`);await context.close();
 }
 await writeFile('test-results/corporate-accessibility.json',JSON.stringify(results,null,2));
 const failures=results.filter(r=>r.violations.length);
 assert.deepEqual(failures,[],'Accessibility violations; see test-results/corporate-accessibility.json');
 console.log('Passed 63 route/viewport checks, images, metadata, overflow and 36 corporate accessibility scans. External backend mocked.');
} finally {await browser.close();}
