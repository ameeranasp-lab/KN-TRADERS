import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const server=process.env.SCRAP_TEST_EXTERNAL_SERVER==='1' ? null : spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4185','--strictPort'],{stdio:'inherit'});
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
  ].map(([_name,category,material,rate,unit],sort_order)=>({
    id:`10000000-0000-4000-8000-${(sort_order+1).toString(16).padStart(12,'0')}`,
    category,material,grade:material==='Copper'?'Bare bright':'',rate,unit,description:material,
    trend:'stable',sort_order,is_active:true,updated_at:new Date().toISOString(),valid_until:null,
  }));
  const approvedCatalogue=JSON.parse(await readFile(new URL('../config/approved-material-rates.json',import.meta.url),'utf8'));
  const listingCount=new Set([...fixtures,...approvedCatalogue.rows].map(({material,grade,unit})=>
    JSON.stringify([material.trim().toLowerCase(),(grade||'').trim().toLowerCase(),unit.trim().toLowerCase()])
  )).size;
  const copperId=fixtures.find(row=>row.material==='Copper').id;
  const laptopId=fixtures.find(row=>row.material==='Laptops').id;
  for (const width of [320,390,1440]) {
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',serviceWorkers:'block'});
    await context.routeWebSocket('**',socket=>socket.close());
    const page=await context.newPage();
    const errors=[];
    const writes=[];
    const postalLookups=[];
    page.on('pageerror',error=>errors.push(error.message));
    await context.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.hostname==='127.0.0.1')return route.continue();
      if(url.protocol==='data:' || url.protocol==='blob:')return route.continue();
      const path=url.pathname;
      const method=route.request().method();
      const headers={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,apikey,content-type,x-client-info','access-control-allow-methods':'GET,POST,OPTIONS'};
      if(method==='OPTIONS')return route.fulfill({status:204,headers});
      // This POST reads postal records. It is the only excluded non-GET request,
      // is explicitly intercepted, and never reaches a provider or live function.
      if(method==='POST' && path==='/functions/v1/postal-pin-lookup'){
        const input=route.request().postDataJSON();
        assert.ok(['999999','110001'].includes(input.pin),'Unexpected postal lookup fixture');
        postalLookups.push(input.pin);
        return route.fulfill({status:200,contentType:'application/json',headers,body:JSON.stringify({
          status:input.pin==='110001'?'verified':'not-found',pin:input.pin,
          ...(input.pin==='110001'?{postOffices:[{name:'New Delhi GPO',district:'New Delhi',state:'Delhi'}]}:{}),
          sourceUrl:'https://data.gov.in/catalog/all-india-pincode-directory-through-webservice',checkedAt:new Date().toISOString(),
        })});
      }
      if(method!=='GET')writes.push(method+' '+path);
      let data=[];
      if(path.endsWith('/live_scrap_rates'))data=fixtures;
      if(path.endsWith('/site_settings'))data={features:{showRates:true,rateHistoryChart:true,bookingsOpen:true,whatsappButton:true,priceChat:true,cinematicAnimations:false,festivalTheme:false,photoUpload:false}};
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data),headers});
    });
    await page.goto('http://127.0.0.1:4185/scrap-trading',{waitUntil:'networkidle'});
    await page.locator('[data-catalog-controls]').waitFor();
    await page.screenshot({path:'test-results/scrap-hero-'+width+'.png',fullPage:false});
    assert.match(await page.locator('[data-catalog-count]').innerText(),/8 \/ 11/);
    assert.equal(await page.getByRole('group',{name:'Material categories'}).getByRole('button',{name:'Plastic',exact:true}).count(),1);
    const pin=page.getByLabel('Indian PIN code');
    await pin.fill('999999');
    await page.getByRole('button',{name:'Check enquiry options',exact:true}).click();
    const postalStatus=page.locator('#pickup-enquiry [role="status"]');
    await postalStatus.filter({hasText:'not found in the postal directory'}).waitFor();
    assert.equal(await page.getByRole('link',{name:'Request location review',exact:true}).count(),1);
    await pin.fill('110001');
    await page.getByRole('button',{name:'Check enquiry options',exact:true}).click();
    await postalStatus.filter({hasText:'Postal PIN found.'}).waitFor();
    assert.match(await postalStatus.innerText(),/New Delhi, Delhi/);
    assert.match(await page.locator('#pickup-enquiry').innerText(),/does not confirm pickup coverage/);
    assert.deepEqual(postalLookups,['999999','110001']);
    await page.getByRole('searchbox',{name:'Search materials',exact:true}).fill('Copper');
    await page.locator(`[data-material-id="${copperId}"]`).fill('50');
    await page.locator('[data-cart-total]').waitFor();
    assert.match(await page.locator(`[data-line-estimate="${copperId}"]`).innerText(),/10,000/);
    assert.match(await page.locator('[data-cart-total]').innerText(),/10,000/);
    await page.getByRole('searchbox',{name:'Search materials',exact:true}).fill('');
    await page.getByLabel('Rate unit',{exact:true}).selectOption('piece');
    await page.locator(`[data-material-id="${laptopId}"]`).fill('2');
    assert.match(await page.locator('[data-cart-total]').innerText(),/12,000/);
    await page.getByLabel('Rate unit',{exact:true}).selectOption('all');
    await page.getByLabel('Sort materials',{exact:true}).selectOption('high');
    await page.getByRole('group',{name:'Material categories'}).getByRole('button',{name:'Metal',exact:true}).click();
    assert.equal(await page.locator(`[data-material-id="${copperId}"]`).inputValue(),'50');
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('kn-estimate-v1')||'null'));
    assert.deepEqual(saved.quantities,{[copperId]:'50',[laptopId]:'2'},'Draft stores actual grade IDs and quantities');
    assert.equal(JSON.stringify(saved).includes('Pattambi yard'),false,'Cart persistence must exclude customer details');

    const nav=width<768 ? await page.getByRole('navigation',{name:'Mobile navigation'}).boundingBox() : null;
    const whatsapp=await page.getByRole('link',{name:'Contact us on WhatsApp'}).boundingBox();
    const dock=await page.getByRole('region',{name:'Your scrap estimate'}).boundingBox();
    if(width<768){
      assert(nav && whatsapp && dock,'mobile controls must be visible');
      assert(whatsapp.y+whatsapp.height<=dock.y-8,'WhatsApp overlaps estimate dock');
      assert(dock.y+dock.height<=nav.y-8,'cart overlaps navigation');
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
    await page.screenshot({path:'test-results/scrap-cart-'+width+'.png',fullPage:false});

    await page.getByRole('region',{name:'Your scrap estimate'})
      .getByRole('link',{name:'Request pickup',exact:true}).click();
    await page.waitForURL('**/booking');
    await page.getByRole('heading',{name:'Request a scrap pickup',exact:true}).waitFor();
    const fallback=page.locator('[data-pickup-form]').getByRole('status');
    await fallback.getByRole('link',{name:'WhatsApp',exact:true}).waitFor();
    await fallback.getByText(/Copper · Bare bright: 50 kg/).waitFor();
    assert.match(await fallback.innerText(),/Laptops: 2 piece/);
    assert.equal(await fallback.locator('a[href^="tel:"]').count(),1);
    assert.equal(await fallback.locator('a[href^="mailto:"]').count(),1);
    const handoff=await page.evaluate(()=>history.state?.usr);
    assert.deepEqual(handoff.quoteItems.map(({rateId,grade,quantity,unit})=>({rateId,grade,quantity,unit})),[
      {rateId:copperId,grade:'Bare bright',quantity:'50',unit:'kg'},
      {rateId:laptopId,grade:'',quantity:'2',unit:'piece'},
    ],'The complete cart keeps each grade identity in the new request handoff');
    assert.equal(await page.getByRole('button',{name:'Send pickup request',exact:true}).count(),0,'Unconfigured pickup should not show an unusable submission button');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'pickup form horizontal overflow');

    // Rates focuses on published amounts and pickup. The calculator draft remains on scrap trading.
    await page.goto('http://127.0.0.1:4185/rates',{waitUntil:'networkidle'});
    await page.reload({waitUntil:'networkidle'});
    await page.locator('.rates-desk__rate').first().waitFor();
    assert.equal(await page.locator('[data-material-id]').count(),0,'Rates page shows prices and booking actions');
    assert.equal(await page.locator('[data-cart-total]').count(),0,'Rates page has no estimate overlay');
    assert.ok(await page.getByRole('link',{name:'Pickup',exact:true}).count());
    assert.equal(await page.locator('.rates-desk__rate').count(),listingCount,'All published and approved catalogue materials are visible without load more');
    assert.equal(await page.getByRole('button',{name:'Show more materials',exact:true}).count(),0);
    assert.ok(await page.getByRole('link',{name:'Request pickup for Copper · Bare bright',exact:true}).count());
    await page.goto('http://127.0.0.1:4185/scrap-trading',{waitUntil:'networkidle'});
    await page.locator('[data-cart-total]').waitFor();
    assert.match(await page.locator('[data-cart-total]').innerText(),/12,000/);
    await page.getByRole('searchbox',{name:'Search materials',exact:true}).fill('Copper');
    assert.equal(await page.locator(`[data-material-id="${copperId}"]`).inputValue(),'50');
    await page.getByRole('searchbox',{name:'Search materials',exact:true}).fill('');
    await page.getByLabel('Rate unit',{exact:true}).selectOption('piece');
    assert.equal(await page.locator(`[data-material-id="${laptopId}"]`).inputValue(),'2');
    await page.getByRole('region',{name:'Your scrap estimate'}).getByRole('button',{name:'Clear / reset',exact:true}).click();
    assert.equal(await page.locator('[data-cart-total]').count(),0);
    await page.waitForFunction(()=>localStorage.getItem('kn-estimate-v1')===null);
    await page.reload({waitUntil:'networkidle'});
    await page.locator('[data-catalog-controls]').waitFor();
    assert.equal(await page.locator('[data-cart-total]').count(),0,'Clearing the cart persists after reload');
    await page.goto('http://127.0.0.1:4185/enquiry?service=SCRAP_QUOTE');
    await page.waitForURL('**/rates');
    assert.equal(writes.length,0,'browser test unexpectedly wrote remote data: '+writes.join(', '));
    assert.deepEqual(errors,[],'runtime errors');
    await context.close();
    process.stdout.write('Scrap journey passed at '+width+'px\n');
  }
} finally {
  await browser?.close();
  server?.kill('SIGTERM');
}

