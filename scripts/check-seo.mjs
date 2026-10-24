import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
const base = 'https://sell-your-scrap.lovable.app';
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
assert.equal(urls.length, 11);
const titles = new Set();
for (const url of urls) {
  const path = new URL(url).pathname;
  const file = path === '/' ? 'dist/index.html' : `dist${path}/index.html`;
  const html = await readFile(file, 'utf8');
  const doc = new JSDOM(html).window.document;
  assert.equal(doc.querySelectorAll('title').length, 1, path);
  assert.equal(doc.querySelectorAll('link[rel="canonical"]').length, 1, path);
  assert.equal(doc.querySelector('link[rel="canonical"]').href, url);
  assert.match(doc.querySelector('meta[name="robots"]').content, /^index,/);
  assert.equal(doc.querySelectorAll('h1').length, 1, path);
  assert.ok(doc.querySelector('#root').textContent.length > 200, path);
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) JSON.parse(script.textContent);
  for (const script of doc.querySelectorAll('script[src]')) await access(`dist${script.getAttribute('src')}`);
  titles.add(doc.title);
}
assert.equal(titles.size, urls.length);
for (const path of ['/auth', '/admin', '/order-history', '/booking/confirmation']) {
  assert.ok(!urls.includes(`${base}${path}`));
  const doc = new JSDOM(await readFile(`dist${path}/index.html`, 'utf8')).window.document;
  assert.equal(doc.querySelector('meta[name="robots"]').content, 'noindex, follow');
  assert.equal(doc.querySelector('link[rel="canonical"]'), null);
}
console.log(`Validated ${urls.length} generated public pages and 4 utility routes.`);
