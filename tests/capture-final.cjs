const { chromium } = require('@playwright/test');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:8737';
const ROOT = 'E:\\100 Days UI UX challenge';

const DAYS = [
  { n: 28, slug: 'day-28-contact-us', url: `${BASE}/Day%2028/index.html`, fullPage: false,
    act: async (page) => { await page.locator('#tab-booking').first().click(); await page.waitForTimeout(900); } },
  { n: 29, slug: 'day-29-map', url: `${BASE}/Day%2029/index.html`, fullPage: false,
    act: async (page) => {
      await page.waitForTimeout(1800); // route animation (re-run at 350ms + 1.1s) completes
      const name = await page.locator('#sheetName').innerText();
      const d = await page.locator('#routePath').getAttribute('d');
      console.log('  Day29 sheetName =', JSON.stringify(name), '| route d length =', d ? d.length : 0);
      if (name !== 'Marine Drive') throw new Error('Day29 default place not populated: ' + name);
      if (!d || d.length < 10) throw new Error('Day29 route path empty');
    } },
  { n: 30, slug: 'day-30-pricing', url: `${BASE}/Day%2030/index.html`, fullPage: true,
    act: async (page) => { await page.waitForTimeout(700); } },
];

const VPS = [
  { w: 320, h: 568 }, { w: 390, h: 844 }, { w: 1440, h: 900 },
];

(async () => {
  const browser = await chromium.launch();
  let failures = 0;
  for (const day of DAYS) {
    for (const vp of VPS) {
      const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
      page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
      page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) errors.push(r.status() + ' ' + r.url()); });

      const resp = await page.goto(day.url, { waitUntil: 'networkidle' });
      const status = resp ? resp.status() : 0;
      const title = await page.title();
      await day.act(page).catch((e) => errors.push('action: ' + e.message));

      const overflow = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
        has: document.documentElement.scrollWidth > window.innerWidth,
      }));

      const isDesktop = vp.w === 1440;
      let shotInfo = '';
      if (isDesktop) {
        const dest = path.join(ROOT, `Day ${day.n}`, 'screenshots', 'preview.png');
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        await page.screenshot({ path: dest, fullPage: day.fullPage });
        const buf = fs.readFileSync(dest);
        const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
        shotInfo = `saved ${dest} bytes=${buf.length} sha=${hash}`;
      }

      const ok = status === 200 && title.length > 0 && errors.length === 0 && !overflow.has;
      if (!ok) failures++;
      console.log(`${ok ? 'PASS' : 'FAIL'} day${day.n} ${vp.w}x${vp.h} HTTP${status} title=${JSON.stringify(title)} overflow=${overflow.has} errors=${JSON.stringify(errors)} ${shotInfo}`);
      await page.close();
    }
  }
  await browser.close();
  console.log(failures === 0 ? 'ALL QA PASS' : `FAILURES: ${failures}`);
  process.exit(failures === 0 ? 0 : 1);
})();
