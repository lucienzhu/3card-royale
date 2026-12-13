// Follow real V3 links and compare rendered components, including file://.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../v3');
const url=file=>new URL(file,pathToFileURL(path.join(dir,'index.html'))).href;
const pages=['index','rules','deck','design-system','play'];
const sizes=[[320,568],[390,844],[844,390],[768,1024],[1024,768],[1440,900]];

async function audit(p,language){
  for(const page of pages){
    await p.goto(url(page+'.html?lang='+language+(page==='play'?'&lesson=aces&start=1':'')));
    if(page!=='play')assert.equal(await p.locator('.navlinks a').count(),5);
    const paths=await p.evaluate(()=>[...document.querySelectorAll('a[href],img[src],link[href]')]
      .map(el=>el.getAttribute('href')||el.getAttribute('src')).filter(s=>s&&!/^(https?:|#)/.test(s)));
    for(const s of paths)assert.ok(fs.existsSync(path.resolve(dir,s.split(/[?#]/)[0])),s);
    await p.evaluate(()=>document.fonts.ready);
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height});
      await p.waitForFunction(w=>document.documentElement.clientWidth===w,width);
      for(const theme of ['light','dark']){
        const result=await p.evaluate(async theme=>{
          V3.store.set('theme',theme);V3.refresh();
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const style=getComputedStyle(document.body);
          const clipped=[...document.querySelectorAll('.section-heading,.page-actions,.nav-in,.bar,.dock,.segment,.deck-suit,.page-heading,.field,.btn,.trial-hand')]
            .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.className);
          return [document.documentElement.lang,document.documentElement.dataset.theme,
            document.documentElement.scrollWidth,style.backgroundColor,clipped];
        },theme);
        assert.deepEqual(result,[language,theme,width,theme==='dark'?'rgb(17, 21, 20)':'rgb(247, 247, 246)',[]],
          JSON.stringify({page,width,theme,result}));
      }
    }
  }
}
async function journey(p){
  await p.setViewportSize({width:390,height:844});
  await p.goto(url('index.html?lang=zh-CN'));
  await p.evaluate(()=>{V3.store.set('theme','light');V3.refresh()});
  await p.click('[data-theme-btn]');
  const face=sel=>p.locator(sel).first().evaluate(el=>{
    const layer=el.querySelector('.engraving,.watermark');
    return [getComputedStyle(el).backgroundImage,getComputedStyle(el).color,
      getComputedStyle(layer).backgroundImage,el.querySelector('.idx').textContent.trim()];
  });
  const gold=await face('.fan .wild'),ace=await face('.fan .spade-print');
  assert.match(gold[2],/petal.svg/);assert.match(ace[2],/landmarks\/spade-A\.svg/);
  const nav=async id=>{
    await p.click('.mobile-nav summary');
    await p.click('.mobile-nav a[href^="'+id+'"]');
    await p.waitForSelector('body[data-page]');
    assert.equal(await p.getAttribute('html','data-theme'),'dark');
  };
  await nav('deck.html');
  assert.deepEqual(await face('#gallery .spade-print'),ace);
  await p.click('#rank-list [data-rank="2"]');await p.click('#heart');
  assert.deepEqual(await face('#gallery .wild'),gold);
  await p.click('#gallery [data-suit="1"]');
  await p.click('#zoom');await p.keyboard.press('Escape');
  assert.ok(await p.isVisible('#viewer'));await p.click('#exit');
  await p.click('#layout');
  assert.equal(new Set(await p.locator('#gallery [data-face]').evaluateAll(els=>els.map(e=>e.dataset.face))).size,52);
  const deck=await p.locator('#gallery .exhibit').evaluateAll(els=>els.map(el=>{
    const id=+el.querySelector('[data-face]').dataset.face;
    const key=['spade','heart','club','diamond'][GK.suit(id)]+'-'+GK.rankLabel(GK.rank(id));
    const plate=getComputedStyle(el.querySelector('.engraving')).backgroundImage;
    return {id,key,plate,caption:el.querySelector('.dk-caption').textContent,place:SZLandmarks[id].zh};
  }));
  assert.equal(new Set(deck.map(c=>c.plate)).size,52);
  assert.equal(new Set(deck.map(c=>c.caption)).size,52);
  const tens=await p.locator('#gallery .ten').evaluateAll(nodes=>nodes.map(el=>
    el.getBoundingClientRect().height/parseFloat(getComputedStyle(el).lineHeight)));
  assert.equal(tens.length,4);
  assert.ok(tens.every(lines=>lines<1.1),'A two-digit rank must fit on one line');
  for(const c of deck){
    assert.equal(c.caption,c.place);
    assert.ok(c.plate.includes('/landmarks/'+c.key+'.svg'),c.key);
  }
  await nav('design-system.html');
  assert.deepEqual(await face('#ds-wild .wild'),gold);
  assert.equal(await p.inputValue('#ds-theme'),'dark');
  for(const [key,count] of [['power',5],['reserve',4],['aces',3]]){
    await p.click('[data-example="'+key+'"]');
    assert.equal(await p.locator('#ds-hand [aria-pressed=true]').count(),count);
    assert.match(await p.innerText('#ds-eval'),/炸/);
  }
  await p.selectOption('[data-pref=sort]','suit');
  assert.deepEqual(await p.locator('#ds-hand button').evaluateAll(nodes=>nodes.map(b=>+b.dataset.card)),[13,12,11,10,25,17,38,51]);
  await p.uncheck('#auto');
  await nav('rules.html');
  assert.deepEqual(await face('#compare .spade-print'),ace);
  const alias=await face('#compare .declared');
  assert.equal(await p.innerText('#compare .alias .rank'),'A');
  assert.equal(await p.locator('#rb-chapters details').count(),8);
  await p.click('#rb-practice');
  await p.waitForSelector('.rack .pick');
  assert.deepEqual(await face('.rack .wild'),gold);
  assert.deepEqual(await face('#battle .declared'),alias);
  await p.click('[data-action=settings]');
  assert.equal(await p.inputValue('[data-pref=sort]'),'suit');
  assert.equal(await p.isChecked('#auto'),false);
  await p.click('#close');
  // A trip via the reference pages must not restart practice or auto-play.
  await p.click('.rack [data-card="12"]');
  const picked=()=>p.locator('.rack [aria-pressed=true]').evaluateAll(els=>els.map(el=>Number(el.dataset.card)).sort((a,b)=>a-b));
  assert.deepEqual(await picked(),[13,38]);
  await p.click('[data-action=rules]');
  await p.click('#body a[href^="deck.html"]');
  await p.waitForSelector('#gallery .wild');
  await nav('rules.html');
  await nav('play.html');
  await p.waitForSelector('.rack .pick');
  assert.deepEqual(await picked(),[13,38]);
  assert.deepEqual(await p.evaluate(()=>[BayMatch.game.seed,BayMatch.slot,BayMatch.history.length]),[103,'lesson',0]);
  assert.deepEqual(await p.evaluate(()=>Array.from({length:13},(_,i)=>{
    const el=document.createElement('div');el.innerHTML=V3.reference(i+2);
    return [...el.querySelectorAll('li>b')].map(x=>x.textContent).join('');
  })),Array(13).fill('76543210'));
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const errors=[];
  try{
    const page=await browser.newPage({locale:'zh-CN',reducedMotion:'reduce',hasTouch:true,isMobile:true});
    page.on('pageerror',err=>errors.push(err.message));
    page.on('requestfailed',req=>{if(req.failure()?.errorText!=='net::ERR_ABORTED')errors.push(req.url())});
    page.setDefaultTimeout(4500);
    await journey(page);
    console.log('V3 identity, deck, rules, practice, saved picks and all 13 levels passed.');
    for(const language of ['zh-CN','en'])await audit(page,language);
    assert.deepEqual(errors,[]);
    console.log('V3 layouts passed across five pages, six viewports, two themes and both languages.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
