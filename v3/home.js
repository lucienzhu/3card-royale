(function(){
  'use strict';
  const {t,en,card,face,icon,sound,store,daily}=V3;
  const $=s=>document.querySelector(s);
  document.title=t('深圳花牌 · 三张牌，打出花。','3Card Royale · A game from Shenzhen');
  const name=t('深圳花牌','3Card Royale');
  const trailer=$('#trailer'),watch=$('#watch-trailer'),video=trailer.querySelector('video');
  const playTrailer=t('观看预告片','Watch trailer');
  watch.querySelector('.film-play').innerHTML=icon('play');
  watch.querySelector('b').textContent=playTrailer;
  watch.querySelector('small').textContent=t('英文版 · 1:00','English · 1:00');
  $('#film-title').textContent=name+' · '+t('英文预告片','English trailer');
  const close=trailer.querySelector('button'),fallback=trailer.querySelector('.film-error');
  close.setAttribute('aria-label',t('关闭','Close'));
  close.innerHTML=icon('close');
  close.onclick=()=>trailer.close();
  fallback.firstElementChild.href=watch.getAttribute('href');
  fallback.firstElementChild.innerHTML=t('直接打开视频','Open video directly')+icon('upRight');
  // Leave the link usable in older WebViews and request the film only on intent.
  watch.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||!trailer.showModal)return;
    e.preventDefault();
    fallback.hidden=true;
    video.hidden=false;
    trailer.showModal();
    video.src=watch.href;
    video.play()?.catch(()=>{}); // Native controls remain available if playback needs another tap.
  };
  video.onerror=()=>{
    if(!trailer.open)return;
    video.hidden=true;
    fallback.hidden=false;
  };
  trailer.onclick=e=>{if(e.target===trailer)trailer.close()};
  trailer.onclose=()=>{
    video.pause();
    video.removeAttribute('src');
    video.load();
    watch.focus({preventScroll:true});
  };
  window.addEventListener('pagehide',()=>{if(trailer.open)trailer.close()});
  $('#name').setAttribute('aria-label',name);
  $('#name').innerHTML=`<img class="wordmark" src="${V3.shared}assets/wordmark-${en?'en':'zh'}.svg" alt="${name}">`;
  const slogan=t('一副牌，两个人，三张牌，打出花。','Two players. Three cards. One wild twist.');
  $('#premise').innerHTML=t('每受一伤，就多一张能打的明牌。<br>从 2 升到 A，赢下自己的 A 局就开花。','Each wound gives you a face-up card to play. Race from 2 to Ace, then win your own Ace game.');
  function savedGame(key,seed){
    const saved=store.get(key);
    if(saved?.v!==1||saved.game?.version!==GK.VERSION||!Array.isArray(saved.history)||
      saved.firstOption!==null||(seed!=null&&saved.game.seed!==seed))return;
    try{return GK.Game.restore(saved.game)}catch{return}
  }
  const roundText=g=>t(`第 ${g.game} 局 · 第 ${g.round} 轮`,`Game ${g.game} · Round ${g.round}`);
  let dayTimer;
  function dailyPreview(){
    const seed=daily(),day=String(seed),progress=savedGame('daily',seed);
    const deal=(progress||new GK.Game(seed,{record:false})).view(0);
    const hand=V3.sorted(deal.hand,deal.flowerLevel);
    const over=progress?.phase==='match_over';
    const action=over?t('查看结果','View result'):progress?t('继续','Resume'):t('挑战','Play');
    const date=new Intl.DateTimeFormat(V3.lang,{month:'short',day:'numeric'}).format(new Date());
    const preview=over?t('今日同局已完成','Daily deal complete'):hand.length?hand.map(id=>
      GK.wild(id,deal.flowerLevel)?'<span class="daily-wild">'+face(id)+'</span>':face(id)).join(''):roundText(progress);
    $('.hero-foot').innerHTML=`<a href="play.html?daily=1">
      <span class="issue">${icon('calendar')}<b>${t('每日同局','Daily deal')}</b><time datetime="${day.slice(0,4)}-${day.slice(4,6)}-${day.slice(6)}">${date}</time></span>
      <span class="deal">${preview}</span>
      <span class="join">${action} ${icon('next')}</span></a>`;
    const midnight=new Date();midnight.setHours(24,0,0,0);
    clearTimeout(dayTimer);dayTimer=setTimeout(dailyPreview,Math.max(500,midnight-Date.now()+100));
  }
  // The same printed corner changes from 2♥ to A♥ and back.
  const aces=GK.evaluate(V3.coverHand,2),fan=$('.fan'),label=$('#flip-label');
  const ask=t('花牌怎么玩','How it works');
  const [spade,club,wild]=V3.coverHand;
  fan.innerHTML=card(spade)+card(club)+`<span class="leaf">${card(wild,{level:2,move:aces})}</span>`;
  const flower=fan.querySelector('.leaf .pc');
  // Scope both previews to this visit. Following a rule link and going Back
  // should restore the same draft, while opening a fresh home page starts clean.
  const draft=history.state?.home;
  function remember(){
    const home={...history.state?.home,open:fan.getAttribute('aria-pressed')==='true'};
    try{history.replaceState({...history.state,home},'')}catch{}
  }
  function showFlower(open){
    V3.setDeclaration(flower,open);
    fan.setAttribute('aria-pressed',String(open));
    fan.setAttribute('aria-label',open?t('三炸，上滑打出或点按收起','Three aces. Swipe up to play or tap to close'):t('两张 A 和一张红桃 2，点开花牌','Two aces and a two of hearts. Reveal the wild.'));
    label.innerHTML=open?`<span>${face(13)}${t(' 当 ',' as ')}${face(aces.wild.as)}</span><b>${t('三炸','Three aces')} · ${aces.score} ${t('分','pts')}</b>`:'';
    $('#tagline').textContent=open?t('红桃 2 当 A，正好三张 A。','The wild 2 completes the trio.'):slogan;
    $('#learn').hidden=open;
    $('#practice').hidden=!open;
    $('#free').classList.toggle('primary',!open);
    $('#start').classList.toggle('trying',open);
    remember();
  }
  let gesture=null,played=false,ignoreTap=false;
  const art=$('#art');
  const reduced=V3Appearance.motion;
  function reset(){
    gesture=null;art.classList.remove('pull','ready');
    art.style.removeProperty('--lift-hand');art.style.removeProperty('--gleam');
  }
  function flight(strike){
    // Only a deliberate gesture can commit a practice play. A tap previews.
    if(played)return;
    played=true;
    const cards=[...fan.querySelectorAll(':scope>.pc,.leaf>.pc')].map(el=>{
      const r=el.getBoundingClientRect();
      const matrix=new DOMMatrix(getComputedStyle(el.closest('.leaf')||el).transform);
      return {id:Number(el.dataset.face),x:r.left+r.width/2,y:r.top+r.height/2,w:el.offsetWidth,angle:Math.atan2(matrix.b,matrix.a)*180/Math.PI};
    });
    try{sessionStorage.setItem('sz3.deal',JSON.stringify({strike,cards,time:Date.now()}))}catch{}
    if(strike)location.href=V3.pageUrl('play.html?lesson=aces&start=1&strike=1');
  }
  fan.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    ignoreTap=false;
    // Until the player explicitly reveals the hand, keep normal page scrolling.
    if(fan.getAttribute('aria-pressed')!=='true')return;
    gesture={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
    fan.setPointerCapture(e.pointerId);
  };
  fan.onpointermove=e=>{
    if(gesture?.id===e.pointerId){
      const distance=gesture.y-e.clientY;
      if(Math.hypot(distance,e.clientX-gesture.x)>8||gesture.moved){
        gesture.moved=true;
        art.classList.add('pull');
        art.classList.toggle('ready',distance>=54&&distance>Math.abs(e.clientX-gesture.x));
        if(!reduced.matches)art.style.setProperty('--lift-hand',-Math.min(88,Math.max(0,distance)*.68)+'px');
        return;
      }
    }
    if(!reduced.matches&&e.pointerType==='mouse'){
      const r=art.getBoundingClientRect();
      art.style.setProperty('--gleam',((e.clientX-r.left)/r.width*65+15)+'%');
    }
  };
  fan.onpointerup=e=>{
    if(gesture?.id!==e.pointerId)return;
    ignoreTap=gesture.moved;
    const dy=gesture.y-e.clientY;
    if(dy>=54&&dy>Math.abs(e.clientX-gesture.x))flight(true);
    reset();
  };
  fan.onpointercancel=reset;
  fan.onlostpointercapture=()=>{if(gesture)reset()};
  fan.onpointerleave=()=>{if(!gesture)art.style.removeProperty('--gleam')};
  fan.onclick=e=>{
    if(e.detail&&ignoreTap){ignoreTap=false;return}
    const open=fan.getAttribute('aria-pressed')!=='true';
    showFlower(open);sound(open?'play':'undo');
  };
  window.addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'&&document.activeElement===fan&&fan.getAttribute('aria-pressed')==='true'){e.preventDefault();flight(true)}
    if(e.key==='Escape'&&!e.defaultPrevented&&!trailer.open&&fan.getAttribute('aria-pressed')==='true'){
      if(document.activeElement===$('#practice'))fan.focus({preventScroll:true});
      reset();showFlower(false);
    }
  });
  const returning=V3.query.get('from')==='table';
  $('#start').innerHTML=`<div class="row">
    <a class="btn big primary" id="practice" hidden href="play.html?lesson=aces&amp;start=1">${t('试打这手','Try this hand')}</a>
    <a class="btn big primary" id="free" href="${returning?V3.tableLink():'play.html'}"></a>
    <button class="btn big" id="learn" aria-controls="art">${ask}${icon('next')}</button>
    </div><span class="resume"></span>`;
  $('#learn').onclick=()=>{fan.click();$('#practice').focus({preventScroll:true})};
  $('#practice').onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)flight(false)};
  const lift=document.createElement('span');
  lift.className='lift-caption';
  lift.textContent=t('松手试打','Release to play');
  art.append(lift);
  function refreshDeals(){
    const match=returning?null:savedGame('match');
    const live=match&&match.phase!=='match_over';
    $('#free').innerHTML=(returning?V3.playLabel:live?t('继续对局','Resume'):t('开始对局','Play now'))+icon('next');
    $('.resume').textContent=live?roundText(match):'';
    dailyPreview();
  }
  refreshDeals();
  window.addEventListener('pageshow',e=>{
    played=ignoreTap=false;reset();
    if(e.persisted)refreshDeals();
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDeals()});
  window.addEventListener('storage',e=>{
    if(!e.key||['sz3.match','sz3.daily','sz3.sort'].includes(e.key))refreshDeals();
  });
  showFlower(draft?.open===true);
  // Commit the closed pose even in WebViews without CSS @starting-style.
  function fanOut(){
    if(reduced.matches||fan.getAttribute('aria-pressed')==='true')return;
    fan.classList.add('dealing');
    void fan.offsetWidth;
    fan.classList.remove('dealing');
  }
  if(document.hidden)document.addEventListener('visibilitychange',fanOut,{once:true});
  else fanOut();
  const cities=[3,25,33,47];
  const deckUrl=returning?V3.tableLink('deck.html')+'&view=all':'deck.html?view=all';
  $('#explore').innerHTML=`<div class="section-heading"><h2 id="city-title">${t('牌上的深圳','Shenzhen in the cards')}</h2>
    <a class="text-link" href="${deckUrl}">${t('看全部 52 张','See all 52')}${icon('arrow')}</a></div>
    <p class="story">${t('每张牌的风景里，都藏着深圳的市花三角梅。','Look for Shenzhen’s city flower, the bougainvillea, in every scene.')}</p>
    <div class="coast">${cities.map(id=>{
      const scene=SZLandmarks[id],title=en?scene.en:scene.zh;
      const key=['spade','heart','club','diamond'][GK.suit(id)]+'-'+GK.rankLabel(GK.rank(id));
      return `<a href="${deckUrl}&amp;card=${key}"><div class="view"><img src="${V3.plateUrl(key)}" alt="" width="300" height="340" loading="lazy"></div>
        <span class="location">${face(id)}<span>${title}</span></span></a>`;
    }).join('')}</div>`;
})();
