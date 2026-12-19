// Optional integration test. Uses Chrome and the same Playwright override as playtest-browser.cjs.
'use strict';
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const checkSelection = require('./v3-selection.cjs');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const base = pathToFileURL(path.resolve(__dirname, '../v3/index.html'));
const url = route => new URL(route, base).href;

async function swipe(page, end, selector = '.rack .pick') {
  const points = await page.locator(selector).evaluateAll(row => row.map(b => {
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

async function lift(page,selector,offsets,end='touchEnd') {
  const start=await page.locator(selector).first().evaluate(el=>{
    const r=el.getBoundingClientRect();
    return {x:r.left+r.width*.25,y:r.top+r.height*.6};
  });
  const touch=await page.context().newCDPSession(page);
  const send=(type,...touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints});
  try{
    await send('touchStart',start);
    for(const dy of offsets)await send('touchMove',{x:start.x,y:start.y-dy});
    if(await page.locator('#you.release').count()){
      assert.ok(await page.locator('#you.release [aria-pressed=true]>.pc').evaluateAll(cards=>
        cards.length>0&&cards.every(card=>getComputedStyle(card).outlineStyle==='none')));
    }
    await send(end);
  }finally{await touch.detach()}
}
async function run() {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  const errors = [];
  try {
    const p = await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    p.on('pageerror',e => errors.push(e.message));
    p.setDefaultTimeout(4500);
    await p.goto(base.href);
    // This suite switches system motion mid-game, including during bloom.
    await p.evaluate(()=>{V3.store.set('motion','system');V3Appearance.applyMotion()});
    assert.equal(await p.getAttribute('link[rel=icon]','href'),'favicon.svg');
    assert.equal(await p.getAttribute('link[rel=apple-touch-icon]','href'),'apple-touch-icon.png');
    const hero = p.locator('.fan');
    assert.deepEqual(await hero.locator(':scope > .pc .rank').allTextContents(),['A','A']);
    assert.equal(await hero.locator('.leaf .pc:not(.declared) .idx:first-child .rank').innerText(),'2');
    assert.equal(await hero.getAttribute('aria-pressed'),'false');
    const daily = await p.locator('.deal .face').allInnerTexts();
    await p.tap('.hero-foot a');
    await p.waitForSelector('.rack .pc');
    assert.deepEqual(await p.locator('.rack .rank').allInnerTexts(),daily,'Daily deal opens on the previewed cards');
    await p.goto(base.href);
    await p.tap('#learn');
    assert.equal(await hero.getAttribute('aria-pressed'),'true');
    assert.equal(await hero.locator('.declared .alias .rank').innerText(),'A');
    assert.match(await p.innerText('#flip-label'),/三炸/);
    assert.equal(await hero.locator('.leaf .pc').count(),1);
    const gold = () => p.locator('.turn .wild .gilt').evaluate(el => getComputedStyle(el).backgroundImage);
    const before = await gold();
    await p.tap('[data-theme-btn]');
    assert.equal(await gold(),before);
    await p.tap('#practice');
    await p.waitForSelector('.rack .pick');
    const hand = () => p.locator('.rack .pick[aria-pressed=true]').evaluateAll(nodes => nodes.map(n=>Number(n.dataset.card)).sort((a,b)=>a-b));
    assert.deepEqual(await hand(),[12,13,38]);
    assert.equal(await p.evaluate(()=>BayMatch.game.phase),'attack');
    await p.tap('.rack [data-card="12"]');
    assert.deepEqual(await hand(),[13,38]);
    await p.tap('.rack [data-card="12"]');
    const raised='.rack [data-card="13"]';
    await lift(p,raised,[14,65,22]);
    assert.deepEqual(await hand(),[12,13,38]);
    await lift(p,raised,[15,85],'touchCancel');
    assert.deepEqual(await hand(),[12,13,38]);
    await lift(p,raised,[12,35,78]);
    await p.waitForSelector('[data-action=advance]');
    assert.equal(await p.evaluate(()=>BayMatch.game.lastCombat.effectiveDelta),2);
    await p.goto(base.href);
    await p.tap('.fan');
    await lift(p,'.fan',[11,37,18]);
    assert.equal(await hero.getAttribute('aria-pressed'),'true');
    await lift(p,'.fan',[18,65,91]);
    await p.waitForSelector('[data-action=advance]');
    assert.equal(await p.evaluate(()=>BayMatch.slot),'lesson');
    assert.equal(await p.evaluate(()=>BayMatch.history.length),1);
    assert.equal(await p.evaluate(()=>BayMatch.game.lastCombat.effectiveDelta),2);
    assert.ok(!p.url().includes('strike='));
    await p.reload();
    await p.waitForSelector('[data-action=advance]');
    assert.equal(await p.evaluate(()=>BayMatch.history.length),1);
    for (const [plan, swaps] of [[0,2],[1,1]]) {
      await p.goto(base.href);
      await p.tap('[data-plan="'+plan+'"]');
      assert.equal(await p.innerText('.op .lhs'),plan?'6':'4');
      assert.equal(await p.innerText('.op .rhs'),plan?'K':'6');
      await p.tap('#try-play');
      await p.waitForSelector('[data-action=skip]');
      assert.equal(await p.evaluate(()=>BayMatch.game.pendingRefresh.remaining),swaps);
      assert.equal(await p.innerText('.turn-name'),'你换牌');
      assert.equal(await p.locator('.swap-count i').count(),swaps);
    }
    // Cover a real blind trade and verify that pausing a review suspends the clock.
    await p.tap('[data-card="19"]');
    assert.equal(await p.locator('dialog[open]').count(),0);
    await p.tap('.backs[data-target=opponent]');
    assert.equal(await p.evaluate(()=>BayMatch.game.players[0].hand.includes(4)),true);
    await p.reload();
    await p.tap('[data-action=last]');
    assert.match(await p.innerText('#body'),/盲换/);
    await p.tap('[data-alt]');
    await p.waitForTimeout(1600);
    assert.equal(await p.evaluate(()=>BayMatch.game.phase),'resolved');
    await p.tap('#close');
    await p.waitForFunction(()=>BayMatch.game.phase==='attack'&&BayMatch.game.currentActor()===0);
    await p.goto(url('play.html?seed=2&first=1'));
    await p.waitForSelector('.pick');
    const selected = () => p.locator('.rack [aria-pressed="true"]').count();
    assert.equal(await p.locator('.plan:visible').count(),0);
    assert.equal(await p.innerText('.turn-name'),'你防守');
    assert.match(await p.innerText('#prompt'),/同花顺 · 4 分/);
    const levels=p.locator('#progress .level-line');
    const shared=levels.locator('.tick.mine.theirs');
    assert.equal(await shared.locator('b').innerText(),'2');
    // At the table each occupied rank is marked once, even when shared.
    const shownRanks=()=>levels.locator('.tick > b').allInnerTexts();
    assert.deepEqual(await shownRanks(),['2','A']);
    const axis=()=>levels.evaluate(el=>{
      const center=element=>{
        const r=element.getBoundingClientRect();
        return [r.x+r.width/2,r.y+r.height/2];
      };
      const ticks=Array.from(el.querySelectorAll('.tick'),tick=>center(tick)[0]);
      const dot=side=>center(el.querySelector('.level-key.'+side+' .level-dot'));
      return {ticks,mine:dot('mine'),theirs:dot('theirs')};
    });
    const opening=await axis();
    assert.deepEqual(opening.mine,opening.theirs);
    assert.ok(opening.ticks.every((x,i)=>Math.abs(x-opening.ticks[0]-(opening.ticks[12]-opening.ticks[0])*i/12)<.1));
    const halves=await shared.locator('.level-dot').evaluateAll(nodes=>
      nodes.map(dot=>[getComputedStyle(dot).backgroundColor,getComputedStyle(dot).clipPath]));
    assert.equal(halves.length,2);
    assert.notEqual(halves[0][0],halves[1][0]);
    assert.notEqual(halves[0][1],halves[1][1]);
    assert.doesNotMatch(await levels.innerText(),/Lv\.|你|对手/);
    assert.match(await levels.locator('.track').getAttribute('aria-label'),/你 2 级.*对手 2 级/);
    assert.equal(await levels.locator('.tick:last-child > .ace-lights i').count(),3);
    await shared.locator('.theirs .level-dot').tap({position:{x:6,y:3}});
    assert.equal(await p.locator('.match-progress .tick.mine.theirs > b').innerText(),'2');
    assert.deepEqual(await p.locator('.match-progress .tick > b').allInnerTexts(),
      ['2','3','4','5','6','7','8','9','10','J','Q','K','A']);
    assert.deepEqual(await p.locator('.wound-total > span').allInnerTexts(),['你 0/5','对手 0/5']);
    assert.equal(await p.locator('.wound-total .level-dot').count(),2);
    await p.tap('#close');
    await p.tap('#info .wild-level');
    assert.match(await p.innerText('.match-progress'),/第 1 局 · 第 1 轮/);
    assert.doesNotMatch(await p.innerText('.match-progress'),/弃牌/);
    assert.equal(await p.getAttribute('#battle .stock','aria-label'),'牌库剩余 36 张');
    assert.equal(await p.locator('#body .track > .tick').count(),13);
    assert.match(await p.innerText('#body [aria-current=step]'),/对手先攻/);
    await p.tap('#body [data-action=log]');
    assert.equal(await p.locator('#body .log-live .pc').count(),3);
    assert.equal(await p.locator('#body [data-review]').count(),0);
    await p.tap('#close');
    await p.tap('[data-action=hint]');
    assert.equal(await selected(),0);
    assert.equal(await p.locator('.suggested').count(),4);
    await p.tap('[data-action=advice]');
    assert.ok(await p.locator('dialog .plan').count()>=2);
    await p.tap('#close');
    await p.tap('[data-action=clear]');
    // The flush is contiguous in rank order. Switching back must keep the selected cards.
    const rack = () => p.locator('.rack .pick').evaluateAll(nodes => nodes.map(b=>+b.dataset.card));
    const bySuit = [13,1,19,14,28,49,48,40];
    assert.deepEqual(await rack(),bySuit);
    await p.keyboard.press('s');
    assert.deepEqual(await rack(),[13,49,48,19,28,1,14,40]);
    await swipe(p,'touchCancel');
    assert.equal(await selected(),0);
    await checkSelection(p,'.rack [data-card]>.pc',0);
    await swipe(p,'touchEnd');
    assert.equal(await selected(),3);
    await p.keyboard.press('s');
    assert.deepEqual(await rack(),bySuit);
    assert.deepEqual(await hand(),[13,48,49]);
    await checkSelection(p,'.rack [data-card]>.pc',3);
    assert.match(await p.innerText('#prompt'),/同花顺/);
    assert.equal(await p.innerText('#battle .alias .rank'),'K');
    assert.equal(await p.locator('.rack .alias').count(),0);
    await p.tap('[data-action=rules]');
    assert.deepEqual(await p.locator('dialog .reference li>b').allTextContents(),['7','6','5','4','3','2','1','0']);
    assert.deepEqual(await p.locator('dialog .reference li').evaluateAll(rows=>rows.map(row=>row.querySelectorAll('.pc').length)),[5,4,3,3,3,3,3,3]);
    assert.equal(await p.getAttribute('dialog .reference .pc.wild','data-face'),'13');
    await p.tap('#close');
    assert.equal(await selected(),3);

    await p.tap('[data-action=play]');
    await p.tap('[data-card="19"]');
    await p.tap('[data-card="19"]');
    assert.equal(await p.locator('[data-target]').count(),0);
    await p.tap('[data-card="19"]');
    await p.tap('.pile[data-target=deck] .pile-count');
    await p.waitForFunction(()=>BayMatch.game.phase==='attack'&&BayMatch.game.currentActor()===0);
    assert.equal(await p.evaluate(()=>BayMatch.game.players[0].hand.includes(33)),true);
    for(const id of [1,14,40])await p.tap(`[data-card="${id}"]`);
    assert.match(await p.innerText('#prompt'),/三炸/);
    assert.ok(await p.isVisible('#home .wordmark'));
    assert.equal(await p.getAttribute('#home .wordmark','src'),'../assets/wordmark-zh.svg');
    assert.ok(!await p.isVisible('#info .full-round'));
    assert.ok(!await p.isVisible('.sort button'));
    await p.tap('[data-action=settings]');
    const home=new URL(await p.getAttribute('#body .table-home','href'),p.url());
    assert.equal(home.pathname,base.pathname);
    assert.equal(home.searchParams.get('from'),'table');
    assert.equal(home.searchParams.get('seed'),'2');
    assert.equal(home.searchParams.get('first'),'1');
    assert.ok(await p.isChecked('#auto'));
    await p.uncheck('#auto');
    assert.ok(await p.isChecked('#tips'));
    await p.uncheck('#tips');
    await p.tap('#close');
    await p.tap('[data-action=play]');
    await p.waitForSelector('[data-action=advance]');
    await p.waitForTimeout(1650);
    assert.equal(await p.evaluate(()=>BayMatch.game.phase),'resolved');
    await p.tap('[data-action=advance]');
    await p.waitForFunction(()=>BayMatch.game.round===2);
    await p.reload();
    assert.equal(await p.innerText('.turn-name'),'你进攻');
    assert.match(await p.innerText('#prompt'),/选 3 张牌进攻/);
    await p.tap('[data-action=log]');
    const log=await p.innerText('#body .logs');
    for(const label of ['本轮你先攻','轮末补牌','交换攻守','摸新牌'])assert.ok(log.includes(label),label);
    assert.equal(await p.locator('#body [data-review]').count(),2);
    assert.equal(await p.locator('#body [data-review="0"] .log-cards .wild .rank').innerText(),'K');
    await p.tap('#body [data-review="0"]');
    await p.tap('[data-action=backToLog]');
    assert.ok(await p.isVisible('#body [data-review="0"]:focus'));
    await p.tap('#close');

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
      // Put the same wild in a wound for the small-card and overkill cases.
      [g.players[0].hand[0],g.players[0].table[0].card]=[18,13];
      g.check();
      V3.store.set('testWounds',g.save());
    });
    await p.goto(url('play.html?seed=16&first=0&lang=en'));
    await p.keyboard.press('h');
    assert.equal(await selected(),0);
    await p.keyboard.press('h');
    assert.equal(await selected(),5);
    for (const [width,height] of [[320,540],[320,568],[328,710],[390,844],[540,720],[568,320],[844,390],[768,1024],[1440,900]]) {
      await p.setViewportSize({width,height});
      await p.waitForFunction(([w,h])=>window.innerWidth===w && window.innerHeight===h &&
        document.body.offsetHeight===h && document.documentElement.scrollWidth===w,[width,height]);
      await p.evaluate(()=>document.fonts.ready);
      await p.waitForTimeout(150);
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));

      const issues = await p.evaluate(()=>{
        const r = document.querySelector('.felt').getBoundingClientRect(),errors=[];
        const stacks=document.querySelector('#battle .supplies').getBoundingClientRect();
        if(Math.abs(stacks.x+stacks.width/2-r.x-r.width/2)>1)errors.push('deck off center');
        const levels=document.querySelector('#progress .level-line'),line=levels.getBoundingClientRect();
        const ranks=levels.querySelectorAll('.track > .tick');
        if(ranks.length!==13 || !line.width || !levels.contains(document.elementFromPoint(line.x+line.width/2,line.y+line.height/2)))errors.push('level line unavailable');
        if([...ranks].some(rank=>{const box=rank.getBoundingClientRect();return !box.width || box.left<line.left || box.right>line.right}))errors.push('level clipped');
        if(line.bottom>r.top+1 && line.left<r.right)errors.push('level line covers table');
        const portrait=innerWidth<=720 && innerHeight>innerWidth;
        const battle=document.querySelector('#battle').getBoundingClientRect();
        if(Math.abs(stacks.y+stacks.height/2-battle.y-battle.height/2)>1)errors.push('off-center deck');
        const art=document.querySelector('#battle .pile-art'),back=art.getBoundingClientRect();
        const counter=document.querySelector('#battle .pile-count').getBoundingClientRect();
        if(parseFloat(getComputedStyle(art).rotate))errors.push('tilted stack');
        if(art.textContent || !getComputedStyle(art).backgroundImage.includes('petal.svg'))errors.push('missing plain flower back');
        if(counter.left<back.right+5 || counter.right>stacks.right ||
          Math.abs(counter.y+counter.height/2-stacks.y-stacks.height/2)>1)errors.push('misplaced draw count');
        const sort=document.querySelector('.sort button'),s=sort.getBoundingClientRect();
        if(innerWidth<=720 || innerHeight<=540){
          if(s.width || document.querySelector('#info .full-round').offsetWidth)errors.push('secondary controls on phone');
        }else if(!sort.contains(document.elementFromPoint(s.x+s.width/2,s.y+s.height/2)))errors.push('sorting unavailable');
        for(const seat of document.querySelectorAll('.seat')){
          const slots=seat.querySelectorAll('.wounds > :is(.pick,.pc,.unhurt)');
          if(slots.length!==5||!slots[4].matches('.unhurt'))errors.push('wrong wound slots');
          // Buttons can extend into the gaps on a small phone. Measure the
          // visible row separately from the non-overlapping touch targets.
          const row=Array.from(slots,slot=>(slot.querySelector('.pc')||slot).getBoundingClientRect());
          if(row.some((a,j)=>j && (a.left<row[j-1].right || Math.abs(a.y-row[0].y)>1)))errors.push('wounds not in one row');
          const targets=Array.from(slots,slot=>slot.getBoundingClientRect());
          if(targets.some((a,j)=>j && a.left<targets[j-1].right))errors.push('overlapping wound targets');
          const hand=seat.querySelector('.rack,.backs').getBoundingClientRect();
          if(targets.some(a=>a.right>hand.left && a.left<hand.right && a.top<hand.bottom && a.bottom>hand.top))errors.push('wounds cover hand');
          for(const card of seat.querySelectorAll('.wounds .pc')){
            const face=card.getBoundingClientRect(),corner=card.querySelector('.idx').getBoundingClientRect();
            const relief=card.querySelector('.engraving');
            if(!relief.offsetWidth || getComputedStyle(relief).backgroundImage==='none')errors.push('missing wound engraving');
            if(corner.left>face.left+face.width*.15 || corner.top>face.top+face.height*.15)errors.push('misplaced wound corner');
          }
        }
        if(portrait){
          const bounds=sel=>document.querySelector(sel).getBoundingClientRect();
          const center=a=>a.y+a.height/2,mid=center(r);
          if(Math.abs(center(stacks)-mid)>1)errors.push('piles off midline');
          for(const [top,bottom] of [
            ['#rival .backs','#you .rack'],
            ['#rival .player','#you .player'],
            ['#rival .wounds','#you .wounds'],
            ['.lane[data-owner="1"] .spread','.lane[data-owner="0"] .spread']
          ]){
            const u=bounds(top),v=bounds(bottom);
            if(u.bottom>stacks.top || v.top<stacks.bottom ||
               Math.abs(center(u)+center(v)-2*mid)>1 ||
               Math.abs(u.left+u.width/2-v.left-v.width/2)>1)errors.push('misaligned seats '+top);
          }
          for(const slot of document.querySelectorAll('#you .rack>*')){
            if(parseFloat(getComputedStyle(slot).rotate))errors.push('tilted phone hand');
          }
        }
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
    // Motion follows committed plays only. Sorting preserves the selected hand.
    await p.setViewportSize({width:390,height:844});
    await p.emulateMedia({reducedMotion:'no-preference'});
    const click = action => p.evaluate(name => document.querySelector(`[data-action="${name}"]`).click(),action);
    const bloom = p.locator('.felt .petal-flight');
    const five = await hand();
    await p.tap('[data-action=settings]');
    await p.selectOption('[data-pref=sort]','rank');
    await p.tap('#close');
    assert.deepEqual(await hand(),five);
    await click('play');
    assert.equal(await bloom.locator('i').count(),1);
    assert.ok(await bloom.evaluate(el=>el.classList.contains('gilded') && getComputedStyle(el).pointerEvents==='none'));
    await p.goto(url('play.html?lesson=defense&start=1'));
    await p.tap('[data-action=settings]');
    const moving = await p.evaluate(()=>{
      const sort=document.querySelector('[data-pref=sort]');
      sort.value='suit';
      sort.dispatchEvent(new Event('change',{bubbles:true}));
      return Array.from(document.querySelector('.rack').children)
        .some(el=>el.getAnimations().some(a=>a.effect.getKeyframes()[0].translate));
    });
    assert.ok(moving);
    await p.tap('#close');
    assert.deepEqual(await rack(),bySuit);
    await click('hint');
    await click('adopt');
    assert.equal(await bloom.count(),0);
    const deck=async count=>{
      assert.equal(await p.locator('#battle .supplies [data-count]').count(),1);
      assert.equal(await p.locator('#battle .discard').count(),0);
      assert.equal(await p.locator('#battle .stock > .pile-count:not([aria-hidden])').innerText(),String(count));
      assert.equal(await p.evaluate(()=>BayMatch.game.stock.length),count);
    };
    await deck(36);
    assert.ok(await p.isVisible('.lane[data-owner="0"].preview.winner strong'));
    assert.match(await p.innerText('#prompt'),/2 swaps/);
    await click('play');
    await deck(36);
    assert.equal(await p.evaluate(()=>BayMatch.game.discard.length),7);
    assert.ok(await p.isVisible('.lane[data-owner="0"].winner:not(.preview) strong'));
    const foe=await p.locator('.lane[data-owner="1"]').boundingBox();
    const mine=await p.locator('.lane[data-owner="0"]').boundingBox();
    const middle=await p.locator('.supplies').boundingBox();
    assert.ok(foe.y+foe.height<middle.y && mine.y>middle.y+middle.height);
    assert.match(await p.innerText('#prompt'),/2 swaps left/);
    assert.equal(await bloom.locator('i').count(),1);
    assert.equal(await bloom.evaluate(el=>el.classList.contains('gilded')),false);
    await p.waitForFunction(()=>!document.querySelector('.petal-flight'));
    await p.tap('[data-card="19"]');
    // Measure the active target with a real verdict, including a short desktop window.
    for(const [width,height,minDeck] of [[1024,550,29],[1366,868,40],[568,320,25],[320,540,25],[375,667,28],[390,844,31]]){
      await p.setViewportSize({width,height});
      await p.waitForFunction(([w,h])=>innerWidth===w && innerHeight===h && document.body.offsetHeight===h,[width,height]);
      await checkSelection(p,'#you [data-card]>.pc',1);
      const issues=await p.evaluate(minWidth=>{
        const rect=selector=>document.querySelector(selector).getBoundingClientRect(),errors=[];
        const deck=document.querySelector('.pile[data-target=deck]'),target=deck.getBoundingClientRect();
        const field=rect('#battle'),x=target.x+target.width/2,y=target.y+target.height/2;
        if(Math.abs(x-field.x-field.width/2)>1 || Math.abs(y-field.y-field.height/2)>1)errors.push('deck shifted');
        if(rect('.pile-art').width<minWidth)errors.push('deck too small');
        if(target.width<44 || target.height<44 || !deck.contains(document.elementFromPoint(x,y)))errors.push('deck unavailable');
        for(const selector of ['.pile-art','.pile-count']){
          const r=rect(selector);
          if(!deck.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push(selector+' outside draw target');
        }
        const title=rect('.verdict small'),amount=rect('.verdict b');
        if(title.height && (title.top<field.top || title.bottom>target.top-2 ||
          amount.top<target.bottom+2 || amount.bottom>field.bottom))errors.push('verdict clipped or touching deck');
        const top=rect('.lane[data-owner="1"] .spread'),bottom=rect('.lane[data-owner="0"] .spread');
        if(top.bottom<bottom.top && (top.bottom>target.top-2 || bottom.top<target.bottom+2))errors.push('cards touching deck');
        return errors;
      },minDeck);
      assert.deepEqual(issues,[],width+'×'+height);
    }
    assert.match(await p.getAttribute('.pile[data-target=deck]','aria-label'),/Discard and draw.*36 cards/);
    const paths=await p.evaluate(()=>{
      document.querySelector('.pile[data-target=deck]').click();
      return [...document.querySelectorAll('[data-flight]')].map(el=>el.dataset.flight);
    });
    assert.deepEqual(paths,['discard','turn']);
    assert.equal(await p.locator('#prompt>div .face').count(),2);
    assert.ok(!await p.isVisible('#toast'));
    await deck(35);
    assert.equal(await bloom.count(),0);
    await p.reload();
    assert.equal(await bloom.count(),0);
    await click('skip');
    const collection=await p.evaluate(()=>{
      document.querySelector('[data-action=advance]').click();
      // Check the squared-up packet before the cards turn and leave the felt.
      const deck=document.querySelector('.stock').getBoundingClientRect();
      for(const card of document.querySelectorAll('[data-flight=collect]')){
        card.getAnimations()[0].currentTime=225;
        if(card.getBoundingClientRect().left<=deck.right)throw Error('Spent cards cover the draw count');
      }
      return Array.from(document.querySelectorAll('[data-flight]'),el=>{
        if(el.hasAttribute('data-face')||el.getAttribute('aria-hidden')!=='true'||getComputedStyle(el).pointerEvents!=='none')throw Error('Interactive copy');
        return el.dataset.flight;
      });
    });
    assert.deepEqual(collection,[...Array(7).fill('collect'),'packet']);
    await p.waitForFunction(()=>!document.querySelector('[data-flight]'));
    await deck(35);
    assert.equal(await p.evaluate(()=>BayMatch.game.discard.length),8,'Gathering the public copies must not discard twice');
    await p.goto(url('play.html?lesson=aces&start=1'));
    await click('play');
    assert.equal(await bloom.count(),1);
    await p.waitForSelector('#rival .wounds .pc');
    await p.waitForSelector('.felt .petal-flight.gilded',{state:'attached'});
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>!document.querySelector('.petal-flight'));
    await p.goto(url('play.html?lesson=defense&start=1'));
    await click('hint');
    await click('adopt');
    await click('play');
    assert.equal(await bloom.count(),0);

    await click('skip');
    await click('skip');
    await click('advance');
    assert.equal(await p.locator('[data-flight]').count(),0);
    // The second of three wounds leaves the row for one play. Its slot must
    // continue to count, without turning into a button or shifting later cards.
    await p.goto(url('play.html?lesson=defense&start=1&lang=zh-CN'));
    const wounds=p.locator('#you .wounds');
    assert.equal(await wounds.locator('.unhurt').count(),5);
    assert.equal(await p.locator('.seat .meter').count(),0);
    for(const id of [1,19,40])await p.tap(`.rack [data-card="${id}"]`);
    await click('play');
    await click('advance');
    const faces=()=>wounds.locator('.pc').evaluateAll(cards=>cards.map(c=>+c.dataset.face));
    assert.deepEqual(await faces(),[33,11,3]);
    const positions=()=>wounds.locator('.pc,.empty,.unhurt').evaluateAll(slots=>slots.map(el=>Math.round(el.getBoundingClientRect().x)));
    const rowBefore=await positions();
    assert.ok(await wounds.locator('.pick').evaluateAll(row=>row.every(el=>el.offsetWidth>=44&&el.offsetHeight>=44)));
    await swipe(p,'touchEnd','#you .wounds .pick');
    assert.equal(await wounds.locator('[aria-pressed=true]').count(),3);
    await checkSelection(p,'#you .wounds [data-card]>.pc',3);
    await p.keyboard.press('Escape');
    await checkSelection(p,'#you .wounds [data-card]>.pc',0);
    for(const id of [11,49,14])await p.tap(`#you [data-card="${id}"]`);
    assert.equal(await wounds.locator('[aria-pressed=true]').count(),1);
    const played=await p.evaluate(()=>{
      document.querySelector('[data-action=play]').click();
      const row=document.querySelector('#you .wounds');
      return Array.from(row.children).slice(1).map(el=>el.matches('.empty')?el.textContent:
        el.matches('.unhurt')?null:+el.dataset.face);
    });
    assert.deepEqual(played,[33,'待补',3,null,null]);
    assert.deepEqual(await positions(),rowBefore);
    await p.waitForSelector('#you .wounds [data-face="6"]');
    assert.deepEqual(await faces(),[33,6,3]);
    assert.deepEqual(await positions(),rowBefore);
    assert.equal(await wounds.locator('.unhurt').count(),2);
    assert.equal(await wounds.locator('.empty').count(),0);
    assert.match(await wounds.getAttribute('aria-label'),/3\/5/);
    // Keep the gold motif clear of the suit even on a very small screen.
    await p.evaluate(()=>V3.store.set('seed',{v:1,game:V3.store.get('testWounds'),firstOption:0,first:0,history:[]}));
    await p.setViewportSize({width:320,height:540});
    await p.goto(url('play.html?seed=16&first=0'));
    assert.ok(await wounds.locator('.wild').evaluate(el=>{
      const stamp=el.querySelector('.watermark').getBoundingClientRect();
      return stamp.width>0 && el.querySelector('.imprint').offsetWidth>0 &&
        stamp.left>=el.querySelector('.pip').getBoundingClientRect().right;
    }));
    await p.evaluate(()=>{
      const game=GK.Game.restore(V3.store.get('testWounds'));
      game.play(0,[13,12,25,38,51]);
      game.play(1,[26,31,41]);
      V3.store.set('seed',{v:1,game:game.save(),firstOption:0,first:0,history:[]});
    });
    await p.reload();
    await p.tap('#close');
    for(const [width,height] of [[320,540],[568,320]]){
      await p.setViewportSize({width,height});
      await p.waitForFunction(w=>innerWidth===w,width);
      assert.ok(await p.locator('#rival .wounds .rank').evaluateAll(ranks=>ranks.length===11 && ranks.every(el=>{
        const r=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.right-1,r.y+r.height/2));
      })));
    }
    // Play real deals up to the required state, then use the normal saved-game loader.
    async function loadDeal(seed,game,phase,beforeLast=false,slot='seed'){
      await p.evaluate(({seed,game,phase,beforeLast,slot})=>{
        const g=new GK.Game(seed,{first:0,record:false});
        let last;
        while(g.game!==game||g.phase!==phase){
          if(beforeLast&&g.game===game&&g.phase==='defend')last=g.save();
          if(g.game>game||!g.aiStep())throw Error('Missed Ace scenario');
        }
        V3.store.set(slot,{v:1,game:beforeLast?last:g.save(),first:0,firstOption:slot==='match'?null:0,history:[]});
      },{seed,game,phase,beforeLast,slot});
      await p.goto(url(slot==='match'?'play.html?lang=zh-CN':'play.html?seed='+seed+'&first=0&lang=zh-CN'));
    }
    await p.setViewportSize({width:320,height:568});
    await loadDeal(1,3,'attack');
    assert.deepEqual(await shownRanks(),['3','4','A']);
    assert.equal(await levels.locator('.tick.mine > b').innerText(),'4');
    assert.equal(await levels.locator('.tick.theirs > b').innerText(),'3');
    const adjacent=await axis();
    assert.equal(adjacent.mine[1],adjacent.theirs[1]);
    assert.ok(Math.abs(adjacent.mine[0]-adjacent.ticks[2])<.1);
    assert.ok(Math.abs(adjacent.theirs[0]-adjacent.ticks[1])<.1);
    // The rival moves from 3 to 6, passing us at 4. The scale stays put.
    for(const motion of ['no-preference','reduce']){
      await p.emulateMedia({reducedMotion:motion});
      await loadDeal(1,3,'game_over',true);
      const travel=await p.evaluate(()=>{
        const g=BayMatch.game;
        for(const id of GK.choosePlay(g.view(0)))document.querySelector('#you [data-card="'+id+'"]').click();
        document.querySelector('[data-action=play]').click();
        const marker=document.querySelector('#progress .level-key.theirs');
        const [move]=marker.getAnimations();
        if(!move)return [];
        move.pause();
        const {delay,duration}=move.effect.getTiming();
        return [0,.4,1].map(f=>{
          move.currentTime=delay+duration*f;
          const r=marker.getBoundingClientRect();
          return r.x+r.width/2;
        });
      });
      if(motion==='reduce')assert.deepEqual(travel,[]);
      else{
        assert.ok(Math.abs(travel[0]-adjacent.ticks[1])<.1);
        assert.ok(travel[0]<travel[1]&&travel[1]<travel[2]);
        assert.ok(Math.abs(travel[2]-adjacent.ticks[4])<.1);
      }
      assert.deepEqual((await axis()).ticks,adjacent.ticks);
    }
    await loadDeal(1,16,'attack');
    assert.deepEqual((await axis()).ticks,adjacent.ticks);
    const ace=levels.locator('.tick:last-child');
    assert.deepEqual(await shownRanks(),['A']);
    assert.equal(await shared.locator('.level-dot').count(),2);
    assert.equal(await ace.locator('.mine .miss').count(),1);
    assert.equal(await ace.locator('.mine .current:nth-child(2)').count(),1);
    assert.equal(await ace.locator('.theirs .miss').count(),2);
    assert.equal(await ace.locator('.theirs .current').count(),0);
    const fill=locator=>locator.first().evaluate(el=>getComputedStyle(el).backgroundColor);
    const myColor=await fill(ace.locator('.mine .level-dot'));
    const rivalColor=await fill(ace.locator('.theirs .level-dot'));
    assert.notEqual(myColor,rivalColor);
    assert.equal(await fill(ace.locator('.mine .miss')),myColor);
    assert.equal(await fill(ace.locator('.theirs .miss')),rivalColor);
    // The cross must remain distinct from a dot without touching the next attempt.
    const marks=await ace.locator('.mine .ace-lights i').evaluateAll(nodes=>nodes.map(el=>{
      const {width,right,left}=el.getBoundingClientRect();
      return {width,right,left,shape:getComputedStyle(el).clipPath};
    }));
    assert.match(marks[0].shape,/^polygon\(/);
    assert.equal(marks[1].shape,'none');
    assert.equal(marks[2].shape,'none');
    assert.ok(marks[0].width>marks[2].width && marks[0].right<marks[1].left);
    const ring=await ace.locator('.mine .current').evaluate(el=>getComputedStyle(el).boxShadow);
    assert.ok(ring.includes(myColor));
    const unused=await fill(ace.locator('.theirs .ace-lights i:last-child'));
    assert.equal(await fill(ace.locator('.mine .ace-lights i:last-child')),unused);
    assert.ok(![myColor,rivalColor].includes(unused));
    await p.locator('.rack .pick').first().tap();
    await levels.tap();
    assert.match(await p.innerText('.match-progress'),/你第 2 次冲 A/);
    assert.equal(await p.locator('.match-progress .level-key i').count(),6);
    assert.equal(await fill(p.locator('.match-progress .level-key.theirs .miss')),rivalColor);
    assert.equal(await fill(p.locator('.match-progress .level-key.mine .miss')),myColor);
    await p.tap('#close');
    assert.equal(await selected(),1);
    await loadDeal(1,17,'game_over');
    assert.equal(await p.locator('.result .finale-art').count(),0);
    assert.equal(await p.locator('.result .ace-event .miss').count(),3);
    assert.equal(await fill(p.locator('.result .ace-event .miss')),rivalColor);
    assert.match(await p.innerText('.result'),/对手.*A → 2/);
    assert.doesNotMatch(await p.innerText('body'),/A → A/);
    await p.tap('.result [data-action=nextGame]');
    assert.deepEqual(await shownRanks(),['2','A']);
    assert.equal(await levels.locator('.tick.theirs > b').innerText(),'2');
    assert.equal(await ace.locator('.mine .current:nth-child(3)').count(),1);
    assert.equal(await ace.locator('.theirs').count(),0);
    await levels.tap();
    assert.equal(await p.locator('.match-progress li:first-child .miss').count(),3);
    assert.equal(await fill(p.locator('.match-progress li:first-child .miss')),rivalColor);
    await p.tap('#close');
    await loadDeal(22,18,'match_over');
    assert.equal(await p.locator('.result .ace-event .won:nth-child(3)').count(),1);
    assert.equal(await fill(p.locator('.result .ace-event .miss')),myColor);
    assert.equal(await ace.locator('.mine .won').count(),1);
    assert.equal(await ace.locator('.current').count(),0);
    // The final bloom and the exported report must work on the smallest phone, even offline.
    const flower=p.locator('.result .finale-art');
    const report=p.locator('#sheet [data-action=report]');
    assert.equal(await flower.locator('.bract').count(),3);
    assert.equal(await p.textContent('.finale-copy h3'),'你，开花了。');
    assert.equal(await p.isVisible('[data-action=bloom]'),false);
    // Simulate dismissing a native share sheet. Never send the test file.
    await p.evaluate(()=>{
      window.shares=[];
      Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
      Object.defineProperty(navigator,'share',{value:async data=>{
        window.shares.push([Object.keys(data),data.files.length,data.files[0].type]);
        throw new DOMException('Cancelled','AbortError');
      }});
    });
    await report.tap();
    const poster=p.locator('#sheet img.report-image[src]');
    await poster.waitFor({state:'visible'});
    assert.deepEqual(await poster.evaluate(async img=>{
      await img.decode();
      return [img.naturalWidth,img.naturalHeight];
    }),[1080,1350]);
    assert.ok(await p.locator('#body').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Report overflows the phone');
    assert.deepEqual(await p.evaluate(()=>window.shares),[]);
    await p.tap('.report button.btn');
    assert.deepEqual(await p.evaluate(()=>window.shares),[[['files'],1,'image/png']]);
    assert.ok(await poster.isVisible());
    const [download]=await Promise.all([p.waitForEvent('download'),p.tap('#sheet a[download]')]);
    assert.match(download.suggestedFilename(),/\.png$/i);
    await p.tap('#sheet [data-action=result]');
    await flower.waitFor({state:'visible'});
    assert.equal(await p.evaluate(()=>BayMatch.game.phase),'match_over');
    // A blocked share capability check must not discard the rendered image.
    await p.evaluate(()=>Object.defineProperty(navigator,'canShare',{value:()=>{throw new Error('Blocked')}}));
    await report.tap();
    await poster.waitFor({state:'visible'});
    assert.ok(await p.isVisible('#sheet a[download]'));
    assert.equal(await p.locator('.report textarea').count(),0);
    await p.goto(url('play.html?seed=22&first=0&lang=en'));
    await report.waitFor({state:'visible'});
    assert.equal(await p.textContent('.finale-copy h3'),'You, in bloom.');
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.tap('[data-action=bloom]');
    assert.ok(await flower.evaluate(el=>el.getAnimations({subtree:true}).length>=3));
    const stage=p.locator('.bloom-stage');
    assert.deepEqual(await stage.locator(':scope > .pc').evaluateAll(cards=>cards.map(c=>c.dataset.face)),
      await p.locator('.last-play .pc').evaluateAll(cards=>cards.map(c=>c.dataset.face)));
    assert.equal(await stage.evaluate(el=>el.offsetWidth===innerWidth&&el.offsetHeight===innerHeight),true);
    assert.equal(await stage.locator('.cascade > path').count(),2);
    assert.equal(await stage.locator('.garden .loose').count(),3);
    assert.equal(await stage.locator('.cascade use').count(),0,'Only single bracts should drift past the mark');
    assert.equal(await stage.locator('.hero path').count(),4,'Three bracts and one continuous centre');
    // Scrub the actual Web Animations clock, independent of the host frame rate.
    const sweep=await stage.evaluate(el=>{
      const animations=el.closest('dialog').getAnimations({subtree:true});
      for(const a of animations)a.pause();
      const seek=t=>{for(const a of animations)a.currentTime=t};
      seek(0);
      const hand=document.querySelectorAll('.last-play .pc');
      const cards=[...el.querySelectorAll(':scope > .pc')];
      const aligned=cards.every((card,i)=>{
        const a=card.getBoundingClientRect(),b=hand[i].getBoundingClientRect();
        return getComputedStyle(card).opacity==='1' && Math.abs(a.x-b.x)<1 && Math.abs(a.y-b.y)<1;
      });
      const hero=el.querySelector('.hero');
      const bracts=[...hero.querySelectorAll('.bract > path')];
      const centre=hero.querySelector('.inlay');
      const inside=(x,y)=>centre.isPointInFill(new DOMPoint(x,y));
      const tips=()=>bracts.map(path=>path.getPointAtLength(0).matrixTransform(path.getScreenCTM()));
      // The card faces stay upright. The outside corners become the side
      // tips, remaining on opposite sides throughout the paper transition.
      let spin=0,minSpan=Infinity;
      for(let t=200;t<=500;t+=1000/60){
        seek(t);
        for(const card of cards){
          const m=new DOMMatrixReadOnly(getComputedStyle(card).transform);
          spin=Math.max(spin,Math.abs(m.b));
        }
        const [,l,r]=tips();
        minSpan=Math.min(minSpan,r.x-l.x);
      }
      seek(470);
      const young=bracts.map(path=>path.getBBox().width);
      const sequence=[550,710,790,940].map(t=>{
        seek(t);
        // Probe just outside each bud, within the open flower.
        return [[3.2,-9],[-4.6,4.5],[11,4.5]].filter(([x,y])=>inside(x,y)).length;
      });
      const widths=bracts.map(path=>path.getBBox().width);
      const openSpan=tips()[2].x-tips()[1].x;
      const separate=!inside(0,0);
      const colours=()=>[...el.querySelectorAll('#foil stop')].map(s=>getComputedStyle(s).stopColor);
      const flat=new Set(colours()).size===1 && new Set(bracts.map(node=>getComputedStyle(node).fill)).size===1 &&
        bracts.every(node=>getComputedStyle(node).stroke==='none' && !getComputedStyle(node).fill.includes('url('));
      const clearance=tips()[0].y-el.querySelector('.bloom-title').getBoundingClientRect().bottom;
      // The same opaque outline must bridge the gap, then match the
      // printed mark. Sampling the fill also catches holes between lobes.
      let continuous=true;
      for(let t=1000;t<=1300;t+=1000/120){
        seek(t);
        const box=centre.getBBox();
        continuous &&= getComputedStyle(centre).opacity==='1' && box.width>20 && box.height>20;
        if(t>=1110)continuous &&= inside(0,0)&&inside(-4,-5)&&inside(4,-5)&&inside(0,5);
      }
      seek(1300);
      // A clone contains the printed geometry without the animated path.
      const logo=centre.cloneNode(false);
      hero.append(logo);
      let printed=new Set(colours()).size>1;
      for(let y=-22;y<17;y++)for(let x=-20;x<=20;x++)
        if(inside(x,y)!==logo.isPointInFill(new DOMPoint(x,y)))printed=false;
      logo.remove();
      const still=getComputedStyle(el.querySelector('.bloom-title')).opacity==='1' &&
        animations.every(a=>{
          const {delay,endTime}=a.effect.getComputedTiming();
          return endTime<=1300 || delay>=1750;
        });
      const curtain=el.getAnimations().find(a=>a.onfinish).effect.getComputedTiming();
      const lastEnd=Math.max(...animations.map(a=>a.effect.getComputedTiming().endTime));
      const turn=()=>new DOMMatrixReadOnly(getComputedStyle(hero.querySelector('.bract')).transform);
      const banks=[...el.querySelectorAll('.garden .loose')];
      const atBank=()=>banks.map(p=>new DOMMatrixReadOnly(getComputedStyle(p).transform).f);
      const roots=atBank();
      seek(1970);
      const lifts=atBank().every((y,i)=>y<roots[i]-4);
      const rotating=turn().b>.4 && Math.abs(centre.getScreenCTM().b)<.001;
      seek(1750);
      // Track the base of each bract independently of its changing angle.
      const loose=[...el.querySelectorAll('.cascade > path')];
      const heights=()=>loose.map(p=>p.getScreenCTM().f);
      const start=heights();
      let prev=start,falling=true;
      for(let t=1750;t<curtain.endTime;t+=1000/60){
        seek(t);
        const next=heights();
        falling &&= next.every((y,i)=>y>=prev[i]-.01);
        prev=next;
      }
      falling &&= prev.every((y,i)=>y>start[i]+20);
      const registered=Math.abs(turn().a+.5)<.01 && Math.abs(turn().b-Math.sqrt(3)/2)<.01;
      seek(1500);
      return {aligned,spin,minSpan,openSpan,young,widths,sequence,separate,flat,continuous,printed,still,falling,clearance,
        rotating,registered,lifts,
        pull:curtain.delay,end:curtain.endTime,lastEnd};
    });
    assert.ok(sweep.aligned,'Replay must lift the visible winning spread');
    assert.ok(sweep.spin<.01 && sweep.minSpan>sweep.openSpan*.6,'Faces must open directly without spinning into a bud');
    assert.ok(sweep.widths.every((w,i)=>w>sweep.young[i]*1.5),'All three bracts must unfurl');
    assert.deepEqual(sweep.sequence,[0,1,2,3],'The flowers must open in succession');
    assert.ok(sweep.flat,'Use solid fills without strokes or textures');
    assert.ok(sweep.separate && sweep.continuous,'The open flowers must join without fading or shrinking away');
    assert.ok(sweep.printed,'The merged outline must match the printed heart');
    assert.ok(sweep.still,'Hold the completed heart and caption still for at least 450 ms');
    assert.ok(sweep.falling,'The rising skyline must not pull loose bracts upwards');
    assert.ok(sweep.lifts,'The corner bracts should rise away from the banks');
    assert.ok(sweep.rotating && sweep.registered,'Rotate the petals by one third while the heart stays upright');
    assert.ok(sweep.end-sweep.pull>=500 && sweep.end<=2500,'Leave a smooth pullback within a short finale');
    assert.ok(sweep.lastEnd<=sweep.end,'No effects should be cut short by the return to the report');
    assert.ok(sweep.clearance>8,'The title must clear the upper bract');
    await p.tap('.skip-bloom span');
    await p.locator('.skip-bloom').waitFor({state:'hidden'});
    assert.equal(await stage.locator('.inlay animate').count(),0);
    assert.equal(await stage.locator('.cascade').evaluate(el=>el.getAnimations({subtree:true}).length),0);
    assert.equal(await p.locator('.replay-cover').count(),0);
    await p.tap('[data-action=bloom]');
    const drift=await stage.evaluate(async el=>{
      const art=[...el.querySelectorAll('.hero,.garden > g,.loose')];
      const rect=()=>art.flatMap(node=>{
        const {x,y,width,height}=node.getBoundingClientRect();
        return [x,y,width,height];
      });
      const curtain=el.getAnimations().find(a=>a.onfinish);
      const end=curtain.effect.getComputedTiming().endTime;
      for(const a of el.closest('dialog').getAnimations({subtree:true}))a.currentTime=end-1;
      const before=rect();
      await new Promise(resolve=>curtain.addEventListener('finish',resolve,{once:true}));
      return Math.max(...rect().map((v,i)=>Math.abs(v-before[i])));
    });
    assert.ok(drift<1,'Flower, banks and loose bracts must land on their printed positions without a cut');
    assert.equal(await p.locator('.bloom-stage.playing,.replay-cover').count(),0);
    await p.tap('[data-action=bloom]');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.locator('.bloom-stage.playing').waitFor({state:'hidden'});
    assert.equal(await stage.evaluate(el=>el.getAnimations({subtree:true}).length),0);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.tap('#close');
    await levels.tap();
    const past=p.locator('.match-progress li .result-row');
    assert.equal(await past.first().locator('strong').innerText(),'Won');
    const centers=await past.evaluateAll(rows=>rows.map(row=>{
      const rect=row.children[2].getBoundingClientRect();
      return rect.x+rect.width/2;
    }));
    assert.ok(Math.max(...centers)-Math.min(...centers)<1,'Wound scores must share a column');
    // Pause a real final hand during the landing. Closing the log should
    // resume the bloom exactly once, even if the original delay elapsed.
    await loadDeal(22,18,'match_over',true,'match');
    await p.waitForFunction(()=>BayMatch.game.phase==='match_over');
    await click('log');
    await p.waitForTimeout(700);
    assert.equal(await p.getAttribute('#sheet','data-mode'),'log');
    await p.tap('#close');
    await p.locator('.bloom-stage.playing').waitFor({state:'visible'});
    await p.tap('.skip-bloom span');
    await report.waitFor({state:'visible'});
    await p.tap('#close');
    await p.waitForTimeout(100);
    assert.equal(await p.isVisible('#sheet'),false);

    // A completed free match survives a reload, language change and rules visit.
    await p.reload();
    await report.waitFor({state:'visible'});
    await p.tap('#close');
    await click('settings');
    await p.selectOption('#sheet [data-lang]','en');
    await report.waitFor({state:'visible'});
    assert.equal(await p.innerText('.finale-copy h3'),'You, in bloom.');
    await p.tap('#close');
    await click('rules');
    await p.tap('#sheet a[href^="rules.html"]');
    await p.tap('#rb-play');
    await report.waitFor({state:'visible'});
    assert.deepEqual(await p.evaluate(()=>[BayMatch.slot,BayMatch.game.seed,BayMatch.game.phase]),['match',22,'match_over']);
    await p.setViewportSize({width:568,height:320});
    assert.ok(await report.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
    await report.tap();
    await poster.waitFor({state:'visible'});
    assert.ok(await p.locator('#body').evaluate(el=>el.scrollHeight<=el.clientHeight+1 && el.scrollWidth<=el.clientWidth+1));
    assert.deepEqual(errors,[]);
    console.log('V3 Chrome passed. Shared axis, overtaking, tied ranks, Ace attempts, reset, win, flower, defense, wounds, swaps, auto/manual advance, hint, reload, review, touch, five of a kind, sorting, blooms, reduced motion and nine sizes.');
  } finally {
    await browser.close();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
