const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = 'E:\\100 Days UI UX challenge';
const RESULTS_FILE = path.join(__dirname, 'qa-batch9-results.json');
const SHOTS_DIR = path.join(__dirname, 'qa-shots');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '390x844', width: 390, height: 844 },
  { name: '1440x900', width: 1440, height: 900 },
];

const DAYS = [
  { day: 37, url: '/Day%2037/index.html', titleIncludes: 'Weather', keySel: '#heroTemp' },
  { day: 38, url: '/Day%2038/index.html', titleIncludes: 'Calendar', keySel: '#mini-calendar' },
  { day: 39, url: '/Day%2039/index.html', titleIncludes: 'Testimonials', keySel: '#reviewsGrid' },
  { day: 40, url: '/Day%2040/index.html', titleIncludes: 'Grain Bowl', keySel: '#recipe-title' },
];

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
      let filePath = path.join(ROOT, safePath);
      if (!filePath.startsWith(ROOT)) {
        res.statusCode = 403;
        return res.end('Forbidden');
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.statusCode = 404;
        return res.end('Not found');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, base: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function checkViewport(browser, base, dayCfg, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  const errors = [];
  const badResp = [];
  const externalReqs = [];

  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console: ' + m.text());
  });
  page.on('request', (req) => {
    const u = req.url();
    if (!u.startsWith(base) && !u.startsWith('data:') && !u.startsWith('blob:')) {
      externalReqs.push(u);
    }
  });
  page.on('response', (r) => {
    if (r.status() >= 400) badResp.push(r.status() + ' ' + r.url());
  });

  let status = null;
  let title = '';
  try {
    const resp = await page.goto(base + dayCfg.url, { waitUntil: 'networkidle', timeout: 30000 });
    status = resp ? resp.status() : null;
    title = await page.title();
    await page.waitForTimeout(500);
  } catch (e) {
    errors.push('goto: ' + e.message);
  }

  const metrics = await page.evaluate(() => {
    const de = document.documentElement;
    const imgs = Array.from(document.querySelectorAll('img')).map((img) => ({
      src: img.getAttribute('src'),
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    }));
    return {
      sw: de.scrollWidth,
      iw: window.innerWidth,
      sh: de.scrollHeight,
      imgs,
    };
  });

  const brokenImgs = metrics.imgs.filter((i) => !i.complete || i.naturalWidth === 0);
  const keyVisible = await page.locator(dayCfg.keySel).first().isVisible().catch(() => false);
  const keyBox = await page.locator(dayCfg.keySel).first().boundingBox().catch(() => null);
  const clipped = keyBox ? (keyBox.x < -2 || keyBox.x + keyBox.width > metrics.iw + 2) : true;

  const pass =
    status === 200 &&
    title.includes(dayCfg.titleIncludes) &&
    errors.length === 0 &&
    badResp.length === 0 &&
    externalReqs.length === 0 &&
    brokenImgs.length === 0 &&
    metrics.sw <= metrics.iw &&
    keyVisible &&
    !clipped;

  if (vp.name === '390x844' || vp.name === '1440x900') {
    fs.mkdirSync(SHOTS_DIR, { recursive: true });
    await page.screenshot({ path: path.join(SHOTS_DIR, `day-${dayCfg.day}-${vp.name}.png`), fullPage: false });
  }

  await ctx.close();
  return {
    day: dayCfg.day,
    vp: vp.name,
    status,
    title,
    errors,
    badResp,
    externalReqs,
    brokenImgs,
    imgCount: metrics.imgs.length,
    sw: metrics.sw,
    iw: metrics.iw,
    sh: metrics.sh,
    keyVisible,
    clipped,
    pass,
  };
}

async function runInteractions(browser, base) {
  const report = {};
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // ---- Day 37: Weather ----
  {
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(base + '/Day%2037/index.html', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    // Save clean default preview screenshot
    const d37Shot = path.join(ROOT, 'Day 37', 'screenshots', 'preview.png');
    fs.mkdirSync(path.dirname(d37Shot), { recursive: true });
    await page.screenshot({ path: d37Shot });

    const city0 = await page.locator('#heroCityName').innerText();
    const temp0 = await page.locator('#heroTemp').innerText();
    await page.locator('#citySwitcher .city-pill[data-city="manali"]').click();
    await page.waitForTimeout(300);
    const cityManali = await page.locator('#heroCityName').innerText();
    const tempManaliC = await page.locator('#heroTemp').innerText();
    const condManali = await page.locator('body').getAttribute('data-condition');

    await page.locator('#unitToggle .unit-btn[data-unit="F"]').click();
    await page.waitForTimeout(250);
    const tempManaliF = await page.locator('#heroTemp').innerText();

    await page.locator('#hourlySlots .hourly-slot-btn').nth(3).click();
    await page.waitForTimeout(200);
    const focusBadge = await page.locator('#hourlyFocusBadge').innerText();

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    const cityReload = await page.locator('#heroCityName').innerText();
    const tempReload = await page.locator('#heroTemp').innerText();

    const pass =
      city0 !== cityManali &&
      cityManali === 'Manali' &&
      condManali === 'snow' &&
      tempManaliC !== tempManaliF &&
      tempManaliF.includes('°') &&
      focusBadge.length > 0 &&
      cityReload === 'Manali' &&
      tempReload === tempManaliF &&
      errs.length === 0;

    report.day37 = { city0, temp0, cityManali, tempManaliC, tempManaliF, condManali, focusBadge, cityReload, tempReload, errs, pass };
  }

  // ---- Day 38: Calendar ----
  {
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(base + '/Day%2038/index.html', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    const d38Shot = path.join(ROOT, 'Day 38', 'screenshots', 'preview.png');
    fs.mkdirSync(path.dirname(d38Shot), { recursive: true });
    await page.screenshot({ path: d38Shot });

    const month0 = await page.locator('#display-month-year').innerText();
    await page.locator('#next-month').click();
    await page.waitForTimeout(200);
    const monthNext = await page.locator('#display-month-year').innerText();
    await page.locator('#btn-today').click();
    await page.waitForTimeout(200);
    const monthToday = await page.locator('#display-month-year').innerText();

    const countBefore = await page.locator('#events-list .event-card').count();
    await page.locator('#btn-new-event-sidebar').click();
    await page.waitForTimeout(200);
    await page.locator('#event-title').fill('Design System Review');
    await page.locator('#event-time').fill('15:30');
    await page.locator('#event-category').selectOption('Design');
    await page.locator('#event-location').fill('Studio B');
    await page.locator('#btn-save').click();
    await page.waitForTimeout(300);

    const listTextAfter = await page.locator('#events-list').innerText();
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    const listTextReload = await page.locator('#events-list').innerText();

    const pass =
      month0 !== monthNext &&
      monthToday === month0 &&
      listTextAfter.includes('Design System Review') &&
      listTextReload.includes('Design System Review') &&
      errs.length === 0;

    report.day38 = { month0, monthNext, monthToday, countBefore, savedVisible: listTextAfter.includes('Design System Review'), persisted: listTextReload.includes('Design System Review'), errs, pass };
  }

  // ---- Day 39: Testimonials ----
  {
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(base + '/Day%2039/index.html', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    const d39Shot = path.join(ROOT, 'Day 39', 'screenshots', 'preview.png');
    fs.mkdirSync(path.dirname(d39Shot), { recursive: true });
    await page.screenshot({ path: d39Shot });

    const spot0 = await page.locator('#spotlightCounter').innerText();
    const name0 = await page.locator('#spotlightName').innerText();
    await page.locator('#spotlightNextBtn').click();
    await page.waitForTimeout(300);
    const spot1 = await page.locator('#spotlightCounter').innerText();
    const name1 = await page.locator('#spotlightName').innerText();

    const totalCards = await page.locator('#reviewsGrid .review-card').count();
    await page.locator('.role-tab[data-role="Designers"]').click();
    await page.waitForTimeout(200);
    const designerCards = await page.locator('#reviewsGrid .review-card').count();
    await page.locator('.role-tab[data-role="All"]').click();
    await page.waitForTimeout(200);

    const firstHelpful = page.locator('#reviewsGrid .helpful-btn').first();
    const helpfulBefore = await firstHelpful.innerText();
    await firstHelpful.click();
    await page.waitForTimeout(200);
    const helpfulAfter = await page.locator('#reviewsGrid .helpful-btn').first().innerText();

    await page.locator('#openReviewModalBtn').click();
    await page.waitForTimeout(250);
    await page.locator('#reviewerName').fill('Aarav Mehta');
    await page.locator('#reviewerCompany').fill('Kiteworks Labs');
    await page.locator('#reviewerHeadline').fill('Effortless handoff speed');
    await page.locator('#reviewerText').fill('Our product team shipped the new design system two weeks ahead of schedule.');
    await page.locator('#reviewForm button[type="submit"]').click();
    await page.waitForTimeout(350);

    const totalAfterSubmit = await page.locator('#reviewsGrid .review-card').count();
    const gridText = await page.locator('#reviewsGrid').innerText();

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const totalAfterReload = await page.locator('#reviewsGrid .review-card').count();
    const helpfulAfterReload = await page.locator('#reviewsGrid .helpful-btn').nth(1).innerText();

    const pass =
      spot0 !== spot1 &&
      name0 !== name1 &&
      totalCards === 6 &&
      designerCards > 0 &&
      designerCards < totalCards &&
      helpfulBefore !== helpfulAfter &&
      totalAfterSubmit === 7 &&
      gridText.includes('Aarav Mehta') &&
      totalAfterReload === 7 &&
      errs.length === 0;

    report.day39 = { spot0, spot1, name0, name1, totalCards, designerCards, helpfulBefore, helpfulAfter, helpfulAfterReload, totalAfterSubmit, totalAfterReload, errs, pass };
  }

  // ---- Day 40: Recipe ----
  {
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(base + '/Day%2040/index.html', { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    const d40Shot = path.join(ROOT, 'Day 40', 'screenshots', 'preview.png');
    fs.mkdirSync(path.dirname(d40Shot), { recursive: true });
    await page.screenshot({ path: d40Shot });

    const serv0 = await page.locator('#servings-value').innerText();
    const kcal0 = await page.locator('#macro-kcal').innerText();
    await page.locator('#servings-inc').click();
    await page.waitForTimeout(200);
    const serv1 = await page.locator('#servings-value').innerText();
    const kcal1 = await page.locator('#macro-kcal').innerText();

    const ingProg0 = await page.locator('#ingredients-progress-pill').innerText();
    await page.locator('#ingredients-list .ingredient-row').first().click();
    await page.waitForTimeout(200);
    const ingProg1 = await page.locator('#ingredients-progress-pill').innerText();

    const timerBtn = page.locator('#steps-list .timer-btn-primary').first();
    await timerBtn.click();
    await page.waitForTimeout(1200);
    const timerPillVisible = await page.locator('#active-timer-pill').isVisible();
    const timerClock = await page.locator('#steps-list .timer-clock').first().innerText();

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    const servReload = await page.locator('#servings-value').innerText();
    const ingProgReload = await page.locator('#ingredients-progress-pill').innerText();

    const pass =
      serv0 !== serv1 &&
      kcal0 !== kcal1 &&
      ingProg0 !== ingProg1 &&
      timerPillVisible &&
      servReload === serv1 &&
      ingProgReload === ingProg1 &&
      errs.length === 0;

    report.day40 = { serv0, serv1, kcal0, kcal1, ingProg0, ingProg1, timerPillVisible, timerClock, servReload, ingProgReload, errs, pass };
  }

  await ctx.close();
  return report;
}

async function main() {
  const { server, base } = await startServer();
  const browser = await chromium.launch({ headless: true });
  const viewportResults = [];

  try {
    for (const dayCfg of DAYS) {
      for (const vp of VIEWPORTS) {
        const res = await checkViewport(browser, base, dayCfg, vp);
        viewportResults.push(res);
        console.log(
          `[VP] Day ${res.day} ${res.vp} | status=${res.status} | sw=${res.sw}/${res.iw} | imgs=${res.imgCount}(broken=${res.brokenImgs.length}) | ext=${res.externalReqs.length} | errs=${res.errors.length} | PASS=${res.pass}`
        );
        if (!res.pass) {
          console.log('   details:', JSON.stringify({ errors: res.errors, badResp: res.badResp, externalReqs: res.externalReqs, brokenImgs: res.brokenImgs, keyVisible: res.keyVisible, clipped: res.clipped, title: res.title }));
        }
      }
    }

    const interactions = await runInteractions(browser, base);
    for (const [k, v] of Object.entries(interactions)) {
      console.log(`[INT] ${k} PASS=${v.pass}`, JSON.stringify(v));
    }

    const allVpPass = viewportResults.every((r) => r.pass);
    const allIntPass = Object.values(interactions).every((r) => r.pass);
    const summary = {
      timestamp: new Date().toISOString(),
      allPassed: allVpPass && allIntPass,
      viewportResults,
      interactions,
    };
    fs.writeFileSync(RESULTS_FILE, JSON.stringify(summary, null, 2));
    console.log('\nOVERALL QA PASS:', summary.allPassed);
    if (!summary.allPassed) process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
}

main();
