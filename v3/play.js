(function(){
  'use strict';
  const {t,kind,card,face,icon,store,sound,wildAs,reference,comparison,comparator,decidingRanks,spread}=V3;
  const match=BayMatch, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const rank=GK.rankLabel, sheet=$('#sheet'), sel=new Set();

  const automatic=()=>store.get('auto',true);
  const who=i=>i?t('对手','Rival'):t('你','You');
  const labels={power:t('本手最强','Most power'),reserve:t('保留后手','Save strength'),efficient:t('节省手牌','Use fewer cards')};
  const names={match:t('自由对局','Free play'),lesson:t('新手试牌','Practice'),daily:t('每日同局','Daily deal'),seed:t('同局挑战','Shared deal')};
  const speed=()=>({slow:1250,fast:220,normal:650}[store.get('speed')]||650);
  let g=match.game,tab='log',timer,toastTimer,plans=null,hint=false,reviewIndex=0,remembered=false;
  const mine=()=>g.currentActor()===0;
  const picking=()=>mine()&&['attack','defend'].includes(g.phase);
  const swapping=()=>mine()&&g.phase==='refresh';
  const done=()=>['game_over','match_over'].includes(g.phase);
  const wild=()=>g.flowerLevel+11;
  const points=m=>`${kind(m.kind)} · ${m.score}${t(' 分','')}`;
  const lineup=ids=>ids.map(face).join(' ');
  const idsOf=o=>o.zone==='table'?g.players[o.who??0].table[o.index].card:g.players[o.who??0].hand[o.index];
  const suggestions=()=>plans??=V3Tactics.suggest(g.view(0));
  const valid=()=>{
    if(sel.size<3)return null;
    try{return GK.evaluate([...sel],g.flowerLevel)}catch{return null}
  };
  const sorted=ids=>V3.sorted(ids,g.flowerLevel);
  const action=(act,text,style='',off=false)=>`<button data-action="${act}" class="btn ${style}" ${off?'disabled':''}>${text}</button>`;
  const tool=(act,i,text,style='')=>`<button class="ib ${style}" data-action="${act}" title="${text}" aria-label="${text}">${icon(i)}</button>`;
  const aLabel=t('进攻','Attack'),dLabel=t('防守','Defend');
  const host=t('回到首页','Home'), help=t('牌型速查','Quick rules'), setting=t('设置','Settings');
  const coach=t('出牌建议','Suggestions'), logLabel=t('逐手复盘','Review');
  document.title=`${names[match.slot]} · ${t('深圳花牌','3Card Royale')}`;
  $('#home').innerHTML=icon('back')+'<img src="petal.svg" alt=""><span><img class="wordmark" src="../assets/wordmark-en.svg" alt="3Card Royale"></span>';
  $('#home').setAttribute('aria-label',host);
  $('#tools').innerHTML=`<button class="ib large" data-sound></button><button class="ib large" data-theme-btn></button>${tool('log','log',logLabel,'compact')}${tool('rules','book',help)}${tool('settings','settings',setting)}`;
  $('#close').innerHTML=icon('close');$('#close').setAttribute('aria-label',t('关闭','Close'));
  V3.refresh();
  function toast(msg){
    const el=$('#toast');el.textContent=msg;el.hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2200);
  }
  function pause(){
    clearTimeout(timer);
    $('#actions [data-action=advance]')?.classList.remove('countdown');
  }
  function open(title,body,mode=''){
    cancelDrag();pause();sheet.dataset.mode=mode;
    $('#heading').textContent=title;$('#body').innerHTML=body;
    if(!sheet.open)sheet.showModal();
    else $('#close').focus({preventScroll:true});
    $('#body').scrollTop=0;
  }
  function schedule(){
    pause();
    if(sheet.open||document.hidden)return;
    if(g.currentActor()===1)timer=setTimeout(()=>{
      match.ai();sound(g.phase==='refresh'?'swap':'play');step();
    },speed());
    else if(g.phase==='resolved'&&automatic()){
      const wait=speed()+750,button=$('#actions [data-action=advance]');
      button.style.setProperty('--wait',wait+'ms');
      void button.offsetWidth;
      button.classList.add('countdown');
      timer=setTimeout(advance,wait);
    }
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
    const delta=m.effectiveDelta;
    const text=delta<0?t(`获得 ${-delta} 次换牌`,`Earned ${-delta} swap${delta===-1?'':'s'}`):effect(delta);
    return `${who(1-m.attacker)} · ${text}`;
  }
  function why(m){
    const a=m.moves[m.attacker],b=m.moves[1-m.attacker];
    if(m.reason==='exact_tie')return t('牌型和点数完全相同。','Hand and ranks match exactly.');
    if(m.reason==='type')return t(`攻守相差 ${Math.abs(a.score-b.score)} 分。`,`Point difference: ${Math.abs(a.score-b.score)}.`);
    const [hi,lo]=decidingRanks(a,b).sort((a,b)=>b-a).map(rank);
    return t(`同型比点，${hi} 大于 ${lo}，按 1 分结算。`,`Same hand, ${hi} beats ${lo} for 1.`);
  }
  function settled(m){
    if(m.action!=='refresh')return outcome(m);
    const swaps=m.refreshes?.length||0,skips=m.skipped||0;
    const used=swaps?t(`已换 ${swaps} 次`,`${swaps} swapped`):'';
    const passed=skips?t(`跳过 ${skips} 次`,`${skips} skipped`):'';
    return [who(1-m.attacker),used,passed].filter(Boolean).join(' · ');
  }
  const source=()=>sel.values().next().value;
  // Resolve destinations from current engine options, never from a hidden card ID.
  function destinations(){
    if(!swapping()||!sel.size)return new Map();
    return new Map(g.refreshOptions().filter(o=>idsOf(o.source)===source()).map(o=>
      [o.exchange==='card'?String(idsOf(o)):o.exchange,o]));
  }
  // Marks belong to this player's view. Opponent swaps and wound replacements
  // can change it. Never follow a position or silently substitute a new card.
  const markIcon=`<svg class="reserve-mark" viewBox="21 10 22 28" aria-hidden="true">${SZBloomAssets.bract}</svg>`;
  const sameSelection=ids=>sel.size===ids.length&&ids.every(id=>sel.has(id));
  function syncReserve(){
    const mark=match.reserve;
    if(!mark)return;
    const available=g.available(0);
    const legal=ids=>{
      if(!Array.isArray(ids)||!ids.every(id=>available.includes(id)))return false;
      try{return !!GK.evaluate(ids,g.flowerLevel)}catch{return false}
    };
    if(mark.game!==g.game||mark.round!==g.round||done()||!legal(mark.cards)||
      (g.battleIndex===1&&(g.lastCombat||g.active[0]))){
      match.reserve=null;
    }else if(g.battleIndex===0&&picking()){
      // A reload before the first play restores the exact preview the user marked.
      if(!legal(mark.draft)||mark.draft.some(id=>mark.cards.includes(id)))match.reserve=null;
      else mark.draft.forEach(id=>sel.add(id));
    }
  }
  function reserveLink(value,pressed){
    const later=g.battleIndex===1;
    const name=t(kind(value.kind),({4:'triple',6:'quads'})[value.kind]||kind(value.kind).toLowerCase());
    const label=later?(pressed?t('撤选','Deselect'):t('选','Select ')+name)
      :(pressed?t('已留','Kept '):t('留','Keep '))+name;
    const help=later?(pressed?t('撤销选牌','Deselect cards'):t('选中留牌，仍需确认出牌','Select the marked cards without playing'))
      :pressed?t('取消留牌','Remove the marks'):t('标记下一手要留的牌','Mark these cards for the next exchange');
    return `<button class="reserve-link" data-action="reserve" aria-pressed="${pressed}" title="${help}">${markIcon}${label}</button>`;
  }
  function paintReserve(){
    const ids=match.reserve?.cards;
    $$('#you .pc[data-face]').forEach(el=>{
      const on=!!ids?.includes(Number(el.dataset.face));
      if(el.classList.contains('is-reserved')===on)return;
      el.classList.toggle('is-reserved',on);
      const owner=el.closest('button')||el;
      if(on){
        el.insertAdjacentHTML('beforeend',markIcon);
        owner.setAttribute('aria-description',t('已留牌','Marked for next play'));
      }else{
        el.querySelector('.reserve-mark')?.remove();
        owner.removeAttribute('aria-description');
      }
    });
  }
  function save(){
    if(!match.persist()&&!remembered){toast(t('浏览器无法保存进度。','Saving unavailable.'));remembered=true}
  }
  function toggleReserve(){
    if(!picking()||hint||drag)return;
    const mark=match.reserve;
    if(g.battleIndex===1){
      if(!mark)return;
      const clear=sameSelection(mark.cards);
      sel.clear();
      if(!clear)mark.cards.forEach(id=>sel.add(id));
      selectionChanged();sound(clear?'undo':'tap');
    }else{
      const keep=valid()&&V3Tactics.remaining(g.view(0),[...sel]);
      if(!keep)return;
      match.reserve=mark?null:{game:g.game,round:g.round,draft:[...sel],cards:keep.cards};
      paintReserve();prompt();save();sound(mark?'undo':'tap');
    }
    $('#prompt [data-action=reserve]')?.focus?.({preventScroll:true});
  }
  function seat(i){
    const p=g.players[i],n=p.table.length;
    const tag=i?(store.get('ai')==='easy'&&match.slot==='match'?t('休闲 AI','Easy AI'):t('标准 AI','Standard AI')):who(0);
    const badge=`<div class="player ${i?'enemy':''}"><div><span class="emblem" aria-hidden="true"></span><b>${tag}</b><span>Lv. ${rank(p.level)}</span></div>
        <div class="meter"><span>${t('伤势','Wounds')}</span><span class="marks">${[1,2,3,4,5].map(j=>`<svg class="${j<=n?'hit':''}" viewBox="22 11 20 26" aria-hidden="true">${SZBloomAssets.bract}<circle cx="32" cy="30.6" r="2.4"/></svg>`).join('')}</span>${n}/5</div></div>`;
    const targets=destinations();
    const pick=id=>{
      const label=GK.label(id)+(id===wild()?t(' 花牌',' wild'):'');
      const front=card(id,{level:g.flowerLevel});
      if(i)return targets.has(String(id))?`<button class="pick" data-target="${id}" aria-label="${t('换对手伤牌 ','Swap for rival wound ')}${label}">${front}</button>`:front;
      if(!picking()&&!swapping())return front;
      const target=targets.has(String(id));
      const shown=hint&&suggestions()[0].cards.includes(id);
      return `<button class="pick${shown?' suggested':''}" data-card="${id}" ${target?'data-target="'+id+'"':''} aria-label="${target?t('换回 ','Trade for '):shown?t('建议 ','Suggested '):''}${label}" aria-pressed="${!hint&&sel.has(id)}">${front}</button>`;
    };
    const wounds=`<div class="wounds ${n>4?'many':''}">${n?`<small>${t('伤牌','Wounds')}</small>`:''}${p.table.map(x=>x.card===null?'<span class="empty"></span>':pick(x.card)).join('')}</div>`;
    const zone=(key,cls,label,content,style='')=>targets.has(key)?
      `<button class="${cls}" data-target="${key}" aria-label="${label}" title="${label}" style="${style}">${content}</button>`:
      `<div class="${cls}" style="${style}">${content}</div>`;
    const rack=i?zone('opponent','backs',t('盲换一张对手手牌','Trade for a random rival card'),
      Array.from({length:p.hand.length},()=>card(0,{back:true})).join(''),'--count:'+p.hand.length):
      `<div class="rack">${sorted(p.hand).map(id=>picking()||swapping()?pick(id):'<span class="held">'+pick(id)+'</span>').join('')}</div>`;
    const detail=i?zone('deck','pile',t('弃掉所选的牌，摸一张新牌','Discard and draw'),
      `${icon('stack')} ${t('牌库','Deck')} ${g.stock.length}<br>${t('弃牌','Discard')} ${g.discard.length}`):
      `<div class="sort">${tool('sort','sort',t('按花色或点数排序','Sort by suit or rank'))}</div>`;
    return `${badge}${detail}${i?rack+wounds:wounds+rack}`;
  }
  function duel(owner,m,result,side){
    const active=g.currentActor()===owner&&!g.lastCombat;
    const preview=active&&owner===0&&picking()&&(hint||sel.size>0);
    const laneLabel=preview&&hint?t('建议出牌','Suggestion'):`${side?dLabel:aLabel} · ${who(owner)}`;
    const key=result?.keys?.[side];
    const rankText=key==null?'':`<span class="key-rank">${rank(key)}${t(' 点','')}</span>`;
    const info=m?.kind!=null?`${kind(m.kind)} · <span class="hand-score">${m.score}</span>${rankText}`
      :active&&owner?t('思考中…','Thinking…'):owner===0&&picking()?t('选牌中','Selecting'):t('等待出牌','Waiting');
    return `<div class="lane${preview?' preview':''}${active?' active':''}${result?.winner===side?' winner':''}"><div class="lane-label">${laneLabel}</div>${spread(m,g.flowerLevel,key)}<strong>${info}</strong></div>`;
  }
  function arena(){
    const attack=g.lastCombat?.attacker??g.attacker,defense=1-attack;
    const moves=(g.lastCombat?.moves||g.active).slice();
    // Keep the draft untouched behind the suggestion until the player accepts it.
    if(picking()&&hint){
      const plan=suggestions()[0];
      moves[0]={cards:plan.cards,...plan.eval};
    }else if(picking()&&sel.size)moves[0]={cards:[...sel],...valid()};
    const result=comparison(moves[attack],moves[defense]);
    const field=$('#battle');
    const render=()=>{field.innerHTML=duel(attack,moves[attack],result,0)+comparator(result)+duel(defense,moves[defense],result,1)};
    if(picking())V3.previewWild(field,render);
    else render();
  }
  function prompt(){
    let title,sub,controls='';
    if(picking()){
      const plan=hint?suggestions()[0]:null;
      const m=plan?.eval??valid(),def=g.phase==='defend';
      title=def?t('轮到你防守','Your defense'):t('轮到你进攻','Your attack');
      sub=sel.size?t(`再选 ${3-sel.size} 张`,`Select ${3-sel.size} more`):g.players[0].table.length?t('手牌和公开伤牌可以一起出。','Play from your hand or wounds.'):t('点选或滑选 3 张，也可出四炸、五炸。','Tap or swipe to select three cards, or four or five of a kind.');
      if(m){
        const result=def?GK.outcome(g.active[1],m):null;
        const survives=!def||g.players[0].table.length+result.effectiveDelta<5;
        const keep=!hint&&g.battleIndex===0&&survives?V3Tactics.remaining(g.view(0),[...sel]):null;
        title=`${points(m)}${result?' · '+previewEffect(result.effectiveDelta,plan?.cards.length??sel.size):''}`;
        const alias=wildAs(m);
        if(keep){
          const pinned=match.reserve&&sameSelection(match.reserve.draft);
          sub=(alias?`<span class="reserve-alias">${alias} · </span>`:'')+reserveLink(keep.eval,!!pinned);
        }else if(g.battleIndex===1&&match.reserve&&sameSelection(match.reserve.cards)){
          sub=(alias?alias+' · ':'')+reserveLink(m,true);
        }else{
          const reason=result?.reason.startsWith('rank')?t('同型比点','Rank tiebreak'):null;
          sub=[alias,reason].filter(Boolean).join(' · ')||t('已选好，可以出牌。','Ready to play.');
        }
      }else if(sel.size>2)sub=sel.size===4?t('四张必须同点。','Four ranks must match.'):t('五炸需要四张同点牌和花牌。','Four equal ranks and the wild required.');
      if(g.battleIndex===1&&match.reserve&&!sel.size){
        sub=reserveLink(GK.evaluate(match.reserve.cards,g.flowerLevel),false);
      }
      if(hint){
        const label=suggestions().length>1?t('比较出法','Compare options'):t('查看建议','View suggestion');
        sub=`<button class="compare-plans" data-action="advice">${label}${icon('next')}</button>`;
      }
      controls=hint
        ?tool('hint','idea',t('选用建议','Use suggestion'),'hint active')+tool('clear','undo',t('取消建议','Dismiss suggestion'))+action('adopt',t('选用','Select'),'primary')
        :tool('hint','idea',coach,'hint')+tool('clear','undo',t('清空选择','Clear'),sel.size?'':'vacant')+action('play',def?dLabel:aLabel,'primary',!m);
    }else if(swapping()){
      const left=g.pendingRefresh.remaining;
      const leftLabel=t(`还可换 ${left} 次`,`${left} swap${left===1?'':'s'} left`);
      title=sel.size?t('交出 ','Give ')+face(source())+' · '+leftLabel:leftLabel;
      sub=t('先选一张手牌或伤牌。','Pick a hand card or wound.');
      if(sel.size){
        const targets=destinations(),blind=targets.has('opponent');
        const lit=targets.size>(blind?2:1);
        sub=blind&&lit?t('点牌背盲换，或选亮起的牌。','Tap a back or a lit card.')
          :blind?t('点对手牌背盲换，或摸新牌。','Tap a back or draw.')
          :lit?t('选亮起的牌，或摸新牌。','Pick a lit card or draw.'):t('从牌库摸一张新牌。','Draw from the deck.');
      }
      if(sel.size&&match.reserve?.cards.includes(source()))sub=t('这是留牌，再点一次取消。','Marked. Tap again to cancel.');
      controls=action('skip',left>1?t('跳过一次','Skip one'):t('跳过','Skip'))+
        action('draw',t('摸新牌','Draw'),'primary',!sel.size);
    }else if(g.phase==='resolved'){
      title=settled(g.lastCombat);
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
    return `<div class="advice">${suggestions().map((p,i)=>{
      const chosen=hint?i===0:sameSelection(p.cards);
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
    const move=g.active[1];
    const live=!g.lastCombat&&move?`<div class="live-play"><small>${roundLabel(g)} · ${t('对手进攻','Rival attack')}</small><strong>${points(move)}</strong><div>${lineup(V3.ordered(move))}</div></div>`:'';
    return live+(match.history.length?`<div class="logs">${match.history.map((m,i)=>`<button data-review="${i}">
      <small>${roundLabel(m)} · ${t('第 '+(m.battle+1)+' 手','Play '+(m.battle+1))} · ${who(m.attacker)} ${aLabel}</small><strong>${outcome(m)} ${icon('next')}</strong>
      <div>${lineup(V3.ordered(m.moves[m.attacker]))} <i>vs</i> ${lineup(V3.ordered(m.moves[1-m.attacker]))}</div></button>`).reverse().join('')}</div>`:
      live?'':match.coverOpening?`<p class="empty-log">${t('进攻时，你比对手多几分，对手就受几伤。先受满 5 伤的一方输掉这一局。','Attack to deal the point difference in wounds. The first player to take five wounds loses the game.')}</p>`:`<div class="empty-log"><p>${t('打完第一手，就能在这里回看双方出牌。','Finish one exchange to review both plays here.')}</p><div>${t('选好后，上滑任一已选牌也能出牌。','Swipe up on a selected card to play.')}</div></div>`);
  }
  function side(){
    if(!$('#tabs').childElementCount)$('#tabs').innerHTML=[['log',logLabel],['advice',coach]].map(([k,v])=>`<button data-tab="${k}">${v}</button>`).join('');
    $$('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
    const focused=document.activeElement?.dataset.plan;
    $('#panel').innerHTML=tab==='advice'?advice():log();
    if(focused!=null)$('#panel [data-plan="'+focused+'"]')?.focus({preventScroll:true});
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
    const byAction=document.activeElement?.dataset.action;
    $('#rival').innerHTML=seat(1);
    $$('#rival .backs > .back').forEach((el,i)=>el.style.setProperty('--n',i));
    $('#you').innerHTML=seat(0);paintReserve();arena();prompt();side();
    if(active!=null)$(`[data-card="${active}"]`)?.focus({preventScroll:true});
    else if(['sort','hint'].includes(byAction))$(`[data-action="${byAction}"]`)?.focus({preventScroll:true});
  }
  // Only keep a temporary selection in this tab and for this exact turn.
  // The game itself remains in its normal save. Re-entering never plays it.
  const handKey=()=>[match.slot,g.seed,g.game,g.round,g.battleIndex,g.phase,
    g.pendingRefresh?.remaining,g.available(0).join('.')].join('/');
  const draftKey='sz3.draft.'+match.slot;
  window.addEventListener('pagehide',()=>{
    try{
      if(picking()||swapping())sessionStorage.setItem(draftKey,JSON.stringify({turn:handKey(),cards:[...sel]}));
      else sessionStorage.removeItem(draftKey);
    }catch{}
  });
  function draft(){
    try{
      const entry=JSON.parse(sessionStorage.getItem(draftKey));
      sessionStorage.removeItem(draftKey);
      if(V3.query.has('start')||!entry||entry.turn!==handKey()||(!picking()&&!swapping()))return;
      const ids=entry.cards;
      if(Array.isArray(ids)&&ids.length<=(swapping()?1:5)&&ids.every(id=>g.available(0).includes(id)))return ids;
    }catch{}
  }
  function step(initial){
    g=match.game;
    const before=window.TableMotion?.capture();
    sel.clear();plans=null;hint=false;
    syncReserve();
    if(initial&&!sel.size)initial.forEach(id=>sel.add(id));
    else if(match.coverOpening&&!sel.size)V3.coverHand.forEach(id=>sel.add(id));
    $('#info').innerHTML=`<button data-action="progress">${roundLabel(g)} ${icon('chevron')}</button><span>${t('花牌','Wild')} ${face(wild())}</span>`;
    $('#progress').innerHTML=progress();redraw();
    window.TableMotion?.run(before);
    save();
    if(done()){if(!g.results.at(-1).winner)sound('win');result()}
    schedule();
  }
  function advance(){
    if(g.phase!=='resolved')return;
    g.advance();sound('deal');step();
  }
  function select(id){
    if(!g.available(0).includes(id))return;
    if(swapping()){
      if(destinations().has(String(id)))return exchange(String(id));
      const cancel=sel.has(id);
      sel.clear();if(!cancel)sel.add(id);
      redraw();sound(cancel?'undo':'tap');return;
    }
    if(!picking())return;
    if(hint)sel.clear();
    if(sel.has(id)){sel.delete(id);sound('undo')}
    else if(sel.size<5){sel.add(id);sound()}
    else{toast(t('最多选 5 张，点已选的牌可取消。','Five cards maximum. Tap to unselect.'));return}
    selectionChanged();
  }
  function clearChangedDraft(){
    if(g.battleIndex===0&&match.reserve&&!sameSelection(match.reserve.draft)){
      match.reserve=null;paintReserve();save();
    }
  }
  function selectionChanged(){
    if(!drag)clearChangedDraft();
    if(hint){
      hint=false;
      redraw();
      return;
    }
    $$('#you [data-card]').forEach(b=>b.setAttribute('aria-pressed',sel.has(+b.dataset.card)));
    arena();prompt();if(tab==='advice')side();
  }
  // Dragging extends a selection in visual order, even if the browser coalesces moves.
  // A vertical stroke can only play an already complete selection. A
  // horizontal stroke never commits cards, even if it later turns upwards.
  const cardsArea=$('#you');
  let drag=null,skipClick=null;
  function cancelDrag(){
    const old=drag;drag=null;
    if(old?.throwing)stopLift();
    if(old)skipClick=old.button;
    if(!old?.moved||old.game!==g||!picking())return;
    sel.clear();old.before.forEach(id=>sel.add(id));selectionChanged();
  }
  function stopLift(){
    cardsArea.classList.remove('raise','release');
    cardsArea.style.removeProperty('--throw');
    const note=$('#release-note');if(note)note.remove();
  }
  function readyToPlay(e){
    const distance=drag.y-e.clientY;
    return distance>=58&&Math.abs(e.clientX-drag.x)<Math.max(55,distance*.83);
  }
  cardsArea.addEventListener('pointerdown',e=>{
    skipClick=null;
    const b=e.target.closest('.pick');
    if(!b||!picking()||hint||!e.isPrimary||e.button!==0)return;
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
      if(dy>dx){
        if(e.clientY>=drag.y||!sel.has(+drag.button.dataset.card)||!valid()){cancelDrag();return}
        drag.throwing=true;
      }
      drag.moved=true;
      drag.button.setPointerCapture(e.pointerId);
    }
    if(drag.throwing){
      const ready=readyToPlay(e);
      cardsArea.classList.add('raise');
      cardsArea.classList.toggle('release',ready);
      cardsArea.style.setProperty('--throw',-Math.min(56,Math.max(0,drag.y-e.clientY)*.65)+'px');
      if(!$('#release-note'))$('#actions').insertAdjacentHTML('beforeend','<span id="release-note"></span>');
      $('#release-note').textContent=ready?t('松手出牌','Release to play'):t('上滑出牌','Swipe up');
      return;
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
    const send=drag.throwing&&readyToPlay(e)&&drag.game===g&&picking()&&!sheet.open;
    if(drag.moved){skipClick=drag.button;clearChangedDraft()}
    if(drag.throwing)stopLift();
    drag=null;
    if(send)actions.play();
  });
  cardsArea.addEventListener('click',e=>{
    if(e.detail&&skipClick&&e.target.closest('.pick')===skipClick)e.stopPropagation();
    skipClick=null;
  });
  document.addEventListener('pointercancel',cancelDrag);
  window.addEventListener('blur',cancelDrag);
  function exchange(key){
    const o=destinations().get(key);
    if(!o)return;
    const from=idsOf(o.source);
    g.refresh(o);
    toast(GK.label(from)+' → '+GK.label(idsOf(o.source)));
    sound('swap');step();
  }
  function replay(i){
    const m=match.history[i];if(!m)return;
    reviewIndex=i;const a=m.attacker,b=1-a;
    const result=comparison(m.moves[a],m.moves[b]);
    open(logLabel,`<div class="review"><p>${roundLabel(m)} · ${t('第 '+(m.battle+1)+' 手','Exchange '+(m.battle+1))}</p>
      <div class="replay-pair">${[a,b].map((j,side)=>`<div>${who(j)} · ${j===a?aLabel:dLabel}${spread(m.moves[j],m.level,result?.keys?.[side])}
        <b>${points(m.moves[j])}</b><div>${wildAs(m.moves[j])}</div></div>`).join('')}</div>
      ${comparator(result)}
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
    open(t('对局结果','Results'),`<div class="result"><div class="banner ${won?'':'enemy'}"><h3>${headline}</h3></div>
      <p>${t('伤势','Wounds')} · ${who(0)} ${r.damage[0]} / ${who(1)} ${r.damage[1]}</p>
      <h3>${who(r.winner)} · ${rank(r.from)} → ${rank(r.to)}</h3>
      ${r.a_reset?`<p>${who(r.a_reset.who)} · ${t('冲 A 三次失手，回到 2 级。','Three failed Ace attempts. Back to 2.')}</p>`:''}
      <p>${over?t('赢下自己的 A 局，整场结束。','The level owner won at Ace.'):t('下一局花牌 ','Next wild ')+face(r.to+11)}</p>
      <div class="pair-actions">${action('last',logLabel)}${action('nextGame',over?t('再来一场','Play again'):t('下一局','Next game'),'primary')}</div></div>`,'result');
  }
  function rules(){
    const level=rank(g.flowerLevel);
    open(help,`<div class="rule-wild">${card(wild(),{level:g.flowerLevel})}<div><h3>${t('本局花牌','Wild card')} ${face(wild())}</h3><p>${t('可以代替任意一张牌。手中显示原牌，桌面显示代替后的点数和花色。','It can stand for any card. The table shows its new rank and suit. Your hand keeps the original.')}</p></div></div><p>${t('进攻赢，分差变成伤牌。防守赢，分差变成换牌次数。同型比点，赢 1 分。完全相同则平手。','Win by points to deal wounds on attack or earn swaps on defense. A tiebreak is worth one. Exact ties have no effect.')}</p>
      ${reference(g.flowerLevel)}<p>${t('伤牌可以打，补回不减伤。双方各进攻一次后，手牌补到 8 张。','Played wounds refill without healing. Each player attacks once, then hands refill to 8.')}</p>
      <p>${t('满 5 伤输掉小局，赢家按总伤差升级。赢下自己打级的 A 局才算赢整场。','Five wounds lose the game. The winner advances by the full gap. Win your own Ace game to take the match.')}</p>
      <div class="pair-actions"><a class="btn" href="${V3.tableLink('deck.html')}&amp;rank=${level}&amp;wild=${level}">${t('牌面图鉴','Deck')}</a><a class="btn primary" href="${V3.tableLink('rules.html')}">${t('完整规则','Full rules')}${icon('arrow')}</a></div>`);
  }
  function settings(){
    const keys=['sort','speed','auto','theme'];
    if(match.slot==='match')keys.unshift('ai');
    open(setting,`<div class="prefs">
      ${V3.tableControls(keys)}
      <div class="field">${t('音效','Sounds')}<button class="ib" data-sound></button></div>
      <label class="field">${t('语言','Language')}<span class="select-field"><select data-lang><option value="zh-CN" ${V3.en?'':'selected'}>简体中文</option><option value="en" ${V3.en?'selected':''}>English</option></select>${icon('chevron')}</span></label>
      <div class="key-guide">${[['1–9',t('选牌','Pick')],['Enter',t('确认','Confirm')],['Esc',t('取消','Cancel')],
        ['H',t('建议','Hint')],['S',t('排序','Sort')],['L',t('复盘','Review')]].map(([key,label])=>`<span><kbd>${key}</kbd> ${label}</span>`).join('')}</div>
      <p class="touch-guide">${t('点按或横滑选牌，上滑已选牌打出。<br>松手前滑回原位即可取消。','Tap or swipe across cards to select. Swipe up on a selected card to play, or slide back before releasing to cancel.')}</p>
      <p>${names[match.slot]} · #${g.seed}</p>
      ${action('share',icon('share')+t('复制同局开局链接','Copy opening link'))}
      <div class="pair-actions">${match.slot!=='match'?`<a class="btn" href="play.html">${names.match}</a>`:''}${action('reset',match.slot==='match'?t('新开一场','New match'):t('重打本局','Restart'),'primary')}</div>
      <nav class="other">${V3.versions}</nav></div>`,'settings');
    V3.refresh();
  }
  const actions={
    close:()=>sheet.close(),rules,settings,result,reserve:toggleReserve,draw:()=>exchange('deck'),advance,
    advice:()=>open(coach,advice(),'tips'),
    hint(){
      if(!picking()||!suggestions().length)return;
      if(hint){choose(0);return}
      hint=true;redraw();sound('tap');
    },
    adopt(){if(hint)choose(0)},
    log:()=>open(logLabel,log(),'log'),
    prev:()=>replay(reviewIndex-1),next:()=>replay(reviewIndex+1),last:()=>replay(match.history.length-1),
    progress:()=>open(names[match.slot],`${progress()}<p>${t('这局由','Level owner ')} ${who(g.levelOwner)} ${t('打级，花牌为','· wild')} ${face(wild())}</p><p>${t('双方各攻一次后补牌。伤牌满 5 张输掉小局，按总伤差升级。','Refill after both attacks. Five wounds end the game. Advance by the final gap.')}</p>${action('log',logLabel)}`),
    clear(){if(!hint)sel.clear();if(swapping())redraw();else selectionChanged();sound('undo')},
    sort(){
      const by=store.get('sort')==='suit'?'rank':'suit';store.set('sort',by);
      toast(by==='suit'?t('已按花色排好','Sorted by suit'):t('已按点数排好','Sorted by rank'));redraw();
    },
    play(){if(picking()&&!hint&&valid()){match.play([...sel]);sound('play');step()}},
    skip(){if(swapping()){g.skipRefresh();step()}},
    nextGame(){if(!done())return;sheet.close();if(g.phase==='game_over')g.nextGame();else match.begin();step();sound('deal')},
    reset(){open(t('重新开始？','Restart?'),`<p>${t('将替换当前模式的进度，其他模式不受影响。','This replaces progress in this mode only.')}</p><div class="pair-actions">${action('close',t('取消','Cancel'))}${action('restart',t('确认重开','Restart'),'primary')}</div>`)},
    restart(){sheet.close();match.begin();step();sound('deal')},
    async share(){
      const url=new URL('play.html',location.href);
      url.searchParams.set('seed',String(g.seed));
      if(g.firstWasChosen)url.searchParams.set('first',String(match.first));
      const button=$('#sheet [data-action=share]');
      if(url.protocol!=='file:'){
        try{
          await navigator.clipboard.writeText(url.href);
          button.innerHTML=icon('check')+t('已复制开局链接','Opening link copied');
          return;
        }catch{if(!button.isConnected)return}
      }
      const local=url.protocol==='file:';
      const label=local?t('同局开局参数','Opening query'):t('同局开局链接','Opening link');
      const help=local?t('将这段参数加在另一台设备的 V3 牌桌地址末尾。','Append the query to the other V3 table address.'):t('复制下方链接，分享同一手开局。','Copy the link to share this opening.');
      open(label,`<p>${help}</p><input class="copy" aria-label="${label}" readonly>`);
      $('.copy').value=local?url.search:url.href;$('.copy').select();
    }
  };
  function choose(i){
    if(!picking()||!suggestions()[i])return;
    sel.clear();plans[i].cards.forEach(id=>sel.add(id));if(sheet.open)sheet.close();selectionChanged();sound('tap');
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const d=b.dataset;
    if(d.action)actions[d.action]?.();
    else if(d.target!=null)exchange(d.target);
    else if(d.card!=null)select(+d.card);
    else if(d.tab&&d.tab!==tab){tab=d.tab;side();$('#panel').scrollTop=0}
    else if(d.plan!=null)choose(+d.plan);
    else if(d.review!=null)replay(+d.review);
    else if(d.alt!=null){
      const on=b.getAttribute('aria-pressed')==='true';
      if(on||$$('[data-alt][aria-pressed=true]').length<5){b.setAttribute('aria-pressed',!on);alternative()}
    }
  });
  document.addEventListener('change',e=>{
    const k=e.target.dataset.pref;
    if(k==='ai'||k==='sort')redraw();
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||sheet.open)return;
    const k=e.key.toLowerCase();
    if(drag){if(k==='escape')cancelDrag();return}
    if((k==='arrowleft'||k==='arrowright')&&e.target.matches('#you .pick')){
      const row=[...e.target.parentElement.querySelectorAll('.pick')];
      const index=row.indexOf(e.target)+(k==='arrowleft'?-1:1);
      e.preventDefault();
      row[index]?.focus({preventScroll:true});
      return;
    }
    if(k==='enter'&&swapping()&&e.target.closest('button'))return;
    if(k==='enter'&&e.target.closest('button,a')&&!e.target.closest('[data-card]'))return;
    if(/^[1-9]$/.test(k)){
      const b=[...$$('.rack [data-card]'),...$$('.wounds [data-card]')][+k-1];if(b)select(+b.dataset.card);
    }else if(k==='enter'){
      e.preventDefault();
      if(hint)actions.adopt();else if(picking())actions.play();else if(swapping()&&sel.size)actions.draw();else if(done())result();else advance();
    }else if(k==='escape')actions.clear();
    else if(k==='s')actions.sort();
    else if(k==='h')actions.hint();
    else if(k==='l')actions.log();
  });
  // Preview the same straight flush as the design sample, without playing it.
  const flush=V3.query.get('lesson')==='flush'&&V3.query.get('start')==='1';
  step(draft()??(flush?V3.flushHand:null));
  window.TableMotion?.opening(match);
})();
