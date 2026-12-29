const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:8739/';
const SHOTS = path.join(__dirname, 'qa-shots');
fs.mkdirSync(SHOTS, { recursive: true });

const OLD_KEYS = ["8FZECJ6","RfUdwxm","ILDItX8","AJKwl8t","yUyDhv8","QLEsC9m","upA5Sed","m16fh7J","uHN4iai","f60mWi5","1Msbxu6","nnZwJDx"];
const GOOD = "Uvo1oWke2naqAcG1y3hrIv";

const results = [];
function check(section, name, pass, detail='') {
  results.push({section, name, pass: !!pass, detail: String(detail||'')});
  console.log(`${pass?'PASS':'FAIL'} [${section}] ${name}${detail? ' :: '+detail : ''}`);
}
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function waitCards(page, n, timeout=10000){
  try { await page.waitForFunction((exp)=>document.querySelectorAll('#grid > li').length===exp, n, {timeout}); return true;}
  catch(e){ return false; }
}
async function cardCount(page){ return page.locator('#grid > li').count(); }
async function text(page, sel){ const l=page.locator(sel); return (await l.count())? (await l.first().innerText()).trim() : ''; }

(async()=>{
  const browser = await chromium.launch({headless:true});
  const viewports = [
    {name:'320x568', width:320, height:568, shot:'mobile-320.png'},
    {name:'390x844', width:390, height:844, shot:'mobile-390.png'},
    {name:'1440x900', width:1440, height:900, shot:'desktop-1440.png'},
  ];

  // ---------- Per-viewport ----------
  for (const vp of viewports) {
    const ctx = await browser.newContext({viewport:{width:vp.width,height:vp.height}});
    const page = await ctx.newPage();
    const errors=[], pageErrors=[], badResponses=[];
    page.on('console', m=>{ if(m.type()==='error') errors.push(m.text()); });
    page.on('pageerror', e=>pageErrors.push(e.message));
    page.on('response', r=>{ if(r.status()>=400) badResponses.push(`${r.status()} ${r.url()}`); });
    let status=null;
    try {
      const resp = await page.goto(BASE,{waitUntil:'networkidle',timeout:60000});
      status = resp?resp.status():null;
    } catch(e){ check(vp.name,'goto networkidle',false,e.message); }
    // wait data render
    await page.waitForFunction(()=>document.querySelectorAll('#grid > li').length>=30,{timeout:15000}).catch(()=>{});
    await sleep(600);
    check(vp.name,'HTTP 200', status===200, `status=${status}`);
    check(vp.name,'no console errors', errors.length===0, errors.join(' | ').slice(0,500));
    check(vp.name,'no pageerrors', pageErrors.length===0, pageErrors.join(' | ').slice(0,500));
    check(vp.name,'no responses >=400 (incl favicon)', badResponses.length===0, badResponses.join(' | ').slice(0,800));
    const overflow = await page.evaluate(()=>({sw:document.documentElement.scrollWidth, iw:window.innerWidth, bw:document.body?document.body.scrollWidth:null}));
    check(vp.name,'no horizontal overflow', overflow.sw<=overflow.iw, `scrollWidth=${overflow.sw} innerWidth=${overflow.iw} bodySW=${overflow.bw}`);
    const pc = await text(page,'#progressCounter');
    check(vp.name,'#progressCounter matches /30 \\/ 100/', /30 \/ 100/.test(pc), pc);
    const cc = await cardCount(page);
    check(vp.name,'30 cards visible default', cc===30, `count=${cc}`);
    // screenshot full-ish viewport (top)
    const shotPath = path.join(SHOTS, vp.shot);
    await page.screenshot({path:shotPath, fullPage:false});
    const sz = fs.statSync(shotPath).size;
    check(vp.name,'screenshot saved', sz>0, `${shotPath} ${sz} bytes`);
    await ctx.close();
  }

  // ---------- Desktop interactions ----------
  const ctx = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await ctx.newPage();
  const errors=[], pageErrors=[], badResponses=[];
  page.on('console', m=>{ if(m.type()==='error') errors.push(m.text()); });
  page.on('pageerror', e=>pageErrors.push(e.message));
  page.on('response', r=>{ if(r.status()>=400) badResponses.push(`${r.status()} ${r.url()}`); });
  const resp = await page.goto(BASE,{waitUntil:'networkidle',timeout:60000});
  check('desktop','HTTP 200', resp && resp.status()===200, resp?resp.status():null);
  await page.waitForFunction(()=>document.querySelectorAll('#grid > li').length===30,{timeout:15000}).catch(()=>{});
  await sleep(500);

  // Ring / counts
  const pc = await text(page,'#progressCounter');
  check('ring','progressCounter exact', pc.replace(/\s+/g,' ').includes('30 / 100 · 30% Complete'), pc);
  const mile = await text(page,'#milestonePill');
  check('ring','milestonePill contains 30 Shipped', mile.includes('30 Shipped'), mile);
  const counts = {
    completed: await text(page,'#countCompleted'),
    all: await text(page,'#countAll'),
    upcoming: await text(page,'#countUpcoming'),
  };
  check('counts','segmented counts 30/100/70', counts.completed==='30'&&counts.all==='100'&&counts.upcoming==='70', JSON.stringify(counts));
  check('desktop','default 30 completed cards', await cardCount(page)===30, await cardCount(page));

  // Header Master Figma pill : first figma link in header area - find anchor with text Master Figma Collection
  const headerFigma = await page.evaluate(()=>{
    const a=[...document.querySelectorAll('header a, a')].find(x=>/Master Figma Collection/i.test(x.textContent||''));
    // prefer header
    const ha=[...document.querySelectorAll('header a')].find(x=>/Master Figma Collection/i.test(x.textContent||''));
    return (ha||a||{}).href||'';
  });
  check('figma','header Master Figma pill href', headerFigma===`https://www.figma.com/design/${GOOD}`, headerFigma);

  // Figma audit on completed cards (before filtering)
  const figmaAudit1 = await page.evaluate(()=>{
    const hrefs=[...document.querySelectorAll('#grid .card-completed a')].map(a=>a.href).filter(h=>/figma\.com/.test(h));
    return hrefs;
  });
  const bad1 = figmaAudit1.filter(h=>!h.includes(GOOD));
  const old1 = figmaAudit1.filter(h=>OLD_KEYS.some(k=>h.includes(k)));
  check('figma',`completed card figma hrefs all good key (${figmaAudit1.length} links)`, figmaAudit1.length>0 && bad1.length===0 && old1.length===0, `bad=${bad1.join(',')} old=${old1.join(',')} sample=${figmaAudit1[0]||''}`);

  // Segmented: All ->100, Upcoming->70, back Completed->30
  await page.click('button[data-status="all"]'); await waitCards(page,100); await sleep(300);
  let c=await cardCount(page); check('segmented','All shows 100 cards', c===100, c);
  await page.click('button[data-status="upcoming"]'); await waitCards(page,70); await sleep(300);
  c=await cardCount(page); check('segmented','Upcoming shows 70 cards', c===70, c);
  await page.click('button[data-status="completed"]'); await waitCards(page,30); await sleep(300);
  c=await cardCount(page); check('segmented','back to Completed 30', c===30, c);

  // Search pricing ->1
  await page.fill('#searchInput','pricing'); await sleep(400);
  c=await cardCount(page); check('search','"pricing" -> 1 result', c===1, c);
  const clearVisible = await page.locator('#searchClear').isVisible().catch(()=>false);
  // visibility may be via class/opacity; also check computed / has-value class
  const clearInfo = await page.evaluate(()=>{const el=document.getElementById('searchClear'); const f=document.getElementById('searchField'); const cs=getComputedStyle(el); return {vis:cs.visibility,display:cs.display,opacity:cs.opacity,hasValue:f.classList.contains('has-value'), offsetParent:!!el.offsetParent};});
  check('search','clear button appears on typing', clearVisible || clearInfo.hasValue, JSON.stringify(clearInfo));
  // Clear button clears
  await page.click('#searchClear'); await sleep(400);
  const valAfterClear = await page.inputValue('#searchInput'); c=await cardCount(page);
  check('search','clear button clears ->30', valAfterClear===''&&c===30, `val="${valAfterClear}" count=${c}`);

  // Ctrl+K focuses
  await page.evaluate(()=>document.activeElement && document.activeElement.blur());
  await page.keyboard.press('Control+k'); await sleep(200);
  const focused = await page.evaluate(()=>document.activeElement && document.activeElement.id);
  check('search','Ctrl+K focuses #searchInput', focused==='searchInput', focused);

  // Search zzzqqq -> empty, reset ->30
  await page.fill('#searchInput','zzzqqq'); await sleep(400);
  c=await cardCount(page);
  const emptyVisible = await page.locator('#emptyState').isVisible().catch(()=>false);
  check('search','"zzzqqq" -> 0 cards + empty state visible', c===0&&emptyVisible, `count=${c} emptyVisible=${emptyVisible}`);
  await page.click('#resetFiltersBtn'); await sleep(500); await waitCards(page,30);
  c=await cardCount(page); const valAfterReset=await page.inputValue('#searchInput');
  check('search','resetFilters -> back to 30', c===30, `count=${c} val="${valAfterReset}"`);

  // Tech chips React ->2, All Stack restores
  const reactChip = page.locator('#techChips .tech-chip[data-tech="react"]');
  check('tech','React chip exists', await reactChip.count()===1, await reactChip.count());
  if(await reactChip.count()){ await reactChip.click(); await sleep(400); c=await cardCount(page); check('tech','React chip -> 2 cards', c===2, c); }
  const allChip = page.locator('#techChips .tech-chip[data-tech="all"]');
  if(await allChip.count()){ await allChip.click(); await sleep(400); c=await cardCount(page); check('tech','All Stack restores 30', c===30, c); }

  // View toggle list + persist after reload, back to grid
  await page.click('#viewListBtn'); await sleep(300);
  let gridClass = await page.locator('#grid').getAttribute('class');
  check('view','list layout class on #grid', /view-list|list/.test(gridClass||''), gridClass);
  let stored = await page.evaluate(()=>localStorage.getItem('daily-ui-portfolio-view'));
  check('view','localStorage=list', stored==='list', stored);
  await page.reload({waitUntil:'networkidle'}); await page.waitForFunction(()=>document.querySelectorAll('#grid > li').length===30,{timeout:15000}).catch(()=>{}); await sleep(400);
  gridClass = await page.locator('#grid').getAttribute('class');
  check('view','list persists after reload', /view-list|list/.test(gridClass||''), gridClass);
  await page.click('#viewGridBtn'); await sleep(300);
  gridClass = await page.locator('#grid').getAttribute('class');
  stored = await page.evaluate(()=>localStorage.getItem('daily-ui-portfolio-view'));
  check('view','back to grid', /view-grid/.test(gridClass||'')&&stored==='grid', `${gridClass} stored=${stored}`);

  // Thumbnails: scroll through to trigger lazy loads, then check all 30
  await page.evaluate(async()=>{
    const step=Math.floor(window.innerHeight*0.8);
    for(let y=0;y<document.documentElement.scrollHeight;y+=step){ window.scrollTo(0,y); await new Promise(r=>setTimeout(r,250)); }
    window.scrollTo(0,0);
  });
  await sleep(800); await page.waitForLoadState('networkidle').catch(()=>{});
  const thumbs = await page.evaluate(()=>{
    const imgs=[...document.querySelectorAll('#grid .card-completed img')];
    return {total:imgs.length, bad:imgs.filter(i=>!(i.naturalWidth>0)).map(i=>i.src), widths:imgs.map(i=>i.naturalWidth)};
  });
  check('thumbs','all 30 completed <img> naturalWidth>0', thumbs.total===30&&thumbs.bad.length===0, `total=${thumbs.total} bad=${thumbs.bad.join(',')}`);

  // Lightbox
  // click first completed card media
  await page.locator('#grid .card-completed .card-media').first().click();
  await sleep(500);
  const lbOpen = await page.evaluate(()=>{const lb=document.getElementById('lightbox'); return {hidden:lb.hidden, cls:lb.className};});
  const lbImg = await page.evaluate(()=>{const i=document.getElementById('lightboxImg'); return {nw:i.naturalWidth, src:i.src};});
  const lbCounter1 = await text(page,'#lightboxCounter');
  check('lightbox','opens with image naturalWidth>0', !lbOpen.hidden && lbImg.nw>0, JSON.stringify({...lbOpen,...lbImg,counter:lbCounter1}));
  const lbFigma1 = await page.evaluate(()=>document.getElementById('lightboxFigmaBtn')?.href||'');
  check('figma','lightbox figma href good key', lbFigma1.includes(GOOD) && !OLD_KEYS.some(k=>lbFigma1.includes(k)), lbFigma1);

  await page.keyboard.press('ArrowRight'); await sleep(300);
  const lbCounter2 = await text(page,'#lightboxCounter');
  check('lightbox','ArrowRight advances counter', lbCounter2!==lbCounter1 && /2 of/.test(lbCounter2), `${lbCounter1} -> ${lbCounter2}`);
  // capture second lightbox figma too
  const lbFigma2 = await page.evaluate(()=>document.getElementById('lightboxFigmaBtn')?.href||'');
  check('figma','lightbox(2nd) figma href good key', lbFigma2.includes(GOOD) && !OLD_KEYS.some(k=>lbFigma2.includes(k)), lbFigma2);

  await page.keyboard.press('ArrowLeft'); await sleep(300);
  const lbCounter3 = await text(page,'#lightboxCounter');
  check('lightbox','ArrowLeft back', lbCounter3===lbCounter1, `${lbCounter2} -> ${lbCounter3}`);

  await page.keyboard.press('Escape'); await sleep(300);
  let hiddenNow = await page.evaluate(()=>document.getElementById('lightbox').hidden);
  check('lightbox','Escape closes', hiddenNow===true, `hidden=${hiddenNow}`);

  // reopen and backdrop click closes
  await page.locator('#grid .card-completed .card-media').first().click(); await sleep(500);
  hiddenNow = await page.evaluate(()=>document.getElementById('lightbox').hidden);
  check('lightbox','reopen works', hiddenNow===false, `hidden=${hiddenNow}`);
  // backdrop click: click #lightboxBackdrop at a corner position
  await page.locator('#lightboxBackdrop').click({position:{x:10,y:10}, force:true}); await sleep(400);
  hiddenNow = await page.evaluate(()=>document.getElementById('lightbox').hidden);
  check('lightbox','backdrop-click closes', hiddenNow===true, `hidden=${hiddenNow}`);

  check('desktop','no console errors (interaction run)', errors.length===0, errors.join(' | ').slice(0,500));
  check('desktop','no pageerrors (interaction run)', pageErrors.length===0, pageErrors.join(' | ').slice(0,500));
  check('desktop','no responses >=400 (interaction run)', badResponses.length===0, badResponses.join(' | ').slice(0,800));

  // final summary figma audit aggregate
  const allFigma = [...figmaAudit1, lbFigma1, lbFigma2].filter(Boolean);
  check('figma','aggregate figma audit zero old keys', allFigma.every(h=>h.includes(GOOD)) && !allFigma.some(h=>OLD_KEYS.some(k=>h.includes(k))), `totalChecked=${allFigma.length}`);

  await ctx.close();
  await browser.close();

  const passed = results.filter(r=>r.pass).length;
  console.log(`\n=== QA SUMMARY ${passed}/${results.length} passed ===`);
  const fails = results.filter(r=>!r.pass);
  if(fails.length){ console.log('FAILURES:'); fails.forEach(f=>console.log(`- [${f.section}] ${f.name} :: ${f.detail}`)); }
  // list shots
  try{ fs.readdirSync(SHOTS).forEach(f=>{const p=path.join(SHOTS,f); console.log(`SHOT ${f} ${fs.statSync(p).size} bytes`);}); }catch(e){}
  fs.writeFileSync(path.join(__dirname,'qa-results.json'), JSON.stringify(results,null,2));
  process.exit(fails.length?1:0);
})().catch(e=>{console.error('FATAL',e); process.exit(2);});
