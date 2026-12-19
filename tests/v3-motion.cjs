'use strict';
// Real browser engines, mobile viewports and isolated local saves. Use --webkit
// for the iPhone profile, or --live to check the published Pages assets.
const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {once}=require('node:events'),assert=require('node:assert/strict');
const path=require('node:path'),serve=require('../scripts/v3-serve.cjs');
const GK=require('../gamecore.js'),records=require('../v3/records.js');
const ios=process.argv.includes('--webkit'),live=process.argv.includes('--live');
const device=devices[ios?'iPhone 13':'Pixel 7'];
const g=new GK.Game(17,{first:0});
function until(phase){
  while(g.phase!==phase)assert.ok(g.aiStep());
  return {...records.rebuild(g.save()),firstOption:0};
}
const game=until('game_over'),match=until('match_over');

async function check(browser,site,mode){
  const page=await browser.newPage({...device,locale:'zh-CN',
    userAgent:device.userAgent+' MicroMessenger/8.0.60',
    reducedMotion:mode==='native'?'no-preference':'reduce'});
  const problems=[];
  page.on('pageerror',e=>problems.push(e.message));
  page.on('response',r=>{if(r.status()>=400)problems.push(r.status()+' '+r.url())});
  page.setDefaultTimeout(live?25000:8500);
  const go=route=>page.goto(site+route,{waitUntil:'domcontentloaded'});
  try{
    await page.addInitScript(mode=>{
      if(mode==='fallback')Element.prototype.animate=undefined;
      if(mode==='override')Element.prototype.animate=()=>{throw Error('Unavailable')};
      // Both native and fallback start without a saved preference. The latter
      // also simulates an embedded browser reporting reduced system motion.
      if(mode==='override'&&localStorage.getItem('sz3.motion')===null)localStorage.setItem('sz3.motion','"on"');
      if(mode==='fallback'&&location.search.includes('preload')){
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
      }
      window.act=name=>document.querySelector('[data-action="'+name+'"]').click();
      window.inFlight=()=>document.querySelectorAll('[data-flight]').length;
      document.addEventListener('DOMContentLoaded',()=>{
        window.beforeReveal=inFlight();
        if(Object.hasOwn(document,'hidden')){
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        }
        window.initial=inFlight();
        dispatchEvent(new Event('resize'));
        window.afterResize=inFlight();
      });
    },mode);
    const deal='play.html?seed=17&first=0&lang=zh-CN';
    await go(deal+'&preload=1');
    assert.equal(await page.getAttribute('html','data-motion-mode'),'on');
    assert.deepEqual(await page.evaluate(()=>[beforeReveal,initial,afterResize]),[mode==='fallback'?0:8,8,8]);
    await page.waitForFunction(()=>!inFlight());
    assert.equal(await page.evaluate(()=>{
      act('settings');act('reset');act('restart');return inFlight();
    }),8);
    await page.evaluate(save=>V3.store.set('seed',save),game);
    await go(deal);
    assert.deepEqual(await page.evaluate(()=>{
      act('nextGame');return [BayMatch.game.game,inFlight()];
    }),[2,8]);

    // Play a defense, trade a card, then collect both hands into one packet.
    await go('play.html?lesson=defense&start=1&lang=zh-CN');
    await page.waitForFunction(()=>!inFlight());
    assert.ok(await page.evaluate(()=>{
      act('hint');act('adopt');act('play');
      dispatchEvent(new Event('resize'));
      const petal=document.querySelector('.petal-flight>span');
      return petal?.getAnimations().length&&[...document.querySelectorAll('#battle .pc')].some(card=>{
        const flight=card.getAnimations().find(a=>a.effect.getTiming().duration===270);
        if(!flight)return false;
        const top=card.getBoundingClientRect().top;
        flight.currentTime=230;
        return Math.abs(card.getBoundingClientRect().top-top)>8;
      });
    }));
    await page.waitForFunction(()=>!inFlight()&&!document.querySelector('.petal-flight'));
    assert.deepEqual(await page.evaluate(()=>{
      document.querySelector('[data-card="19"]').click();
      document.querySelector('.pile[data-target=deck]').click();
      return Array.from(document.querySelectorAll('[data-flight]'),c=>c.dataset.flight);
    }),['discard','turn']);
    await page.waitForFunction(()=>!inFlight());
    assert.deepEqual(await page.evaluate(()=>{
      act('skip');act('advance');dispatchEvent(new Event('resize'));
      return Array.from(document.querySelectorAll('[data-flight]'),c=>c.dataset.flight);
    }),[...Array(7).fill('collect'),'packet']);
    await page.waitForFunction(()=>!inFlight());

    await page.evaluate(save=>V3.store.set('seed',save),match);
    await go(deal);
    await page.locator('[data-action=bloom]').tap();
    const stage=page.locator('.bloom-stage.playing');
    await stage.waitFor();
    await page.setViewportSize({...device.viewport,height:device.viewport.height-52});
    assert.equal(await stage.count(),1);
    await stage.waitFor({state:'detached'});
    assert.equal(await page.locator('style').evaluateAll(styles=>styles.some(s=>s.textContent.includes('@keyframes szMotion'))),false);
    await page.locator('[data-action=report]').tap();
    await page.waitForFunction(()=>document.querySelector('.report-image')?.naturalWidth===1080);

    // A manual override must cover CSS transitions and scripted flights alike.
    await go('index.html?lang=zh-CN');
    assert.ok(await page.evaluate(()=>{
      const fan=document.querySelector('.fan');void fan.offsetWidth;fan.click();
      return fan.querySelector('.leaf').getAnimations().length;
    }));
    await go('deck.html?lang=zh-CN');
    assert.ok(await page.evaluate(()=>{
      const leaf=document.querySelector('.dk-leaf');void leaf.offsetWidth;
      document.querySelector('#turn-set').click();return leaf.getAnimations().length;
    }));
    await go('design-system.html?lang=zh-CN');
    assert.ok(await page.evaluate(()=>{
      document.querySelector('[data-example=deal]').click();
      return document.querySelector('#ds-hand').getAnimations({subtree:true}).length;
    }));
    await go(deal+'&start=1');
    await page.locator('[data-action=settings]').tap();
    const setting=page.locator('[data-pref=motion]');
    assert.equal(await setting.inputValue(),'on');
    const choice=mode==='native'?'off':'system';
    await setting.selectOption(choice);
    assert.deepEqual(await page.evaluate(()=>{
      act('reset');act('restart');
      const pick=document.querySelector('.rack .pick');pick.click();
      return [V3Appearance.motion.matches,inFlight(),getComputedStyle(pick).transitionDuration];
    }),[true,0,'0s']);
    await page.reload({waitUntil:'domcontentloaded'});
    assert.deepEqual(await page.evaluate(()=>[V3Appearance.motion.mode,V3Appearance.motion.matches,initial]),[choice,true,0]);
    await page.locator('[data-action=settings]').tap();
    assert.equal(await setting.inputValue(),choice);
    await setting.selectOption('on');
    await page.reload({waitUntil:'domcontentloaded'});
    assert.deepEqual(await page.evaluate(()=>[V3Appearance.motion.mode,initial]),['on',8]);
    assert.deepEqual(problems,[]);
    console.log(browser.browserType().name(),mode,'passed');
  }finally{await page.close()}
}

(async()=>{
  const server=live?null:serve(path.resolve(__dirname,'..'));
  if(server)await once(server,'listening');
  const site=live?'https://lucienzhu.github.io/3card-royale/':'http://127.0.0.1:'+server.address().port+'/';
  let browser;
  try{
    browser=await (ios?webkit.launch():chromium.launch({channel:'chrome'}));
    for(const mode of ['native','fallback','override'])await check(browser,site,mode);
  }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
