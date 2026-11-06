import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const base = process.env.CORPORATE_TEST_URL || 'http://127.0.0.1:4185';
const festivals = ['diwali','onam','holi','eid','vishu','christmas','newyear','independence','republic','earthday','valentines'];
const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
const results = [], geometry = new Map();
async function environment(width, reducedMotion = 'no-preference', features = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion });
  const errors = [], writes = [];
  context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
  await context.route('**/*', route => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin === base || ['data:', 'blob:'].includes(url.protocol)) return route.continue();
    if (!['GET','OPTIONS'].includes(request.method())) writes.push(request.method() + ' ' + url.pathname);
    const body = url.pathname.endsWith('/festival_settings') ? { mode: 'auto', forced_festival_id: null } :
      url.pathname.endsWith('/site_settings') ? { features: { festivalTheme: true, cinematicAnimations: true, ...features } } : [];
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body), headers: { 'access-control-allow-origin': '*' } });
  });
  return { context, errors, writes };
}
async function motionState(page, state) {
  await page.waitForFunction(value => document.querySelector('[data-festival-scene]')?.getAttribute('data-motion') === value, state);
}
async function overflow(page) {
  return page.evaluate(() => ({
    width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
    offenders: [...document.querySelectorAll('.festival-greeting *')].map(el => ({ tag: el.tagName, class: el.getAttribute('class'), left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right }))
      .filter(el => el.left < -1 || el.right > innerWidth + 1).slice(0, 10),
  }));
}
async function scan(page, width, id) {
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  results.push({ width, id, violations: axe.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target) })) });
  await writeFile('test-results/festival-accessibility.json', JSON.stringify(results, null, 2));
  assert.deepEqual(axe.violations.map(v => v.id), [], id + ' accessibility at ' + width);
}
try {
  await mkdir('test-results', { recursive: true });
  for (const width of [320, 390, 768, 1440]) {
    const { context, errors, writes } = await environment(width);
    const page = await context.newPage();
    for (const id of festivals) {
      await page.goto(base + '/?festival=' + id, { waitUntil: 'networkidle' });
      const greeting = page.locator('[data-festival-scene]');
      await greeting.waitFor({ state: 'visible' });
      await motionState(page, 'playing');
      assert.equal(await page.getByRole('region', { name: /greeting$/ }).count(), 1, 'duplicate greetings');
      assert.equal(await page.locator('h1').count(), 1, 'greeting changed page heading hierarchy');
      assert.equal(await page.locator('head link[rel="canonical"]').getAttribute('href'), 'https://kntraders.com/');
      assert.equal(await page.evaluate(() => document.documentElement.style.getPropertyValue('--primary')), '', 'seasonal colours leaked into the brand');
      assert.equal(await page.locator('.festival-artwork').count(), 1, 'missing or duplicate artwork');
      const signature = await page.locator('[data-festival-composition]').evaluate(svg => [...svg.querySelectorAll('path,polygon,circle,ellipse,line,rect')].map(el =>
        [el.tagName, ...['d','points','cx','cy','r','rx','ry','x','y','width','height','x1','y1','x2','y2'].map(a => el.getAttribute(a) || '')].join('|')).join('\n'));
      geometry.set(id, createHash('sha256').update(signature).digest('hex'));
      const bounds = await overflow(page);
      assert(bounds.scrollWidth <= bounds.width + 1, id + ' overflow at ' + width + ': ' + JSON.stringify(bounds));
      const controls = await greeting.locator('button').evaluateAll(buttons => buttons.map(b => ({ width: b.getBoundingClientRect().width, height: b.getBoundingClientRect().height })));
      assert(controls.every(b => b.width >= 44 && b.height >= 44), 'small celebration control');
      await greeting.screenshot({ path: 'test-results/festival-' + id + '-' + width + '.png', animations: 'disabled' });
      if (width === 320 || width === 1440) await scan(page, width, id);
    }
    assert.equal(new Set(geometry.values()).size, festivals.length, 'festivals reuse the same artwork geometry');
    assert.deepEqual(errors, [], 'festival browser exceptions');
    assert.deepEqual(writes, [], 'festival preview performed remote writes');
    await context.close();
  }

  // Customer controls, navigation and persistence in a normal motion context.
  {
    const { context, errors, writes } = await environment(390);
    const page = await context.newPage();
    await page.goto(base + '/?festival=diwali', { waitUntil: 'networkidle' });
    await motionState(page, 'playing');
    await page.getByRole('button', { name: 'Pause Diwali animation' }).click();
    await motionState(page, 'paused');
    const paused = await page.locator('.festival-animated').evaluateAll(nodes => nodes.every(n => getComputedStyle(n).animationPlayState === 'paused'));
    assert(paused, 'pause control does not pause SVG/CSS animation');
    await page.goto(base + '/logistics?festival=diwali', { waitUntil: 'networkidle' });
    await motionState(page, 'paused');
    await page.getByRole('button', { name: 'Resume Diwali animation' }).click();
    await motionState(page, 'playing');
    await page.goto(base + '/real-estate?festival=diwali', { waitUntil: 'networkidle' });
    await motionState(page, 'playing');
    await page.goto(base + '/scrap-trading?festival=diwali', { waitUntil: 'networkidle' });
    await motionState(page, 'playing');
    const close = page.getByRole('button', { name: 'Dismiss festival greeting' });
    await close.focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('[data-festival-scene]').count(), 0);
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('[data-festival-scene]').count(), 0, 'dismissal did not persist');
    await page.goto(base + '/?festival=eid', { waitUntil: 'networkidle' });
    await page.locator('[data-festival-scene="crescent-courtyard"]').waitFor();
    await page.goto(base + '/booking?festival=eid', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('[data-festival-scene]').count(), 0, 'decoration is obstructing a booking task');
    assert.deepEqual(errors, []); assert.deepEqual(writes, []);
    await context.close();
  }

  // Every design keeps its full artwork while system reduced motion disables all animation.
  {
    const { context, errors } = await environment(320, 'reduce');
    const page = await context.newPage();
    for (const id of festivals) {
      await page.goto(base + '/?festival=' + id, { waitUntil: 'networkidle' });
      await motionState(page, 'static');
      assert.equal(await page.locator('.festival-artwork').count(), 1);
      assert.equal(await page.getByRole('button', { name: /animation$/ }).count(), 0);
      assert(await page.locator('.festival-animated').evaluateAll(nodes => nodes.every(n => getComputedStyle(n).animationName === 'none')), 'reduced motion was ignored');
    }
    assert.deepEqual(errors, []); await context.close();
  }
  {
    const { context } = await environment(390, 'no-preference', { cinematicAnimations: false });
    const page = await context.newPage();
    await page.goto(base + '/?festival=diwali', { waitUntil: 'networkidle' });
    await motionState(page, 'static');
    await context.close();
  }
  {
    const { context } = await environment(390, 'no-preference', { festivalTheme: false });
    const page = await context.newPage();
    await page.goto(base + '/?festival=diwali', { waitUntil: 'networkidle' });
    await page.locator('h1').waitFor();
    assert.equal(await page.locator('[data-festival-scene]').count(), 0, 'disabled festival feature appeared');
    await context.close();
  }
  await writeFile('test-results/festival-geometry.json', JSON.stringify(Object.fromEntries(geometry), null, 2));
  console.log('Festival checks passed: 11 distinct compositions at 4 widths (44 views), 22 accessibility scans, all 11 reduced-motion scenes, pause/dismiss persistence, service navigation and feature switches. External integrations mocked.');
} finally { await browser.close(); }
