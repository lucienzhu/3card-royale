// Optional integration test. Uses Chrome and the same Playwright override as playtest-browser.cjs.
'use strict';
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const base = pathToFileURL(path.resolve(__dirname, '../v3/index.html'));
const url = route => new URL(route, base).href;

async function swipe(page, end) {
  const points = await page.locator('.rack .pick').evaluateAll(row => row.map(b => {
    const {x,y,height} = b.getBoundingClientRect();
    return {x:x+10,y:y+height/2};
  }));
  const touch = await page.context().newCDPSession(page);
  const send = (type, ...touchPoints) => touch.send('Input.dispatchTouchEvent', {type, touchPoints});
  await send('touchStart',points[0]);
  await send('touchMove',points[2]);
  await send('touchMove',points[0]);
  await send(end);
  await touch.detach();
}

async function run() {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  const errors = [];
  try {
    const p = await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    p.on('pageerror',e => errors.push(e.message));
    p.setDefaultTimeout(4500);
    await p.goto(base.href);
    const edges = await p.locator('.panorama > *').evaluateAll(els => els.map(el => el.getBoundingClientRect().bottom));
    assert.equal(edges.length,3);
    assert.ok(Math.max(...edges)-Math.min(...edges)<1,'The printed waterfront lines up');
    const daily = await p.locator('.deal .face').allInnerTexts();
    await p.tap('.hero-foot a');
    await p.waitForSelector('.rack .pc');
    assert.deepEqual(await p.locator('.rack .rank').allInnerTexts(),daily,'Daily deal opens on the previewed cards');
    await p.goto(base.href);
    await p.tap('.turn');
    assert.match(await p.innerText('#flip-label'),/三炸/);
    const gold = () => p.locator('.turn .wild').evaluate(el => getComputedStyle(el).backgroundColor);
    const before = await gold();
    await p.tap('[data-theme-btn]');
    assert.equal(await gold(),before);
    for (const [plan, swaps] of [[0,2],[1,1]]) {
      await p.goto(base.href);
      await p.tap('[data-plan="'+plan+'"]');
      assert.equal(await p.innerText('.op .lhs'),plan?'6':'4');
      assert.equal(await p.innerText('.op .rhs'),plan?'K':'6');
      await p.tap('#try-play');
      await p.waitForSelector('[data-action=skip]');
      assert.equal(await p.evaluate(()=>BayMatch.game.pendingRefresh.remaining),swaps);
    }
    await p.tap('[data-action=skip]');
    await p.reload();
    await p.tap('[data-action=last]');
    await p.tap('[data-alt]');
    assert.equal(await p.evaluate(()=>BayMatch.game.phase),'resolved');
    await p.goto(url('play.html?seed=2&first=1'));
    await p.waitForSelector('.pick');
    const selected = () => p.locator('.rack [aria-pressed="true"]').count();
    await swipe(p,'touchCancel');
    assert.equal(await selected(),0);
    await swipe(p,'touchEnd');
    assert.equal(await selected(),3);
    assert.match(await p.innerText('#prompt'),/同花顺/);
    assert.equal(await p.innerText('#battle .alias .rank'),'K');
    assert.equal(await p.locator('.rack .alias').count(),0);
    await p.tap('[data-action=rules]');
    assert.deepEqual(await p.locator('dialog .reference li>b').allTextContents(),['7','6','5','4','3','2','1','0']);
    await p.tap('#close');
    assert.equal(await selected(),3);

    // Keep a deterministic full rack, including the ten, in view at narrow sizes.
    await p.evaluate(()=>{
      const g=new GK.Game(16,{first:0,record:false});
      g.players[0].hand=[13,12,25,38,51,3,6,8];
      g.players[0].table=[18,19,20,21].map(card=>({up:true,card}));
      g.players[1].hand=[26,27,28,29,31,32,33,34];
      g.players[1].table=[40,41,42,43].map(card=>({up:true,card}));
      g.stock=Array.from({length:52},(_,i)=>i).filter(id=>!g.available(0).includes(id)&&!g.available(1).includes(id));
      g.check();
      V3.store.set('seed',{v:1,game:g.save(),firstOption:0,first:0,history:[]});
    });
    await p.goto(url('play.html?seed=16&first=0&lang=en'));
    await p.keyboard.press('h');
    assert.equal(await selected(),5);
    for (const [width,height] of [[320,568],[390,844],[568,320],[844,390],[768,1024],[1440,900]]) {
      await p.setViewportSize({width,height});
      await p.waitForFunction(([w,h])=>window.innerWidth===w && window.innerHeight===h &&
        document.body.offsetHeight===h && document.documentElement.scrollWidth===w,[width,height]);
      await p.evaluate(()=>document.fonts.ready);
      await p.waitForTimeout(150);
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));

      const issues = await p.evaluate(()=>{
        const r = document.querySelector('.felt').getBoundingClientRect(),errors=[];
        for (const el of document.querySelectorAll('.felt .pc')) {
          const a=el.getBoundingClientRect(),index=el.querySelector('.idx');
          if(a.left<r.left-1 || a.right>r.right+1 || a.top<r.top-1 || a.bottom>r.bottom+1)errors.push(['clipped card',el.dataset.face,a.toJSON(),r.toJSON()]);
          if(index) {
            const c=index.getBoundingClientRect();
            if(!el.contains(document.elementFromPoint(c.left+c.width/2,c.top+c.height/2)))errors.push('covered card '+el.dataset.face);
          }
        }
        return errors;
      });
      assert.deepEqual(issues,[],width+'px');
    }
    assert.deepEqual(errors,[]);
    console.log('V3 Chrome passed. Flip, both defenses, reload, review, touch cancel, five of a kind and six rack sizes.');
  } finally {
    await browser.close();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
