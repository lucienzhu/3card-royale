'use strict';
// Run with --webkit for iOS or --live against Pages. No requests to Amap.
const assert=require('node:assert/strict');
const path=require('node:path'),{once}=require('node:events');
const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const serve=require('../scripts/v3-serve.cjs');
const ios=process.argv.includes('--webkit'),live=process.argv.includes('--live');
const device=devices[ios?'iPhone 13':'Pixel 7'];
const sizes=[[320,568],[375,667],[430,932],[568,320],[844,390],[768,1024],
  [820,760],[930,820],[1024,768],[1080,540],[1280,720],[1440,900],[1536,864],[390,844]];

async function check(browser,site){
  const page=await browser.newPage({...device,userAgent:device.userAgent+' MicroMessenger/8.0.60'});
  const issues=[];
  page.setDefaultTimeout(live?20000:4800);
  page.on('pageerror',e=>issues.push(e.message));
  page.on('request',req=>{if(req.url().startsWith('http')&&!req.url().startsWith(site))issues.push(req.url())});
  page.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())});
  const open=query=>page.goto(site+'deck.html?'+query);
  await open('lang=zh-CN&view=all');
  assert.equal(await page.evaluate(()=>typeof window.SZCityGeometry),'undefined');
  await page.tap('#open-map');
  await page.waitForSelector('#city-map[open]');
  await page.waitForSelector('#map-base .map-sea',{state:'attached'});
  assert.equal(await page.locator('#map-base path').count(),6);
  assert.equal(await page.locator('.map-photo img').count(),0);
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    // WebKit can update viewport dimensions before ResizeObserver has
    // reprojected the pins. Wait for the actual SVG before measuring groups.
    await page.waitForFunction(w=>{
      const vp=document.getElementById('map-viewport');
      const box=document.getElementById('map-base').viewBox.baseVal;
      return document.documentElement.clientWidth===w&&
        Math.abs(box.width/box.height-vp.clientWidth/vp.clientHeight)<.0001;
    },width);
    const stats=await page.evaluate(()=>{
      const pins=[...document.querySelectorAll('#map-pins button:not([hidden])')];
      return {
        count:pins.reduce((n,b)=>n+(b.matches('.pin-group')?+b.innerText:1),0),
        blocked:pins.filter(b=>{
          const r=b.getBoundingClientRect();
          return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }).map(b=>b.title),
        overflow:[...document.querySelectorAll('#city-map,.map-header,.map-panel')].some(n=>n.scrollWidth>n.clientWidth+1)
      };
    });
    assert.deepEqual(stats,{count:52,blocked:[],overflow:false},width+' × '+height+' '+JSON.stringify(stats));
  }
  const group=page.locator('.pin-group:visible').first(),count=+await group.textContent();
  await group.tap();
  assert.equal(await page.locator('#map-list button').count(),count);
  await page.tap('#map-fit');
  assert.equal(await page.locator('#map-list button').count(),52);
  const box=()=>page.getAttribute('#map-base','viewBox');
  const before=await box();
  await page.tap('#map-in');
  assert.notEqual(await box(),before);
  const after=await box();
  const frame=await page.locator('#map-viewport').boundingBox();
  await page.mouse.move(frame.x+45,frame.y+50);
  await page.mouse.down();
  await page.mouse.move(frame.x+110,frame.y+95,{steps:6});
  await page.mouse.up();
  assert.notEqual(await box(),after);
  await page.tap('#map-fit');
  await page.locator('.pin-card:visible').first().tap();
  await page.waitForSelector('#map-selection a');
  await page.tap('#map-find');
  await page.fill('#place-input','大疆');
  await page.keyboard.press('Enter');
  assert.equal(await page.textContent('#map-selection h3'),'大疆天空之城');
  assert.equal(new URL(page.url()).searchParams.get('map'),'spade-J');
  await page.tap('.map-photo button');
  await page.waitForSelector('#map-photo-view[open]');
  assert.match(await page.getAttribute('#map-photo-view img','src'),/spade-J\.jpg(?:\?|$)/);
  assert.equal(await page.locator('#map-photo-view figcaption a').count(),2);
  await page.tap('#map-photo-exit');
  assert.ok(await page.isVisible('#city-map'));
  await page.tap('.map-actions button');
  await page.waitForSelector('#viewer[open]');
  assert.match(await page.textContent('#detail-title'),/大疆/);
  await page.tap('#exit');
  await page.waitForSelector('#city-map[open]');
  await page.tap('#map-exit');
  await page.waitForSelector('#city-map',{state:'hidden'});
  assert.equal(new URL(page.url()).searchParams.get('view'),'all');
  await page.tap('.exhibit[data-suit="0"][data-value="6"]');
  await page.tap('#detail-map');
  assert.match(await page.textContent('#map-selection p'),/日出剧场/);
  await page.goBack();
  await page.waitForSelector('#viewer[open]');
  assert.match(await page.textContent('#detail-title'),/深圳湾大桥/);
  await page.goBack();
  await page.waitForSelector('#viewer',{state:'hidden'});
  await open('lang=zh-CN&map=all');
  await page.waitForSelector('#map-base .map-major',{state:'attached'});
  for(const [query,key,title] of [['美人鱼洞','diamond-J','杨梅坑'],['Poly Theatre','club-10','深圳保利剧院']]){
    await page.tap('#map-find');
    await page.fill('#place-input',query);
    await page.keyboard.press('Enter');
    assert.equal(await page.textContent('#map-selection h3'),title);
    assert.equal(new URL(page.url()).searchParams.get('map'),key);
    assert.match(await page.textContent('#map-selection p'),key==='diamond-J'?/杨梅坑.*鹿嘴山庄/:/深圳保利剧院/);
    await page.tap('.map-photo button');
    assert.match(await page.textContent('#map-photo-title'),key==='diamond-J'?/鹿嘴山庄.*美人鱼洞/:/保利剧院正门/);
    await page.tap('#map-photo-exit');
    await page.tap('#map-all');
  }
  const report=await page.evaluate(async()=>{
    const ids=[...document.querySelectorAll('#map-list button')].map(b=>+b.dataset.place);
    const routes=new Set(),bad=[],images=new Set();
    const scenes={3:'比亚迪坪山总部正门',5:'企鹅岛',41:'荷塘廊桥',15:'甘坑碉楼',21:'深圳墙',22:'欢乐谷正门',45:'西湾红树林',49:'西涌沙滩',51:'灯塔纪念台地'};
    for(const id of ids){
      // Each visit changes history twice. Stay below WebKit's rate limit.
      await new Promise(done=>setTimeout(done,225));
      document.querySelector('[data-place="'+id+'"]').click();
      const active=document.querySelector('#map-pins [aria-current]:not([hidden])');
      const link=document.querySelector('#map-selection a');
      const image=document.querySelector('.map-photo img');
      await image.decode();
      const key=new URL(location.href).searchParams.get('map');
      const [source,license]=document.querySelectorAll('.map-photo figcaption > a');
      const credits=id===48?
        source.href==='https://unsplash.com/photos/zY3FLmjA6Tg'&&license.href==='https://unsplash.com/license':
        source.href.startsWith('https://commons.wikimedia.org/wiki/File:')&&license.href.startsWith('https://creativecommons.org/');
      // Check actual frame dimensions as well as the fit policy. An incorrect
      // ratio can hide a tower crown or leave blank strips next to the photo.
      if(Math.abs(image.clientWidth-image.clientHeight*image.naturalWidth/image.naturalHeight)>2||
         getComputedStyle(image).objectFit!=='contain')bad.push(id);
      if(!image.src.includes('/photos/'+key+'.')||!image.naturalWidth||!credits||
         !image.getClientRects().length||image.closest('details')||
         (scenes[id]&&!image.alt.includes(scenes[id])))bad.push(id);
      if(id===49&&license.href!=='https://creativecommons.org/publicdomain/mark/1.0/')bad.push(id);
      images.add(image.src);
      const url=new URL(link.href),p=SZCityPlaces[id],to=url.searchParams.get('to');
      routes.add(to);
      if(!active?.matches('.pin-card')||active.title!==SZLandmarks[id].zh||
        +document.querySelector('.map-print .pc').dataset.face!==id||
        !document.querySelector('#map-selection p').textContent.includes(p.zh)||
        url.origin+url.pathname!=='https://uri.amap.com/navigation'||url.searchParams.get('callnative')!=='0'||
        to!==[...p.to,p.zh].join(',')||p.to[0]<113.76||p.to[0]>114.65||p.to[1]<22.43||p.to[1]>22.8)bad.push(id);
      document.getElementById('map-all').click();
    }
    return [ids.length,routes.size,images.size,bad];
  });
  assert.deepEqual(report,[52,52,52,[]]);
  await open('lang=zh-CN&map=spade-5');
  const aerial=['https://www.bilibili.com/video/BV1by4y1r7j7/?t=131','https://www.youtube.com/watch?v=dfyyf9oPeBA&t=131s'];
  await page.waitForSelector('.map-aerial');
  assert.deepEqual(await page.locator('.map-aerial a').evaluateAll(links=>links.map(a=>a.href)),aerial);
  await page.tap('.map-photo>button');
  await page.waitForSelector('#map-photo-view img');
  assert.deepEqual(await page.locator('#map-photo-view .map-aerial a').evaluateAll(links=>links.map(a=>a.href)),aerial);
  await page.tap('#map-photo-exit');
  for(const lang of ['en','ja','es','ko']){
    await page.setViewportSize({width:320,height:568});
    await open('lang='+lang+'&map=club-Q');
    if(lang!=='en'){
      const missing=await page.evaluate(locale=>SZCityPhotos.filter(p=>p.caption&&
        V3I18n.translate(locale,p.caption[1])===p.caption[1]).map(p=>p.title),lang);
      assert.deepEqual(missing,[],lang+' photo captions');
    }
    await page.evaluate(()=>{V3.store.set('theme','dark');V3.refresh()});
    const overflow=await page.evaluate(()=>[...document.querySelectorAll('#city-map,.map-header,.map-panel,.map-actions,.map-actions a')]
      .filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>n.className));
    assert.deepEqual(overflow,[],lang+': '+overflow);
    await page.tap('#map-exit');
    assert.equal(new URL(page.url()).searchParams.has('map'),false);
  }
  await page.close();
  const normal=await browser.newPage(device);
  await normal.goto(site+'deck.html?map=club-J&lang=zh-CN');
  const route=new URL(await normal.getAttribute('#map-selection a','href'));
  assert.equal(route.searchParams.get('callnative'),'1');
  assert.match(route.searchParams.get('to'),/P7/);
  await normal.close();
  assert.deepEqual(issues,[]);
  console.log(browser.browserType().name(),'52 pins, destinations and local photos, credits, scene search, gestures, history, 14 layouts and five languages passed.');
}
(async()=>{
  const server=live?null:serve(path.resolve(__dirname,'..'));
  if(server)await once(server,'listening');
  const site=live?'https://lucienzhu.github.io/3card-royale/':'http://127.0.0.1:'+server.address().port+'/';
  let browser;
  try{
    browser=await (ios?webkit.launch():chromium.launch({channel:'chrome'}));
    await check(browser,site);
  }finally{await browser?.close();server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
