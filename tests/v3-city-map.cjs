'use strict';
// Run with --webkit for iOS or --live against Pages. No requests to navigation providers.
const assert=require('node:assert/strict');
const path=require('node:path'),{once}=require('node:events');
const {chromium,webkit,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const serve=require('../scripts/v3-serve.cjs');
const ios=process.argv.includes('--webkit'),live=process.argv.includes('--live');
const madCover='https://cdn.sanity.io/images/2d8zs6ec/production/e835332eacafa526356a653b72d6c61e85866928-879x881.jpg';
const madAlternate=url=>url.startsWith('https://www.i-mad.com/_next/image?')&&
  new URL(url).searchParams.get('url')===madCover+'?w=2000';
const device=devices[ios?'iPhone 13':'Pixel 7'];
const sizes=[[320,568],[375,667],[430,932],[568,320],[844,390],[768,1024],
  [820,760],[930,820],[1024,768],[1080,540],[1280,720],[1440,900],[1536,864],[390,844]];

async function check(browser,site){
  const page=await browser.newPage({...device,userAgent:device.userAgent+' MicroMessenger/8.0.60'});
  const issues=[];
  page.setDefaultTimeout(live?20000:4800);
  page.on('pageerror',e=>issues.push(e.message));
  const photoRequests=[];
  page.on('request',req=>{
    const url=req.url();
    if(url===madCover||madAlternate(url)||url.includes('/photos/'))photoRequests.push(url);
    if(url.startsWith('http')&&!url.startsWith(site)&&url!==madCover&&!madAlternate(url))issues.push(url);
  });
  page.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())});
  const open=query=>page.goto(site+'deck.html?'+query);
  await open('lang=zh-CN&view=all');
  assert.deepEqual(photoRequests,[]);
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
  assert.equal(new URL(page.url()).searchParams.get('map'),'spade-2');
  await page.tap('.map-photo button');
  await page.waitForSelector('#map-photo-view[open]');
  assert.match(await page.getAttribute('#map-photo-view img','src'),/spade-2\.jpg(?:\?|$)/);
  assert.equal(await page.locator('#map-photo-view figcaption a').count(),2);
  await page.tap('#map-photo-exit');
  assert.ok(await page.isVisible('#city-map'));
  await page.tap('.map-actions button');
  await page.waitForSelector('#viewer[open]');
  assert.match(await page.textContent('#detail-title'),/大疆/);
  await page.tap('#detail-photo button');
  await page.waitForSelector('#map-photo-view[open]');
  assert.match(await page.getAttribute('#map-photo-view img','src'),/spade-2\.jpg/);
  await page.tap('#map-photo-exit');
  await page.tap('#turn-one');
  assert.equal(await page.locator('#detail-photo img').count(),0);
  await page.tap('#turn-one');
  await page.tap('#zoom');
  assert.match(await page.getAttribute('#detail-photo img','src'),/spade-2\.jpg/);
  await page.tap('#zoom');
  await page.tap('#exit');
  await page.waitForSelector('#city-map[open]');
  await page.tap('#map-exit');
  await page.waitForSelector('#city-map',{state:'hidden'});
  assert.equal(new URL(page.url()).searchParams.get('view'),'all');
  await page.tap('.exhibit[data-suit="0"][data-value="5"]');
  await page.tap('#detail-map');
  assert.match(await page.textContent('#map-selection p'),/日出剧场/);
  await page.goBack();
  await page.waitForSelector('#viewer[open]');
  assert.match(await page.textContent('#detail-title'),/深圳湾大桥/);
  await page.goBack();
  await page.waitForSelector('#viewer',{state:'hidden'});
  await open('lang=zh-CN&map=all');
  await page.waitForSelector('#map-base .map-major',{state:'attached'});
  for(const [query,key,title] of [['美人鱼洞','diamond-Q','杨梅坑'],['Poly Theatre','club-Q','深圳保利剧院']]){
    await page.tap('#map-find');
    await page.fill('#place-input',query);
    await page.keyboard.press('Enter');
    assert.equal(await page.textContent('#map-selection h3'),title);
    assert.equal(new URL(page.url()).searchParams.get('map'),key);
    assert.match(await page.textContent('#map-selection p'),key==='diamond-Q'?/杨梅坑.*鹿嘴山庄/:/深圳保利剧院/);
    await page.tap('.map-photo button');
    assert.match(await page.textContent('#map-photo-title'),key==='diamond-Q'?/鹿嘴山庄.*美人鱼洞/:/保利剧院正门/);
    await page.tap('#map-photo-exit');
    await page.tap('#map-all');
  }
  const report=await page.evaluate(async()=>{
    const ids=[...document.querySelectorAll('#map-list button')].map(b=>+b.dataset.place);
    const routes=new Set(),bad=[],images=new Set(),frames=new Set();
    const scenes={
      'spade-3':'腾云中心全景','spade-6':'比亚迪六角大楼俯瞰',
      'heart-3':'欢乐谷正门','heart-5':'深圳墙','heart-J':'甘坑碉楼',
      'diamond-4':'荷塘廊桥','diamond-7':'西涌沙滩','diamond-9':'西湾红树林','diamond-A':'灯塔纪念台地'
    };
    for(const id of ids){
      // Each visit changes history twice. Stay below WebKit's rate limit.
      await new Promise(done=>setTimeout(done,225));
      document.querySelector('[data-place="'+id+'"]').click();
      const active=document.querySelector('#map-pins [aria-current]:not([hidden])');
      const link=document.querySelector('#map-selection a');
      const image=document.querySelector('#map-selection .map-photo img');
      await image.decode();
      const key=new URL(location.href).searchParams.get('map');
      if(key!==['spade','heart','club','diamond'][GK.suit(id)]+'-'+GK.rankLabel(GK.rank(id)))bad.push(id);
      const [source,license]=document.querySelectorAll('#map-selection .map-photo figcaption > a');
      const photo=SZCityPhotos[id];
      const credits=photo.source?source.href===photo.source&&source.textContent===photo.author:key==='diamond-Q'?
        source.href==='https://unsplash.com/photos/zY3FLmjA6Tg'&&license.href==='https://unsplash.com/license':
        source.href.startsWith('https://commons.wikimedia.org/wiki/File:')&&license.href.startsWith('https://creativecommons.org/');
      // Match the deck's 4:3 frame, even for tower portraits and the lake panorama.
      const frame=image.closest('button'),style=getComputedStyle(image);
      // Keep the three skyline portraits in landscape sources with the same framing on every screen.
      if(['spade-J','spade-Q','spade-K'].includes(key)){
        if(image.naturalWidth<image.naturalHeight*4/3)bad.push(id);
        const {zoom=1,origin='50% 50%'}=SZCityPhotos[id];
        const [x,y]=style.transformOrigin.split(' ').map(parseFloat);
        const [ox,oy]=origin.split(' ').map(parseFloat);
        if(Math.abs(image.getBoundingClientRect().width/frame.clientWidth-zoom)>.01||
           Math.abs(x-image.clientWidth*ox/100)>1||Math.abs(y-image.clientHeight*oy/100)>1)bad.push(id);
      }
      frames.add(frame.clientWidth+'x'+frame.clientHeight);
      if(Math.abs(frame.clientWidth-frame.clientHeight*4/3)>2||style.objectFit!=='cover'||
         style.objectPosition!==(photo.position||'50% 50%'))bad.push(id);
      if((photo.src?image.src!==photo.src:!image.src.includes('/photos/'+key+'.'))||!image.naturalWidth||!credits||
         !image.getClientRects().length||image.closest('details')||
         (scenes[key]&&!image.alt.includes(scenes[key])))bad.push(id);
      if(key==='diamond-7'&&license.href!=='https://creativecommons.org/publicdomain/mark/1.0/')bad.push(id);
      images.add(image.src);
      const url=new URL(link.href),p=SZCityPlaces[id],to=url.searchParams.get('to');
      routes.add(to);
      if(!active?.matches('.pin-card')||active.title!==SZLandmarks[id].zh||
        +document.querySelector('.map-print .pc').dataset.face!==id||
        !document.querySelector('#map-selection p').textContent.includes(p.zh)||
        link.textContent!=='高德地图'||link.target!=='_self'||
        url.origin+url.pathname!=='https://uri.amap.com/navigation'||url.searchParams.get('callnative')!=='0'||
        to!==[...p.to,p.zh].join(',')||p.to[0]<113.76||p.to[0]>114.65||p.to[1]<22.43||p.to[1]>22.8)bad.push(id);
      document.getElementById('map-all').click();
    }
    return [ids.length,routes.size,images.size,frames.size,bad];
  });
  assert.deepEqual(report,[52,52,52,1,[]]);
  await open('lang=zh-CN&card=diamond-5');
  await page.tap('#detail-photo button');
  const full=page.locator('#map-photo-view img');
  await full.waitFor();
  assert.ok(await full.evaluate(async img=>{
    await img.decode();
    const style=getComputedStyle(img);
    return img.naturalWidth/img.naturalHeight>3&&style.objectFit==='contain'&&style.transform==='none'&&
      Math.abs(img.clientHeight-img.clientWidth*img.naturalHeight/img.naturalWidth)<2;
  }),'Fairy Lake should expand to its complete panorama');
  await page.tap('#map-photo-exit');
  await open('lang=zh-CN&map=spade-6');
  const aerial=['https://www.bilibili.com/video/BV1by4y1r7j7/?t=131','https://www.youtube.com/watch?v=dfyyf9oPeBA&t=131s'];
  await page.waitForSelector('.map-aerial');
  assert.deepEqual(await page.locator('.map-aerial a').evaluateAll(links=>links.map(a=>a.href)),aerial);
  await page.tap('.map-photo>button');
  await page.waitForSelector('#map-photo-view img');
  assert.match(await page.getAttribute('#map-photo-view img','src'),/spade-6\.jpg(?:\?|$)/);
  assert.match(await page.textContent('#map-photo-view figcaption'),/BYD UK Media/);
  assert.deepEqual(await page.locator('#map-photo-view .map-aerial a').evaluateAll(links=>links.map(a=>a.href)),aerial);
  await page.tap('#map-photo-exit');
  for(const lang of ['en','ja','es','ko']){
    await page.setViewportSize({width:320,height:568});
    await open('lang='+lang+'&map=club-8');
    const directions=page.locator('#map-selection .map-actions a');
    const destination=new URL(await directions.getAttribute('href'));
    assert.equal(await directions.getAttribute('target'),'_self');
    if(lang==='en'){
      assert.equal(await directions.textContent(),'Google Maps');
      assert.equal(destination.origin+destination.pathname,'https://www.google.com/maps/dir/');
      assert.equal(destination.searchParams.get('api'),'1');
      assert.equal(destination.searchParams.get('destination'),'22.770793,113.943868');
    }else{
      assert.equal(destination.origin,'https://uri.amap.com');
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
  // A failure used to silently swap in a street view. Never accept a different angle.
  await page.addInitScript(()=>Object.defineProperty(navigator,'onLine',{value:false}));
  await open('lang=zh-CN&card=spade-6');
  const byd=page.locator('#detail-photo img');
  assert.match(await byd.getAttribute('src'),/spade-6\.jpg(?:\?|$)/);
  assert.deepEqual(await byd.evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight]}),[600,399]);
  assert.match(await page.textContent('#detail-photo figcaption'),/六角大楼俯瞰.*BYD UK Media/);
  await page.route(madCover,route=>route.abort());
  await page.route('https://www.i-mad.com/_next/image**',route=>route.abort());
  await open('lang=zh-CN&card=spade-3');
  const link=page.locator('#detail-photo .map-photo > a');
  assert.match(await link.getAttribute('href'),/^https:\/\/www\.i-mad\.com\/articles\//);
  assert.equal(photoRequests.at(-2),madCover);
  assert.ok(madAlternate(photoRequests.at(-1)));
  assert.equal(await page.locator('#detail-photo img').count(),0);
  await page.close();
  const normal=await browser.newPage(device);
  await normal.goto(site+'deck.html?map=club-7&lang=zh-CN');
  const route=new URL(await normal.getAttribute('#map-selection a','href'));
  assert.equal(route.searchParams.get('callnative'),'1');
  assert.match(route.searchParams.get('to'),/P7/);
  // The observatory shuttles leave from P7, not the map pin on the headland.
  await normal.goto(site+'deck.html?map=club-7&lang=en');
  const google=normal.locator('#map-selection .map-actions a');
  assert.equal(await google.getAttribute('target'),'_blank');
  const googleRoute=new URL(await google.getAttribute('href'));
  assert.equal(googleRoute.origin,'https://www.google.com');
  assert.equal(googleRoute.searchParams.get('destination'),route.searchParams.get('to').split(',').slice(0,2).reverse().join(','));
  await normal.goto(site+'deck.html?lang=zh-CN&view=all&card=spade-A');
  const cards=await normal.evaluate(async()=>{
    const ids=new Set(),bad=[],frames=new Set();
    for(let i=0;i<52;i++){
      const id=+document.querySelector('#detail-card [data-face]').dataset.face;
      const art=SZLandmarks[id],key=new URL(location.href).searchParams.get('card');
      const image=document.querySelector('#detail-photo img');
      await image.decode();
      ids.add(id);
      const frame=image.closest('button');
      frames.add(frame.clientWidth+'x'+frame.clientHeight);
      if(Math.abs(frame.clientWidth-frame.clientHeight*4/3)>2||getComputedStyle(image).objectFit!=='cover'||
         (key==='diamond-5'&&getComputedStyle(image).objectPosition!=='34% 50%'))bad.push(key);
      if(!document.querySelector('#detail-title').textContent.includes(art.zh)||
          document.querySelector('#detail-note').textContent!==art.note||
          (key==='spade-3'?image.src!==SZCityPhotos[id].src:!image.src.includes('/photos/'+key+'.'))||
          document.querySelector('#viewer').scrollWidth>innerWidth+1)bad.push(key);
      document.getElementById('next').click();
      await new Promise(requestAnimationFrame);
    }
    return [ids.size,frames.size,bad,new URL(location.href).searchParams.get('card')];
  });
  assert.deepEqual(cards,[52,1,[],'spade-A']);
  await normal.close();
  assert.deepEqual(issues,[]);
  console.log(browser.browserType().name(),'52 pins, destinations, 4:3 crops, full-size view, photos and captions, offline fallback, credits, scene search, gestures, history, 14 layouts and five languages passed.');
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
