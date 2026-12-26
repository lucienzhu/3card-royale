'use strict';
const checkSelection=require('./v3-selection.cjs');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{once}=require('node:events');
const build=require('../scripts/v3-standalone.cjs'),serve=require('../scripts/v3-serve.cjs');
const GK=require('../gamecore.js');
const standalone=process.env.V3_DIST || build(fs.mkdtempSync(path.join(os.tmpdir(),'v3-standalone-')));
const local=pathToFileURL(standalone+path.sep).href;
const root=pathToFileURL(path.resolve(__dirname,'../classic')+path.sep).href;
const source=filename=>fs.readFileSync(path.join(standalone,filename),'utf8');
// Tabs and link previews can render SVGs in their own system theme.
for(const mark of ['favicon','petal','app-icon','signature-light','signature-dark','signature-en-light','signature-en-dark']){
  const svg=source(mark+'.svg');
  assert.match(svg,/<path class="petals" fill="#C5416B"/,mark);
  assert.doesNotMatch(svg,/prefers-color-scheme|#E38BA6/i,mark);
}
assert.match(source('favicon.svg'),/<path fill="#F2CD5D"/);
assert.throws(()=>build(standalone),/non-empty/);
for(const file of ['index','play','rules','deck','design-system','arena','probability','rl','atlas','proof']){
  const html=source(file+'.html');
  assert.match(html,/<link rel="icon" href="favicon\.svg"/,file);
  assert.ok(html.includes('src="standalone.js"'),file);
  assert.doesNotMatch(html,/\.\.\//);
  for(const m of html.matchAll(/(?:src|href)="([^":?#]+)(?:[?#][^"]*)?"/g))
    assert.ok(fs.existsSync(path.join(standalone,m[1])),m[1]);
}
for(const file of ['v2','v3','app/table.js','.git'])assert.ok(!fs.existsSync(path.join(standalone,file)));
if(!process.argv.includes('--browser')){console.log('Standalone dependencies and entry points passed.');process.exit(0)}
async function main(){
  const browser=await require(process.env.PLAYWRIGHT_MODULE||'playwright').chromium.launch({channel:'chrome',headless:true});
  const server=serve(standalone);
  try{
    await once(server,'listening');
    const http='http://127.0.0.1:'+server.address().port+'/';
    const film=http+'assets/3card-royale-trailer.mp4';
    const size=fs.statSync(path.join(standalone,'assets/3card-royale-trailer.mp4')).size;
    const head=await fetch(film,{method:'HEAD'});
    assert.equal(head.headers.get('content-type'),'video/mp4');
    assert.equal(head.headers.get('accept-ranges'),'bytes');
    for(const [range,start,end] of [['0-1',0,1],['-16',size-16,size-1],[size-8+'-',size-8,size-1]]){
      const r=await fetch(film,{headers:{Range:'bytes='+range}});
      assert.equal(r.status,206);
      assert.equal(r.headers.get('content-range'),'bytes '+start+'-'+end+'/'+size);
      assert.equal((await r.arrayBuffer()).byteLength,end-start+1);
    }
    assert.equal((await fetch(film,{headers:{Range:'bytes='+size+'-'}})).status,416);
    const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(page.url()+' '+e.message));
    page.setDefaultTimeout(6000);
    const click=selector=>page.locator(selector).first().click();
    const act=name=>click('[data-action="'+name+'"]');
    const snap=async name=>{
      if(process.env.V3_SHOTS)await page.screenshot({path:path.join(process.env.V3_SHOTS,name+'.png')});
    };
    await page.goto(root+'about.html?lang=zh-CN');
    assert.match(await page.getAttribute('.szv a','href'),/^\.\.\/index.html/);
    await snap('classic');
    await click('.szv-close');await page.reload();
    assert.equal(await page.locator('.szv').count(),0);
    await page.goto(root+'index.html?lang=zh-CN');
    if(await page.locator('dialog[open]').count())await page.keyboard.press('Escape');
    await click('#open-settings');
    assert.match(await page.getAttribute('#settings-modal .szv a','href'),/^\.\.\/play.html/);
    await snap('classic-settings');
    // Serve the actual coexisting sites to a fresh same-origin browser profile.
    // No extra listener, user browser state or network access is needed.
    const combined=await browser.newPage({viewport:{width:360,height:780},locale:'zh-CN',reducedMotion:'reduce'});
    combined.setDefaultTimeout(6000);
    combined.on('pageerror',e=>errors.push(e.message));
    await combined.route('http://classic.test/**',r=>{
      const file=path.resolve(__dirname,'..','.'+decodeURIComponent(new URL(r.request().url()).pathname));
      if(file.startsWith(path.resolve(__dirname,'..')+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({path:file});
      return r.fulfill({status:404});
    });
    const fromV1=new GK.Game(103,{first:0});fromV1.aiStep();fromV1.aiStep();
    while(fromV1.currentActor()!==0){
      if(fromV1.phase==='resolved')fromV1.advance();else fromV1.aiStep();
    }
    await combined.addInitScript(save=>{
      if(location.pathname!=='/classic/index.html')return;
      localStorage.setItem('gk033_compact_play_1.0.0',JSON.stringify(save));
      localStorage.setItem('sz-onboarding-v1','{"seen":true,"enabled":false}');
      localStorage.setItem('sz-player-name-v1','深圳湾');
      localStorage.setItem('sz-card-motion','off');
    },fromV1.save());
    await combined.goto('http://classic.test/classic/index.html?lang=zh-CN');
    await combined.click('#open-settings');
    await combined.click('#settings-modal .szv a[href*="transfer=1"]');
    await combined.click('[data-action="confirmImport"]');
    await combined.waitForURL('http://classic.test/play.html?classic=1&lang=zh-CN');
    assert.deepEqual(await combined.evaluate(()=>BayMatch.game.snapshot()),fromV1.snapshot());
    assert.equal(await combined.evaluate(()=>V3.store.get('name')),'深圳湾');
    assert.equal(await combined.evaluate(()=>V3Appearance.motion.mode),'off');
    await combined.close();
    let requested=false;
    page.on('request',r=>{if(r.url()===film)requested=true});
    await page.goto(http+'?lang=en');
    const trigger=page.locator('.hero-foot + #watch-trailer');
    assert.equal(await trigger.locator('b').textContent(),'Watch trailer');
    assert.equal(await page.locator('#watch-trailer + #lesson').count(),1);
    assert.equal(requested,false);
    await trigger.press('Enter');
    await page.waitForFunction(()=>document.querySelector('#trailer[open] video')?.currentTime>0);
    assert.equal(requested,true);
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.querySelector('#trailer video').src&&document.activeElement.id==='watch-trailer');
    await trigger.click();
    await page.locator('#trailer button').click();
    await page.waitForFunction(()=>!document.querySelector('#trailer').open&&document.querySelector('#trailer video').paused);
    await page.route(film,r=>r.abort());
    await trigger.click();
    await page.locator('#trailer .film-error a').waitFor();
    assert.equal(await page.locator('#trailer .film-error a').evaluate(a=>a.href),film);
    await page.keyboard.press('Escape');
    await page.unroute(film);
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())});
    page.on('request',r=>{
      const u=r.url();
      if(u.startsWith('http')&&!u.startsWith(http)||u.startsWith('file:')&&!u.startsWith(local))errors.push(u);
    });
    for(const [n,base] of [local,http].entries()){
      for(const file of ['index','play','deck','rules','design-system','arena','rl','probability','proof','atlas']){
        await page.goto(base+file+'.html?lang=zh-CN'+(file==='play'?'&seed=103&first=0':''));
        await page.evaluate(()=>document.fonts.ready);
        assert.equal(await page.evaluate(()=>window.SZ_STANDALONE),true);
        assert.equal(await page.locator('.versions, a[href^="../"]').count(),0);
        if(file!=='atlas'&&file!=='proof')assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file);
        const links=await page.locator('a[href],img[src],link[href]').evaluateAll(nodes=>nodes.map(n=>n.href||n.src).filter(u=>typeof u==='string'));
        for(const url of links)if(url.startsWith(base)){
          const name=decodeURIComponent(url.slice(base.length).split(/[?#]/)[0]);
          assert.ok(fs.existsSync(path.join(standalone,name)),file+' → '+name);
        }
        if(n===1&&['index','play','arena'].includes(file))await snap('rc-'+file);
      }
    }
    await page.goto(http+'about.html?lang=en');
    await page.waitForURL('**/index.html?lang=en');
    await page.goto(http+'brand.html?lang=zh-CN');
    await page.waitForURL('**/design-system.html?lang=zh-CN#identity');
    await page.goto(http+'index.html?seed=0&first=1&lang=zh-CN');
    await page.waitForURL('**/play.html?seed=0&first=1&lang=zh-CN');
    assert.equal(await page.evaluate(()=>BayMatch.game.seed),0);
    await page.goto(http+'play.html?policy=code-table-v1&lang=zh-CN');
    await act('rules');
    await click('#sheet a[href^="rules.html"]');
    await page.waitForURL('**/rules.html?**');
    await page.goto(await page.locator('.navlinks a[href^="play.html"]').evaluate(a=>a.href));
    assert.equal(await page.evaluate(()=>V3.query.get('policy')),'code-table-v1');
    await act('settings');await page.selectOption('[data-pref=ai]','standard');
    assert.equal(await page.evaluate(()=>V3.query.has('policy')),false);
    await page.fill('#player-name','小朱 <b>');await page.locator('#player-name').blur();
    assert.equal(await page.locator('#you .identity b').first().textContent(),'小朱 <b>');
    assert.equal(await page.inputValue('[data-pref=motion]'),'on');
    assert.equal(await page.evaluate(()=>V3Appearance.motion.matches),false);
    await page.selectOption('[data-pref=motion]','off');
    assert.equal(await page.evaluate(()=>V3Appearance.motion.matches),true);
    await click('#circuit');
    assert.equal(await page.locator('#circuit-layer').count(),1);
    await click('#circuit');
    assert.equal(await page.locator('#circuit-layer').count(),0);
    const snapshot=await page.evaluate(()=>BayMatch.game.snapshot());
    await act('records');await act('sample');await act('next');
    assert.equal(await page.inputValue('#seek'),'1');
    await checkSelection(page,'.picker [data-alt]>.pc');
    await page.locator('.picker [aria-pressed=true]').first().click();
    await checkSelection(page,'.picker [data-alt]>.pc');
    assert.deepEqual(await page.evaluate(()=>BayMatch.game.snapshot()),snapshot);
    const classic=new GK.Game(18,{first:0});
    for(let i=0;i<12||classic.currentActor()!==0;i++){
      if(classic.phase==='game_over')classic.nextGame();
      else if(classic.phase==='resolved')classic.advance();
      else classic.aiStep();
    }
    await page.evaluate(save=>localStorage.setItem('gk033_compact_play_1.0.0',JSON.stringify(save)),classic.save());
    await page.goto(http+'play.html?lang=zh-CN&transfer=1');
    const v3save=await page.evaluate(()=>localStorage.getItem('sz3.match'));
    await act('confirmImport');await page.waitForURL('**/play.html?classic=1&lang=zh-CN');
    assert.deepEqual(await page.evaluate(()=>BayMatch.game.snapshot()),classic.snapshot());
    assert.equal(await page.evaluate(()=>localStorage.getItem('sz3.match')),v3save);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('gk033_compact_play_1.0.0'))),classic.save());
    await act('settings');await snap('rc-settings');await act('records');await snap('rc-records');
    const upload=data=>page.locator('#record-file').setInputFiles({name:'record.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await upload({save:{version:'0.3.9'}});await page.locator('.records [role=alert]').waitFor();
    await upload({save:classic.save()});await page.locator('[data-action=confirmImport]').waitFor();
    await act('records');
    const [download]=await Promise.all([page.waitForEvent('download'),act('exportLog')]);
    const log=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
    assert.equal(log.plays.length,classic.events.filter(e=>e.kind==='defend').length);
    const [privateFile]=await Promise.all([page.waitForEvent('download'),act('backup')]);
    const copy=JSON.parse(fs.readFileSync(await privateFile.path(),'utf8'));
    assert.equal(copy.save.seed,classic.seed);
    await upload(copy);await page.locator('[data-action=confirmImport]').waitFor();
    await click('#close');await act('log');await click('#body [data-review]');
    await act('autoplay');
    await page.waitForFunction(()=>document.querySelector('#seek')?.value==='1');
    await snap('rc-review');
    await click('#close');
    await act('settings');await act('records');await page.fill('#deal-seed','4294967295');
    await page.selectOption('#first-player','0');await click('#custom-deal button');
    await page.waitForURL('**/play.html?seed=4294967295&first=0&lang=zh-CN');
    assert.deepEqual(await page.evaluate(()=>[BayMatch.game.seed,BayMatch.first]),[4294967295,0]);
    assert.deepEqual(errors,[]);
    console.log('V1 prompt, file and loopback routes, Classic records, public export, playback and custom deals passed.');
  }finally{server.close();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
