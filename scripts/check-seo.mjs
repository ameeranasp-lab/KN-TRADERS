import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const catalogue = JSON.parse(await readFile('config/approved-material-rates.json','utf8'));
const base = 'https://kntraders.com';
const preview = process.argv.includes('--preview');
const utilityPaths = ['/enquiry', '/track-request'];
const required = ['/', '/scrap-trading', '/logistics', '/real-estate', '/bulk-industrial-scrap', '/rates', '/booking', '/about', '/contact', '/blog',
 '/blog/iron-steel-scrap-price-per-kg-india', '/blog/brass-scrap-price-per-kg-india'];
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const robots = await readFile('dist/robots.txt','utf8');
assert.match(robots, /Sitemap: https:\/\/kntraders\.com\/sitemap\.xml/);
assert.doesNotMatch(robots, /Disallow:\s*\/\s*$/m, 'Public crawling accidentally blocked');
// A checked-in baseline catches unintended loss of established URLs and newly approved services.
const baseline = JSON.parse(await readFile('scripts/seo-baseline.json','utf8'));
assert.equal(new Set(baseline).size, baseline.length);
for(const path of required) assert.ok(baseline.includes(path), 'Missing protected path '+path);
assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URLs');
assert.equal(urls.length, preview ? 0 : baseline.length);
if(!preview) assert.deepEqual([...urls].sort(),baseline.map(p=>base+p).sort());
const titles = new Set(), descriptions = new Set();
for (const path of [...baseline, '/services']) {
 const canonical = base+(path==='/services'?'/':path);
 const html = await readFile(path==='/'?'dist/index.html':'dist'+path+'/index.html','utf8');
 const doc = new JSDOM(html).window.document;
 assert.equal(doc.querySelectorAll('title').length,1,path);
 assert.equal(doc.querySelectorAll('link[rel="canonical"]').length,1,path);
 assert.equal(doc.querySelector('link[rel="canonical"]').href,canonical,path);
 assert.equal(doc.querySelector('meta[property="og:url"]').content,canonical,path);
 assert.equal(doc.querySelector('meta[property="og:image"]').content,base+'/kn-traders-logo.png',path);
 assert.equal(doc.querySelectorAll('meta[name="robots"]').length,1,path);
 assert.equal(doc.querySelector('meta[name="robots"]').content,preview?'noindex, follow':'index, follow, max-image-preview:large',path);
 assert.equal(doc.querySelectorAll('meta[name="googlebot"],meta[name="bingbot"]').length,0,path);
 assert.equal(doc.querySelectorAll('h1').length,1,path);
 assert.ok(doc.querySelector('#root').textContent.length>200,path);
 const description=doc.querySelector('meta[name="description"]')?.content;
 assert.ok(description?.length>=70,path+' useful description');
 assert.doesNotMatch(html, /undefined|og:image[^>]*lovable\.|rel="icon"[^>]*lovable\./i);
 const schemas=[...doc.querySelectorAll('script[type="application/ld+json"]')];
 assert.equal(schemas.length,preview?0:1,path);
 for(const script of schemas) {
  const json=JSON.parse(script.textContent);
  assert.doesNotMatch(JSON.stringify(json),/ratingValue|aggregateRating|priceValidUntil/);
  const graph=json['@graph'];
  assert.equal(graph.find(n=>n['@type']==='Organization').name,'KN TRADERS');
  if(['/logistics','/real-estate','/scrap-trading'].includes(path))
   assert.equal(graph.find(n=>n['@type']==='Service').url,canonical);
 }
 for(const script of doc.querySelectorAll('script[src]')) await access('dist'+script.getAttribute('src'));
 for(const link of doc.querySelectorAll('a[href^="/"]')) {
  const target=new URL(link.getAttribute('href'),base);
  assert.ok(baseline.includes(target.pathname)||target.pathname==='/services'||utilityPaths.includes(target.pathname),path+': broken internal destination '+target.pathname);
 }
 if(path!=='/services') { titles.add(doc.title); descriptions.add(description); }
 if(path==='/') {
  const verification = doc.head.querySelectorAll('meta[name="business-profile-verification"]');
  assert.equal(verification.length, 1, 'Expected one business verification tag in the homepage head');
  assert.equal(verification[0].content, 'yTcmR4VkTpoCAWv49H7AMCiRFLtIMl_jKaRfEoBcGeE');
  assert.equal(doc.querySelectorAll('[aria-label="Quick actions"]').length,1,'Repeated homepage quick actions');
  const opening=doc.querySelector('.home-opening-description').textContent;
  assert.equal(doc.querySelector('#root').textContent.split(opening).length-1,1,'Repeated homepage description');
  assert.equal(doc.querySelectorAll('#prepare-enquiry').length,1,'Missing shared preparation checklist');
 }
 for (const metal of ['aluminium','copper','iron','steel','brass']) {
  const destination='/rates/'+metal;
  if(path==='/rates') assert.ok(doc.querySelector('a[href="'+destination+'"]'),destination);
  if(path===destination){
   assert.ok(doc.querySelector('a[href="/rates"]'),path);
   assert.ok(doc.querySelector('li a[href^="/booking?material="]'),path);
   assert.match(doc.title,/per Kg in Kerala/);
   if(metal==='steel') assert.match(doc.body.textContent,/MS Scrap/);
   if(metal==='iron') assert.doesNotMatch(doc.body.textContent,/MS Scrap/);
  }
 }
 if(path==='/rates') {
  const listings = [...doc.querySelectorAll('[aria-label="Scrap material and grade catalogue"] li')];
  assert.equal(listings.length, catalogue.rows.length, 'Complete catalogue must be crawlable without JavaScript');
  for (const row of catalogue.rows) assert.ok(listings.some(li => li.textContent.includes(row.material + ' · ' + row.grade) && li.textContent.includes('per ' + row.unit)), 'Missing crawlable grade '+row.material+' '+row.grade);
 }
 if(path==='/booking') {
  const pickup = doc.querySelector('section[aria-label="Scrap selling enquiry"]');
  assert.ok(pickup, 'Missing static pickup information');
  assert.match(pickup.textContent,/Online pickup requests are currently unavailable/);
  for(const href of ['https://wa.me/919497871067','tel:+919497871067','mailto:info@kntraders.com']) {
   assert.ok(pickup.querySelector('a[href="'+href+'"]'), 'Missing static pickup contact: '+href);
  }
 }
 if(path==='/logistics') assert.match(doc.querySelector('#root').textContent,/Cargo description, weight and dimensions/);
 if(path==='/real-estate') assert.match(doc.querySelector('#root').textContent,/Budget or asking price/);
}
assert.equal(titles.size,baseline.length,'Duplicate public titles');
assert.equal(descriptions.size,baseline.length,'Duplicate public descriptions');
for(const path of ['/auth','/admin','/order-history','/booking/confirmation','/.lovable/oauth/consent', ...utilityPaths]) {
 assert.ok(!urls.includes(base+path));
 const doc=new JSDOM(await readFile('dist'+path+'/index.html','utf8')).window.document;
 assert.equal(doc.querySelector('meta[name="robots"]').content,'noindex, follow',path);
 assert.equal(doc.querySelector('link[rel="canonical"]'),null,path);
 assert.equal(doc.querySelector('script[type="application/ld+json"]'),null,path);
}
const missing=new JSDOM(await readFile('dist/404.html','utf8')).window.document;
assert.equal(missing.querySelector('meta[name="robots"]').content,'noindex, follow');
assert.equal(missing.querySelector('link[rel="canonical"]'),null);
console.log('SEO guard passed: '+baseline.length+' public URLs, company alias, private routes, metadata, service HTML, schema, assets and '+(preview?'preview exclusions.':'production indexing.'));

