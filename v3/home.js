(function(){
  'use strict';
  const {t,en,card,face,kind,wildAs,pip,icon,sound,store,daily}=V3;
  const $=s=>document.querySelector(s);
  document.title=t('深圳花牌 · 三张牌，打出花。','3Card Royale · A game from Shenzhen');
  $('#copy').innerHTML=`<h1 id="name"><img class="wordmark" src="../assets/wordmark-${en?'en':'zh'}.svg" alt="${t('深圳花牌','3Card Royale')}"></h1>
    <p>${t('一副牌，两个人，三张牌，打出花。','A three-card duel from Shenzhen.')}</p>`;
  const style=document.createElement('style');
  style.textContent=SZShareAssets.cityStyle.replaceAll('.sz-bloom','#city');
  $('#city').append(style);$('#city').insertAdjacentHTML('beforeend',SZBloomAssets.city);
  const aces=GK.evaluate([12,25,13],2);
  const flip=t('翻开花牌','Flip the flower card');
  $('.fan').innerHTML=`${card(12)}${card(25)}<button class="turn" aria-label="${flip}" aria-pressed="false">
      <span class="leaf">${card(null,{back:true})}${card(13,{level:2,move:aces})}</span></button>`;
  const flipLabel=$('#flip-label'),turn=$('.turn');
  flipLabel.innerHTML=icon('undo')+flip;
  function showFlower(){
    const open=turn.getAttribute('aria-pressed')!=='true';
    turn.setAttribute('aria-pressed',String(open));
    turn.setAttribute('aria-label',open?t('翻回牌背','Turn face down'):flip);
    flipLabel.title=turn.getAttribute('aria-label');
    flipLabel.innerHTML=open?
      face(13)+t(' 当 ',' plays as ')+face(aces.wild.as)+'　'+t(`三炸 · ${aces.score} 分`,`Three aces · ${aces.score} pts`):
      icon('undo')+flip;
    sound(open?'play':'undo');
  }
  flipLabel.setAttribute('aria-live','polite');
  flipLabel.onclick=turn.onclick=showFlower;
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
    <p>${t('对手打出了同花顺，值 4 分。用你的 8 张手牌压过它，赢得换牌机会。','Beat a 4-point straight flush to earn swaps. Choose from your eight cards.')}</p>
    <p>${t('这局的','The flower card,')} ${face(13)}${t(' 是花牌，能替你补成最强牌型。',', is wild this game. It takes the best legal value.')}</p>
    <div id="plans"><button data-plan="0">${icon('bolt')}${t('试试四炸','Four of a kind')}</button><button data-plan="1">${icon('stack')}${t('留住三炸','Save a triple')}</button></div>
    <a class="text-link" href="rules.html">${t('看牌型和规则','Hand ranks and rules')} ${icon('arrow')}</a>`;
  const g=new GK.Game(2,{first:1,record:false});
  g.aiStep();
  const v=g.view(0),plans=V3Tactics.suggest(v),selected=new Set();
  const hand=v.hand.slice().sort((a,b)=>Number(b===13)-Number(a===13)||GK.rank(b)-GK.rank(a)||a-b);
  $('#demo').innerHTML=`<div class="op"><span>${t('对手进攻','Attack')}</span><div>${v.attackMove.cards.slice().sort((a,b)=>a-b).map(id=>card(id)).join('')}</div><b>${t('同花顺 · 4 分','Straight flush · 4')}</b></div>
    <div class="dealer"><span>${t('你的手牌','Your hand')}</span><button id="clear">${icon('undo')} ${t('重选','Clear')}</button></div>
    <div class="trial-hand">${hand.map(id=>`<button data-id="${id}" aria-label="${GK.label(id)}">${card(id,{level:2})}</button>`).join('')}</div>
    <div class="demo-actions"><div id="feedback" aria-live="polite"></div><button class="btn primary" id="try-play">${t('防守','Defend')}${icon('arrow')}</button></div>`;
  let valid=false;
  function preview(){
    document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',selected.has(+b.dataset.id)));
    document.querySelectorAll('[data-plan]').forEach((b,i)=>b.setAttribute('aria-pressed',plans[i].cards.length===selected.size&&plans[i].cards.every(c=>selected.has(c))));
    let msg=t(`再选 ${3-selected.size} 张牌`,`Pick ${3-selected.size} more`), sub=t('也可用 4 张同点牌出四炸。','You can also play four of a kind.');
    const ids=[...selected];valid=false;
    if(ids.length>=3){
      try{
        const m=GK.evaluate(ids,2),r=GK.outcome(v.attackMove,m).effectiveDelta;
        const left=V3Tactics.remaining(v,ids);
        const fx=r>0?t(`受 ${r} 伤`,`${r} wounds`):r<0?t(`换 ${-r} 次`,`${-r} swap${r===-1?'':'s'}`):t('平手','Tie');
        msg=`${kind(m.kind)} ${m.score} · ${fx}`;
        sub=[wildAs(m),m.score===v.attackMove.score&&r!==0?t('同型比点','Rank tiebreak'):null,left&&t(`留${kind(left.eval.kind)}`,`Keep ${kind(left.eval.kind)}`)].filter(Boolean).join(' · ');
        valid=true;
      }catch{msg=t('四张牌需要同点','Four cards must match');sub=t('点已选的牌可取消。','Tap a raised card to remove it.')}
    }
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
  const day=String(daily());
  const dirs=[
    ['calendar',t('每日同局','Daily deal'),t(`${day.slice(4,6)} 月 ${day.slice(6)} 日 · 同一天，同一手开局。`,'A shared opening deal for everyone today.'),'play.html?daily=1'],
    ['cards',t('牌型图鉴','Hand ranks'),t('从高牌到五炸，试着比一比。','Compare all eight hand types.'),'rules.html'],
    ['trophy',t('AI 竞技场','AI Arena'),t('查看对局数据和策略排名。','Explore the policy leaderboard.'),'../arena.html?lang='+V3.lang]
  ];
  $('#explore').innerHTML=dirs.map(([i,title,desc,url])=>`<a href="${url}">${icon(i)}<div><h3>${title}</h3><p>${desc}</p></div>${icon('next')}</a>`).join('');
})();
