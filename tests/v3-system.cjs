// Follow real V3 links and compare rendered components, including file://.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const checkSelection=require('./v3-selection.cjs');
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
    const mark=p.locator(page==='play'?'#home .wordmark':'#nav .brand .wordmark');
    assert.equal(await mark.getAttribute('src'),'../assets/wordmark-'+(language==='en'?'en':'zh')+'.svg');
    assert.equal(await mark.getAttribute('alt'),language==='en'?'3Card Royale':'深圳花牌');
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
          const issues=[...document.querySelectorAll('.section-heading,.page-actions,.nav-in,.bar,.dock,.segment,.deck-suit,.page-heading,.field,.btn,.trial-hand,.hero-foot a,.coast,.foot-in nav')]
            .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.className);
          if(document.body.dataset.page==='play'&&!document.querySelector('#info .full-round').offsetWidth){
            const rect=selector=>document.querySelector(selector).getBoundingClientRect();
            const home=rect('#home'),wild=rect('#info button'),tools=rect('#tools');
            if(!rect('#home .wordmark').width||home.right>wild.left||wild.right>tools.left)issues.push('table header');
            if(wild.width<44||wild.height<Math.min(44,rect('.bar').height))issues.push('wild tap area');
            if(getComputedStyle(document.querySelector('#info .wild-level')).backgroundColor!=='rgba(0, 0, 0, 0)')issues.push('wild background');
          }
          return [document.documentElement.lang,document.documentElement.dataset.theme,
            document.documentElement.scrollWidth,style.backgroundColor,issues];
        },theme);
        assert.deepEqual(result,[language,theme,width,theme==='dark'?'rgb(17, 21, 20)':'rgb(247, 247, 246)',[]],
          JSON.stringify({page,width,theme,result}));
      }
    }
  }
}
// Check the text itself. Containers can fit while a single label wraps
// asymmetrically or a long place name breaks in the middle of a word.
async function englishType(p){
  await p.goto(url('play.html?lang=en&lesson=flush&start=1'));
  for(const [width,height] of [[320,568],[328,710],[390,844],[430,932]]){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>document.fonts.ready);
    const row=await p.evaluate(()=>{
      const rect=selector=>document.querySelector(selector).getBoundingClientRect();
      const roles=[...document.querySelectorAll('.seat-role')];
      const mark=rect('#home .wordmark'),flower=rect('#home img'),prompt=rect('#prompt');
      return {
        brand:mark.width>=4.3*flower.width && mark.right+8<=rect('#info .face').left,
        paired:roles.length===2 && roles.every(el=>{
          const role=el.querySelector('span');
          return role && role.getBoundingClientRect().top>el.getBoundingClientRect().top+10;
        }) && roles[0].offsetHeight===roles[1].offsetHeight,
        dock:prompt.top>=rect('.dock').top && prompt.bottom<=innerHeight && prompt.right<=rect('#actions').left,
        ranks:[...document.querySelectorAll('.lane .key-rank')].filter(el=>el.offsetWidth>0).length
      };
    });
    assert.deepEqual(row,{brand:true,paired:true,dock:true,ranks:2},'English table at '+width);
  }
  await p.goto(url('deck.html?lang=en&view=all'));
  assert.equal(await p.locator('.deck-suit .dk-caption').count(),52);
  for(const width of [320,390,541,768,821,1024,1440]){
    await p.setViewportSize({width,height:800});
    const captions=await p.locator('.deck-suit .dk-caption').evaluateAll(nodes=>nodes.filter(el=>{
      if(el.scrollWidth>el.clientWidth+1)return true;
      const range=document.createRange();
      return [...el.textContent.matchAll(/[a-z]+/gi)].some(match=>{
        range.setStart(el.firstChild,match.index);
        range.setEnd(el.firstChild,match.index+match[0].length);
        return range.getClientRects().length>1;
      });
    }).map(el=>el.textContent));
    assert.deepEqual(captions,[],'English deck at '+width);
  }
  await p.goto(url('design-system.html?lang=en'));
  assert.match(await p.getAttribute('#ds-type .sample-title','src'),/wordmark-en\.svg$/);
  for(const theme of ['light','dark']){
    await p.selectOption('#ds-theme',theme);
    const signature='signature-en-'+theme+'.svg';
    assert.equal(await p.getAttribute('#foot .signature','src'),signature);
    assert.ok(await p.isVisible('#ds-assets a[href="'+signature+'"]'));
  }
}
// Use the same browser rasterizer as the deck. A visible pixel in the index
// area competes with the suit on a small card, even if it is clear at print size.
async function checkReliefs(p,deck){
  const plates=deck.map(({key})=>[key,fs.readFileSync(path.join(dir,'landmarks',key+'.svg'),'utf8')]);
  await p.evaluate(async plates=>{
    const canvas=document.createElement('canvas');
    canvas.width=300;canvas.height=340;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    // Check the visible ink, since a foreground path can hide an entire planting.
    const planted=new Set([
      'spade-A','spade-6','heart-A','heart-2','heart-8','heart-K',
      'club-A','club-2','club-4','club-10','diamond-A','diamond-3','diamond-8'
    ]);
    for(const [key,svg] of plates){
      const img=new Image();
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      await img.decode();
      ctx.clearRect(0,0,300,340);
      ctx.drawImage(img,0,0,300,340);
      const alpha=ctx.getImageData(0,0,300,281).data;
      let ink=false,rose=false;
      for(let y=0;y<281;y++)for(let x=0;x<300;x++){
        const i=4*(300*y+x);
        if(!alpha[i+3])continue;
        if(alpha[i+3]>128&&alpha[i]-alpha[i+1]>24)rose=true;
        if(x<138&&y<130)throw Error(key+' overlaps index');
        if(y<280)ink=true;
      }
      if(!ink)throw Error(key+' empty skyline');
      if(rose!==planted.has(key))throw Error(key+' unexpected bougainvillea coverage');
    }
    const fixture=document.createElement('div');
    fixture.style.cssText='position:fixed;top:0;left:0;visibility:hidden';
    fixture.innerHTML=V3.card(8)+V3.card(13,{level:2})+V3.card(13,{level:2,move:GK.evaluate(V3.coverHand,2)});
    document.body.append(fixture);
    for(const width of [32,48,62,78,110,111,115,180,300]){
      fixture.style.setProperty('--cw',width+'px');
      for(const face of fixture.querySelectorAll('.pc')){
        const plate=face.querySelector('.engraving,.imprint').getBoundingClientRect();
        const idx=face.querySelector('.idx').getBoundingClientRect();
        if(Math.abs(plate.height-plate.width*340/300)>.1)throw Error('Distorted relief at '+width);
        if(idx.bottom>plate.top+plate.width*130/300||idx.right>plate.left+plate.width*138/300)
          throw Error('Index outside safe area at '+width);
        if(face.classList.contains('wild')){
          const foil=face.querySelector('.cast')||face.querySelector('.original');
          if(!getComputedStyle(foil).maskImage.includes('radial-gradient'))throw Error('Missing flower clearance');
          // On the large home and print faces the entire wheel should be
          // visible below the declared flower, even at the size breakpoint.
          if(width>=115&&face.classList.contains('declared')){
            const mark=face.querySelector('.watermark').getBoundingClientRect();
            if(mark.bottom>plate.top+plate.width*130/300)throw Error('Flower overlaps Bay Glory at '+width);
          }
        }
      }
    }
    fixture.remove();
  },plates);
}

// The homepage rehearses the same battle as the live practice table.
async function practiceHandoff(p){
  await p.setViewportSize({width:390,height:844});
  await p.goto(url('index.html?lang=zh-CN'));
  await p.evaluate(()=>{V3.store.set('auto',false);V3.store.set('speed','fast')});
  const otherGames=()=>p.evaluate(()=>['daily','match'].map(key=>V3.store.get(key)));
  const saved=await otherGames();
  const pick=key=>p.tap('[data-mode="'+key+'"]');
  for(const [mode,ids,historySize] of [['attack',[12,38,13],1],['wounds',[11,48,49],2]]){
    await pick(mode);
    await p.tap('#clear');
    assert.ok(await p.isDisabled('#try-play'));
    for(const id of ids)await p.tap('#demo [data-id="'+id+'"]');
    await pick('defense');
    await pick(mode);
    await checkSelection(p,'#demo [data-id]>.pc',3);
    const preview=await p.locator('.op .side').evaluateAll(nodes=>nodes.map(side=>
      [...side.querySelectorAll('.pc')].map(el=>Number(el.dataset.face)).sort((a,b)=>a-b)));
    assert.deepEqual(preview[0],ids.slice().sort((a,b)=>a-b));
    await p.tap('#try-play');
    await p.waitForFunction(n=>window.BayMatch?.history.length===n,historySize);
    const moves=()=>p.evaluate(()=>BayMatch.history.at(-1).moves.map(m=>m.cards.slice().sort((a,b)=>a-b)));
    assert.deepEqual(await moves(),preview);
    assert.doesNotMatch(p.url(),/move=|start=/);
    await p.reload();
    assert.deepEqual(await moves(),preview);
    assert.equal(await p.evaluate(()=>BayMatch.history.length),historySize);
    await p.tap('#home');
    await p.waitForSelector('#modes');
    assert.equal(new URL(await p.locator('#free').evaluate(a=>a.href)).searchParams.get('lesson'),mode);
    assert.deepEqual(await otherGames(),saved);
  }
}

async function journey(p){
  await p.setViewportSize({width:390,height:844});
  await p.goto(url('index.html?lang=zh-CN'));
  // Measure the resting layout and test system motion changes in flowerStates.
  await p.evaluate(()=>{V3.store.set('motion','system');V3Appearance.applyMotion()});
  // No preference yet. Keep the level heart first, then ♠ ♥ ♣ ♦, high to low.
  assert.deepEqual(await p.locator('.trial-hand button').evaluateAll(nodes=>nodes.map(b=>+b.dataset.id)),[13,1,19,14,28,49,48,40]);
  await p.evaluate(()=>{V3.store.set('theme','light');V3.refresh()});
  await p.click('[data-theme-btn]');
  const face=sel=>p.locator(sel).first().evaluate(el=>{
    const wild=el.classList.contains('wild'),ink=el.querySelector(wild?'.watermark':'.engraving');
    const die=el.querySelector(el.classList.contains('declared')?'.cast':'.original');
    return [getComputedStyle(wild?el.querySelector('.gilt'):el).backgroundImage,getComputedStyle(el).color,
      getComputedStyle(ink).backgroundImage,el.querySelector('.idx').textContent.trim(),
      die?getComputedStyle(die).backgroundImage:null];
  });
  const gold=await face('.fan .wild'),ace=await face('.fan .spade-print');
  assert.match(gold[4],/heart-2\.svg/);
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
  // Each row is a rank from 2 through A. Columns follow ♠ ♥ ♣ ♦.
  // Read by physical card id so the gallery can choose its own display order.
  const landmarks=[];
  for(const {id,place} of deck)landmarks[id]=place;
  assert.deepEqual(Array.from({length:13},(_,r)=>[0,13,26,39].map(base=>landmarks[base+r])),[
    ['大疆天空之城','东门老街','深圳文化新两馆','深圳人才公园'],
    ['腾讯企鹅岛','深圳欢乐谷','深圳音乐厅','莲花山公园'],
    ['深圳证券交易所','南头古城','何香凝美术馆','洪湖公园'],
    ['深圳湾大桥','华侨城创意文化园','深圳市当代艺术与城市规划馆','仙湖植物园'],
    ['比亚迪六角大楼','大万世居','大芬油画村','大梅沙海滨公园'],
    ['盐田港','中英街','深圳市天文台','西涌沙滩'],
    ['深圳宝安国际机场 T3','观澜版画村','深圳科学技术馆','光明虹桥公园'],
    ['蛇口邮轮母港','海上世界明华轮','深圳湾体育中心','西湾红树林公园'],
    ['深圳国贸大厦','华强北·赛格广场','深圳博物馆同心路馆','荔枝公园'],
    ['地王大厦','甘坑古镇','锦绣中华民俗村','梧桐山'],
    ['京基100','大鹏所城','深圳保利剧院','杨梅坑'],
    ['平安金融中心','世界之窗','深圳大运中心','七娘山'],
    ['华润大厦','欢乐港湾·湾区之光','深圳市民中心','深圳湾公园']
  ]);
  const tens=await p.locator('#gallery .ten').evaluateAll(nodes=>nodes.map(el=>
    el.getBoundingClientRect().height/parseFloat(getComputedStyle(el).lineHeight)));
  assert.equal(tens.length,4);
  assert.ok(tens.every(lines=>lines<1.1),'A two-digit rank must fit on one line');
  for(const c of deck){
    assert.equal(c.caption,c.place);
    assert.ok(c.plate.includes('/landmarks/'+c.key+'.svg'),c.key);
  }
  await checkReliefs(p,deck);
  await nav('design-system.html');
  assert.deepEqual(await face('#ds-wild .wild'),gold);
  assert.equal(await p.inputValue('#ds-theme'),'dark');
  for(const [key,count] of [['power',5],['reserve',4],['aces',3]]){
    await p.click('[data-example="'+key+'"]');
    await checkSelection(p,'#ds-hand button>.pc',count);
    const selection=()=>p.locator('#ds-hand [aria-pressed=true]').evaluateAll(nodes=>nodes.map(b=>b.dataset.card));
    const before=await selection();
    await p.click('[data-example="deal"]');
    assert.deepEqual(await selection(),before);
    await checkSelection(p,'#ds-hand button>.pc',count);
    assert.ok(await p.locator('#ds-hand').evaluate(row=>{
      const rest=row.querySelector('[aria-pressed=false] .pc').getBoundingClientRect().top;
      return [...row.querySelectorAll('[aria-pressed=true] .pc')].every(card=>
        card.getBoundingClientRect().top<rest-4);
    }),'Selected cards must stay raised after dealing');
    assert.match(await p.innerText('#ds-eval'),/炸/);
  }
  const order=()=>p.locator('#ds-hand button').evaluateAll(nodes=>nodes.map(b=>+b.dataset.card));
  const bySuit=[13,12,11,10,25,17,38,51],byRank=[13,12,25,38,51,11,10,17];
  assert.equal(await p.inputValue('[data-pref=sort]'),'suit');
  assert.deepEqual(await order(),bySuit);
  await p.selectOption('[data-pref=sort]','rank');
  assert.deepEqual(await order(),byRank);
  await p.reload();
  assert.equal(await p.inputValue('[data-pref=sort]'),'rank');
  assert.deepEqual(await order(),byRank);
  await p.selectOption('[data-pref=sort]','suit');
  assert.deepEqual(await order(),bySuit);
  await p.uncheck('#auto');
  await nav('rules.html');
  assert.deepEqual(await face('#compare .spade-print'),ace);
  const alias=await face('#compare .declared');
  assert.match(alias[4],/heart-A\.svg/);
  assert.equal(await p.innerText('#compare .alias .rank'),'A');
  assert.equal(await p.locator('#rb-chapters details').count(),8);
  await p.click('#rb-practice');
  await p.waitForSelector('.rack .pick');
  assert.deepEqual(await p.locator('.rack .pick').evaluateAll(nodes=>nodes.map(b=>+b.dataset.card)),[13,12,7,2,0,21,38,41]);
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
    const wild=el.querySelectorAll('.pc.wild');
    if(wild.length!==1 || +wild[0].dataset.face!==i+13 || wild[0].hasAttribute('data-as'))
      throw Error('Wrong physical wild in reference at level '+(i+2));
    return [...el.querySelectorAll('li')].map(row=>{
      const cards=[...row.querySelectorAll('.example-cards .pc')].map(c=>+c.dataset.face);
      const hand=GK.evaluate(cards,i+2);
      if(V3.kind(hand.kind)!==row.querySelector('span').textContent || hand.score!==+row.querySelector('b').textContent)
        throw Error('Wrong reference example at level '+(i+2));
      return hand.score;
    }).join('');
  })),Array(13).fill('76543210'));
}

// A daily preview must follow the actual deal and sort preference, even mid-round.
async function resumeAndExplore(p){
  await p.setViewportSize({width:390,height:844});
  await p.goto(url('index.html?lang=zh-CN'));
  const expected=await p.evaluate(()=>{
    const g=new GK.Game(V3.daily(),{record:false});
    for(let i=0;i<2&&g.view(0).hand.length===8;i++)g.aiStep();
    V3.store.set('daily',{v:1,game:g.save(),first:g.first,firstOption:null,history:[]});
    const v=g.view(0),holder=document.createElement('div');
    holder.innerHTML=V3.sorted(v.hand,v.flowerLevel).map(id=>V3.face(id)).join('');
    return [...holder.children].map(el=>el.getAttribute('aria-label'));
  });
  await p.reload();
  assert.ok(expected.length>0&&expected.length<8);
  assert.deepEqual(await p.locator('.deal .face').evaluateAll(els=>els.map(el=>el.getAttribute('aria-label'))),expected);
  await p.click('#learn');
  assert.ok(await p.isVisible('#practice.primary'));
  assert.equal(await p.locator('#free.primary').count(),0);
  await p.click('.mobile-nav summary');
  await p.keyboard.press('Escape');
  assert.ok(await p.isVisible('.mobile-nav summary:focus'));
  assert.ok(await p.isVisible('#practice'));
  await p.keyboard.press('Escape');
  assert.ok(await p.isVisible('#free.primary'));

  await p.click('#learn');
  await p.click('[data-plan="1"]');
  await p.click('#intro a');
  await p.waitForSelector('#compare');
  await p.goBack();
  assert.ok(await p.isVisible('#practice'));
  assert.equal(await p.locator('.trial-hand [aria-pressed=true]').count(),3);
  await p.click('.mobile-nav summary');
  await p.selectOption('.mobile-nav select','en');
  await p.waitForSelector('html[lang=en] #practice');
  assert.equal(await p.locator('.trial-hand [aria-pressed=true]').count(),3);
  await p.goto(url('index.html?lang=zh-CN'));
  assert.ok(await p.isVisible('#learn'));
  assert.equal(await p.locator('.trial-hand [aria-pressed=true]').count(),0);
  await p.click('.coast a[href*="spade-5"]');
  await p.waitForSelector('#viewer[open]');
  assert.match(await p.innerText('#detail-title'),/深圳湾大桥/);
  await p.click('#exit');
  await p.keyboard.press('/');
  // Search both the place on the map and the building pictured on the card.
  for(const [term,title] of [['BYD','比亚迪六角大楼'],['腾云中心','腾讯企鹅岛'],['DJI','大疆天空之城'],
    ['华强北','华强北·赛格广场'],['摩天轮','欢乐港湾·湾区之光'],['古代艺术馆','深圳博物馆同心路馆'],
    ['Xichong Beach','西涌沙滩'],['灯塔纪念台地','深圳湾公园'],['深圳墙','华侨城创意文化园'],
    ['甘坑碉楼','甘坑古镇'],['观海栈桥','西湾红树林公园'],['欢乐谷正门','深圳欢乐谷'],['春笋','华润大厦'],['深圳美术馆','深圳文化新两馆'],
    ['图书馆北馆','深圳文化新两馆'],['侗寨鼓楼','锦绣中华民俗村']]){
    await p.fill('#place-input',term);
    assert.deepEqual(await p.locator('#place-list [role=option] > span:last-of-type').allTextContents(),[title],term);
  }
  await p.fill('#place-input','产业');
  assert.equal(await p.locator('#place-list [role=option]').count(),4);
  await p.fill('#place-input','东门');
  await p.keyboard.press('Enter');
  await p.waitForURL(/card=heart-2/);
  assert.match(await p.innerText('#detail-title'),/东门老街/);
  await p.goBack();
  await p.waitForSelector('#viewer',{state:'hidden'});
  await p.goForward();
  await p.waitForSelector('#viewer[open]');
  assert.equal(await p.getAttribute('#detail-card [data-face]','data-face'),'13');

  await p.goto(url('rules.html'));
  await p.click('#rb-expand');
  const examples=p.locator('.rb-example');
  assert.equal(await examples.count(),8);
  for(let i=0;i<8;i++){
    await examples.nth(i).click();
    assert.equal(await p.inputValue('#rb-attack'),String(7-i));
    const cards=await p.locator('#compare .pc').evaluateAll(els=>els.map(el=>el.dataset.face));
    assert.equal(new Set(cards).size,cards.length);
  }
}

async function previewSuggestion(p){
  // The rank tiebreak lesson should preview the exact deal without submitting a defense.
  await p.goto(url('rules.html?lang=en'));
  await p.getByRole('button',{name:'Ranks',exact:true}).click();
  const faces=selector=>p.locator(selector+' .pc').evaluateAll(els=>els.map(el=>+el.dataset.face).sort((a,b)=>a-b));
  const attack=await faces('.rb-player:first-child'),defense=await faces('.rb-player:last-child');
  assert.deepEqual(attack,[41,42,43]);
  assert.deepEqual(defense,[13,48,49]);
  await p.click('#rb-practice');
  await p.waitForSelector('#you .pick');
  assert.deepEqual(await faces('.lane[data-owner="1"]'),attack);
  assert.deepEqual(await faces('.lane[data-owner="0"]'),defense);
  assert.equal(await p.getAttribute('#battle .declared','data-as'),'50');
  assert.deepEqual(await p.evaluate(()=>[BayMatch.game.phase,BayMatch.history.length]),['defend',0]);
  const picked=()=>p.locator('#you .pick[aria-pressed=true]').evaluateAll(els=>els.map(el=>+el.dataset.card).sort((a,b)=>a-b));
  assert.deepEqual(await picked(),[13,48,49]);
  await checkSelection(p,'#you [data-card]>.pc',3);
  await p.click('[data-action=hint]');
  assert.equal(await p.locator('#battle .preview .pc').count(),4);
  assert.equal(await p.locator('#you .pick.suggested').count(),4);
  await checkSelection(p,'#you [data-card]>.pc',0);
  assert.equal(await p.locator('[data-action=play]').count(),0);
  await p.keyboard.press('Escape');
  assert.deepEqual(await picked(),[13,48,49]);
  await p.keyboard.press('h');
  await p.keyboard.press('Enter');
  assert.deepEqual(await picked(),[1,13,14,40]);
  await checkSelection(p,'#you [data-card]>.pc',4);
  assert.equal(await p.evaluate(()=>BayMatch.game.phase),'defend');
}

// Cover all 13 heart levels against all four target suits, using genuine
// four-of-a-kind moves so the missing card is unambiguous.
async function flowerStates(p){
  const counts=await p.evaluate(()=>{
    const fixture=document.createElement('div');
    let aliases=0,originals=0,fifths=0;
    for(let level=2;level<=14;level++){
      const id=level+11;
      for(let rank=2;rank<=14;rank++){
        const set=[0,13,26,39].map(start=>start+rank-2);
        if(rank!==level){
          const move=GK.evaluate([...set,id],level);
          fixture.innerHTML=V3.card(id,{level,move});
          if(fixture.querySelector('.alias.fifth')?.textContent!==GK.rankLabel(rank)||fixture.querySelector('.alias .pip,.cast'))throw Error('Fifth suit');
          fifths++;
        }
        for(const missing of set){
          if(rank===level&&missing!==id)continue;
          const move=GK.evaluate([...set.filter(c=>c!==missing),id],level);
          fixture.innerHTML=V3.card(id,{level,move});
          const face=fixture.firstElementChild;
          if(face.dataset.face!==String(id)||face.querySelectorAll('.idx').length!==1)throw Error('Physical card changed');
          if(face.querySelector('.idx').textContent!==GK.rankLabel(rank))throw Error('Wrong displayed rank');
          if(rank===level){
            if(face.querySelector('.alias,.cast'))throw Error('Natural heart acquired an alias');
            originals++;
          }else{
            fixture.innerHTML=V3.card(missing);
            if(face.querySelector('.idx').innerHTML!==fixture.querySelector('.idx').innerHTML||
                face.querySelector('.idx').classList.contains('black')!==(GK.suit(missing)%2===0))throw Error('Wrong displayed rank or suit');
            if(face.dataset.as!==String(missing)||face.querySelector('.cast').style.cssText!==fixture.querySelector('.engraving').style.cssText)throw Error('Incorrect impression');
            aliases++;
          }
        }
      }
    }
    return [originals,aliases,fifths];
  });
  assert.deepEqual(counts,[13,624,156]);
  await p.goto(url('design-system.html?lang=zh-CN#ds-wild'));
  for(const motion of ['no-preference','reduce']){
    await p.emulateMedia({reducedMotion:motion});
    const states=await p.evaluate(async()=>{
      const demo=document.querySelector('#ds-wild'),card=demo.querySelector('.pc'),index=card.firstElementChild;
      const results=[];
      for(const stage of [0,1,2,1,0,2]){
        demo.querySelector('[data-stage="'+stage+'"]').click();
        const transitions=card.getAnimations({subtree:true});
        const elapsed=transitions.some(a=>a.effect.getComputedTiming().endTime>10);
        transitions.forEach(a=>a.finish());
        const visible=selector=>+getComputedStyle(card.querySelector(selector)).opacity>.9;
        const compared=document.createElement('div');
        compared.innerHTML=V3.card(stage===2?50:13);
        results.push([card===demo.querySelector('.pc'),index===card.firstElementChild,visible('.watermark'),
          index.innerHTML===compared.querySelector('.idx').innerHTML,elapsed]);
      }
      return results;
    });
    for(const [i,stage] of [0,1,2,1,0,2].entries()){
      assert.deepEqual(states[i],[true,true,stage!==0,true,motion==='no-preference']);
    }
  }
  await p.click('#ds-lesson');
  await p.waitForSelector('#battle .preview .alias');
  const selected=async()=>p.evaluate(()=>{
    const hand=document.querySelector('.rack .wild');
    const preview=document.querySelector('#battle .preview .wild');
    const isFace=(el,id)=>{
      const normal=document.createElement('div');
      normal.innerHTML=V3.card(id);
      return el.querySelector('.idx').innerHTML===normal.querySelector('.idx').innerHTML;
    };
    return [isFace(hand,13),isFace(preview,50),preview.querySelectorAll('.idx').length,BayMatch.game.phase];
  });
  assert.deepEqual(await selected(),[true,true,1,'defend']);
  await p.click('.rack [data-card="49"]');
  assert.equal(await p.innerText('#battle .preview .wild .rank'),'2');
  await p.click('.rack [data-card="49"]');
  assert.deepEqual(await selected(),[true,true,1,'defend']);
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
    await flowerStates(page);
    await resumeAndExplore(page);
    await previewSuggestion(page);
    await practiceHandoff(page);
    console.log('Home rehearsals, table handoff, wound history and isolated saves passed.');
    console.log('Daily progress, deep links, history, eight hand examples and hint confirmation passed.');
    console.log('Wild states passed for 624 substitutions, 13 unchanged hearts, 156 fifths and both motion preferences.');
    console.log('V3 identity, deck, rules, practice, saved picks and all 13 levels passed.');
    for(const language of ['zh-CN','en'])await audit(page,language);
    await englishType(page);
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage disabled','SecurityError')}}));
    await page.setViewportSize({width:1200,height:800});
    await page.goto(url('index.html?lang=en'));
    assert.equal(await page.getAttribute('html','data-card-motion'),'on');
    await page.click('.navlinks a[href^="rules.html"]');
    await page.waitForSelector('#rb-practice');
    assert.equal(await page.getAttribute('html','lang'),'en');
    await page.click('#rb-practice');
    await page.waitForSelector('#you .pick');
    assert.equal(await page.getAttribute('html','lang'),'en');
    console.log('English brand, seat labels, tiebreaks, place names and theme assets passed.');
    assert.deepEqual(errors,[]);
    console.log('V3 layouts passed across five pages, six viewports, two themes and both languages.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
