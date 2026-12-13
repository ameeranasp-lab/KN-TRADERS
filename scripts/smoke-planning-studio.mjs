/** Local browser evidence only: providers intercepted, no customer submissions or AI calls. */
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
const base = "http://127.0.0.1:5178",
  evidence = [];
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "--host",
    "127.0.0.1",
    "--port",
    "5178",
    "--strictPort",
  ],
  {
    stdio: ["ignore", "ignore", "inherit"],
    env: {
      ...process.env,
      VITE_SUPABASE_URL: "https://db.example",
      VITE_SUPABASE_PUBLISHABLE_KEY: "preview-key",
    },
  },
);
let browser;
const copies = {
  en: {
    services: ["Scrap", "Logistics", "Property"],
    weight: "Lot 1 · Weight",
    add: /Add another lot/,
    length: "Length",
    width: "Width",
    height: "Height",
    count: "Identical packages",
    area: "Area",
    areaUnit: "Area unit",
    copy: "Copy plan",
    next: "Use these details",
  },
  hi: {
    services: ["स्क्रैप", "लॉजिस्टिक्स", "प्रॉपर्टी"],
    weight: "लॉट 1 · वजन",
    length: "लंबाई",
    width: "चौड़ाई",
    height: "ऊंचाई",
    count: "एक जैसे पैकेज",
    area: "क्षेत्रफल",
    areaUnit: "क्षेत्रफल की इकाई",
    copy: "प्लान कॉपी करें",
    next: "इन विवरणों का उपयोग करें",
  },
  ml: {
    services: ["സ്ക്രാപ്പ്", "ലോജിസ്റ്റിക്സ്", "പ്രോപ്പർട്ടി"],
    weight: "ലോട്ട് 1 · തൂക്കം",
    length: "നീളം",
    width: "വീതി",
    height: "ഉയരം",
    count: "ഒരേ അളവിലുള്ള പാക്കേജുകൾ",
    area: "വിസ്തീർണം",
    areaUnit: "വിസ്തീർണ യൂണിറ്റ്",
    copy: "പ്ലാൻ പകർത്തൂ",
    next: "ഈ വിവരങ്ങളുമായി തുടരൂ",
  },
};
async function isolate(page) {
  await page.routeWebSocket("**", (socket) => socket.close());
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === base) return route.continue();
    const headers = {
      "Access-Control-Allow-Origin": base,
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    };
    if (route.request().method() === "OPTIONS")
      return route.fulfill({ status: 204, headers });
    const value = url.pathname.includes("/rest/v1/site_settings")
      ? {
          id: 1,
          features: {
            showRates: true,
            photoUpload: true,
            cinematicAnimations: true,
          },
        }
      : [];
    return route.fulfill({
      status: 200,
      headers,
      contentType: "application/json",
      body: JSON.stringify(value),
    });
  });
}
try {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(base)).ok) break;
    } catch {}
    await delay(200);
    if (i === 99) throw Error("Vite unavailable");
  }
  await mkdir("test-results", { recursive: true });
  browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {}),
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const cases = [
    ...[320, 360, 390, 430, 768, 1024, 1440, 1920].map((width) => ({
      width,
      language: "en",
    })),
    ...["hi", "ml"].flatMap((language) =>
      [320, 768, 1440].map((width) => ({ width, language })),
    ),
  ];
  for (const { width, language } of cases) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
      serviceWorkers: "block",
    });
    await context.addInitScript((language) => {
      localStorage.setItem("kn-scrap-language", language);
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (value) => {
            window.__plan = value;
          },
        },
      });
    }, language);
    const page = await context.newPage(),
      errors = [],
      c = copies[language];
    page.on("pageerror", (error) => errors.push(error.message));
    await isolate(page);
    await page.goto(base);
    const studio = page.locator("#planning-studio");
    await studio.scrollIntoViewIfNeeded();
    await studio.getByLabel(c.weight, { exact: true }).fill("1250");
    assert.match(await studio.locator("output").innerText(), /1,?250/);
    await studio.getByRole("button", { name: c.copy, exact: true }).click();
    assert.match(await page.evaluate(() => window.__plan), /1250/);
    if(language==="en"){
      await studio.getByText("Keep as A").click();
      await studio.getByLabel(c.weight,{exact:true}).fill("1000");
      assert.match(await studio.locator(".kn-change").innerText(),/−250 kg/);
      const pending=page.waitForEvent("download");
      await studio.getByRole("button",{name:"Download",exact:true}).click();
      const file=await pending;
      assert.match(await (await import("node:fs/promises")).readFile(await file.path(),"utf8"),/−250 kg/);
      await page.emulateMedia({media:"print"});
      assert.ok(await studio.locator(".kn-paper").isVisible());
      assert.ok(!(await studio.locator(".planning-editor").isVisible()));
      await page.emulateMedia({media:"screen"});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
    assert.equal(
      await studio
        .getByRole("link", { name: c.next, exact: true })
        .getAttribute("href"),
      "/booking",
    );
    for (const service of [1, 2]) {
      await studio
        .getByRole("button", { name: c.services[service], exact: true })
        .click();
      if (service === 1) {
        for (const [label, value] of [
          [c.length, "100"],
          [c.width, "50"],
          [c.height, "40"],
          [c.count, "3"],
        ])
          await studio.getByLabel(label, { exact: true }).fill(value);
        assert.match(await studio.locator("output").innerText(), /0\.6 m³/);
        assert.equal(
          await studio
            .getByRole("link", { name: c.next, exact: true })
            .getAttribute("href"),
          "/enquiry?service=LOGISTICS",
        );
      } else {
        await studio.getByLabel(c.area, { exact: true }).fill("1");
        await studio
          .getByLabel(c.areaUnit, { exact: true })
          .selectOption("acre");
        assert.match(
          await studio.locator("output").innerText(),
          /4,?046\.856422 m²/,
        );
        assert.equal(
          await studio
            .getByRole("link", { name: c.next, exact: true })
            .getAttribute("href"),
          "/enquiry?service=PROPERTY",
        );
      }
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `No overflow at ${width}/${language}/${service}`,
      );
    }
    const axe = await new AxeBuilder({ page })
      .include("#planning-studio")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      axe.violations.map((item) => ({ id: item.id, impact: item.impact })),
      [],
    );
    if (
      (width === 390 && language === "en") ||
      (width === 1440 && language === "en") ||
      (width === 320 && language === "ml")
    )
      await studio.screenshot({
        path: `test-results/studio-${width}-${language}.png`,
      });
    assert.deepEqual(errors, []);
    evidence.push({
      width,
      language,
      calculations: true,
      copy: true,
      serviceLinks: true,
      noOverflow: true,
      axeViolations: 0,
      pageErrors: errors,
    });
    console.log(JSON.stringify(evidence.at(-1)));
    await context.close();
  }
  // Check actual destination state and native keyboard operation, rather than hrefs alone.
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await isolate(page);
  await page.goto(`${base}/logistics`);
  const studio = page.locator("#planning-studio");
  await studio.getByLabel("Length", { exact: true }).fill("100");
  await studio.getByLabel("Width", { exact: true }).fill("50");
  await studio.getByLabel("Height", { exact: true }).fill("40");
  await studio
    .getByRole("link", { name: "Use these details", exact: true })
    .focus();
  await page.keyboard.press("Enter");
  await page.waitForURL("**/enquiry?service=LOGISTICS");
  assert.match(
    await page.locator('textarea[id$="-requirement"]').inputValue(),
    /0\.2 m³/,
  );
  await context.close();
  await writeFile(
    "test-results/planning-browser.json",
    JSON.stringify({ cases: evidence, keyboardHandoff: true }, null, 2),
  );
  console.log(JSON.stringify({ cases: evidence, keyboardHandoff: true }));
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
