const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

(async () => {
  const base = 'http://127.0.0.1:8737';
  const outDir = path.join(__dirname, 'baseline');
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const pages = [
    { name: 'day28', url: `${base}/Day%2028/index.html`, action: async (page) => {
        const t = page.locator('#tab-booking'); if (await t.count()) { await t.first().click(); }
      } },
    { name: 'day29', url: `${base}/Day%2029/index.html`, action: async (page) => {
        const p = page.locator('.pin[data-id="marine"]'); if (await p.count()) { await p.first().dispatchEvent('click'); }
      } },
    { name: 'day30', url: `${base}/Day%2030/index.html`, action: async () => {} },
  ];
  for (const p of pages) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errs = [];
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
    page.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    const resp = await page.goto(p.url, { waitUntil: 'networkidle' });
    console.log(p.name, 'HTTP', resp && resp.status(), 'title=', await page.title());
    try { await p.action(page); } catch (e) { console.log(p.name, 'action error', e.message); }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, p.name + '.png') });
    console.log(p.name, 'errors:', JSON.stringify(errs));
    await page.close();
  }
  await browser.close();
})();
