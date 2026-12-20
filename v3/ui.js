(function(){
  'use strict';
  const $=s=>document.querySelector(s);
  // The Pages root links to v3/ assets. The portable build keeps them beside the HTML.
  const media=window.SZ_MEDIA||'',shared=window.SZ_STANDALONE?'':'../';
  const store={
    get(k,fallback=null){try{return JSON.parse(localStorage.getItem('sz3.'+k))??fallback}catch{return fallback}},
    set(k,v){try{localStorage.setItem('sz3.'+k,JSON.stringify(v));return true}catch{return false}}
  };
  const query=new URLSearchParams(location.search), page=document.body.dataset.page;
  const locales={'zh-CN':'简体中文',en:'English',ja:'日本語',ko:'한국어',es:'Español'};
  function language(value){
    const prefix=String(value||'').toLowerCase().split('-')[0];
    if(prefix==='zh')return 'zh-CN';
    if(Object.hasOwn(locales,prefix))return prefix;
  }
  function classicLanguage(){
    try{return language(localStorage.getItem('gk_ui_language'))}catch{}
  }
  const lang=language(query.get('lang'))||language(store.get('lang'))||classicLanguage()||'zh-CN';
  // The international layout and wordmark are shared by all four locales.
  const en=lang!=='zh-CN';
  function t(cn,eng){
    if(!en)return cn;
    // In English a tie and drawing from the deck share a label.
    const key=lang!=='en'&&eng==='Draw'&&cn==='平手'?'Tie':eng;
    return window.V3I18n?.translate(lang,key)??eng;
  }
  const languageOptions=Object.entries(locales).map(([code,label])=>
    `<option lang="${code}" value="${code}"${code===lang?' selected':''}>${label}</option>`).join('');
  document.documentElement.lang=lang;
  const savedLanguage=store.set('lang',lang);
  // Private windows can block storage. Carry the selected language on
  // internal page transitions without changing resources or anchor links.
  function pageUrl(path){
    if(savedLanguage)return path;
    const target=new URL(path,location.href);
    target.searchParams.set('lang',lang);
    return target.href;
  }
  if(!savedLanguage){
    const keepLanguage=e=>{
      const link=e.target.closest('a[href]');
      const path=link?.getAttribute('href');
      if(path && /^[\w-]+\.html(?:[?#]|$)/.test(path))link.href=pageUrl(path);
    };
    document.addEventListener('click',keepLanguage,true);
    document.addEventListener('auxclick',keepLanguage,true);
  }
  const kind=i=>t(['高牌','对子','顺子','同花','三炸','同花顺','四炸','五炸'],['High card','Pair','Straight','Flush','Three of a kind','Straight flush','Four of a kind','Five of a kind'])[i];
  const paths={
    flip:'M8 4H5Q3 4 3 6V18Q3 20 5 20H8M16 4H19Q21 4 21 6V18Q21 20 19 20H16M12 2V6M12 18V22M6 12H18M15 9L18 12L15 15',
    arrow:'M4 12h16m-7-7 7 7-7 7',upRight:'M6 18 18 6M6 6h12v12',back:'M20 12H4m7-7-7 7 7 7',
    chevron:'m6 9 6 6 6-6', next:'m9 6 6 6-6 6',
    book:'M12 6c-2-2-6-2-10-2v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-8 0-10 2Zm0 0v15',
    menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',
    cards:'m10 3 9 2q2 .3 1.5 2.5l-2.6 13q-.2 1.2-1.8 1L7 19.7q-1.3-.3-1-1.9l2.8-13.5Q9 3 10 3ZM5.5 5 2 6q-1 .3-.7 1.6l2.3 10.8m10-8.7 1.5 3-2.5 1.7-1.4-2.8Z',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
    moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
    globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2C6 7 6 17 12 22 18 17 18 7 12 2Z',
    sound:'M3 9h4l5-5v16l-5-5H3ZM16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12',
    mute:'M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m-5 0 5-5',
    play:'M6 4l14 8-14 8Z',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    undo:'M4 5v6h6m-6 0a8.5 8.5 0 1 1 1.6 7',
    idea:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4',
    sort:'M8 20V4M4 8l4-4 4 4m4-4v16m-4-4 4 4 4-4',
    log:'M3 11a9 9 0 1 1 2.6 7.5M3 5v6h6m3-4v5l3 2',
    settings:'M4 6h5m4 0h7M4 18h9m4 0h3M4 12h1m4 0h11M13 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM9 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    calendar:'M4 5h16v16H4ZM4 10h16M8 3v4m8-4v4M9 15l2 2 4-4',
    trophy:'M7 3h10v5c0 9-10 9-10 0ZM7 5H3q0 7 5 7M17 5h4q0 7-5 7m-4 3v6m-5 0h10',
    check:'M4 13l5 5L20 6',share:'M12 16V3M7 8l5-5 5 5M5 11H3v10h18V11h-2',
    bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4.5 2.6q-1.5 1-1.5 2.4m0 3h.01',
    diamond:'m12 2 8 10-8 10-8-10Z',stack:'m2 8 10-5 10 5-10 5Zm0 4 10 5 10-5M2 16l10 5 10-5'
  };
  const icon=name=>`<svg class="i" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="${name==='play'?'currentColor':'none'}"><path d="${paths[name]||paths.diamond}"/></svg>`;
  const pip=i=>SZSuit.svg(i).replace('suit-shape','pip');
  const plates=['spade','heart','club','diamond'];
  // Inline variables can resolve relative to cards.css rather than the page.
  const plateRoot=media?new URL('landmarks/',document.currentScript.src).href:'landmarks/';
  const revision=media&&document.currentScript.dataset.plates;
  const plateQuery=revision?'?v='+revision:'';
  const plateUrl=key=>plateRoot+key+'.svg'+plateQuery;
  // A translated PDF can change without any change to the card artwork.
  const pdfRevision=media&&document.currentScript.dataset.pdfs;
  const pdfUrl=name=>media+name+'.'+lang+'.pdf'+(pdfRevision?'?v='+pdfRevision:'');
  const rulesPdf=pdfUrl('rules-print');
  for(const link of document.querySelectorAll('a[data-pdf]')){
    link.href=pdfUrl(link.dataset.pdf);
    link.hreflang=lang;
  }
  function relief(id,layer){
    const key=plates[GK.suit(id)]+'-'+GK.rankLabel(GK.rank(id));
    return `<span class="${layer}" style="--plate:url('${plateUrl(key)}')"></span>`;
  }
  const describe=id=>{
    const r=GK.rankLabel(GK.rank(id)),s=GK.suit(id);
    return t(['黑桃','红桃','梅花','方块'][s]+' '+r,r+' of '+['spades','hearts','clubs','diamonds'][s]);
  };
  const corner=(id,fifth=false)=>{
    const rank=GK.rankLabel(GK.rank(id));
    return `<span class="${SZSuit.rankClass(rank)}">${rank}</span>${fifth?'':pip(GK.suit(id))}`;
  };
  function card(id,{level,back=false,move,convertible=false}={}){
    if(back)return '<span class="pc back" aria-hidden="true"></span>';
    const s=GK.suit(id),wild=GK.wild(id,level);
    const as=wild&&move?.wild?.physical===id?move.wild.as:null;
    const declared=as!=null&&(as!==id||move.kind===7);
    // In a five of a kind the engine supplies a rank placeholder, never a fifth suit.
    const fifth=declared&&move.kind===7;
    const target=declared?GK.rankLabel(GK.rank(as)):'';
    const label=describe(id)+(wild?t(' 花牌',' wild'):'')+(declared?t(' 当 ',' as ')+(fifth?t('第 5 张 ','a fifth ')+target:describe(as)):'');
    const ink=declared&&!fifth&&GK.suit(as)%2===0?' black':'';
    const canTurn=convertible&&s===1;
    const gold=wild||canTurn;
    const art=gold?`<span class="gilt">${relief(id,'imprint original')}${declared&&!fifth?relief(as,'imprint cast'):''}</span><span class="watermark"></span>`:'';
    return `<span class="pc ${wild?'wild':plates[s]}-print${s%2?' red':''}${wild?' wild':''}${declared?' declared':''}${canTurn?' convertible':''}" data-face="${id}"${declared?' data-as="'+(fifth?'fifth-'+target:as)+'"':''} role="img" aria-label="${label}">
      <span class="idx${declared?' alias'+ink:''}${fifth?' fifth':''}">${corner(declared?as:id,fifth)}</span>
      ${!wild||canTurn?relief(id,'engraving'):''}${art}</span>`;
  }
  // The gallery keeps the original engraving, paper and corner in the same leaf.
  function setGold(el,on){
    if(!el?.classList.contains('convertible'))return;
    el.classList.toggle('wild',on);
    el.classList.toggle('wild-print',on);
    el.classList.toggle('heart-print',!on);
    el.setAttribute('aria-label',describe(+el.dataset.face)+(on?t(' 花牌',' wild'):''));
  }
  const reduced=window.V3Appearance?.motion||matchMedia('(prefers-reduced-motion: reduce)');
  // Only the printed value changes. The physical ID stays intact for selections,
  // saved turns, card motion and replays. A heart staying a heart never blinks.
  function settleCorner(el,delay=0,duration=150,direction=1){
    if(reduced.matches||document.hidden)return;
    const target=+el.dataset.as;
    const sameSuit=Number.isFinite(target)&&GK.suit(+el.dataset.face)===GK.suit(target);
    const parts=el.querySelectorAll(sameSuit?'.idx .rank':'.idx > *');
    for(const part of parts){
      V3Appearance.animate(part,[
        {translate:'0 '+(.19*direction)+'em',opacity:.18,scale:'1 .78'},
        {translate:'0 0',opacity:1,scale:'1 1'}
      ],{duration,delay,easing:'cubic-bezier(.2,.72,.22,1)',fill:'backwards'});
    }
  }
  function setDeclaration(el,on){
    el.dataset.resolvedLabel??=el.getAttribute('aria-label');
    if(on&&!el.classList.contains('wild'))setGold(el,true);
    if(el.classList.contains('declared')===on)return;
    const index=el.querySelector('.idx');
    const fifth=on&&el.dataset.as.startsWith('fifth-');
    const id=+(on?el.dataset.as:el.dataset.face);
    el.classList.toggle('declared',on);
    index.classList.toggle('alias',on);
    index.classList.toggle('fifth',fifth);
    index.classList.toggle('black',!fifth&&GK.suit(id)%2===0);
    if(fifth){
      const target=el.dataset.as.slice('fifth-'.length);
      index.innerHTML=`<span class="${SZSuit.rankClass(target)}">${target}</span>`;
    }else index.innerHTML=corner(id);
    el.setAttribute('aria-label',on?el.dataset.resolvedLabel:describe(id)+t(' 花牌',' wild'));
    settleCorner(el,0,255,on?1:-1);
  }
  function revealWild(el,from,delay=0){
    if(!el?.classList.contains('declared')||reduced.matches||document.hidden)return;
    settleCorner(el,delay);
    const mark=el.querySelector('.watermark');
    if(from){
      mark.style.right=from.right;
      mark.style.bottom=from.bottom;
      mark.style.width=from.width;
    }
    el.style.setProperty('--wait',delay+'ms');
    el.classList.add('setting');
    // Commit only the starting pose. CSS owns the motion and reduced-motion
    // overrides. No game action ever waits on animation callbacks.
    void el.offsetWidth;
    mark.removeAttribute('style');
    el.classList.remove('setting');
  }
  function previewWild(root,render){
    if(reduced.matches||document.hidden)return render();
    const old=root.querySelector('.wild[data-as]');
    render();
    const next=root.querySelector('.wild[data-as]');
    if(!next)return;
    if(old&&old.dataset.face===next.dataset.face&&old.dataset.as===next.dataset.as){
      old.classList.toggle('decisive',next.classList.contains('decisive'));
      next.replaceWith(old);
    }else revealWild(next);
  }
  // Preserve the same channel meanings across pages and changing themes.
  // Brand, suit and player colours are shared with the classic game. Surfaces
  // change with the room, while both sides of the physical cards stay fixed.
  const surfaces={
    light:{bg:'#F7F7F6',panel:'#FFFFFF',mat:'#EAF0EC',ink:'#1E211F',muted:'#555F5B',line:'#D7DDDA',tint:'#E9ECEA',accent:'#AA2B51',leaf:'#12634F',gold:'#805C11'},
    dark:{bg:'#111514',panel:'#232A28',mat:'#1B2B26',ink:'#F6F6F4',muted:'#B5BFBA',line:'#384640',tint:'#2C3632',accent:'#F090A8',leaf:'#83D2BB',gold:'#E8C56E'}
  };
  const themes=[['system',t('跟随系统','System')],['light',t('浅色','Light')],['dark',t('深色','Dark')]];
  const sortPref=()=>preference('sort');
  function sorted(ids,level){
    const bySuit=sortPref()==='suit';
    return ids.slice().sort((a,b)=>Number(GK.wild(b,level))-Number(GK.wild(a,level))||
      (bySuit?GK.suit(a)-GK.suit(b):0)||GK.rank(b)-GK.rank(a)||a-b);
  }
  const preferences={
    motion:[t('牌张动画','Card motion'),'on',[['on',t('开启','On')],['off',t('关闭','Off')],['system',t('跟随系统','System')]]],
    ai:[t('对手','Opponent'),'standard',[['easy',t('休闲','Easy')],['standard',t('标准','Standard')],
      ['nn','NN AI'],['godlike',t('明牌 AI','Godlike')],['arena',t('竞技场','Arena')]]],
    sort:[t('手牌排序','Sort by'),'suit',[['suit',t('花色','Suit')],['rank',t('点数','Rank')]]],
    speed:[t('对手节奏','Pace'),'normal',[['slow',t('慢速','Slow')],['normal',t('正常','Normal')],['fast',t('快速','Fast')]]],
    theme:[t('外观','Theme'),'light',themes]
  };
  function preference(key){
    if(key==='motion')return V3Appearance.motion.mode;
    const [,fallback,choices]=preferences[key],saved=store.get(key);
    return choices.some(([value])=>value===saved)?saved:fallback;
  }
  function tableControls(keys){
    return keys.map(k=>{
      if(k==='auto'||k==='tips'){
        const label=k==='auto'?t('结算后自动继续','Auto-advance'):t('首局新手提示','First-game tips');
        return `<label class="field">${label}<span class="auto-toggle"><input type="checkbox" id="${k}" ${store.get(k,true)?'checked':''}><span class="switch"></span></span></label>`;
      }
      const [name,,values]=preferences[k],active=preference(k);
      return `<label class="field">${name}<span class="select-field"><select data-pref="${k}">${values.map(([key,v])=>`<option value="${key}" ${active===key?'selected':''}>${v}</option>`).join('')}</select>${icon('chevron')}</span></label>`;
    }).join('');
  }
  function applyPalette(theme){
    const ds=window.SZThemeTokens,p=ds[theme],room=surfaces[theme];
    const vars={day:surfaces.light.bg,night:surfaces.dark.bg,...room,
      primary:ds.brand.red,'primary-ink':'#FFFFFF',face:'#FFFFFF',spade:'#171C1A',heart:ds.card.red,
      'card-edge':'#CBD0CC','wild-paper':'#F5E6C4','gold-base':ds.brand.goldBase,'gold-center':ds.brand.gold,
      rival:ds.light.gold,'red-tint':p.redTint,'gold-tint':p.goldTint,'green-tint':p.greenTint,green:ds.light.green};
    for(const [name,value] of Object.entries(vars))document.documentElement.style.setProperty('--'+name,value);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',room.bg);
  }
  const face=id=>`<b class="face${GK.suit(id)%2?' hot':''}" role="img" aria-label="${describe(id)}">${GK.rankLabel(GK.rank(id))}${pip(GK.suit(id))}</b>`;
  function wildAs(m){
    if(!m?.wild)return '';
    const {physical,as}=m.wild;
    if(physical===as)return '';
    return `${face(physical)} → ${m.kind===7?t('第 5 张 ','5th ')+GK.rankLabel(GK.rank(as)):face(as)}`;
  }
  const themePref=()=>store.get('theme','light');
  const system=window.V3Appearance?.dark;
  function setTheme(v){
    const theme=window.V3Appearance?.resolve(v)??'light';
    applyPalette(theme);document.documentElement.dataset.theme=theme;
    document.querySelectorAll('.signature').forEach(el=>el.src=media+signature(theme)+'.svg');
    document.querySelectorAll('[data-theme-select],[data-pref="theme"]').forEach(el=>el.value=v);
    document.querySelectorAll('[data-theme-btn]').forEach(b=>{
      b.innerHTML=icon(theme==='dark'?'sun':'moon');
      b.title=theme==='dark'?t('浅色模式','Light mode'):t('深色模式','Dark mode');
      b.setAttribute('aria-label',b.title);
    });
  }
  if(system)V3Appearance.watch(system,()=>{if(themePref()==='system')setTheme('system')});
  let audio;
  function sound(key='tap'){
    if(!store.get('sound',false))return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume();
      const tones={tap:[660],undo:[370],play:[392,587],win:[523,659,784,1046],swap:[587,880],deal:[330,392,494]};
      tones[key].forEach((hz,i)=>{
        const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+i*.065;
        o.frequency.value=hz; o.type='sine';g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(.065,at+.009);
        g.gain.exponentialRampToValueAtTime(.0001,at+.26);o.connect(g).connect(audio.destination);o.start(at);o.stop(at+.27);
      });
    }catch{}
  }
  function updateSound(){
    document.querySelectorAll('[data-sound]').forEach(b=>{
      const on=store.get('sound',false);
      b.innerHTML=icon(on?'sound':'mute');b.title=on?t('关闭音效','Mute'):t('开启音效','Sound on');
      b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(on));
    });
  }
  const brandName=t('深圳花牌','3Card Royale');
  const brandMark=`<img src="petal.svg" alt="" width="26" height="26"><img class="wordmark" src="${shared}assets/wordmark-${t('zh','en')}.svg" alt="${brandName}">`;
  const signature=mode=>(en?'signature-en-':'signature-')+mode;
  const languages=`<label class="lang"><select data-lang aria-label="${t('语言','Language')}">${languageOptions}</select>${icon('chevron')}</label>`;
  const coverHand=Object.freeze([12,38,13]);
  const flushHand=Object.freeze([13,49,48]);
  // Quick rules and the deck can be visited in the middle of a hand. Only
  // carry the deal identity along, never replay a start or strike command.
  const returning=query.get('from')==='table';
  function tableLink(file='play.html'){
    const args=new URLSearchParams();
    if(!file.startsWith('play.html'))args.set('from','table');
    if(page==='play'||returning){
      for(const k of ['lesson','daily','seed','first','classic','policy'])if(query.has(k))args.set(k,query.get(k));
      if(returning&&file==='play.html'&&!args.size)args.set('resume','1');
    }
    if((lang!=='en'&&lang!=='zh-CN')||!savedLanguage)args.set('lang',lang);
    return file+(args.toString()?'?'+args.toString():'');
  }
  const homeUrl=returning?tableLink('index.html'):'index.html';
  const brand=`<a class="brand" href="${homeUrl}" aria-label="${brandName} · ${t('首页','Home')}">${brandMark}</a>`;
  const playLabel=returning?t('返回牌桌','Back to table'):t('进入牌桌','Play a game');
  const pages=[
    ['play','play.html',returning?playLabel:t('牌桌','Play'),'index.html'],
    ['practice','index.html#lesson',t('练习','Practice')],
    ['rules','rules.html',t('玩法规则','Rules'),'rules.html'],
    ['deck','deck.html',t('牌面图鉴','Deck')],
    ['design','design-system.html',t('设计系统','Design'),'design-system.html']
  ];
  const current=pages.find(x=>x[0]===page);
  // Source pages sit beside Classic. Only transition builds ship it under the new homepage.
  const classicRoot=window.SZ_CLASSIC_ROOT||(window.SZ_STANDALONE?'':'../classic/');
  const classicPage=current?.[3]||({arena:'arena.html',probability:'probability.html',rl:'arena.html'})[page]||'about.html';
  const classicLink=classicRoot?`<a class="classic-link" href="${classicRoot}${classicPage}?lang=${lang}${page==='rl'?'#research':''}">${t('经典版','Classic')} ${icon('upRight')}</a>`:'';
  const links=pages.map(([id,url,name])=>{
    if(page==='home'&&id==='practice')url='#lesson';
    if(returning&&id!=='practice')url=tableLink(url);
    if(returning&&id==='practice'&&page!=='home')url=homeUrl+'#lesson';
    return `<a href="${url}" ${id===page?'aria-current="page"':''}>${name}</a>`;
  }).join('');
  const main=$('main');
  if($('#nav')&&main){
    main.id||='main-content';main.tabIndex=-1;
  }
  if($('#nav'))$('#nav').innerHTML=`<div class="nav-in wrap">
    <a class="skip-link" href="#${main?.id}">${t('跳到正文','Skip to content')}</a>${brand}<nav class="navlinks" aria-label="${t('主导航','Main')}">${links}</nav>
    <div class="tools row"><button class="ib" data-sound></button><button class="ib" data-theme-btn></button>${languages}
    <details class="mobile-nav"><summary class="ib" aria-label="${t('导航','Menu')}">${icon('menu')}</summary><nav class="popover" aria-label="${t('主导航','Main')}"><a href="${homeUrl}" ${page==='home'?'aria-current="page"':''}>${t('首页','Home')}</a>${links}${languages}</nav></details></div></div>`;
  if($('#foot'))$('#foot').innerHTML=`<div class="wrap foot-in"><a class="brand" href="${homeUrl}"><img class="signature" alt="${t('深圳花牌 · 3Card Royale',brandName)}"></a>
    <nav aria-label="${t('相关资源','Resources')}">${classicLink}<a href="${returning?tableLink('design-system.html'):'design-system.html'}#identity">${t('品牌资产','Brand assets')}</a><a href="arena.html?lang=${lang}">${t('AI 竞技场','AI Arena')} ${icon('upRight')}</a><a href="probability.html?lang=${lang}">${t('概率研究','Odds')} ${icon('upRight')}</a><a href="rl.html?lang=${lang}">${t('强化学习','RL Lab')} ${icon('upRight')}</a><a href="https://github.com/lucienzhu/3card-royale">GitHub ${icon('upRight')}</a></nav></div>`;
  document.addEventListener('change',e=>{
    if(e.target.matches('[data-lang]')){
      const url=new URL(location.href);
      store.set('lang',e.target.value);
      url.searchParams.set('lang',e.target.value);
      // Preserve the current history entry, including a hand in the home demo.
      try{history.replaceState(history.state,'',url.href)}catch{location.replace(url.href);return}
      location.reload();
    }
    const k=e.target.dataset.pref;
    if(k&&Object.hasOwn(preferences,k)){
      store.set(k,e.target.value);
      if(k==='theme')setTheme(e.target.value);
      if(k==='motion')V3Appearance.applyMotion(e.target.value);
    }
    if(e.target.id==='auto'||e.target.id==='tips')store.set(e.target.id,e.target.checked);
    if(e.target.matches('[data-theme-select]')){store.set('theme',e.target.value); setTheme(e.target.value)}
  });
  const disclosures='.mobile-nav[open]';
  document.addEventListener('click',e=>{
    document.querySelectorAll(disclosures).forEach(el=>{if(!el.contains(e.target)||e.target.closest('a'))el.open=false});
    if(e.target.closest('[data-theme-btn]')){
      const v=document.documentElement.dataset.theme==='dark'?'light':'dark';store.set('theme',v);setTheme(v);
    }
    if(e.target.closest('[data-sound]')){store.set('sound',!store.get('sound',false)); updateSound();sound('swap')}
  });
  document.addEventListener('focusin',e=>{
    document.querySelectorAll(disclosures).forEach(menu=>{if(!menu.contains(e.target))menu.open=false});
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    document.querySelectorAll(disclosures).forEach(menu=>{
      menu.open=false;menu.querySelector('summary').focus({preventScroll:true});
      e.preventDefault();
    });
  });
  window.addEventListener('pagehide',()=>{
    document.querySelectorAll(disclosures).forEach(menu=>menu.open=false);
  });
  const refresh=()=>{
    setTheme(themePref());updateSound();
    document.querySelectorAll('[data-pref]').forEach(el=>{
      el.value=preference(el.dataset.pref);
    });
    document.querySelectorAll('#auto,#tips').forEach(el=>el.checked=store.get(el.id,true));
  };
  refresh(); window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',e=>{if(['sz3.theme','sz3.sound','sz3.sort','sz3.auto','sz3.tips','sz3.ai','sz3.speed'].includes(e.key)||!e.key)refresh()});
  function daily(){
    const d=new Date();return Number([d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join(''));
  }
  // Avoid using the level heart as a normal card. The fifth copy of a rank
  // must also differ from the physical level heart.
  function reference(level=2){
    const quad=level===14?11:12;
    const hands=[[1,45,37],[7,46,37],[2,42,30],[40,45,50],[10,49,36],[30,31,32],[5,18,31,44],
      [quad,quad+13,quad+26,quad+39,level+11]];
    // Four of a kind is shown with a natural rank distinct from the wild.
    if(level===7)hands[6]=[6,19,32,45];
    return `<ol class="reference">${hands.map(ids=>({ids,v:GK.evaluate(ids,level)})).sort((a,b)=>b.v.score-a.v.score).map(({ids,v})=>
      `<li><b>${v.score}</b><span>${kind(v.kind)}</span><div class="example-cards">${ids.map(id=>card(id,{level})).join('')}</div></li>`).join('')}</ol>`;
  }
  // Show the deciding rank even when the second or third card breaks the tie.
  function decidingRanks(a,b){
    const i=a.rankKey.findIndex((r,i)=>r!==b.rankKey[i]);
    return [a.rankKey[i],b.rankKey[i]];
  }
  function comparison(a,b){
    if(a?.kind==null||b?.kind==null)return null;
    const {reason,effectiveDelta}=GK.outcome(a,b);
    const mode=reason==='exact_tie'?'tie':reason==='type'?'points':'rank';
    const keys=mode==='rank'?decidingRanks(a,b):null;
    const values=keys?keys.map(GK.rankLabel):[a.score,b.score];
    const winner=effectiveDelta>0?0:effectiveDelta<0?1:null;
    return {mode,keys,values,winner,delta:effectiveDelta};
  }
  function comparator(result){
    if(!result)return '<div class="score"><b>VS</b></div>';
    const {mode,values:[a,b],winner}=result;
    const caption=mode==='rank'?t('比点','Ranks'):mode==='tie'?t('平手','Tie'):t('比牌型','Points');
    const sign=winner===0?'&gt;':winner===1?'&lt;':'=';
    const text=winner===0?t('大于','beats'):winner===1?t('小于','loses to'):t('等于','equals');
    return `<div class="score compare is-${mode}" role="img" aria-label="${caption} · ${a} ${text} ${b}">
      <b><span class="lhs">${a}</span><span class="sign">${sign}</span><span class="rhs">${b}</span></b><small>${caption}</small></div>`;
  }
  function ordered(m){
    const playedRank=id=>GK.rank(id===m.wild?.physical?m.wild.as:id);
    const long=m.cards.length>3;
    const lowAce=(m.kind===2||m.kind===5)&&m.rankKey[0]===3;
    const value=id=>{
      if(long&&id===m.wild?.physical)return 15;
      const r=playedRank(id);
      return lowAce&&r===14?1:r;
    };
    return m.cards.slice().sort((a,b)=>value(a)-value(b));
  }
  function spread(m,level,key){
    if(!m)return '<div class="spread">'+'<span class="empty"></span>'.repeat(3)+'</div>';
    const cards=ordered(m).map(id=>{
      const html=card(id,{level,move:m});
      return GK.rank(id===m.wild?.physical?m.wild.as:id)===key?html.replace('class="pc','class="pc decisive'):html;
    });
    return `<div class="spread${cards.length>3?' long':''}">${cards.join('')}${'<span class="empty"></span>'.repeat(Math.max(0,3-cards.length))}</div>`;
  }
  window.V3={media,shared,t,en,lang,coverHand,flushHand,ordered,comparison,comparator,decidingRanks,spread,query,kind,icon,pip,card,plateUrl,rulesPdf,setGold,setDeclaration,revealWild,previewWild,face,wildAs,store,sound,themePref,themes,sortPref,sorted,tableControls,refresh,brand,brandName,brandMark,signature,pageUrl,tableLink,playLabel,languages,languageOptions,classicLink,daily,reference};
})();
