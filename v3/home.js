(function(){
  'use strict';
  const {t,en,card,face,kind,wildAs,pip,icon,sound,store,daily}=V3;
  const $=s=>document.querySelector(s);
  document.title=t('深圳花牌 · 三张牌，打出花。','3Card Royale · A game from Shenzhen');
  const name=t('深圳花牌','3Card Royale');
  const signature=en?'<span>3Card</span><span>Royale</span>':
    '<span><img class="wordmark" src="../assets/wordmark-zh.svg" alt=""></span>'.repeat(2);
  $('#copy').innerHTML=`<h1 id="name" aria-label="${name}">${signature}</h1>
    <p>${t('一副牌，两个人，三张牌，打出花。','A three-card duel from Shenzhen.')}</p>`;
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
  const aces=GK.evaluate([12,25,13],2);
  const flip=t('翻开花牌','Flip the flower card');
  $('.fan').innerHTML=`${card(12)}${card(25)}<button class="turn" aria-label="${flip}" aria-pressed="false">
      <span class="leaf">${card(null,{back:true})}${card(13,{level:2,move:aces})}</span></button>`;
  const flipLabel=$('#flip-label'),turn=$('.turn');
  flipLabel.innerHTML=icon('flip')+flip;
  function showFlower(){
    const open=turn.getAttribute('aria-pressed')!=='true';
    turn.setAttribute('aria-pressed',String(open));
    $('.fan').classList.toggle('open',open);
    turn.setAttribute('aria-label',open?t('翻回牌背','Turn face down'):flip);
    flipLabel.title=turn.getAttribute('aria-label');
    flipLabel.innerHTML=open?
      face(13)+t(' 当 ',' plays as ')+face(aces.wild.as)+'　'+t(`三炸 · ${aces.score} 分`,`Three aces · ${aces.score} pts`):
      icon('flip')+flip;
    sound(open?'play':'undo');
  }
  flipLabel.setAttribute('aria-live','polite');
  flipLabel.onclick=$('.fan').onclick=showFlower;
  function start(){
    const saved=store.get('match')?.game;
    const live=saved&&saved.phase!=='match_over';
    $('#start').innerHTML=`<div class="row">
      <a class="btn big primary" href="play.html">${live?t('继续对局','Resume'):t('开始对局','Play now')}${icon('arrow')}</a>
      <a class="btn big" href="#lesson"> ${t('新手试牌','Try a hand')}</a></div>
      ${live?`<span class="resume">${t('第 '+saved.game+' 局 · 第 '+saved.round+' 轮','Game '+saved.game+' · Round '+saved.round)}</span>`:''}`;
  }
  start();window.addEventListener('pageshow',start);
  $('#intro').innerHTML=`<h2>${t('这手，你怎么守？','How would you defend?')}</h2>
    <p>${t('对手出了同花顺。多换一次牌，还是留三炸反攻？','Your rival played a straight flush. Take an extra swap or save three 3s for your attack?')}</p>
    <p>${t('这局的','The flower card,')} ${face(13)}${t(' 是花牌，能帮你补齐牌型。',', is wild this game. It takes the best legal value.')}</p>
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
