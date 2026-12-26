'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {once}=require('node:events'),{pathToFileURL}=require('node:url');
const build=require('../scripts/v3-standalone.cjs'),serve=require('../scripts/v3-serve.cjs');
const GK=require('../gamecore.js');
const pages=process.argv.includes('--pages');
const site=pages?path.resolve(__dirname,'..'):process.env.V3_TRANSITION||build(fs.mkdtempSync(path.join(os.tmpdir(),'v3-transition-')),{withClassic:true});
const read=name=>fs.readFileSync(path.join(site,name),'utf8');
for(const file of ['assets/3card-royale-trailer.mp4','assets/trailer-still.jpg']){
  const hash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(site,file))).digest('hex').slice(0,12);
  assert.ok(read('index.html').includes('./'+file+(pages?'?v='+hash:'')+'"'),file);
}
const routes={index:'play',about:'index',brand:'design-system',rules:'rules','design-system':'design-system',arena:'arena',probability:'probability'};
assert.match(read('standalone.js'),/SZ_CLASSIC_ROOT='classic\/'/);
if(!pages)for(const name of ['.git','tests','training','v3','classic/vendor','classic/policies'])assert.ok(!fs.existsSync(path.join(site,name)),name);
for(const page of [...Object.keys(routes),'rl']){
  const html=read('classic/'+page+'.html');
  if(page!=='rl')assert.match(html,/data-root-site src="\.\.\/app\/version-switch\.js/);
  for(const [,file] of html.matchAll(/\b(?:src|href)="([^":?#]+)(?:[?#][^"]*)?"/g)){
    const resource=path.resolve(site,'classic',file);
    assert.ok(resource.startsWith(path.resolve(site)+path.sep)&&fs.existsSync(resource),page+' → '+file);
  }
}
async function main(){
  const browser=await require(process.env.PLAYWRIGHT_MODULE||'playwright').chromium.launch({channel:'chrome',headless:true});
  const server=serve(site);
  try{
    await once(server,'listening');
    const origin='http://127.0.0.1:'+server.address().port+'/';
    const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',reducedMotion:'reduce'});
    page.setDefaultTimeout(6000);
    const errors=[];
    page.on('pageerror',e=>errors.push(page.url()+' '+e.message));
    page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)errors.push(r.url())});
    for(const base of [pathToFileURL(site+path.sep).href,origin]){
      await page.goto(base+'classic/about.html?lang=zh-CN');
      await page.click('.szv a');
      await page.waitForURL(base+'index.html?lang=zh-CN');
      assert.equal(await page.evaluate(()=>window.SZ_CLASSIC_ROOT),'classic/');
      await page.click('a.classic-link');
      await page.waitForURL(base+'classic/about.html?lang=zh-CN');
    }
    await page.goto(origin+'?lang=zh-CN');
    assert.equal(await page.getAttribute('body','data-page'),'home');
    assert.ok(await page.locator('#free').isVisible());
    await page.goto(origin+'about.html?lang=en#learn');
    await page.waitForURL(origin+'rules.html?lang=en#rb-pdf');
    const stamp=pages?read('rules.html').match(/data-pdfs="([a-f0-9]{12})"/)[1]:'';
    assert.equal(await page.locator('#rb-pdf').evaluate(el=>el.href),origin+(pages?'v3/':'')+'rules-print.en.pdf'+(pages?'?v='+stamp:''));
    await page.goto(origin+'?seed=103&first=0&lang=zh-CN');
    await page.waitForURL(origin+'play.html?seed=103&first=0&lang=zh-CN');
    assert.equal(await page.evaluate(()=>BayMatch.game.seed),103);
    const back={index:'about',play:'index',deck:'about','design-system':'design-system',rules:'rules',arena:'arena',probability:'probability',rl:'arena'};
    for(const [file,target] of Object.entries(back)){
      await page.goto(origin+file+'.html?lang=en');
      if(file==='play')await page.click('[data-action=settings]');
      const link=page.locator('a.classic-link');
      assert.equal(await link.count(),1,file);
      assert.equal(await link.evaluate(el=>el.href),origin+'classic/'+target+'.html?lang=en'+(file==='rl'?'#research':''));
    }
    for(const [file,target] of Object.entries(routes)){
      if(file==='index')continue;
      await page.goto(origin+'classic/'+file+'.html?lang=en');
      const url=new URL(await page.locator('.szv a').first().evaluate(el=>el.href));
      assert.equal(url.pathname,'/'+target+'.html');
      assert.equal(url.searchParams.get('lang'),'en');
      assert.equal(url.hash,file==='brand'?'#identity':'');
      assert.equal(await page.locator('.szv img').evaluate(el=>el.src),origin+'petal.svg');
    }
    const g=new GK.Game(103,{first:0});
    await page.evaluate(save=>{
      localStorage.setItem('gk033_compact_play_1.0.0',JSON.stringify(save));
      localStorage.setItem('sz-onboarding-v1','{"seen":true,"enabled":false}');
    },g.save());
    await page.goto(origin+'classic/index.html?lang=zh-CN');
    await page.click('#open-settings');
    await page.click('#settings-modal .szv a[href*="transfer=1"]');
    await page.click('[data-action=confirmImport]');
    await page.waitForURL(origin+'play.html?classic=1&lang=zh-CN');
    assert.deepEqual(await page.evaluate(()=>BayMatch.game.snapshot()),g.snapshot());
    assert.deepEqual(errors,[]);
    console.log('Chrome passed Classic links, language, local files and opt-in save transfer.');
  }finally{server.close();await browser.close()}
}
if(process.argv.includes('--browser'))main().catch(e=>{console.error(e);process.exitCode=1});
else console.log('Transition release dependencies and routes passed.');
