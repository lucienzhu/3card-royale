'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=file=>new URL(file,pathToFileURL(path.resolve(process.env.V3_DIST||path.join(__dirname,'../v3'),'index.html'))).href;
const locales=[
  ['zh-CN','开始对局','进攻','设置','玩法规则'],
  ['en','Play now','Attack','Settings','How to play'],
  ['ja','対戦する','攻撃','設定','遊び方'],
  ['ko','대결 시작','공격','설정','게임 방법'],
  ['es','Jugar','Atacar','Ajustes','Cómo jugar']
];
async function main(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
    page.setDefaultTimeout(4500);
    const errors=[];
    page.on('pageerror',err=>errors.push([page.url(),err.message]));
    async function checkLayout(file,lang){
      await page.evaluate(()=>document.fonts.ready);
      for(const [width,height] of [[320,568],[390,844],[1280,840]]){
        await page.setViewportSize({width,height});
        const result=await page.evaluate(async()=>{
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          return [...document.querySelectorAll('html,.nav-in,.bar,.dock,.section-heading,.page-actions,.segment,.btn,.trial-hand,.hero-foot a,.coast,.foot-in nav')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth-el.clientWidth,el.textContent.trim().slice(0,40)]);
        });
        if(result.length)errors.push([file,lang,width,result]);
      }
      await page.setViewportSize({width:390,height:844});
    }
    for(const [lang,start,attack,settings,rules] of locales){
      await page.goto(url('index.html?lang='+lang));
      assert.equal(await page.getAttribute('html','lang'),lang);
      assert.equal(await page.locator('#nav .tools > .lang option').count(),5);
      assert.equal(await page.locator('#nav .tools > .lang select').inputValue(),lang);
      assert.equal((await page.locator('#free').textContent()).trim(),start);
      for(const file of ['arena','probability','rl'])assert.equal(await page.locator('#foot a[href^="'+file+'.html"]').getAttribute('href'),file+'.html?lang='+lang);
      await checkLayout('home',lang);
      await page.goto(url('rules.html'));
      assert.equal(await page.getAttribute('html','lang'),lang);
      assert.equal(await page.locator('#rb-title').textContent(),rules);
      assert.equal(await page.getAttribute('#rb-pdf','href'),'rules-print.'+lang+'.pdf');
      assert.equal(await page.getAttribute('#rb-pdf','hreflang'),lang);
      assert.ok(await page.locator('#rb-chapters details').count()>3);
      assert.equal(await page.locator('#rb-chapters .rb-example').count(),8);
      await checkLayout('rules',lang);
      for(const file of ['deck','design-system']){
        await page.goto(url(file+'.html?lang='+lang));
        const atlas=file==='deck'?'#atlas':'#ds-atlas';
        assert.equal(await page.getAttribute(atlas,'href'),'atlas.'+lang+'.pdf');
        assert.equal(await page.getAttribute(atlas,'hreflang'),lang);
        if(file==='design-system'){
          assert.equal(await page.getAttribute('#ds-proof','href'),'card-proof.'+lang+'.pdf');
          assert.equal(await page.getAttribute('#ds-proof','hreflang'),lang);
        }
        await checkLayout(file,lang);
      }
      await page.goto(url('play.html?seed=103&first=0&lang='+lang));
      assert.equal((await page.locator('[data-action=play]').textContent()).trim().split(' · ')[0],attack);
      await checkLayout('play',lang);
      await page.click('[data-action=settings]');
      assert.equal(await page.locator('#heading').textContent(),settings);
      assert.equal(await page.locator('#sheet [data-lang] option').count(),5);
      assert.equal(await page.locator('#sheet [data-lang]').inputValue(),lang);
      await page.click('#close');
      await page.click('[data-action=rules]');
      await page.click('#sheet a[href^="rules.html"]');await page.waitForSelector('#rb-play');
      assert.equal(await page.getAttribute('html','lang'),lang);
      await page.click('#rb-play');await page.waitForSelector('.rack .pick');
      assert.equal(await page.evaluate(()=>BayMatch.game.seed),103);
      assert.equal(await page.getAttribute('html','lang'),lang);
    }
    const snapshot=await page.evaluate(()=>BayMatch.game.snapshot());
    await page.click('[data-action=settings]');
    await page.selectOption('#sheet [data-lang]','ja');
    await page.waitForSelector('html[lang="ja"] .rack .pick');
    assert.deepEqual(await page.evaluate(()=>BayMatch.game.snapshot()),snapshot);
    await page.goto(url('deck.html?from=table&classic=1&lang=ko-KR'));
    assert.equal(await page.getAttribute('html','lang'),'ko');
    assert.equal(new URL(await page.evaluate(()=>V3.tableLink()),page.url()).searchParams.get('classic'),'1');
    await page.evaluate(()=>{localStorage.removeItem('sz3.lang');localStorage.setItem('gk_ui_language','es')});
    await page.goto(url('index.html'));
    assert.equal(await page.getAttribute('html','lang'),'es');
    if(errors.length)console.error(JSON.stringify(errors));
    assert.deepEqual(errors,[]);
    console.log('Five locales, Classic fallback, rules and PDFs, table language switch and responsive layouts passed.');
  }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1});
