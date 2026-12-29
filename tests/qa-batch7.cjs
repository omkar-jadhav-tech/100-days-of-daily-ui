const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:8741';
const ROOT = 'E:\\100 Days UI UX challenge';
const failures = [];
const results = [];

function check(name, cond, detail) {
  const status = cond ? 'PASS' : 'FAIL';
  const line = `[${status}] ${name}${detail ? ' :: ' + detail : ''}`;
  console.log(line);
  results.push({ name, pass: !!cond, detail: detail || '' });
  if (!cond) failures.push(name + (detail ? ' :: ' + detail : ''));
  return cond;
}
function parseNum(s) {
  if (!s) return NaN;
  const m = String(s).replace(/[^0-9]/g, '');
  return m ? parseInt(m, 10) : NaN;
}
function attach(page, bag, label) {
  page.on('console', msg => {
    if (msg.type() === 'error') bag.errors.push(`${label}: ${msg.text()}`);
  });
  page.on('pageerror', err => bag.errors.push(`${label} pageerror: ${err.message}`));
  page.on('response', resp => {
    if (resp.status() >= 400) bag.bad.push(`${label}: ${resp.status()} ${resp.url()}`);
  });
}
async function newPage(browser, viewport, label, opts = {}) {
  const ctxOpts = { viewport };
  if (opts.permissions) ctxOpts.permissions = opts.permissions;
  const context = await browser.newContext(ctxOpts);
  if (opts.permissions) {
    try { await context.grantPermissions(opts.permissions, { origin: BASE }); } catch (e) { console.log(`grantPermissions note (${label}): ${e.message.split('\n')[0]}`); }
  }
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const bag = { errors: [], bad: [] };
  attach(page, bag, label);
  return { context, page, bag };
}

const DAYS = [
  {
    day: 31, name: 'Day31', path: '/Day%2031/index.html',
    titleChecks: ['Upload'],
    keys: ['#vaultPanel', '#btnSimulate', '#queueList', '#dropzone', '.mascot-stage', '#packetLayer'],
  },
  {
    day: 32, name: 'Day32', path: '/Day%2032/index.html',
    titleChecks: ['Bluetooth Speaker', 'Crowdfund'],
    keys: ['#campaignTitle', '#statPledged', '#statBackers', '#bookmarkBtn', '#shareBtn', '#backBtn', '.tier-card'],
  },
  {
    day: 33, name: 'Day33', path: '/Day%2033/index.html',
    titleChecks: ['B.play'],
    keys: ['#productCanvas', '#unitPrice', '#engravingInput', '#addToBagBtn', '#totalPrice', '.swatch'],
  },
];
const VIEWPORTS = [
  { label: '320x568', width: 320, height: 568 },
  { label: '390x844', width: 390, height: 844 },
  { label: '1440x900', width: 1440, height: 900 },
];

(async () => {
  const browser = await chromium.launch({ headless: true });

  // ---------- Viewport checks ----------
  for (const d of DAYS) {
    for (const vp of VIEWPORTS) {
      const label = `${d.name} ${vp.label}`;
      const { context, page, bag } = await newPage(browser, vp, label);
      try {
        const resp = await page.goto(BASE + d.path, { waitUntil: 'networkidle', timeout: 30000 });
        const status = resp ? resp.status() : 0;
        check(`${label} HTTP 200`, status === 200, `status=${status} url=${BASE + d.path}`);
        const title = await page.title();
        const titleOk = d.titleChecks.some(t => title.includes(t));
        check(`${label} title`, titleOk, `title="${title}" expected contains ${d.titleChecks.join('/')}`);
        await page.waitForTimeout(400);
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          bodyScrollWidth: document.body ? document.body.scrollWidth : 0,
        }));
        check(`${label} no horizontal overflow`, overflow.scrollWidth <= overflow.innerWidth,
          `scrollWidth=${overflow.scrollWidth} innerWidth=${overflow.innerWidth} bodyScrollWidth=${overflow.bodyScrollWidth}`);
        for (const sel of d.keys) {
          const loc = page.locator(sel).first();
          let vis = false, box = null, exists = false;
          try { exists = await loc.count() > 0; } catch (e) {}
          if (exists) {
            try { vis = await loc.isVisible(); } catch (e) {}
            try { box = await loc.boundingBox(); } catch (e) {}
          }
          const within = box && box.x >= -2 && (box.x + box.width) <= vp.width + 2;
          check(`${label} key ${sel} visible & within width`, exists && vis && !!box && within,
            `exists=${exists} visible=${vis} box=${box ? `x=${Math.round(box.x)} y=${Math.round(box.y)} w=${Math.round(box.width)} h=${Math.round(box.height)} right=${Math.round(box.x + box.width)}` : 'null'} vpW=${vp.width}`);
        }
        check(`${label} no console/page errors`, bag.errors.length === 0, bag.errors.join(' | ') || 'none');
        check(`${label} no responses >=400 (incl favicon)`, bag.bad.length === 0, bag.bad.join(' | ') || 'none');
      } catch (e) {
        check(`${label} page load`, false, e.message.split('\n')[0]);
      } finally {
        await context.close().catch(() => {});
      }
    }
  }

  // ---------- Day31 interactions (desktop) ----------
  console.log('\n=== Day31 interactions ===');
  {
    const { context, page, bag } = await newPage(browser, { width: 1440, height: 900 }, 'Day31-interact');
    try {
      const resp = await page.goto(BASE + '/Day%2031/index.html', { waitUntil: 'networkidle' });
      check('Day31 interact HTTP/title', resp.status() === 200 && (await page.title()).includes('Upload'), `status=${resp.status()} title="${await page.title()}"`);
      await page.waitForTimeout(1000);

      const aurora = page.locator('#queueList .file-row', { hasText: 'Aurora-Rebrand-Fig.fig' });
      await aurora.waitFor();
      const pctBefore = (await aurora.locator('.file-percent').innerText()).trim();
      // wait until percent changes (poll up to 4s after initial 1s)
      let pctAfter = pctBefore;
      for (let i = 0; i < 20; i++) {
        await page.waitForTimeout(200);
        pctAfter = (await aurora.locator('.file-percent').innerText().catch(() => pctAfter)).trim();
        if (pctAfter !== pctBefore) break;
      }
      check('Day31 seeded active file progressing', pctBefore !== pctAfter, `percent "${pctBefore}" -> "${pctAfter}"`);

      async function packetInfo() {
        return page.evaluate(() => {
          const els = Array.from(document.querySelectorAll('.packet'));
          return {
            bodyUploading: document.body.classList.contains('uploading'),
            packets: els.map(el => {
              const cs = getComputedStyle(el);
              return { cls: el.className, visibility: cs.visibility, opacity: parseFloat(cs.opacity), playState: cs.animationPlayState };
            }),
          };
        });
      }
      const pk1 = await packetInfo();
      const pkVisible1 = pk1.packets.filter(p => p.visibility === 'visible').length;
      const pkOpacity1 = pk1.packets.filter(p => p.opacity > 0.05).length;
      check('Day31 packets visible while uploading (seeded)', pk1.bodyUploading && pkVisible1 > 0 && pkOpacity1 > 0,
        `uploading=${pk1.bodyUploading} visible=${pkVisible1}/6 opacity>0=${pkOpacity1}/6 ${JSON.stringify(pk1.packets)}`);

      const countBefore = await page.locator('#queueList .file-row').count();
      await page.locator('#btnSimulate').click();
      await page.waitForTimeout(500);
      const countAfterSim = await page.locator('#queueList .file-row').count();
      check('Day31 #btnSimulate increases queue rows', countAfterSim > countBefore, `before=${countBefore} after=${countAfterSim}`);

      const pk2 = await packetInfo();
      const pkVisible2 = pk2.packets.filter(p => p.visibility === 'visible').length;
      const pkOpacity2 = pk2.packets.filter(p => p.opacity > 0.05).length;
      check('Day31 packets animated/visible after simulate', pk2.bodyUploading && pkVisible2 > 0 && pkOpacity2 > 0,
        `uploading=${pk2.bodyUploading} visible=${pkVisible2}/6 opacity>0=${pkOpacity2}/6 play=${pk2.packets.map(p => p.playState).join(',')}`);

      // Pause an active row (Aurora if still active, else first row with Pause button)
      let pauseTarget = aurora;
      let pauseBtn = aurora.locator('.row-btn--pause');
      let pauseText0 = '';
      try { pauseText0 = (await pauseBtn.innerText()).trim(); } catch (e) {}
      if (!pauseText0 || pauseText0 !== 'Pause') {
        // find first visible Pause
        const rows = page.locator('#queueList .file-row');
        const n = await rows.count();
        for (let i = 0; i < n; i++) {
          const b = rows.nth(i).locator('.row-btn--pause');
          const t = await b.innerText().catch(() => '');
          if (t.trim() === 'Pause') { pauseTarget = rows.nth(i); pauseBtn = b; pauseText0 = t.trim(); break; }
        }
      }
      check('Day31 found active Pause button', pauseText0 === 'Pause', `pauseText="${pauseText0}" row="${(await pauseTarget.innerText().catch(() => '')).replace(/\n/g, ' | ').slice(0, 160)}"`);
      await pauseBtn.click();
      await page.waitForTimeout(300);
      const speedPaused = (await pauseTarget.locator('.file-speed').innerText()).trim();
      const btnAfterPause = (await pauseTarget.locator('.row-btn--pause').innerText()).trim();
      check('Day31 Pause -> speed 0.0 MB/s & button Resume', /0\.0\s*MB\/s/.test(speedPaused) && btnAfterPause === 'Resume',
        `speed="${speedPaused}" button="${btnAfterPause}"`);
      await pauseTarget.locator('.row-btn--pause').click();
      await page.waitForTimeout(300);
      const btnAfterResume = (await pauseTarget.locator('.row-btn--pause').innerText()).trim();
      const speedResumed = (await pauseTarget.locator('.file-speed').innerText()).trim();
      check('Day31 Resume -> button back to Pause', btnAfterResume === 'Pause', `button="${btnAfterResume}" speed="${speedResumed}"`);

      // Cancel a row (Packaging-Artwork.zip)
      const countBeforeCancel = await page.locator('#queueList .file-row').count();
      const pkgRow = page.locator('#queueList .file-row', { hasText: 'Packaging-Artwork.zip' });
      await pkgRow.locator('.row-btn--cancel').click();
      // removal is animated ~280ms
      let countAfterCancel = countBeforeCancel;
      for (let i = 0; i < 15; i++) {
        await page.waitForTimeout(300);
        countAfterCancel = await page.locator('#queueList .file-row').count();
        if (countAfterCancel < countBeforeCancel) break;
      }
      check('Day31 Cancel/Remove row decreases count', countAfterCancel < countBeforeCancel,
        `before=${countBeforeCancel} after=${countAfterCancel}`);

      // Wait for a simulated batch file to complete (small files finish first)
      const batchNames = ['Studio-Render.png', 'Launch-Teaser.pdf', 'Onboarding-Flow.fig', 'Aurora-Rebrand-Fig.fig'];
      let completedName = null;
      const deadline = Date.now() + 40000;
      while (Date.now() < deadline && !completedName) {
        const done = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('#queueList .file-row.is-complete')).map(r => {
            const n = r.querySelector('.file-name');
            return n ? n.textContent.trim() : '';
          });
        });
        completedName = batchNames.find(n => done.includes(n)) || null;
        if (!completedName) await page.waitForTimeout(600);
      }
      check('Day31 a file completes (.is-complete)', !!completedName, `completedName="${completedName}"`);
      let checkmarkOk = false, lsBeforeReload = '';
      if (completedName) {
        const crow = page.locator('#queueList .file-row.is-complete', { hasText: completedName });
        checkmarkOk = await crow.locator('.checkmark').count() > 0;
        check('Day31 completed row has .checkmark', checkmarkOk, `name=${completedName} checkmarks=${await crow.locator('.checkmark').count()}`);
        lsBeforeReload = await page.evaluate(() => localStorage.getItem('dailyui_day31_completed') || '');
        check('Day31 completion persisted to localStorage', lsBeforeReload.includes(completedName), `ls=${lsBeforeReload.slice(0, 300)}`);
      }
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForTimeout(800);
      let persistedRowOk = false, persistedDetail = '';
      if (completedName) {
        const crow2 = page.locator('#queueList .file-row.is-complete', { hasText: completedName });
        const c = await crow2.count();
        persistedRowOk = c > 0 && (await crow2.first().locator('.checkmark').count()) > 0;
        persistedDetail = `rows=${c} name=${completedName}`;
      } else {
        const anyComplete = await page.locator('#queueList .file-row.is-complete').count();
        persistedRowOk = anyComplete > 0;
        persistedDetail = `anyComplete=${anyComplete}`;
      }
      const lsAfter = await page.evaluate(() => localStorage.getItem('dailyui_day31_completed') || '');
      check('Day31 completed items persist after reload', persistedRowOk && (!completedName || lsAfter.includes(completedName)),
        `${persistedDetail} lsAfter=${lsAfter.slice(0, 300)}`);
      check('Day31 interact no errors/bad responses', bag.errors.length === 0 && bag.bad.length === 0,
        `errors=${bag.errors.join('|')} bad=${bag.bad.join('|')}`);
    } catch (e) {
      check('Day31 interact exception', false, e.message.split('\n').slice(0, 3).join(' / '));
    } finally { await context.close().catch(() => {}); }
  }

  // ---------- Day32 interactions (desktop) ----------
  console.log('\n=== Day32 interactions ===');
  {
    const { context, page, bag } = await newPage(browser, { width: 1440, height: 900 }, 'Day32-interact', { permissions: ['clipboard-write', 'clipboard-read'] });
    try {
      const resp = await page.goto(BASE + '/Day%2032/index.html', { waitUntil: 'networkidle' });
      check('Day32 interact HTTP/title', resp.status() === 200 && /Bluetooth Speaker|Crowdfund/.test(await page.title()),
        `status=${resp.status()} title="${await page.title()}"`);
      await page.waitForTimeout(2600); // count-up settle
      const pledgedBeforeTxt = await page.locator('#statPledged').innerText();
      const backersBeforeTxt = await page.locator('#statBackers').innerText();
      const pledgedBefore = parseNum(pledgedBeforeTxt);
      const backersBefore = parseNum(backersBeforeTxt);
      check('Day32 settled pledged before', pledgedBefore === 71398, `before="€${pledgedBeforeTxt}" parsed=${pledgedBefore} backers=${backersBeforeTxt}/${backersBefore}`);

      // Select Early Bird tier (radio value 25) via its card label
      await page.locator('.tier-card', { hasText: 'Early Bird' }).click();
      await page.waitForTimeout(400);
      const tierChecked = await page.locator('.tier-input[value="25"]').isChecked().catch(() => false);
      const panelVisible = await page.locator('#pledgePanel').isVisible().catch(() => false);
      const panelHiddenAttr = await page.locator('#pledgePanel').evaluate(el => el.hidden).catch(() => true);
      check('Day32 Early Bird selected -> #pledgePanel visible', tierChecked && panelVisible && !panelHiddenAttr,
        `checked=${tierChecked} panelVisible=${panelVisible} panelHidden=${panelHiddenAttr}`);

      await page.locator('#confirmBtn').click();
      // wait animation ~900ms for totals
      let pledgedAfter = NaN, backersAfter = NaN;
      for (let i = 0; i < 20; i++) {
        await page.waitForTimeout(300);
        pledgedAfter = parseNum(await page.locator('#statPledged').innerText());
        backersAfter = parseNum(await page.locator('#statBackers').innerText());
        if (pledgedAfter === pledgedBefore + 25 && backersAfter === backersBefore + 1) break;
      }
      check('Day32 confirm +€25 pledged', pledgedAfter === pledgedBefore + 25, `before=${pledgedBefore} after=${pledgedAfter} diff=${pledgedAfter - pledgedBefore}`);
      check('Day32 confirm +1 backer', backersAfter === backersBefore + 1, `before=${backersBefore} after=${backersAfter}`);

      const pressedBefore = await page.locator('#bookmarkBtn').getAttribute('aria-pressed');
      await page.locator('#bookmarkBtn').click();
      await page.waitForTimeout(300);
      const pressedAfter = await page.locator('#bookmarkBtn').getAttribute('aria-pressed');
      check('Day32 bookmark toggles aria-pressed', pressedBefore === 'false' && pressedAfter === 'true',
        `before=${pressedBefore} after=${pressedAfter}`);

      await page.locator('#shareBtn').click();
      await page.waitForTimeout(600);
      const toastTxt = await page.locator('#toast').innerText().catch(() => '');
      const toastClass = await page.locator('#toast').getAttribute('class').catch(() => '');
      const toastVisible = await page.locator('#toast').isVisible().catch(() => false);
      check('Day32 share -> toast visible /copied/i', /copied/i.test(toastTxt) && (toastVisible || /is-visible/.test(toastClass || '')),
        `toast="${toastTxt}" class="${toastClass}" visible=${toastVisible}`);

      await page.reload({ waitUntil: 'networkidle' });
      // poll until count-up settles at persisted total
      let pledgedReload = NaN, backersReload = NaN, pressedReload = null;
      for (let i = 0; i < 20; i++) {
        await page.waitForTimeout(400);
        pledgedReload = parseNum(await page.locator('#statPledged').innerText());
        backersReload = parseNum(await page.locator('#statBackers').innerText());
        pressedReload = await page.locator('#bookmarkBtn').getAttribute('aria-pressed');
        if (pledgedReload === pledgedBefore + 25) break;
      }
      check('Day32 reload persisted totals restored', pledgedReload === pledgedBefore + 25 && backersReload === backersBefore + 1,
        `pledgedReload=${pledgedReload} expected=${pledgedBefore + 25} backersReload=${backersReload} expected=${backersBefore + 1}`);
      check('Day32 bookmark persisted after reload', pressedReload === 'true', `aria-pressed=${pressedReload}`);
      check('Day32 interact no errors/bad responses', bag.errors.length === 0 && bag.bad.length === 0,
        `errors=${bag.errors.join('|')} bad=${bag.bad.join('|')}`);
    } catch (e) {
      check('Day32 interact exception', false, e.message.split('\n').slice(0, 3).join(' / '));
    } finally { await context.close().catch(() => {}); }
  }

  // ---------- Day33 interactions (desktop) ----------
  console.log('\n=== Day33 interactions ===');
  {
    const { context, page, bag } = await newPage(browser, { width: 1440, height: 900 }, 'Day33-interact');
    try {
      const resp = await page.goto(BASE + '/Day%2033/index.html', { waitUntil: 'networkidle' });
      check('Day33 interact HTTP/title', resp.status() === 200 && (await page.title()).includes('B.play'),
        `status=${resp.status()} title="${await page.title()}"`);
      await page.waitForTimeout(600);
      const unit0 = parseNum(await page.locator('#unitPrice').innerText());
      check('Day33 initial unitPrice $399', unit0 === 399, `unit=${unit0} txt="${await page.locator('#unitPrice').innerText()}"`);
      const fillOf = () => page.evaluate(() => {
        const el = document.querySelector('.product-body');
        return el ? (getComputedStyle(el).fill + '|' + (el.style.fill || '')) : 'none';
      });
      const fill0 = await fillOf();

      await page.locator('button.swatch[data-key="arctic"]').click();
      await page.waitForTimeout(400);
      const unitArctic = parseNum(await page.locator('#unitPrice').innerText());
      const fillArctic = await fillOf();
      check('Day33 Arctic White +20 (419) & fill changes', unitArctic === 419 && fillArctic !== fill0,
        `unit=${unitArctic} fill0=${fill0} fillArctic=${fillArctic}`);

      await page.locator('button.swatch[data-key="blush"]').click();
      await page.waitForTimeout(400);
      const unitBlush = parseNum(await page.locator('#unitPrice').innerText());
      const fillBlush = await fillOf();
      check('Day33 Blush Pink +30 from 399 (429) & fill changes', unitBlush === 429 && fillBlush !== fillArctic,
        `unit=${unitBlush} fillArctic=${fillArctic} fillBlush=${fillBlush}`);

      await page.locator('button.finish-pill[data-key="gloss"]').click();
      await page.waitForTimeout(300);
      const unitGloss = parseNum(await page.locator('#unitPrice').innerText());
      check('Day33 Gloss finish +20 (449)', unitGloss === 449, `unit=${unitGloss}`);

      await page.locator('button.size-pill[data-key="large"]').click();
      await page.waitForTimeout(300);
      const unitLarge = parseNum(await page.locator('#unitPrice').innerText());
      check('Day33 Large size +80 (529)', unitLarge === 529, `unit=${unitLarge}`);

      await page.locator('#engravingInput').fill('QA TEST');
      await page.waitForTimeout(400);
      const unitEng = parseNum(await page.locator('#unitPrice').innerText());
      const counterTxt = await page.locator('#engravingCounter').innerText().catch(() => '');
      const counterAlt = await page.evaluate(() => {
        const el = document.querySelector('.engraving-counter');
        const byId = document.getElementById('engravingCounter');
        return (byId ? byId.textContent : '') + '|' + (el ? el.textContent : '');
      });
      const engTxt = await page.evaluate(() => {
        const el = document.getElementById('engravingText');
        return el ? el.textContent : '';
      });
      check('Day33 engraving +12 (541), counter & preview text',
        unitEng === 541 && /QA TEST/i.test(engTxt) && (/7\s*\/\s*20/.test(counterTxt) || /7\s*\/\s*20/.test(counterAlt)),
        `unit=${unitEng} counter="${counterTxt}"|${counterAlt} engravingText="${engTxt}"`);

      await page.locator('#qtyPlus').click();
      await page.waitForTimeout(300);
      const qtyTxt = await page.locator('#qtyValue').innerText().catch(() => '');
      const unitNow = parseNum(await page.locator('#unitPrice').innerText());
      const totalNow = parseNum(await page.locator('#totalPrice').innerText());
      check('Day33 qty plus -> total = unit*qty', parseNum(qtyTxt) === 2 && totalNow === unitNow * 2 && unitNow === 541,
        `qty=${qtyTxt} unit=${unitNow} total=${totalNow} expectedTotal=${unitNow * 2}`);

      const bagBefore = parseNum(await page.locator('#bagCount').innerText().catch(() => '0')) || 0;
      const bagBeforeVisible = await page.evaluate(() => {
        const el = document.getElementById('bagCount');
        return el ? el.textContent + '|hidden=' + el.hasAttribute('hidden') : '';
      });
      await page.locator('#addToBagBtn').click();
      await page.waitForTimeout(600);
      const bagAfter = parseNum(await page.locator('#bagCount').innerText().catch(() => '0')) || 0;
      const toastTxt33 = await page.evaluate(() => {
        const el = document.getElementById('toast');
        return el ? el.textContent + '|' + el.className : '';
      });
      check('Day33 AddToBag -> bagCount += qty & toast visible', bagAfter === bagBefore + 2 && /is-visible/.test(toastTxt33) && toastTxt33.length > 5,
        `bagBefore=${bagBefore}(${bagBeforeVisible}) bagAfter=${bagAfter} toast="${toastTxt33}"`);

      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForTimeout(800);
      const bagReload = parseNum(await page.locator('#bagCount').innerText().catch(() => '0')) || 0;
      const unitReload = parseNum(await page.locator('#unitPrice').innerText());
      const engReloadVal = await page.locator('#engravingInput').inputValue().catch(() => '');
      const qtyReload = parseNum(await page.locator('#qtyValue').innerText().catch(() => ''));
      const totalReload = parseNum(await page.locator('#totalPrice').innerText());
      check('Day33 reload bag+config restored', bagReload === bagAfter && bagReload === 2 && unitReload === 541 && /QA TEST/i.test(engReloadVal) && qtyReload === 2 && totalReload === 1082,
        `bag=${bagReload} unit=${unitReload} eng="${engReloadVal}" qty=${qtyReload} total=${totalReload}`);

      await page.locator('#resetBtn').click();
      await page.waitForTimeout(500);
      const unitReset = parseNum(await page.locator('#unitPrice').innerText());
      check('Day33 reset -> price back to $399', unitReset === 399, `unitAfterReset=${unitReset} txt="${await page.locator('#unitPrice').innerText()}"`);
      check('Day33 interact no errors/bad responses', bag.errors.length === 0 && bag.bad.length === 0,
        `errors=${bag.errors.join('|')} bad=${bag.bad.join('|')}`);
    } catch (e) {
      check('Day33 interact exception', false, e.message.split('\n').slice(0, 3).join(' / '));
    } finally { await context.close().catch(() => {}); }
  }

  // ---------- Previews (desktop 1440x900, fresh contexts) ----------
  console.log('\n=== Previews ===');
  fs.mkdirSync(path.join(ROOT, 'Day 31', 'screenshots'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'Day 32', 'screenshots'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'Day 33', 'screenshots'), { recursive: true });

  // Day31 preview
  {
    const { context, page, bag } = await newPage(browser, { width: 1440, height: 900 }, 'Day31-preview');
    try {
      await page.goto(BASE + '/Day%2031/index.html', { waitUntil: 'networkidle' });
      await page.locator('#btnSimulate').click();
      await page.waitForTimeout(1500);
      const pk = await page.evaluate(() => {
        const els = Array.from(document.querySelectorAll('.packet')).map(el => {
          const cs = getComputedStyle(el);
          return cs.visibility + '/' + cs.opacity;
        });
        return { uploading: document.body.classList.contains('uploading'), packets: els.join(',') };
      });
      const out = path.join(ROOT, 'Day 31', 'screenshots', 'preview.png');
      await page.screenshot({ path: out });
      const st = fs.statSync(out);
      check('Day31 preview captured mid-transfer', st.size > 10000 && pk.uploading,
        `bytes=${st.size} uploading=${pk.uploading} packets=${pk.packets} path=${out} errors=${bag.errors.length} bad=${bag.bad.length}`);
    } catch (e) { check('Day31 preview exception', false, e.message.split('\n')[0]); }
    finally { await context.close().catch(() => {}); }
  }
  // Day32 preview
  {
    const { context, page, bag } = await newPage(browser, { width: 1440, height: 900 }, 'Day32-preview');
    try {
      await page.goto(BASE + '/Day%2032/index.html', { waitUntil: 'networkidle' });
      await page.waitForTimeout(2500);
      const pledgedTxt = await page.locator('#statPledged').innerText();
      const out = path.join(ROOT, 'Day 32', 'screenshots', 'preview.png');
      await page.screenshot({ path: out });
      const st = fs.statSync(out);
      check('Day32 preview settled €71,398', st.size > 10000 && parseNum(pledgedTxt) === 71398,
        `bytes=${st.size} pledged="${pledgedTxt}" path=${out} errors=${bag.errors.length} bad=${bag.bad.length}`);
    } catch (e) { check('Day32 preview exception', false, e.message.split('\n')[0]); }
    finally { await context.close().catch(() => {}); }
  }
  // Day33 preview
  {
    const { context, page, bag } = await newPage(browser, { width: 1440, height: 900 }, 'Day33-preview');
    try {
      await page.goto(BASE + '/Day%2033/index.html', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1200);
      const unitTxt = await page.locator('#unitPrice').innerText();
      const out = path.join(ROOT, 'Day 33', 'screenshots', 'preview.png');
      await page.screenshot({ path: out });
      const st = fs.statSync(out);
      check('Day33 preview default config', st.size > 10000 && parseNum(unitTxt) === 399,
        `bytes=${st.size} unit="${unitTxt}" path=${out} errors=${bag.errors.length} bad=${bag.bad.length}`);
    } catch (e) { check('Day33 preview exception', false, e.message.split('\n')[0]); }
    finally { await context.close().catch(() => {}); }
  }

  await browser.close();
  console.log(`\nSUMMARY: ${results.filter(r => r.pass).length}/${results.length} passed, ${failures.length} failed`);
  if (failures.length) { console.log('FAILURES:\n' + failures.map(f => ' - ' + f).join('\n')); }
  console.log('RESULTS_JSON:' + JSON.stringify({ total: results.length, passed: results.filter(r => r.pass).length, failed: failures.length, failures, results }));
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(2); });
