const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const BASE = 'http://127.0.0.1:8743';
const ROOT = 'E:\\100 Days UI UX challenge';
const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '390x844', width: 390, height: 844 },
  { name: '1440x900', width: 1440, height: 900 },
];
const DAYS = [
  { day: 34, url: '/Day%2034/index.html', titleIncludes: 'Day 34', keySel: '#cockpit' },
  { day: 35, url: '/Day%2035/index.html', titleIncludes: 'Designing With Spring Physics', keySel: '#content' },
  { day: 36, url: '/Day%2036/index.html', titleIncludes: 'AirStudio Pro Solstice', keySel: '#countdown' },
];
const results = [];
function log(...a){ console.log(...a); }
async function checkViewport(browser, dayCfg, vp){
  const ctx = await browser.newContext({ viewport:{width:vp.width,height:vp.height}, permissions:['clipboard-read','clipboard-write'] });
  const page = await ctx.newPage();
  const errors=[], badResp=[];
  page.on('pageerror', e=>errors.push('pageerror: '+e.message));
  page.on('console', m=>{ if(m.type()==='error') errors.push('console: '+m.text()); });
  page.on('response', r=>{ if(r.status()>=400) badResp.push(r.status()+' '+r.url()); });
  let status=null, title='';
  try{
    const resp = await page.goto(BASE+dayCfg.url,{waitUntil:'networkidle',timeout:30000});
    status = resp?resp.status():null;
    title = await page.title();
    await page.waitForTimeout(600);
  }catch(e){ errors.push('goto: '+e.message); }
  const data = await page.evaluate(()=>{
    const de=document.documentElement;
    return { sw: de.scrollWidth, iw: window.innerWidth, sh: de.scrollHeight };
  }).catch(()=>({sw:-1,iw:-1,sh:-1}));
  const keyVisible = await page.locator(dayCfg.keySel).first().isVisible().catch(()=>false);
  const keyBox = await page.locator(dayCfg.keySel).first().boundingBox().catch(()=>null);
  const clipped = keyBox ? (keyBox.x < -2 || keyBox.x+keyBox.width > data.iw+2) : null;
  const pass = status===200 && title.includes(dayCfg.titleIncludes) && errors.length===0 && badResp.length===0 && data.sw<=data.iw && keyVisible;
  results.push({day:dayCfg.day, vp:vp.name, status, title:title.slice(0,60), errors, badResp, sw:data.sw, iw:data.iw, keyVisible, clipped, pass});
  log(`VP Day${dayCfg.day} ${vp.name} status=${status} titleOK=${title.includes(dayCfg.titleIncludes)} errors=${errors.length} badResp=${badResp.length} sw=${data.sw} iw=${data.iw} keyVis=${keyVisible} clipped=${clipped} PASS=${pass}`);
  if(errors.length) log('  errors:',errors.slice(0,5));
  if(badResp.length) log('  badResp:',badResp.slice(0,5));
  await ctx.close();
  return pass;
}

async function main(){
  const browser = await chromium.launch({headless:true});
  // viewport checks
  for(const d of DAYS) for(const vp of VIEWPORTS) await checkViewport(browser,d,vp);

  const ctx = await browser.newContext({viewport:{width:1440,height:900}, permissions:['clipboard-read','clipboard-write']});
  const page = await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message)); page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});

  // ---------- DAY 34 interactions ----------
  log('\n--- Day34 interactions ---');
  await page.goto(BASE+'/Day%2034/index.html',{waitUntil:'networkidle'}); await page.waitForTimeout(500);
  await page.evaluate(()=>localStorage.clear()); await page.reload({waitUntil:'networkidle'}); await page.waitForTimeout(400);
  const modeBadge0 = await page.locator('#modeBadge').innerText().catch(()=> '?');
  const range0 = await page.locator('#rangeValue').innerText().catch(()=> '?');
  log(' initial badge/range:',modeBadge0,'/',range0);
  // modes
  for(const [id,label] of [['#modeSport','Sport'],['#modeEco','Eco'],['#modeComfort','Comfort']]){
    await page.locator(id).click(); await page.waitForTimeout(300);
    const badge = await page.locator('#modeBadge').innerText().catch(()=> '?');
    const range = await page.locator('#rangeValue').innerText().catch(()=> '?');
    const pressed = await page.locator(id).getAttribute('aria-pressed').catch(()=>null);
    log(` mode ${label}: badge="${badge}" range="${range}" pressed=${pressed}`);
  }
  // back to Sport for accel test then Eco? Use current Comfort
  const speed0Txt = await page.locator('#speedBig').innerText().catch(()=> '?');
  log(' speed before accel:',speed0Txt);
  for(let i=0;i<4;i++){ await page.locator('#btnAccel').click(); await page.waitForTimeout(700); }
  await page.waitForTimeout(800);
  const speed1Txt = await page.locator('#speedBig').innerText().catch(()=> '?');
  log(' speed after accel x4:',speed1Txt);
  for(let i=0;i<3;i++){ await page.locator('#btnBrake').click(); await page.waitForTimeout(700); }
  await page.waitForTimeout(800);
  const speed2Txt = await page.locator('#speedBig').innerText().catch(()=> '?');
  log(' speed after brake x3:',speed2Txt);
  // climate bounded
  const temp0 = await page.locator('#tempValue').innerText();
  log(' temp initial:',temp0);
  for(let i=0;i<15 && await page.locator('#tempPlus').isEnabled();i++) await page.locator('#tempPlus').click();
  await page.waitForTimeout(200); const tempMax = await page.locator('#tempValue').innerText() + ' plusDisabled=' + await page.locator('#tempPlus').isDisabled();
  for(let i=0;i<20 && await page.locator('#tempMinus').isEnabled();i++) await page.locator('#tempMinus').click();
  await page.waitForTimeout(200); const tempMin = await page.locator('#tempValue').innerText() + ' minusDisabled=' + await page.locator('#tempMinus').isDisabled();
  for(let i=0;i<3;i++) await page.locator('#tempPlus').click();
  const tempSet = await page.locator('#tempValue').innerText();
  log(` climate: init=${temp0} maxed=${tempMax} mined=${tempMin} set(+3)=${tempSet}`);
  // media
  const track0 = await page.locator('#trackTitle').innerText();
  await page.locator('#mediaPlay').click(); await page.waitForTimeout(300);
  const playLabel = await page.locator('#mediaPlay').getAttribute('aria-label');
  const playPressed = await page.locator('#mediaPlay').getAttribute('aria-pressed');
  await page.locator('#mediaNext').click(); await page.waitForTimeout(300);
  const track1 = await page.locator('#trackTitle').innerText();
  await page.locator('#mediaPrev').click(); await page.waitForTimeout(300);
  const track2 = await page.locator('#trackTitle').innerText();
  await page.locator('#mediaPlay').click(); await page.waitForTimeout(200);
  const playLabel2 = await page.locator('#mediaPlay').getAttribute('aria-label');
  log(` media: track0="${track0}" playLabel=${playLabel} pressed=${playPressed} next="${track1}" prev="${track2}" pauseLabel=${playLabel2}`);
  // set known mode Eco for persistence check
  await page.locator('#modeEco').click(); await page.waitForTimeout(250);
  const badgeBefore = await page.locator('#modeBadge').innerText();
  await page.reload({waitUntil:'networkidle'}); await page.waitForTimeout(500);
  const badgeAfter = await page.locator('#modeBadge').innerText().catch(()=> '?');
  const tempAfter = await page.locator('#tempValue').innerText().catch(()=> '?');
  log(` persistence: badgeBefore="${badgeBefore}" afterReload="${badgeAfter}" tempBefore=${tempSet} tempAfter=${tempAfter}`);
  await page.screenshot({path:path.join(ROOT,'Day 34','screenshots','preview.png')});
  log(' Day34 screenshot saved (after interactions - will redo default below)');

  // ---------- DAY 35 interactions ----------
  log('\n--- Day35 interactions ---');
  await page.goto(BASE+'/Day%2035/index.html',{waitUntil:'networkidle'}); await page.waitForTimeout(600);
  await page.evaluate(()=>localStorage.clear()); await page.reload({waitUntil:'networkidle'}); await page.waitForTimeout(600);
  const progEls = await page.evaluate(()=>({ v: document.getElementById('progress-value')?.textContent, bar: document.getElementById('progress-bar')?.value, barVisible: !!document.getElementById('reading-bar') }));
  const toc0 = await page.evaluate(()=> document.querySelector('#toc-list .is-active')?.textContent?.trim() || document.querySelector('#toc-list a.is-active')?.getAttribute('href') || 'none');
  log(' progress@top:',JSON.stringify(progEls),' tocActive@top:',toc0);
  // scroll middle/bottom
  await page.evaluate(()=>window.scrollTo({top: document.documentElement.scrollHeight*0.55, behavior:'instant'}));
  await page.waitForTimeout(800);
  const progMid = await page.evaluate(()=>({ v: document.getElementById('progress-value')?.textContent, bar: document.getElementById('progress-bar')?.value }));
  const tocMid = await page.evaluate(()=>{ const a=document.querySelector('#toc-list a.is-active'); return a? (a.getAttribute('href')+' '+a.textContent.trim().slice(0,40)):'none'; });
  log(' progress@55%:',JSON.stringify(progMid),' tocActive:',tocMid);
  await page.evaluate(()=>window.scrollTo({top: document.documentElement.scrollHeight, behavior:'instant'}));
  await page.waitForTimeout(800);
  const progBot = await page.evaluate(()=>({ v: document.getElementById('progress-value')?.textContent, bar: document.getElementById('progress-bar')?.value }));
  const tocBot = await page.evaluate(()=>{ const a=document.querySelector('#toc-list a.is-active'); return a? (a.getAttribute('href')):'none'; });
  log(' progress@bottom:',JSON.stringify(progBot),' tocActive:',tocBot);
  // font size: computed on article / body. --text-scale var
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'})); await page.waitForTimeout(400);
  const fs0 = await page.evaluate(()=>{ const el=document.querySelector('.prose')||document.body; return {computed:getComputedStyle(el).fontSize, scale:getComputedStyle(document.documentElement).getPropertyValue('--text-scale')}; });
  await page.locator('#btn-size-up').scrollIntoViewIfNeeded().catch(()=>{});
  await page.locator('#btn-size-up').click(); await page.waitForTimeout(300);
  const fs1 = await page.evaluate(()=>{ const el=document.querySelector('.prose')||document.body; return {computed:getComputedStyle(el).fontSize, scale:getComputedStyle(document.documentElement).getPropertyValue('--text-scale')}; });
  await page.locator('#btn-size-up').click(); await page.waitForTimeout(300);
  const fs1b = await page.evaluate(()=>{ const el=document.querySelector('.prose')||document.body; return {computed:getComputedStyle(el).fontSize, scale:getComputedStyle(document.documentElement).getPropertyValue('--text-scale')}; });
  await page.locator('#btn-size-down').click(); await page.waitForTimeout(300);
  const fs2 = await page.evaluate(()=>{ const el=document.querySelector('.prose')||document.body; return {computed:getComputedStyle(el).fontSize, scale:getComputedStyle(document.documentElement).getPropertyValue('--text-scale')}; });
  log(' fontSize scale/computed: init',JSON.stringify(fs0),' A+1',JSON.stringify(fs1),' A+2',JSON.stringify(fs1b),' A-1',JSON.stringify(fs2));
  // clap
  const clap0 = await page.locator('#clap-count').innerText().catch(()=> '?');
  await page.locator('#btn-clap').scrollIntoViewIfNeeded(); await page.locator('#btn-clap').click(); await page.waitForTimeout(400);
  const clap1 = await page.locator('#clap-count').innerText().catch(()=> '?');
  await page.reload({waitUntil:'networkidle'}); await page.waitForTimeout(500);
  const clapR = await page.locator('#clap-count').innerText().catch(()=> '?');
  log(` clap: init=${clap0} afterClick=${clap1} afterReload=${clapR}`);
  // bookmark
  const bm0 = await page.locator('#btn-bookmark').getAttribute('aria-pressed');
  await page.locator('#btn-bookmark').click(); await page.waitForTimeout(250);
  const bm1 = await page.locator('#btn-bookmark').getAttribute('aria-pressed');
  await page.reload({waitUntil:'networkidle'}); await page.waitForTimeout(500);
  const bmR = await page.locator('#btn-bookmark').getAttribute('aria-pressed');
  log(` bookmark: init=${bm0} afterClick=${bm1} afterReload=${bmR} class=${await page.locator('#btn-bookmark').getAttribute('class')}`);
  // share -> toast (clipboard permission granted; navigator.share likely undefined)
  await page.locator('#btn-share').click(); await page.waitForTimeout(600);
  const toastTxt = await page.locator('#toast').innerText().catch(()=> '?');
  const toastCls = await page.locator('#toast').getAttribute('class').catch(()=> '?');
  const toastVis = await page.locator('#toast').isVisible().catch(()=>false);
  log(` share: toast="${toastTxt}" class="${toastCls}" visible=${toastVis}`);
  // comment
  const unique = 'QABatch8-'+Date.now();
  await page.locator('#comment-name').fill('QA Tester');
  await page.locator('#comment-text').fill('Great spring physics piece '+unique);
  await page.locator('#comment-form').locator('button[type=submit], #btn-submit').first().click().catch(async()=>{ await page.locator('#btn-submit').click(); });
  await page.waitForTimeout(600);
  const firstComment = await page.locator('#comments-list .comment').first().innerText().catch(()=> '?');
  const lsComments = await page.evaluate(()=>localStorage.getItem('day35:comments')||Object.keys(localStorage).join(','));
  await page.reload({waitUntil:'networkidle'}); await page.waitForTimeout(600);
  const persisted = await page.locator('#comments-list').innerText().catch(()=> '?');
  log(` comment: unique=${unique} first="${firstComment.slice(0,120).replace(/\n/g,' | ')}" lsHasUnique=${String(lsComments).includes(unique)} afterReloadHas=${persisted.includes(unique)}`);
  // screenshot top after 800ms (fresh reload gives top)
  await page.reload({waitUntil:'networkidle'}); await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(800);
  await page.screenshot({path:path.join(ROOT,'Day 35','screenshots','preview.png')});
  log(' Day35 screenshot saved');

  // ---------- DAY 36 interactions ----------
  log('\n--- Day36 interactions ---');
  await page.goto(BASE+'/Day%2036/index.html',{waitUntil:'networkidle'}); await page.waitForTimeout(500);
  await page.evaluate(()=>localStorage.clear()); await page.reload({waitUntil:'networkidle'}); await page.waitForTimeout(500);
  const cd0 = await page.locator('#countdown').innerText();
  await page.waitForTimeout(1600);
  const cd1 = await page.locator('#countdown').innerText();
  log(` countdown: t0="${cd0}" t+1.6s="${cd1}" tabular=${await page.evaluate(()=>getComputedStyle(document.getElementById('countdown')).fontVariantNumeric)}`);
  async function bundleCheck(id, expPrice, expSaveIncludes){
    await page.locator(id).click(); await page.waitForTimeout(400);
    const sale = await page.locator('.price-sale').innerText().catch(()=> '?');
    const orig = await page.locator('.price-original').innerText().catch(()=> '?');
    const save = await page.locator('.save-pill').innerText().catch(()=> '?');
    const badge = await page.locator('#bundleBadgeText').innerText().catch(()=> '?');
    log(` bundle ${id}: sale="${sale}" orig="${orig}" save="${save}" badge="${badge}" expectSaleContains=${expPrice} saveContains=${expSaveIncludes} saleOK=${sale.includes(expPrice)} saveOK=${save.includes(expSaveIncludes)}`);
  }
  await bundleCheck('#tab-solo','14,994','9,996');
  // capture default Solo screenshot before other bundles? Task: default Solo screenshot; do now (Solo selected)
  await page.screenshot({path:path.join(ROOT,'Day 36','screenshots','preview.png')});
  log(' Day36 screenshot saved (Solo)');
  await bundleCheck('#tab-duo','13,744','11,246'); // 24990-13744=11246
  await bundleCheck('#tab-studio','24,990','24,990');
  await bundleCheck('#tab-solo','14,994','9,996');
  // copy
  await page.locator('#copyBtn').click(); await page.waitForTimeout(500);
  const copyTxt = await page.locator('#copyBtn').innerText();
  let clip = 'unavailable';
  try{ clip = await page.evaluate(()=>navigator.clipboard.readText()); }catch(e){ clip='readErr:'+e.message; }
  log(` copy: btn="${copyTxt}" clipboard="${clip}" promo="${await page.locator('#promoCode').innerText()}"`);
  // claim
  await page.locator('#claimBtn').click(); await page.waitForTimeout(700);
  const sheetOpen = await page.evaluate(()=>{ const d=document.getElementById('reserveSheet'); return {open:d.open, tag:d.tagName}; });
  const sheetVis = await page.locator('#reserveSheet').isVisible().catch(()=>false);
  const sheetTitle = await page.locator('#sheetTitle').innerText().catch(()=> '?');
  const sheetDoneTxt = await page.locator('#sheetDone').innerText().catch(()=> '?');
  const sheetDoneVis = await page.locator('#sheetDone').isVisible().catch(()=>false);
  const checkVis = await page.locator('#checkPath').isVisible().catch(()=>false);
  const summary = await page.locator('#sheetSummary').innerText().catch(()=> '?');
  log(` claim: sheetOpen=${JSON.stringify(sheetOpen)} vis=${sheetVis} title="${sheetTitle}" sheetDone="${sheetDoneTxt}" doneVis=${sheetDoneVis} checkVis=${checkVis} summary="${summary.replace(/\n/g,' | ').slice(0,200)}"`);
  // reload persistence
  await page.reload({waitUntil:'networkidle'}); await page.waitForTimeout(600);
  const claimBtnAfter = await page.locator('#claimBtn').innerText().catch(()=> '?');
  const claimDisabled = await page.locator('#claimBtn').isDisabled().catch(()=>null);
  const ls36 = await page.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
  log(` claim persistence: btn="${claimBtnAfter}" disabled=${claimDisabled} ls=${ls36.slice(0,300)}`);
  // close sheet via sheetDone if reopened? go back to Duo check after claim tabs disabled - note
  log(' page errors during interactions:', errs.slice(0,10));
  await ctx.close();

  // Redo clean default screenshots for Day34 & Day36 (fresh contexts, no storage)
  for(const [day,shot] of [[34,'Day 34'],[36,'Day 36']]){
    const c2 = await browser.newContext({viewport:{width:1440,height:900}, permissions:['clipboard-read','clipboard-write']});
    const p2 = await c2.newPage();
    await p2.goto(BASE+`/Day%20${day}/index.html`,{waitUntil:'networkidle'}); await p2.waitForTimeout(900);
    if(day===34){ /* default */ }
    await p2.screenshot({path:path.join(ROOT,shot,'screenshots','preview.png')});
    log(` clean default screenshot Day${day} saved`);
    await c2.close();
  }

  await browser.close();
  log('\n===SUMMARY JSON===');
  log(JSON.stringify(results,null,1));
  fs.writeFileSync(path.join(__dirname,'qa-batch8-results.json'), JSON.stringify(results,null,2));
}
main().catch(e=>{console.error('FATAL',e); process.exit(1);});
