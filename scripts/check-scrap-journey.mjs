import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const server=process.env.SCRAP_TEST_EXTERNAL_SERVER==='1' ? null : spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4185'],{stdio:'inherit'});
let browser;
try {
  let ready=false;
  for(let i=0;i<60;i++){
    try {if((await fetch('http://127.0.0.1:4185')).ok){ready=true;break;}}catch{}
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  assert(ready,'preview server did not start');
  browser=await chromium.launch({...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),args:['--no-sandbox']});
  await mkdir('test-results',{recursive:true});
  const fixtures=[
    ['copper','Metal','Copper',200,'kg'],['iron','Metal','Iron',35,'kg'],
    ['aluminium','Metal','Aluminium',140,'kg'],['brass','Metal','Brass',500,'kg'],
    ['machine','Industrial','Machinery Scrap',40,'kg'],['motor','Industrial','Motors',70,'kg'],
    ['paper','Paper','Newspaper',14,'kg'],['card','Paper','Cardboard',10,'kg'],
    ['pet','plastic','PET Bottles',20,'kg'],['hdpe',' Plastic ','HDPE',25,'kg'],
    ['laptop','Electronics','Laptops',1000,'piece']
  ].map(([id,category,material,rate,unit],sort_order)=>({id,category,material,rate,unit,description:material,trend:'stable',sort_order,is_active:true,updated_at:new Date().toISOString()}));
  for (const width of [320,390,1440]) {
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    const page=await context.newPage();
    const errors=[];
    const writes=[];
    page.on('pageerror',error=>errors.push(error.message));
    await context.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.hostname==='127.0.0.1')return route.continue();
      if(url.protocol==='data:' || url.protocol==='blob:')return route.continue();
      const path=url.pathname;
      const method=route.request().method();
      if(method!=='GET' && method!=='OPTIONS')writes.push(method+' '+path);
      if(method==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}});
      let data=[];
      if(path.endsWith('/live_scrap_rates'))data=fixtures;
      if(path.endsWith('/site_settings'))data={features:{showRates:true,rateHistoryChart:true,bookingsOpen:true,whatsappButton:true,priceChat:true,cinematicAnimations:false,festivalTheme:false,photoUpload:false}};
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data),headers:{'access-control-allow-origin':'*'}});
    });
    await page.goto('http://127.0.0.1:4185/scrap-trading',{waitUntil:'networkidle'});
    await page.locator('[data-catalog-controls]').waitFor();
    await page.screenshot({path:'test-results/scrap-hero-'+width+'.png',fullPage:false});
    assert.match(await page.locator('[data-catalog-count]').innerText(),/8 \/ 11/);
    assert.equal(await page.getByRole('group',{name:'Material categories'}).getByRole('button',{name:'Plastic',exact:true}).count(),1);
    const pin=page.getByLabel('Indian PIN code');
    await pin.fill('110001');
    await page.getByRole('button',{name:'Check enquiry options',exact:true}).click();
    assert.match(await page.getByRole('status').first().innerText(),/team confirms pickup availability/);
    await page.getByRole('searchbox',{name:'Search materials',exact:true}).fill('Copper');
    await page.locator('[data-material-id="copper"]').fill('50');
    await page.locator('[data-cart-total]').waitFor();
    assert.match(await page.locator('[data-line-estimate="copper"]').innerText(),/10,000/);
    assert.match(await page.locator('[data-cart-total]').innerText(),/10,000/);
    await page.getByRole('searchbox',{name:'Search materials',exact:true}).fill('');
    await page.getByLabel('Rate unit',{exact:true}).selectOption('piece');
    await page.locator('[data-material-id="laptop"]').fill('2');
    assert.match(await page.locator('[data-cart-total]').innerText(),/12,000/);
    await page.getByLabel('Rate unit',{exact:true}).selectOption('all');
    await page.getByLabel('Sort materials',{exact:true}).selectOption('high');
    await page.getByRole('group',{name:'Material categories'}).getByRole('button',{name:'Metal',exact:true}).click();
    assert.equal(await page.locator('[data-material-id="copper"]').inputValue(),'50');

    const nav=width<768 ? await page.getByRole('navigation',{name:'Mobile navigation'}).boundingBox() : null;
    const whatsapp=await page.getByRole('link',{name:'Contact us on WhatsApp'}).boundingBox();
    const dock=await page.getByRole('region',{name:'Your quote cart'}).boundingBox();
    if(width<768){
      assert(nav && whatsapp && dock,'mobile controls must be visible');
      assert(whatsapp.y+whatsapp.height<=dock.y-8,'WhatsApp overlaps quote cart');
      assert(dock.y+dock.height<=nav.y-8,'cart overlaps navigation');
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
    await page.screenshot({path:'test-results/scrap-cart-'+width+'.png',fullPage:false});

    // Sell Now opens one review flow containing the complete active cart.
    const copperInput=page.locator('[data-material-id="copper"]');
    await copperInput.locator('..').locator('..').getByRole('button',{name:'Sell Now',exact:true}).click();
    const dialog=page.getByRole('dialog');
    await dialog.getByLabel('Pickup location',{exact:true}).fill('Pattambi yard');
    await dialog.getByLabel('Optional details',{exact:true}).fill('Please confirm grade and pickup options.');
    await dialog.getByRole('button',{name:'Review quote',exact:true}).click();
    assert.match(await dialog.locator('[data-review-total]').innerText(),/12,000/);
    const href=await dialog.getByRole('link',{name:'Continue in WhatsApp',exact:true}).getAttribute('href');
    assert.match(decodeURIComponent(href),/Copper: 50 kg/);
    assert.match(decodeURIComponent(href),/Laptops: 2 piece/);
    assert.match(decodeURIComponent(href),/Pattambi yard/);
    assert.equal(await page.getByRole('link',{name:'Contact us on WhatsApp'}).isVisible(),false);
    await page.screenshot({path:'test-results/scrap-review-'+width+'.png',fullPage:false});
    await dialog.getByRole('link',{name:'Use the full Sell Scrap form',exact:true}).click();
    await page.waitForURL('**/booking');
    await page.waitForFunction(()=>document.querySelector('#address')?.value==='Pattambi yard');
    assert.equal(await page.locator('#address').inputValue(),'Pattambi yard');
    assert.equal(await page.locator('input[placeholder="Quantity (kg/pieces)"]').count(),2);
    assert.deepEqual((await page.locator('input[placeholder="Quantity (kg/pieces)"]').evaluateAll(nodes=>nodes.map(n=>n.value))).sort(),['2','50']);

    // A reload onto the rates page restores the draft and its current-price total.
    await page.goto('http://127.0.0.1:4185/rates',{waitUntil:'networkidle'});
    await page.locator('[data-cart-total]').waitFor();
    assert.match(await page.locator('[data-cart-total]').innerText(),/12,000/);
    await page.getByRole('region',{name:'Your quote cart'}).getByRole('button',{name:'Clear / reset',exact:true}).click();
    assert.equal(await page.locator('[data-cart-total]').count(),0);
    assert.equal(writes.length,0,'browser test unexpectedly wrote remote data: '+writes.join(', '));
    assert.deepEqual(errors,[],'runtime errors');
    await context.close();
    process.stdout.write('Scrap journey passed at '+width+'px\n');
  }
} finally {
  await browser?.close();
  server?.kill('SIGTERM');
}
