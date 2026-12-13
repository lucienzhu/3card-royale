(function(){
  'use strict';
  const {t,en,card,face,kind,wildAs,icon,sound,store,daily}=V3;
  const $=s=>document.querySelector(s);
  document.title=t('深圳花牌 · 三张牌，打出花。','3Card Royale · A game from Shenzhen');
  const name=t('深圳花牌','3Card Royale');
  $('#name').setAttribute('aria-label',name);
  $('#name').innerHTML=`<img class="wordmark" src="../assets/wordmark-${en?'en':'zh'}.svg" alt="${name}">`;
  $('#tagline').textContent=t('一副牌，两个人，三张牌，打出花。','Two players. Three cards. One wild twist.');
  function dailyPreview(){
    const seed=daily(),day=String(seed);
    const deal=new GK.Game(seed,{record:false}).view(0);
    const previewHand=deal.hand.slice().sort((a,b)=>Number(b===13)-Number(a===13)||GK.rank(b)-GK.rank(a)||a-b);
    const progress=store.get('daily')?.game;
    const active=progress?.seed===seed&&progress.phase!=='match_over';
    $('.hero-foot').innerHTML=`<a href="play.html?daily=1">
      <span class="issue">${icon('calendar')}<b>${t('每日同局','Daily deal')}</b><time datetime="${day.slice(0,4)}-${day.slice(4,6)}-${day.slice(6)}">${day.slice(4,6)} / ${day.slice(6)}</time></span>
      <span class="deal">${previewHand.map(id=>id===13?'<span class="daily-wild">'+face(id)+'</span>':face(id)).join('')}</span>
      <span class="join">${active?t('继续今日对局','Resume today’s deal'):t('挑战今日手牌','Play today’s hand')} ${icon('upRight')}</span></a>`;
  }
  dailyPreview();
  window.addEventListener('pageshow',e=>{if(e.persisted)dailyPreview()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)dailyPreview()});
  // Keep the 2♥ face up and reveal the same second index as on the table.
  const aces=GK.evaluate(V3.coverHand,2),fan=$('.fan'),label=$('#flip-label');
  const ask=t('花牌怎么玩','How it works');
  const [spade,club,wild]=V3.coverHand;
  fan.innerHTML=card(spade)+card(club)+`<span class="leaf">${card(wild,{level:2})}${card(wild,{level:2,move:aces})}</span>`;
  function showFlower(open){
    fan.setAttribute('aria-pressed',String(open));
    fan.setAttribute('aria-label',open?t('三炸，上滑打出或点按收起','Three aces. Swipe up to play or tap to close'):t('两张 A 和一张红桃 2，点开花牌','Two aces and a two of hearts. Reveal the wild.'));
    label.innerHTML=open?`<span>${face(13)}${t(' 当 ',' as ')}${face(aces.wild.as)}</span><b>${t('三炸','Three aces')} · ${aces.score} ${t('分','pts')}</b>`:'';
    $('#tagline').textContent=open?t('这局红桃 2 是花牌，可以当任意一张牌。','The 2 of hearts is wild. It can stand for any card.'):t('一副牌，两个人，三张牌，打出花。','Two players. Three cards. One wild twist.');
    $('#learn').hidden=open;
    $('#practice').hidden=!open;
    $('#start').classList.toggle('trying',open);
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
    const cards=[...fan.querySelectorAll(':scope>.pc,.leaf>.pc:not(.declared)')].map(el=>{
      const r=el.getBoundingClientRect();
      const matrix=new DOMMatrix(getComputedStyle(el.closest('.leaf')||el).transform);
      return {id:Number(el.dataset.face),x:r.left+r.width/2,y:r.top+r.height/2,w:el.offsetWidth,angle:Math.atan2(matrix.b,matrix.a)*180/Math.PI};
    });
    try{sessionStorage.setItem('sz3.deal',JSON.stringify({strike,cards,time:Date.now()}))}catch{}
    if(strike)location.href='play.html?lesson=aces&start=1&strike=1';
  }
  fan.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    ignoreTap=false;
    // Until the player explicitly reveals the hand, keep normal page scrolling.
    if(fan.getAttribute('aria-pressed')!=='true')return;
    gesture={y:e.clientY,id:e.pointerId,moved:false};
    fan.setPointerCapture(e.pointerId);
  };
  fan.onpointermove=e=>{
    if(gesture?.id===e.pointerId){
      const distance=gesture.y-e.clientY;
      if(Math.abs(distance)>8||gesture.moved){
        gesture.moved=true;
        art.classList.add('pull');
        art.classList.toggle('ready',distance>=54);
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
    if(gesture.y-e.clientY>=54)flight(true);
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
    if(e.key==='Escape'){reset();showFlower(false)}
  });
  function start(){
    const saved=store.get('match')?.game;
    const live=saved&&saved.phase!=='match_over';
    const play=live?t('继续对局','Resume'):t('开始对局','Play now');
    $('#start').innerHTML=`<div class="row">
      <a class="btn big primary" href="play.html">${play}</a>
      <button class="btn big" id="learn">${ask}${icon('next')}</button>
      <a class="btn big" id="practice" href="play.html?lesson=aces&amp;start=1">${t('试打这手','Try this hand')}${icon('next')}</a></div>
      ${live?`<span class="resume">${t('第 '+saved.game+' 局 · 第 '+saved.round+' 轮','Game '+saved.game+' · Round '+saved.round)}</span>`:''}`;
    $('#learn').onclick=()=>{fan.click();$('#practice').focus({preventScroll:true})};
    $('#practice').onclick=e=>{if(!e.metaKey&&!e.ctrlKey)flight(false)};
    showFlower(fan.getAttribute('aria-pressed')==='true');
  }
  start();
  window.addEventListener('pageshow',()=>{played=ignoreTap=false;reset();start()});
  $('.foot-in .brand').innerHTML=`<img class="signature" src="signature-light.svg" alt="深圳花牌 · 3Card Royale">`;
  const syncSignature=()=>$('.signature').src='signature-'+document.documentElement.dataset.theme+'.svg';
  syncSignature();
  new MutationObserver(syncSignature).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  $('#intro').innerHTML=`<h2>${t('这手，你怎么守？','How would you defend?')}</h2>
    <p>${t('对手出了同花顺。选三张牌防守，赢几分就能换几次牌。','Beat the straight flush with three cards. Each point you win earns a swap.')}</p>
    <p>${face(13)}${t(' 是花牌。用它凑四炸能多换一次。也可以留着三张 3，下一手反攻。',' is wild. Play four of a kind for an extra swap, or save three 3s for your counterattack.')}</p>
    <div id="plans"><button data-plan="0">${icon('bolt')}${t('试试四炸','Four of a kind')}</button><button data-plan="1">${icon('stack')}${t('留住三炸','Save a triple')}</button></div>
    <a class="text-link" href="rules.html">${t('看牌型和规则','Hand ranks and rules')} ${icon('arrow')}</a>`;
  const g=new GK.Game(2,{first:1,record:false});
  g.aiStep();
  const v=g.view(0),plans=V3Tactics.suggest(v),selected=new Set();
  const hand=v.hand.slice().sort((a,b)=>Number(b===13)-Number(a===13)||GK.rank(b)-GK.rank(a)||a-b);
  $('#demo').innerHTML=`<div class="op"></div>
    <div class="dealer"><span>${t('你的手牌','Your hand')}</span><button id="clear">${icon('undo')} ${t('重选','Clear')}</button></div>
    <div class="trial-hand">${hand.map(id=>`<button data-id="${id}" aria-label="${GK.label(id)}">${card(id,{level:2})}</button>`).join('')}</div>
    <div class="demo-actions"><div id="feedback" aria-live="polite"></div><button class="btn primary" id="try-play">${t('防守','Defend')}${icon('arrow')}</button></div>`;
  let valid=false;
  function comparePreview(cards,value){
    const a=v.attackMove,d=cards.length?{...value,cards}:null;
    const comparison=V3.comparison(a,d);
    function side(move,i){
      const title=i?t('你的防守','Your defense'):t('对手进攻','Rival attack');
      const label=move?.kind!=null?kind(move.kind)+' · '+move.score:t('选牌中','Selecting');
      return `<div class="side${comparison?.winner===i?' winner':''}"><span>${title}</span>${V3.spread(move,2,comparison?.keys?.[i])}<b>${label}</b></div>`;
    }
    $('.op').innerHTML=side(a,0)+V3.comparator(comparison)+side(d,1);
  }
  function preview(){
    document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',selected.has(+b.dataset.id)));
    document.querySelectorAll('[data-plan]').forEach((b,i)=>b.setAttribute('aria-pressed',plans[i].cards.length===selected.size&&plans[i].cards.every(c=>selected.has(c))));
    let msg=t(`再选 ${3-selected.size} 张牌`,`Pick ${3-selected.size} more`), sub=t('也可用 4 张同点牌出四炸。','You can also play four of a kind.');
    const ids=[...selected];valid=false;let value;
    if(ids.length>=3){
      try{
        const m=GK.evaluate(ids,2),r=GK.outcome(v.attackMove,m).effectiveDelta;
        value=m;
        const left=V3Tactics.remaining(v,ids);
        const fx=r>0?t(`受 ${r} 伤`,`${r} wounds`):r<0?t(`换 ${-r} 次`,`${-r} swap${r===-1?'':'s'}`):t('平手','Tie');
        msg=`${kind(m.kind)} · ${m.score}${t(' 分','')} · ${fx}`;
        sub=[wildAs(m),left&&t(`留${kind(left.eval.kind)}`,`Keep ${kind(left.eval.kind)}`)].filter(Boolean).join(' · ');
        valid=true;
      }catch{msg=t('四张牌需要同点','Four cards must match');sub=t('点已选的牌可取消。','Tap a raised card to remove it.')}
    }
    comparePreview(ids,value);
    $('#feedback').innerHTML=`<strong>${msg}</strong><div>${sub}</div>`;
    $('#try-play').disabled=!valid;$('#clear').disabled=!selected.size;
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
  $('#try-play').onclick=()=>{if(valid)location.href='play.html?lesson='+[...selected].join('.')+'&start=1'};
  preview();
  const dirs=[
    ['stack',t('概率研究','Odds'),t('一手三炸有多难拿到？','What are the odds of a triple?'),'../probability.html?lang='+V3.lang],
    ['cards',t('牌型图鉴','Hand ranks'),t('从高牌到五炸，试着比一比。','Compare all eight hand types.'),'rules.html'],
    ['trophy',t('AI 竞技场','AI Arena'),t('查看对局数据和策略排名。','Explore the policy leaderboard.'),'../arena.html?lang='+V3.lang]
  ];
  $('#explore').innerHTML=dirs.map(([i,title,desc,url])=>`<a href="${url}">${icon(i)}<div><h3>${title}</h3><p>${desc}</p></div>${icon('next')}</a>`).join('');
})();
