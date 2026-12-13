(function(){
  'use strict';
  const {t,kind,card,face,icon,store,sound,wildAs,themePref,reference}=V3;
  const match=BayMatch, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const rank=GK.rankLabel, sheet=$('#sheet'), sel=new Set();

  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const who=i=>i?t('对手','Rival'):t('你','You');
  const labels={power:t('本手最强','Most power'),reserve:t('保留后手','Save strength'),efficient:t('节省手牌','Use fewer cards')};
  const names={match:t('自由对局','Free play'),lesson:t('新手试牌','Practice'),daily:t('每日同局','Daily deal'),seed:t('同局挑战','Shared deal')};
  const speed=()=>({slow:1250,fast:220,normal:650}[store.get('speed')]||650);
  let g=match.game,tab='advice',timer,toastTimer,plans=[],options=[],reviewIndex=0,remembered=false;
  const mine=()=>g.currentActor()===0;
  const picking=()=>mine()&&['attack','defend'].includes(g.phase);
  const swapping=()=>mine()&&g.phase==='refresh';
  const done=()=>['game_over','match_over'].includes(g.phase);
  const wild=()=>g.flowerLevel+11;
  const points=m=>`${kind(m.kind)} · ${m.score}${t(' 分','')}`;
  const lineup=ids=>ids.map(face).join(' ');
  const idsOf=o=>o.zone==='table'?g.players[o.who??0].table[o.index].card:g.players[o.who??0].hand[o.index];
  const valid=()=>{
    if(sel.size<3)return null;
    try{return GK.evaluate([...sel],g.flowerLevel)}catch{return null}
  };
  const sorted=ids=>ids.slice().sort((a,b)=>Number(b===wild())-Number(a===wild())||(store.get('sort')==='suit'?GK.suit(a)-GK.suit(b):0)||GK.rank(b)-GK.rank(a)||a-b);
  const action=(act,text,style='',off=false)=>`<button data-action="${act}" class="btn ${style}" ${off?'disabled':''}>${text}</button>`;
  const tool=(act,i,text,style='')=>`<button class="ib ${style}" data-action="${act}" title="${text}" aria-label="${text}">${icon(i)}</button>`;
  const aLabel=t('进攻','Attack'),dLabel=t('防守','Defend');
  const host=t('回到首页','Home'), help=t('牌型速查','Quick rules'), setting=t('设置','Settings');
  const coach=t('出牌建议','Suggestions'), logLabel=t('逐手复盘','Review');
  document.title=`${names[match.slot]} · ${t('深圳花牌','3Card Royale')}`;
  $('#home').innerHTML=icon('back')+'<img src="../brand-mark.svg" alt=""><span>'+t('深圳花牌','3Card Royale')+'</span>';
  $('#home').setAttribute('aria-label',host);
  $('#tools').innerHTML=`<button class="ib large" data-sound></button>${tool('log','log',logLabel,'compact')}${tool('rules','book',help)}${tool('settings','settings',setting)}`;
  $('#close').innerHTML=icon('close');$('#close').setAttribute('aria-label',t('关闭','Close'));
  V3.refresh();
  function toast(msg){
    const el=$('#toast');el.textContent=msg;el.hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2200);
  }
  function open(title,body,mode=''){
    clearTimeout(timer);sheet.dataset.mode=mode;
    $('#heading').textContent=title;$('#body').innerHTML=body;
    if(!sheet.open)sheet.showModal();
    $('#body').scrollTop=0;
  }
  function schedule(){
    clearTimeout(timer);
    if(sheet.open||document.hidden)return;
    if(g.currentActor()===1)timer=setTimeout(()=>{
      match.ai();sound(g.phase==='refresh'?'swap':'play');step();
    },speed());
    else if(g.phase==='resolved'&&store.get('auto',false))timer=setTimeout(advance,speed()*1.65+680);
  }
  document.addEventListener('visibilitychange',schedule);
  sheet.addEventListener('close',schedule);
  sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
  function effect(n){
    return n>0?t(`受 ${n} 伤`,`${n} wound${n===1?'':'s'}`):n<0?t(`换牌 ${-n} 次`,`${-n} swap${n===-1?'':'s'}`):t('平手','Tie');
  }
  function previewEffect(n,count,pool=g.players[0]){
    // Spent wounds refill before swapping. Only a completely empty player has no source.
    return n<0&&!pool.table.length&&count===pool.hand.length
      ?t('守住了，无牌可换','Defended, no cards to swap'):effect(n);
  }
  function outcome(m){
    if(m.action==='none')return m.effectiveDelta===0?t('平手 · 无事发生','Tie · No effect'):t('没有牌可换','No cards to swap');
    return `${who(1-m.attacker)} · ${effect(m.effectiveDelta)}`;
  }
  function why(m){
    const a=m.moves[m.attacker],b=m.moves[1-m.attacker];
    if(m.reason==='exact_tie')return t('牌型和点数完全相同。','Hand and ranks match exactly.');
    if(m.reason==='type')return t(`攻守相差 ${Math.abs(a.score-b.score)} 分。`,`Point difference: ${Math.abs(a.score-b.score)}.`);
    const i=a.rankKey.findIndex((r,i)=>r!==b.rankKey[i]);
    const [hi,lo]=[a.rankKey[i],b.rankKey[i]].sort((a,b)=>b-a).map(rank);
    return t(`同型比点，${hi} 大于 ${lo}，按 1 分结算。`,`Same hand, ${hi} beats ${lo} for 1.`);
  }
  function seat(i){
    const p=g.players[i],n=p.table.length;
    const tag=i?(store.get('ai')==='easy'&&match.slot==='match'?t('休闲 AI','Easy AI'):t('标准 AI','Standard AI')):who(0);
    const badge=`<div class="player ${i?'enemy':''}"><div><span class="emblem">${SZFlowerMark}</span><b>${tag}</b><span>Lv. ${rank(p.level)}</span></div>
        <div class="meter"><span>${t('伤势','Wounds')}</span><span class="marks">${[1,2,3,4,5].map(j=>`<svg class="${j<=n?'hit':''}" viewBox="22 11 20 26" aria-hidden="true">${SZBloomAssets.bract}<circle cx="32" cy="30.6" r="2.4"/></svg>`).join('')}</span>${n}/5</div></div>`;
    const pick=id=>(picking()||swapping())&&!i?`<button class="pick" data-card="${id}" aria-label="${GK.label(id)}${id===wild()?t(' 花牌',' wild'):''}" aria-pressed="${sel.has(id)}">${card(id,{level:g.flowerLevel})}</button>`:card(id,{level:g.flowerLevel});
    const wounds=`<div class="wounds ${n>4?'many':''}">${n?`<small>${t('伤牌','Wounds')}</small>`:''}${p.table.map(x=>x.card===null?'<span class="empty"></span>':pick(x.card)).join('')}</div>`;
    const rack=i?`<div class="backs">${Array.from({length:p.hand.length},(_,i)=>card(0,{back:true})).join('')}</div>`:
      `<div class="rack">${sorted(p.hand).map(id=>picking()||swapping()?pick(id):'<span class="held">'+pick(id)+'</span>').join('')}</div>`;
    const detail=i?`<div class="pile">${icon('stack')} ${t('牌库','Deck')} ${g.stock.length}<br>${t('弃牌','Discard')} ${g.discard.length}</div>`:
      `<div class="sort">${tool('sort','sort',t('按花色或点数排序','Sort by suit or rank'))}</div>`;
    return `${badge}${detail}${i?rack+wounds:wounds+rack}`;
  }
  function spread(m,level=g.flowerLevel){
    // Sort a straight by the rank played. Keep the wild visible at the end of an overlapping group.
    const value=id=>{
      if(id!==m?.wild?.physical)return GK.rank(id);
      return m.cards.length>3?15:GK.rank(m.wild.as);
    };
    return `<div class="spread ${m?.cards.length>3?'long':''}">${m?m.cards.slice().sort((a,b)=>value(a)-value(b)).map(id=>card(id,{level,move:m})).join(''):'<span class="empty"></span>'.repeat(3)}</div>`;
  }
  function duel(owner){
    const move=g.lastCombat?.moves[owner]||g.active[owner];
    const isMe=owner===0&&picking(),active=g.currentActor()===owner&&!g.lastCombat;
    const m=move||(isMe&&sel.size?{cards:[...sel],...valid()}:null);
    const info=m?.kind!=null?`${kind(m.kind)} · ${m.score}`:active&&owner?t('思考中…','Thinking…'):isMe?t('选牌中','Selecting'):t('等待出牌','Waiting');
    return `<div class="lane ${active?'active':''}"><div class="lane-label">${owner===g.attacker?aLabel:dLabel} · ${who(owner)}</div>${spread(m)}<strong>${info}</strong></div>`;
  }
  function arena(){
    const lc=g.lastCombat;
    const l=lc?.moves[g.attacker],r=lc?.moves[1-g.attacker];
    const center=lc?`<b>${l.score} <i>:</i> ${r.score}</b>`:'<b>VS</b>';
    $('#battle').innerHTML=duel(g.attacker)+`<div class="score">${center}</div>`+duel(1-g.attacker);
  }
  function prompt(){
    let title,sub,controls='';
    if(picking()){
      const m=valid(),def=g.phase==='defend';
      title=def?t('轮到你防守','Your defense'):t('轮到你进攻','Your attack');
      sub=sel.size?t(`再选 ${3-sel.size} 张`,`Select ${3-sel.size} more`):g.players[0].table.length?t('手牌和公开伤牌可以一起出。','Play from your hand or wounds.'):t('点选或滑选 3 张，也可出四炸、五炸。','Tap or swipe to select three cards, or four or five of a kind.');
      if(m){
        const result=def?GK.outcome(g.active[1],m):null;
        const keep=V3Tactics.remaining(g.view(0),[...sel]);
        title=`${points(m)}${result?' · '+previewEffect(result.effectiveDelta,sel.size):''}`;
        sub=[wildAs(m),result?.reason.startsWith('rank')?t('同型比点','Rank tiebreak'):null,keep?t(`留${kind(keep.eval.kind)}`,`Keep ${kind(keep.eval.kind)}`):null].filter(Boolean).join(' · ')||t('已选好，可以出牌。','Ready to play.');
      }else if(sel.size>2)sub=sel.size===4?t('四张必须同点。','Four ranks must match.'):t('五炸需要四张同点牌和花牌。','Four equal ranks and the wild required.');
      controls=tool('advice','idea',coach,'hint')+(sel.size?tool('clear','undo',t('清空选择','Clear')):'')+action('play',def?dLabel:aLabel,'primary',!m);
    }else if(swapping()){
      title=t(`防守成功 · 还可换 ${g.pendingRefresh.remaining} 次`,`${g.pendingRefresh.remaining} swap${g.pendingRefresh.remaining===1?'':'s'} left`);
      sub=t('点自己的手牌或伤牌，再选换回哪张。','Pick one of your cards to give away.');
      controls=action('skip',t('跳过一次','Skip one'))+action('swap',''+t('换牌','Swap'),'primary');
    }else if(g.phase==='resolved'){
      title=outcome(g.lastCombat);
      sub=why(g.lastCombat);
      controls=tool('last','log',logLabel)+action('advance',g.battleIndex?t('补牌继续','Refill'):t('交换攻守','Switch sides'),'primary');
    }else if(done()){
      const r=g.results.at(-1);title=r.winner?t('对手赢了','Rival wins'):t('你赢了','You win');
      sub=t(`终局伤势差 ${r.gain} · `,`Final gap ${r.gain} · `)+rank(r.from)+' → '+rank(r.to);
      controls=action('result',t('查看结果','Results'),'primary');
    }else{
      title=g.phase==='refresh'?t('对手正在换牌','Rival swapping'):t('对手思考中…','Rival thinking…');
      sub=g.phase==='refresh'?outcome(g.lastCombat):t('你可以先看看牌型。','Check the hand ranks while you wait.');
      controls=action('rules',help);
    }
    $('#prompt').innerHTML=`<strong>${title}</strong><div>${sub}</div>`;
    $('#actions').innerHTML=controls;
  }
  function advice(){
    if(!picking()){
      const lc=g.lastCombat;
      if(lc)return `<div class="note"><h3>${outcome(lc)}</h3><p>${why(lc)}</p>
        ${lc.moves.map((m,i)=>wildAs(m)?`<p>${who(i)} · ${wildAs(m)}</p>`:'').join('')}
        ${swapping()?`<p>${t('可以换对手的随机手牌、公开伤牌、自己的另一个牌区，或从牌库摸新牌。换牌不减伤。','Trade for a blind hand card, a public wound, your other zone or a deck draw. Wounds stay.')}</p>`:''}
        ${action('last',logLabel)}</div>`;
      return `<div class="note"><h3>${t('本局花牌','Wild card')} ${face(wild())}</h3><p>${t('手牌和伤牌里的花牌都能百搭。系统自动选最强牌型。','The wild card works in your hand or wounds and takes its best legal value.')}</p>${reference()}</div>`;
    }
    return `<div class="advice">${plans.map((p,i)=>{
      const chosen=p.cards.length===sel.size&&p.cards.every(id=>sel.has(id));
      return `<button class="plan" data-plan="${i}" aria-pressed="${chosen}">
        <span class="plan-label"><b>${labels[p.style]}</b>${chosen?icon('check'):icon('next')}</span>
        <span class="plan-row">${lineup(sorted(p.cards))}</span>
        <strong>${points(p.eval)}${p.effect?' · '+previewEffect(p.effect.effectiveDelta,p.cards.length):''}</strong>
        ${wildAs(p.eval)?`<small>${wildAs(p.eval)}</small>`:''}
        <small>${p.keep?t('余牌','Keep')+' · '+kind(p.keep.eval.kind)+' '+lineup(p.keep.cards):t('余牌不足三张','Fewer than three left')}</small>
      </button>`;
    }).join('')}<p>${t('点选预览。余牌不含补牌。','Tap to preview. Future draws excluded.')}</p></div>`;
  }
  function log(){
    return match.history.length?`<div class="logs">${match.history.map((m,i)=>`<button data-review="${i}">
      <small>${roundLabel(m)} · ${who(m.attacker)} ${aLabel}</small><strong>${outcome(m)} ${icon('next')}</strong>
      <div>${lineup(m.moves[m.attacker].cards)} <i>vs</i> ${lineup(m.moves[1-m.attacker].cards)}</div></button>`).reverse().join('')}</div>`:
      `<p class="empty-log">${t('打完第一手，就能在这里回看双方出牌。','Finish one exchange to review both plays here.')}</p>`;
  }
  function side(){
    $('#tabs').innerHTML=[['advice',coach],['log',logLabel]].map(([k,v])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${v}</button>`).join('');
    if(tab==='advice')$('#panel').innerHTML=advice();
    else $('#panel').innerHTML=log();
  }
  const roundLabel=m=>t(`第 ${m.game} 局 · 第 ${m.round} 轮`,`Game ${m.game} · Round ${m.round}`);
  function progress(){
    return `<div class="p-title">${names[match.slot]}<span>${t('打级方','Level owner')} · ${who(g.levelOwner)}</span></div>`+[0,1].map(i=>{
      const p=g.players[i];
      return `<div class="track ${i?'them':''}"><b>${who(i)}</b>${Array.from({length:13},(_,j)=>`<span class="${p.level===j+2?'here':p.level>j+2?'past':''}">${rank(j+2)}</span>`).join('')}</div>${p.level===14?`<small>${t('冲 A 失手','Ace losses')} ${g.aLosses[i]}/3</small>`:''}`;
    }).join('');
  }
  function redraw(){
    const active=document.activeElement?.dataset.card;
    $('#rival').innerHTML=seat(1);$('#you').innerHTML=seat(0);arena();prompt();side();
    if(active!=null)$(`[data-card="${active}"]`)?.focus({preventScroll:true});
  }
  function step(){
    g=match.game;
    const before=new Map($$('.seat [data-face]').map(c=>[c.dataset.face,c.getBoundingClientRect()]));
    sel.clear();plans=picking()?V3Tactics.suggest(g.view(0)):[];
    $('#info').innerHTML=`<button data-action="progress">${roundLabel(g)} ${icon('chevron')}</button><span>${t('花牌','Wild')} ${face(wild())}</span>`;
    $('#progress').innerHTML=progress();redraw();
    if(!reduce.matches){
      $$('.seat [data-face],.spread [data-face]').forEach(c=>{
        const old=before.get(c.dataset.face),r=c.getBoundingClientRect();
        const transform=old?`translate(${old.left-r.left}px,${old.top-r.top}px) scale(${old.width/r.width})`:'translate(0,-8px) scale(.94)';
        if(old||c.closest('.seat'))c.animate([{opacity:old?1:0,transform},{opacity:1,transform:'none'}],{duration:290,easing:'cubic-bezier(.15,.72,.25,1)'});
      });
    }
    if(!match.persist()&&!remembered){toast(t('浏览器无法保存进度。','Saving unavailable.'));remembered=true}
    if(done()){if(!g.results.at(-1).winner)sound('win');result()}
    schedule();
  }
  function advance(){
    if(g.phase!=='resolved')return;
    g.advance();sound('deal');step();
  }
  function select(id){
    if(!g.available(0).includes(id))return;
    if(swapping()){targets(id);return}
    if(!picking())return;
    if(sel.has(id)){sel.delete(id);sound('undo')}
    else if(sel.size<5){sel.add(id);sound()}
    else{toast(t('最多选 5 张，点已选的牌可取消。','Five cards maximum. Tap to unselect.'));return}
    selectionChanged();
  }
  function selectionChanged(){
    $$('#you [data-card]').forEach(b=>b.setAttribute('aria-pressed',sel.has(+b.dataset.card)));
    arena();prompt();if(tab==='advice')side();
  }
  // Dragging extends a selection in visual order, even if the browser coalesces moves.
  // A tap remains a native click. Vertical motion is left to the browser.
  const cardsArea=$('#you');
  let drag=null,skipClick=null;
  function cancelDrag(){
    const old=drag;drag=null;
    if(old)skipClick=old.button;
    if(!old?.moved||old.game!==g||!picking())return;
    sel.clear();old.before.forEach(id=>sel.add(id));selectionChanged();
  }
  cardsArea.addEventListener('pointerdown',e=>{
    skipClick=null;
    const b=e.target.closest('.pick');
    if(!b||!picking()||!e.isPrimary||e.button!==0)return;
    const row=[...b.parentElement.querySelectorAll('.pick')];
    drag={pid:e.pointerId,game:g,button:b,x:e.clientX,y:e.clientY,before:new Set(sel),
      slots:row.map(el=>({id:Number(el.dataset.card),left:el.getBoundingClientRect().left})),
      previous:row.indexOf(b),seen:new Set(),moved:false};
  });
  cardsArea.addEventListener('pointermove',e=>{
    if(!drag||drag.pid!==e.pointerId)return;
    if(!drag.moved){
      const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
      if(dx<7&&dy<7)return;
      if(dy>dx){cancelDrag();return}
      drag.moved=true;
      drag.button.setPointerCapture(e.pointerId);
    }
    const target=Math.max(0,drag.slots.findLastIndex(slot=>e.clientX>=slot.left));
    const direction=target<drag.previous?-1:1;
    let changed=false;
    for(let i=drag.previous;i!==target+direction;i+=direction){
      const {id}=drag.slots[i];
      if(drag.seen.has(id))continue;
      drag.seen.add(id);
      if(sel.has(id))sel.delete(id);
      else if(sel.size<5)sel.add(id);
      else continue;
      changed=true;
    }
    drag.previous=target;
    if(changed){selectionChanged();sound()}
  });
  document.addEventListener('pointerup',e=>{
    if(drag?.pid!==e.pointerId)return;
    if(drag.moved)skipClick=drag.button;
    drag=null;
  });
  cardsArea.addEventListener('click',e=>{
    if(e.detail&&skipClick&&e.target.closest('.pick')===skipClick)e.stopPropagation();
    skipClick=null;
  });
  document.addEventListener('pointercancel',cancelDrag);
  window.addEventListener('blur',cancelDrag);
  function sources(){
    if(!swapping())return;
    const section=(title,ids)=>ids.length?`<h3>${title}</h3><div class="picker">${ids.map(id=>`<button data-source="${id}" aria-label="${GK.label(id)}">${card(id,{level:g.flowerLevel})}</button>`).join('')}</div>`:'';
    open(t('先选交出的牌','Choose a card to give'),section(t('手牌','Hand'),sorted(g.players[0].hand))+section(t('伤牌','Wounds'),g.players[0].table.map(x=>x.card)),'swap');
  }
  function targets(id){
    options=g.refreshOptions().filter(o=>idsOf(o.source)===id);
    if(!options.length)return;
    open(t('选一张换回来','Choose a swap'),`<p>${t('交出','Give')} ${face(id)} · ${t('换牌不改变伤势。','Wound count stays the same.')}</p><div class="target-list">${options.map((o,i)=>{
      const deck=o.exchange==='deck',blind=o.exchange==='opponent';
      const label=deck?t('弃旧摸新','Draw from deck'):blind?t('盲换对手手牌','Random rival card'):o.who?t('对手伤牌','Rival wound'):o.zone==='hand'?t('我的手牌','My hand'):t('我的伤牌','My wound');
      return `<button data-target="${i}">${deck?icon('stack'):blind?icon('cards'):face(idsOf(o))}${label}</button>`;
    }).join('')}</div>${action('swap',t('重新选牌','Change source'))}`,'swap');
  }
  function replay(i){
    const m=match.history[i];if(!m)return;
    reviewIndex=i;const a=m.attacker,b=1-a;
    open(logLabel,`<div class="review"><p>${roundLabel(m)} · ${t('第 '+(m.battle+1)+' 手','Exchange '+(m.battle+1))}</p>
      <div class="replay-pair">${[a,b].map(j=>`<div>${who(j)} · ${j===a?aLabel:dLabel}${spread(m.moves[j],m.level)}
        <b>${points(m.moves[j])}</b><div>${wildAs(m.moves[j])}</div></div>`).join('')}</div>
      <h3>${outcome(m)}</h3><p>${why(m)}</p>
      <p>${t('结算伤势','Wounds')} · ${who(0)} ${m.after[0]} / ${who(1)} ${m.after[1]}</p>
      <div class="what"><h3>${t('换个出法？','What if?')}</h3>
      <p>${a?t('用当时的牌重新防守，结果只在这里预览。','Try another defense without changing the game.'):t('对手可能改出其他牌。这里只比较出牌和余牌。','Compare your opening and reserves. The rival may respond differently.')}</p>
      <div class="picker">${[...m.hand,...m.table.map(x=>x.card)].map(id=>`<button data-alt="${id}" aria-pressed="${m.moves[0].cards.includes(id)}" aria-label="${GK.label(id)}">${card(id,{level:m.level})}</button>`).join('')}</div><div id="alternative" aria-live="polite"></div></div>
      <div class="pair-actions">${action('prev',t('上一手','Prev'),'',!i)}${action('log',t('全部','All'))}${action('next',t('下一手','Next'),'',i===match.history.length-1)}</div></div>`,'review');
    alternative();
  }
  function alternative(){
    const m=match.history[reviewIndex],ids=$$('[data-alt][aria-pressed=true]').map(b=>+b.dataset.alt);
    let html=t('选三张，或试四炸、五炸。','Choose any three cards, or four or five of a kind.');
    if(ids.length>2){
      try{
        const value=GK.evaluate(ids,m.level),left=V3Tactics.remaining({hand:m.hand,table:m.table,flowerLevel:m.level},ids);
        html=points(value)+(m.attacker?' · '+previewEffect(GK.outcome(m.moves[1],value).effectiveDelta,ids.length,m):'');
        html+='<br>'+[wildAs(value),left?t('余牌 · ','Keep · ')+kind(left.eval.kind):''].filter(Boolean).join(' / ');
      }catch{html=t('这组牌不符合四炸或五炸。','Invalid four or five of a kind.')}
    }
    $('#alternative').innerHTML=html;
  }
  function result(){
    const r=g.results.at(-1),won=!r.winner,over=g.phase==='match_over';
    const headline=over?(won?t('闯关成功','You won the match'):t('对手闯关成功','Rival won the match')):(won?t('你赢下了这一局','You won this game'):t('对手赢下了这一局','Rival won this game'));
    open(t('对局结果','Results'),`<div class="result"><div class="banner ${won?'':'enemy'}">${SZFlowerMark}<h3>${headline}</h3></div>
      <p>${t('伤势','Wounds')} · ${who(0)} ${r.damage[0]} / ${who(1)} ${r.damage[1]}</p>
      <h3>${who(r.winner)} · ${rank(r.from)} → ${rank(r.to)}</h3>
      ${r.a_reset?`<p>${who(r.a_reset.who)} · ${t('冲 A 三次失手，回到 2 级。','Three failed Ace attempts. Back to 2.')}</p>`:''}
      <p>${over?t('赢下自己的 A 局，整场结束。','The level owner won at Ace.'):t('下一局花牌 ','Next wild ')+face(r.to+11)}</p>
      <div class="pair-actions">${action('last',logLabel)}${action('nextGame',over?t('再来一场','Play again'):t('下一局','Next game'),'primary')}</div></div>`,'result');
  }
  function rules(){
    open(help,`<p>${t('进攻赢，分差变成伤牌。防守赢，分差变成换牌次数。同型比点，赢 1 分。完全相同则平手。','Win by points to deal wounds on attack or earn swaps on defense. A tiebreak is worth one. Exact ties have no effect.')}</p>
      ${reference()}<p>${t('表中以红桃 2 为花牌。伤牌可以打，补回不减伤。双方各进攻一次后，手牌补到 8 张。','Examples use a wild 2♥. Played wounds refill. Each player attacks once, then hands refill to 8.')}</p>
      <p>${t('满 5 伤输掉小局，赢家按总伤差升级。赢下自己打级的 A 局才算赢整场。','Five wounds lose the game. The winner advances by the full gap. Win your own Ace game to take the match.')}</p>
      <a class="btn" href="rules.html">${t('完整规则','Full rules')}${icon('arrow')}</a>`);
  }
  function settings(){
    const select=(k,name,values,active)=>`<label class="field">${name}<select data-pref="${k}">${values.map(([key,v])=>`<option value="${key}" ${active===key?'selected':''}>${v}</option>`).join('')}</select></label>`;
    open(setting,`<div class="prefs">
      ${match.slot==='match'?select('ai',t('对手','Opponent'),[['easy',t('休闲','Easy')],['standard',t('标准','Standard')]],store.get('ai','standard')):''}
      ${select('sort',t('手牌排序','Sort by'),[['rank',t('点数','Rank')],['suit',t('花色','Suit')]],store.get('sort','rank'))}
      ${select('speed',t('对手节奏','Pace'),[['slow',t('慢速','Slow')],['normal',t('正常','Normal')],['fast',t('快速','Fast')]],store.get('speed','normal'))}
      <label class="field">${t('结算后自动继续','Auto-advance')}<input type="checkbox" id="auto" ${store.get('auto')?'checked':''}></label>
      ${select('theme',t('外观','Theme'),[['system',t('跟随系统','System')],['dark',t('主板','Mainboard')],['light',t('绿牌','Pale green')]],themePref())}
      <div class="field">${t('音效','Sounds')}<button class="ib" data-sound></button></div>
      <div class="field">${t('语言','Language')}${V3.languages}</div>
      <p>${t('数字选牌 · 回车出牌 · H 建议 · S 排序 · L 复盘 · Esc 清空','Number keys to pick · Enter to play · H tips · S sort · L review · Esc clear')}</p>
      <p>${names[match.slot]} · #${g.seed}</p>
      ${action('share',icon('share')+t('复制同局开局链接','Copy opening link'))}
      <div class="pair-actions">${match.slot!=='match'?`<a class="btn" href="play.html">${names.match}</a>`:''}${action('reset',match.slot==='match'?t('新开一场','New match'):t('重打本局','Restart'),'primary')}</div>
      <nav class="other">${V3.versions}</nav></div>`,'settings');
    V3.refresh();
  }
  const actions={
    close:()=>sheet.close(),rules,settings,result,swap:sources,advance,
    advice:()=>open(coach,advice(),'tips'),log:()=>open(logLabel,log(),'log'),
    prev:()=>replay(reviewIndex-1),next:()=>replay(reviewIndex+1),last:()=>replay(match.history.length-1),
    progress:()=>open(names[match.slot],`${progress()}<p>${t('这局由','Level owner ')} ${who(g.levelOwner)} ${t('打级，花牌为','· wild')} ${face(wild())}</p><p>${t('双方各攻一次后补牌。伤牌满 5 张输掉小局，按总伤差升级。','Refill after both attacks. Five wounds end the game. Advance by the final gap.')}</p>${action('log',logLabel)}`),
    clear(){sel.clear();selectionChanged();sound('undo')},
    sort(){
      const by=store.get('sort')==='suit'?'rank':'suit';store.set('sort',by);
      toast(by==='suit'?t('已按花色排好','Sorted by suit'):t('已按点数排好','Sorted by rank'));redraw();
    },
    play(){if(picking()&&valid()){match.play([...sel]);sound('play');step()}},
    skip(){if(swapping()){g.skipRefresh();step()}},
    nextGame(){if(!done())return;sheet.close();if(g.phase==='game_over')g.nextGame();else match.begin();step();sound('deal')},
    reset(){open(t('重新开始？','Restart?'),`<p>${t('将替换当前模式的进度，其他模式不受影响。','This replaces progress in this mode only.')}</p><div class="pair-actions">${action('close',t('取消','Cancel'))}${action('restart',t('确认重开','Restart'),'primary')}</div>`)},
    restart(){sheet.close();match.begin();step();sound('deal')},
    async share(){
      const url=new URL('play.html',location.href);
      url.searchParams.set('seed',String(g.seed));
      if(g.firstWasChosen)url.searchParams.set('first',String(match.first));
      if(url.protocol==='file:')return open(t('同局开局','Same deal'),`<p>${t('在另一台设备的 V3 牌桌地址末尾加上下面的参数。','Append this query to another V3 table URL.')}</p><input class="copy" readonly value="${url.search}">`);
      try{await navigator.clipboard.writeText(url.href);toast(t('已复制开局链接','Link copied'))}catch{open(t('复制开局链接','Copy opening link'),'<input class="copy" readonly>');$('.copy').value=url.href;$('.copy').select()}
    }
  };
  function choose(i){
    if(!picking()||!plans[i])return;
    sel.clear();plans[i].cards.forEach(id=>sel.add(id));if(sheet.open)sheet.close();selectionChanged();sound('tap');
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const d=b.dataset;
    if(d.action)actions[d.action]?.();
    else if(d.card!=null)select(+d.card);
    else if(d.tab){tab=d.tab;side()}
    else if(d.plan!=null)choose(+d.plan);
    else if(d.source!=null)targets(+d.source);
    else if(d.target!=null&&swapping()){
      const o=options[+d.target],from=idsOf(o.source);
      sheet.close();g.refresh(o);const to=idsOf(o.source);
      toast(GK.label(from)+' → '+GK.label(to));sound('swap');step();
    }else if(d.review!=null)replay(+d.review);
    else if(d.alt!=null){
      const on=b.getAttribute('aria-pressed')==='true';
      if(on||$$('[data-alt][aria-pressed=true]').length<5){b.setAttribute('aria-pressed',!on);alternative()}
    }
  });
  document.addEventListener('change',e=>{
    const k=e.target.dataset.pref;
    if(k){store.set(k,e.target.value);if(k==='theme')V3.refresh();if(k==='ai'||k==='sort')redraw()}
    if(e.target.id==='auto')store.set('auto',e.target.checked);
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||sheet.open)return;
    const k=e.key.toLowerCase();
    if(drag){if(k==='escape')cancelDrag();return}
    if(k==='enter'&&e.target.closest('button,a')&&!e.target.closest('[data-card]'))return;
    if(/^[1-9]$/.test(k)){
      const b=[...$$('.rack [data-card]'),...$$('.wounds [data-card]')][+k-1];if(b)select(+b.dataset.card);
    }else if(k==='enter'){
      e.preventDefault();
      if(picking())actions.play();else if(swapping())sources();else if(done())result();else advance();
    }else if(k==='escape')actions.clear();
    else if(k==='s')actions.sort();
    else if(k==='h'&&picking())choose(0);
    else if(k==='l')actions.log();
  });
  step();
})();
