// Three short, playable situations. All previews use disposable games. Only
// the final play button starts a practice table and writes to its save slot.
(function(){
  'use strict';
  const {t,card,face,kind,icon,sound}=V3;
  const $=s=>document.querySelector(s);
  const modes=$('#modes'),demo=$('#demo'),intro=$('#intro');
  const topics={
    attack:{
      name:t('进攻','Attack'),title:t('这一手，怎么攻？','What would you lead?'),
      rule:t('选三张牌进攻。赢几分，对手就受几伤。先满五伤的人输掉这局。','Lead with three cards. Each point you win deals one wound. Five wounds lose the game.'),
      tip:t(`用 ${face(13)} 补成三张 A，或是打出黑桃同花，把花牌留在手里。`,`Use the wild ${face(13)} to make three aces, or lead with spades and keep your wild.`),
      choices:[t('三张 A','Three aces'),t('黑桃同花','Spade flush')],
      cards:[V3.coverHand,[12,7,2]]
    },
    defense:{
      name:t('防守','Defend'),title:t('这手，你怎么守？','How would you defend?'),
      rule:t('对手出了同花顺。防守赢几分，就能换几次牌。','Beat the straight flush. Each point you win earns a swap.'),
      tip:t(`用 ${face(13)} 凑四炸能多换一次。也可以用同花顺赢下这手，留三张 3 反攻。`,`Use the wild ${face(13)} for four of a kind and two swaps. Or win with a straight flush and keep three 3s for your next turn.`),
      choices:[t('试试四炸','Four of a kind'),t('留住三炸','Keep three 3s')]
    },
    wounds:{
      name:t('伤牌','Wounds'),title:t('受了伤，照样反攻。','Play your wounds.'),
      rule:t('三张伤牌都能和手牌一起出。用掉的伤牌会原位补回，伤数不变。','You can play any of your three wound cards. Each one is replaced after the hand. You still have three wounds.'),
      tip:t(`用伤牌 ${face(11)} 接上手里的 ${face(48)} 和 ${face(49)}，或拿两张黑桃伤牌配花牌。`,`Play ${face(11)} with ${face(48)} and ${face(49)} for a straight, or use both spades from your wounds with the wild.`),
      choices:[t('借 K 凑顺子','Straight'),t('凑黑桃同花','Spade flush')],
      cards:[[11,48,49],[11,3,13]]
    }
  };
  const rules=V3.query.get('from')==='table'?V3.tableLink('rules.html'):'rules.html';
  modes.setAttribute('aria-label',t('练习内容','Choose a lesson'));
  modes.innerHTML=Object.entries(topics).map(([key,item])=>
    `<button data-mode="${key}" aria-controls="intro demo">${item.name}</button>`).join('');
  const saved=history.state?.home;
  const drafts=new Map();
  let mode,v,defending,selected,choices,start,valid;
  function remember(){
    drafts.set(mode,[...selected]);
    const home={...history.state?.home,mode,cards:[...selected]};
    try{history.replaceState({...history.state,home},'')}catch{}
  }
  function choose(key){
    mode=key;
    const topic=topics[mode],lead=mode==='attack';
    defending=mode==='defense';
    const g=new GK.Game(lead?103:2,{first:lead?0:1,record:false});
    if(!lead)g.aiStep();
    if(mode==='wounds'){g.play(0,[1,19,40]);g.advance()}
    start=g.save();v=g.view(0);
    choices=topic.cards||V3Tactics.suggest(v).slice(0,2).map(p=>p.cards);
    const list=drafts.get(mode)??(mode===saved?.mode?saved.cards:null)??(defending?[]:choices[0]);
    selected=new Set(Array.isArray(list)&&list.length<=4&&list.every(id=>g.available(0).includes(id))?list:[]);
    for(const b of modes.children)b.setAttribute('aria-pressed',b.dataset.mode===mode);
    intro.innerHTML=`<h2 id="trial-title">${topic.title}</h2>
      <p>${topic.rule}</p><p>${topic.tip}</p>
      <div id="plans" role="group" aria-label="${t('试选手牌','Try a play')}">
        ${topic.choices.map((label,i)=>`<button data-plan="${i}">${icon(i?'stack':'bolt')}${label}</button>`).join('')}
      </div>
      <div class="learn-links"><a class="text-link" href="${rules}">${t('完整规则','Rules')}${icon('arrow')}</a>
      <a class="text-link" href="${V3.media}rules-print.${V3.lang}.pdf" download>${t('规则卡','Print rules')} · PDF ${icon('download')}</a></div>`;
    const button=id=>`<button data-id="${id}">${card(id,{level:v.flowerLevel})}</button>`;
    const wounds=v.table.length?`<div class="practice-wounds"><span>${t('伤牌','Wounds')}</span>
      ${v.table.map(x=>button(x.card)).join('')}${`<i aria-hidden="true"><svg viewBox="21 10 22 28">${SZBloomAssets.bract}</svg></i>`.repeat(GK.deathThreshold(g.version)-v.table.length)}</div>`:'';
    demo.innerHTML=`<div class="op"></div>${wounds}
      <div class="dealer"><span>${t('你的手牌','Your hand')}</span><button id="clear">${icon('undo')} ${t('重选','Clear')}</button></div>
      <div class="trial-hand">${V3.sorted(v.hand,v.flowerLevel).map(button).join('')}</div>
      <div class="demo-actions"><div id="feedback" aria-live="polite"></div><button class="btn primary" id="try-play">${mode==='wounds'?t('反攻','Attack'):topic.name}${icon('arrow')}</button></div>`;
    preview();
  }
  function sortTrial(){
    const row=$('.trial-hand');
    V3.sorted(v.hand,v.flowerLevel).forEach(id=>row.append(row.querySelector('[data-id="'+id+'"]')));
  }
  window.addEventListener('pageshow',sortTrial);
  window.addEventListener('storage',e=>{if(e.key==='sz3.sort')sortTrial()});
  function comparePreview(attack,defense,result){
    function side(move,i){
      const ours=defending===Boolean(i);
      const title=i?(ours?t('你的防守','Your defense'):t('对手防守','Rival defense')):
        (ours?t('你的进攻','Your attack'):t('对手进攻','Rival attack'));
      const label=move?.kind!=null?kind(move.kind)+' · '+move.score:ours?t('选牌中','Selecting'):t('等你出牌','Waiting');
      return `<div class="side${result?.winner===i?' winner':''}"><span>${title}</span>${V3.spread(move,v.flowerLevel,result?.keys?.[i])}<b>${label}</b></div>`;
    }
    const field=$('.op');
    V3.previewWild(field,()=>{field.innerHTML=side(attack,0)+V3.comparator(result)+side(defense,1)});
  }
  function preview(){
    for(const b of demo.querySelectorAll('[data-id]'))b.setAttribute('aria-pressed',selected.has(+b.dataset.id));
    for(const [i,b] of [...$('#plans').children].entries()){
      b.setAttribute('aria-pressed',choices[i].length===selected.size&&choices[i].every(id=>selected.has(id)));
    }
    const cards=[...selected];
    let msg=cards.length?t(`再选 ${3-cards.length} 张牌`,`Pick ${3-cards.length} more`):t('选 3 张牌'+(mode==='wounds'?'反攻':topics[mode].name),'Pick 3 cards');
    let sub=mode==='wounds'?t('伤牌和手牌可以一起选。','Mix wound cards and hand cards.'):t('点牌，也可以试试推荐组合。','Tap a card or try a suggested play.');
    let value;
    if(cards.length>=3){
      try{value=GK.evaluate(cards,v.flowerLevel)}
      catch{msg=t('四张牌需要同点','Four cards must match');sub=t('点已选的牌可取消。','Tap a raised card to remove it.')}
    }
    valid=!!value;
    const mine=cards.length?{...value,cards}:null;
    let rival=v.attackMove;
    if(valid&&!defending){
      // Show only the response the standard opponent would actually play.
      const trial=GK.Game.restore(start);
      trial.play(0,cards);trial.aiStep();
      rival=trial.lastCombat.moves[1];
    }
    const a=defending?rival:mine,d=defending?mine:rival,result=V3.comparison(a,d);
    if(result){
      const n=Math.abs(result.delta);
      const wounds=t(`${defending?'你':'对手'}受 ${n} 伤`,`${defending?'You take':'Rival takes'} ${n} wound${n===1?'':'s'}`);
      const swaps=t(`${defending?'你':'对手'}可换 ${n} 次`,`${defending?'You get':'Rival gets'} ${n} swap${n===1?'':'s'}`);
      msg=result.delta>0?wounds:result.delta<0?swaps:t('平手','Tie');
      const left=V3Tactics.remaining(v,cards);
      const keep=left&&t(`留${kind(left.eval.kind)}`,`Keep ${kind(left.eval.kind).toLowerCase()}`);
      sub=[V3.wildAs(value),keep].filter(Boolean).join(' · ');
    }
    comparePreview(a,d,result);
    $('#feedback').innerHTML=`<strong>${msg}</strong><div>${sub}</div>`;
    $('#try-play').disabled=!valid;$('#clear').disabled=!selected.size;
    remember();
  }
  modes.onclick=e=>{
    const b=e.target.closest('[data-mode]');
    if(b&&b.dataset.mode!==mode){choose(b.dataset.mode);sound('tap')}
  };
  intro.onclick=e=>{
    const b=e.target.closest('[data-plan]');if(!b)return;
    selected=new Set(choices[+b.dataset.plan]);preview();sound('swap');
    if(matchMedia('(max-width:850px)').matches)demo.scrollIntoView({block:'nearest'});
  };
  demo.onclick=e=>{
    const btn=e.target.closest('[data-id]');
    if(btn){
      const id=+btn.dataset.id;
      if(selected.has(id))selected.delete(id);
      else if(selected.size<4)selected.add(id);
      else return;
      sound('tap');preview();
    }else if(e.target.closest('#clear')){
      selected.clear();preview();sound('undo');
    }else if(valid&&e.target.closest('#try-play')){
      const ids=[...selected].join('.');
      location.href=V3.pageUrl('play.html?lesson='+(defending?ids:mode+'&move='+ids)+'&start=1');
    }
  };
  choose(Object.hasOwn(topics,saved?.mode)?saved.mode:'defense');
})();
