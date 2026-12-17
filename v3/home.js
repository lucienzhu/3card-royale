(function(){
  'use strict';
  const {t,en,card,face,kind,wildAs,icon,sound,store,daily}=V3;
  const $=s=>document.querySelector(s);
  document.title=t('深圳花牌 · 三张牌，打出花。','3Card Royale · A game from Shenzhen');
  const name=t('深圳花牌','3Card Royale');
  $('#name').setAttribute('aria-label',name);
  $('#name').innerHTML=`<img class="wordmark" src="../assets/wordmark-${en?'en':'zh'}.svg" alt="${name}">`;
  const slogan=t('一副牌，两个人，三张牌，打出花。','Two players. Three cards. One wild twist.');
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
    const action=over?t('查看结果','View result'):progress?t('继续今日对局','Resume'):t('挑战今日手牌','Play');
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
    const home={open:fan.getAttribute('aria-pressed')==='true',cards:[...selected]};
    try{history.replaceState({...history.state,home},'')}catch{}
  }
  function showFlower(open){
    V3.setDeclaration(flower,open);
    fan.setAttribute('aria-pressed',String(open));
    fan.setAttribute('aria-label',open?t('三炸，上滑打出或点按收起','Three aces. Swipe up to play or tap to close'):t('两张 A 和一张红桃 2，点开花牌','Two aces and a two of hearts. Reveal the wild.'));
    label.innerHTML=open?`<span>${face(13)}${t(' 当 ',' as ')}${face(aces.wild.as)}</span><b>${t('三炸','Three aces')} · ${aces.score} ${t('分','pts')}</b>`:'';
    $('#tagline').textContent=open?t('这局红桃 2 是花牌，可以代替任意一张牌。','The 2 of hearts is wild. It can stand for any card.'):slogan;
    $('#learn').hidden=open;
    $('#practice').hidden=!open;
    $('#free').classList.toggle('primary',!open);
    $('#start').classList.toggle('trying',open);
    remember();
  }
  let gesture=null,played=false,ignoreTap=false;
  const art=$('#art');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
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
    if(e.key==='Escape'&&!e.defaultPrevented&&fan.getAttribute('aria-pressed')==='true'){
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
  $('#intro').innerHTML=`<h2 id="trial-title">${t('这手，你怎么守？','How would you defend?')}</h2>
    <p>${t('对手出了同花顺。选牌防守，赢几分就能换几次牌。','Beat the straight flush. Each point you win earns a swap.')}</p>
    <p>${face(13)}${t(' 是花牌。用它凑四炸能多换一次。也可以留着三张 3，下一手反攻。',' is wild. Play four of a kind for an extra swap, or save three 3s for your counterattack.')}</p>
    <div class="segment" role="group" aria-label="${t('试选手牌','Example defenses')}" id="plans"><button data-plan="0">${icon('bolt')}${t('试试四炸','Four of a kind')}</button><button data-plan="1">${icon('stack')}${t('留住三炸','Keep three 3s')}</button></div>
    <a class="text-link" href="${returning?V3.tableLink('rules.html'):'rules.html'}">${t('看牌型和规则','Hand ranks and rules')} ${icon('arrow')}</a>`;
  const g=new GK.Game(2,{first:1,record:false});
  g.aiStep();
  const v=g.view(0),plans=V3Tactics.suggest(v),selected=new Set();
  const hand=V3.sorted(v.hand,v.flowerLevel);
  if(Array.isArray(draft?.cards)&&draft.cards.length<=4&&draft.cards.every(id=>hand.includes(id))){
    draft.cards.forEach(id=>selected.add(id));
  }
  showFlower(draft?.open===true);
  window.addEventListener('hashchange',remember);
  $('#demo').innerHTML=`<div class="op"></div>
    <div class="dealer"><span>${t('你的手牌','Your hand')}</span><button id="clear">${icon('undo')} ${t('重选','Clear')}</button></div>
    <div class="trial-hand">${hand.map(id=>`<button data-id="${id}">${card(id,{level:2})}</button>`).join('')}</div>
    <div class="demo-actions"><div id="feedback" aria-live="polite"></div><button class="btn primary" id="try-play">${t('防守','Defend')}${icon('arrow')}</button></div>`;
  function sortTrial(){
    const row=$('.trial-hand');
    V3.sorted(v.hand,v.flowerLevel).forEach(id=>row.append(row.querySelector('[data-id="'+id+'"]')));
  }
  window.addEventListener('pageshow',sortTrial);
  window.addEventListener('storage',e=>{if(e.key==='sz3.sort')sortTrial()});
  let valid=false;
  function comparePreview(cards,value){
    const a=v.attackMove,d=cards.length?{...value,cards}:null;
    const comparison=V3.comparison(a,d);
    function side(move,i){
      const title=i?t('你的防守','Your defense'):t('对手进攻','Rival attack');
      const label=move?.kind!=null?kind(move.kind)+' · '+move.score:t('选牌中','Selecting');
      return `<div class="side${comparison?.winner===i?' winner':''}"><span>${title}</span>${V3.spread(move,2,comparison?.keys?.[i])}<b>${label}</b></div>`;
    }
    const field=$('.op');
    V3.previewWild(field,()=>{field.innerHTML=side(a,0)+V3.comparator(comparison)+side(d,1)});
  }
  function preview(){
    document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',selected.has(+b.dataset.id)));
    document.querySelectorAll('[data-plan]').forEach((b,i)=>b.setAttribute('aria-pressed',plans[i].cards.length===selected.size&&plans[i].cards.every(c=>selected.has(c))));
    let msg=selected.size?t(`再选 ${3-selected.size} 张牌`,`Pick ${3-selected.size} more`):t('选 3 张牌防守','Pick 3 cards');
    let sub=t('四张同点牌也能出四炸。','Four of a kind works too.');
    const ids=[...selected];valid=false;let value;
    if(ids.length>=3){
      try{
        const m=GK.evaluate(ids,2),r=GK.outcome(v.attackMove,m).effectiveDelta;
        value=m;
        const left=V3Tactics.remaining(v,ids);
        const fx=r>0?t(`受 ${r} 伤`,`${r} wound${r===1?'':'s'}`):r<0?t(`换 ${-r} 次`,`${-r} swap${r===-1?'':'s'}`):t('平手','Tie');
        msg=`${kind(m.kind)} · ${m.score}${t(' 分','')} · ${fx}`;
        const keep=left&&t(`留${kind(left.eval.kind)}`,`Keep ${kind(left.eval.kind).toLowerCase()}`);
        sub=[wildAs(m),keep].filter(Boolean).join(' · ');
        valid=true;
      }catch{msg=t('四张牌需要同点','Four cards must match');sub=t('点已选的牌可取消。','Tap a raised card to remove it.')}
    }
    comparePreview(ids,value);
    $('#feedback').innerHTML=`<strong>${msg}</strong><div>${sub}</div>`;
    $('#try-play').disabled=!valid;$('#clear').disabled=!selected.size;
    remember();
  }
  $('#demo').onclick=e=>{
    const btn=e.target.closest('[data-id]');
    if(btn){
      const id=+btn.dataset.id;
      if(selected.has(id))selected.delete(id);
      else if(selected.size<4)selected.add(id);
      else return;
      sound('tap');preview();
    }
  };
  $('#clear').onclick=()=>{selected.clear();preview();sound('undo')};
  $('#plans').onclick=e=>{
    const b=e.target.closest('[data-plan]');if(!b)return;
    selected.clear();plans[+b.dataset.plan].cards.forEach(id=>selected.add(id));preview();sound('swap');
    if(matchMedia('(max-width:850px)').matches)$('#demo').scrollIntoView({block:'nearest'});
  };
  $('#try-play').onclick=()=>{if(valid)location.href=V3.pageUrl('play.html?lesson='+[...selected].join('.')+'&start=1')};
  preview();
  const cities=[4,25,26,40];
  const deckUrl=returning?V3.tableLink('deck.html')+'&view=all':'deck.html?view=all';
  $('#explore').innerHTML=`<div class="section-heading"><h2 id="city-title">${t('牌上的深圳','Shenzhen in the cards')}</h2>
    <a class="text-link" href="${deckUrl}">${t('看全部 52 张','See all 52')}${icon('arrow')}</a></div>
    <div class="coast">${cities.map(id=>{
      const scene=SZLandmarks[id],title=en?scene.en:scene.zh;
      const key=['spade','heart','club','diamond'][GK.suit(id)]+'-'+GK.rankLabel(GK.rank(id));
      return `<a href="${deckUrl}&amp;card=${key}"><div class="view"><img src="landmarks/${key}.svg" alt="" width="300" height="340" loading="lazy"></div>
        <span class="location">${face(id)}<span>${title}</span></span></a>`;
    }).join('')}</div>`;
})();
