(function(){
  'use strict';
  const {t,kind,card,face,icon,store,sound,wildAs,reference,comparison,comparator,decidingRanks,spread}=V3;
  const match=BayMatch, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const rank=GK.rankLabel, sheet=$('#sheet'), sel=new Set();

  const automatic=()=>store.get('auto',true);
  const showTips=()=>g.game===1&&store.get('tips',true);
  const levelDot='<span class="level-dot" aria-hidden="true"></span>';
  const who=i=>i?t('对手','Rival'):t('你','You');
  function nickname(raw=store.get('name','')){
    const clean=String(raw).slice(0,128).replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
    const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(clean)].map(s=>s.segment):Array.from(clean);
    return chars.slice(0,16).join('');
  }
  const displayName=()=>nickname().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')||who(0);
  const labels={power:t('本手最强','Strongest hand'),reserve:t('保留后手','Save a strong hand'),efficient:t('节省手牌','Use fewer cards')};
  const names={match:t('自由对局','Free play'),lesson:t('新手试牌','Practice'),daily:t('每日同局','Daily deal'),seed:t('同局挑战','Shared deal')};
  names.classic=t('导入的对局','Imported match');
  const recordsLabel=t('开局与记录','Deals and records');
  let replayTimer,reviewEntries,imported;
  const sampleLabel=t('示例回放','Sample replay');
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
  const roleLabel=attacking=>attacking?aLabel:t('防守','Defense');
  const host=t('回到首页','Home'), help=t('牌型速查','Quick rules'), setting=t('设置','Settings');
  const coach=t('出牌建议','Suggestions'), logLabel=t('对局日志','Game log'),reviewLabel=t('逐手复盘','Review');
  document.title=`${names[match.slot]} · ${t('深圳花牌','3Card Royale')}`;
  $('#home').innerHTML=V3.brandMark;
  $('#home').href=V3.tableLink('index.html');
  $('#home').setAttribute('aria-label',V3.brandName+' · '+host);
  $('#tools').innerHTML=`<button class="ib large" data-sound></button><button class="ib large" data-theme-btn></button>${tool('log','log',logLabel,'compact')}${tool('rules','book',help)}${tool('settings','settings',setting)}`;
  $('#close').innerHTML=icon('close');$('#close').setAttribute('aria-label',t('关闭','Close'));
  V3.refresh();
  function toast(msg){
    const el=$('#toast');el.textContent=msg;el.hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2200);
  }
  document.addEventListener('v3:opponent-notice',e=>toast(e.detail));
  function pause(){
    window.V3Opponents?.cancel();
    clearTimeout(timer);
    $('#actions [data-action=advance]')?.classList.remove('countdown');
  }
  function open(title,body,mode=''){
    clearTimeout(replayTimer);replayTimer=null;
    if(sheet.dataset.mode==='finale')V3Finale.stop();
    cancelDrag();pause();sheet.dataset.mode=mode;
    $('#heading').textContent=title;$('#body').innerHTML=body;
    if(!sheet.open)sheet.showModal();
    else $('#close').focus({preventScroll:true});
    $('#body').scrollTop=0;
  }
  let motionUntil=0,pendingOpening=null;
  function deal(restart){
    if(document.hidden){
      pendingOpening=restart;
      return 0;
    }
    pendingOpening=null;
    return window.TableMotion?.opening(match,restart)||0;
  }
  function schedule(){
    pause();
    if(sheet.open||document.hidden)return;
    // Resume the last landing after a sheet or background tab interrupted it.
    if(resultDue!==null){
      timer=setTimeout(result,Math.max(0,resultDue-performance.now()));
      return;
    }
    if(g.currentActor()===1)timer=setTimeout(async()=>{
      if(!await match.ai())return;
      sound(g.phase==='refresh'?'swap':'play');step();
    },Math.max(speed(),motionUntil?motionUntil-performance.now():0));
    else if(g.phase==='resolved'&&automatic()){
      const wait=speed()+750,button=$('#actions [data-action=advance]');
      button.style.setProperty('--wait',wait+'ms');
      void button.offsetWidth;
      button.classList.add('countdown');
      timer=setTimeout(advance,wait);
    }
  }
  document.addEventListener('visibilitychange',()=>{
    // Some WebViews load the entire table before revealing the page.
    if(!document.hidden&&pendingOpening!==null)motionUntil=performance.now()+deal(pendingOpening);
    schedule();
  });
  sheet.addEventListener('close',()=>schedule());
  sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
  function effect(n){
    return n>0?t(`受 ${n} 伤`,`${n} wound${n===1?'':'s'}`):n<0?t(`换牌 ${-n} 次`,`${-n} swap${n===-1?'':'s'}`):t('平手','Tie');
  }
  function previewEffect(n,count,pool=g.players[0],forecast=false){
    // Spent wounds refill before swapping. Only a completely empty player has no source.
    if(n<0&&!pool.table.length&&count===pool.hand.length)return t('守住了，无牌可换','No cards to swap');
    const verb=forecast&&V3.lang==='en'&&n?`<span class="forecast-verb">${n>0?'Take':'Earn'} </span>`:'';
    return verb+effect(n);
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
    if(m.reason==='type')return t(`攻守相差 ${Math.abs(a.score-b.score)} 分。`,`Point difference · ${Math.abs(a.score-b.score)}`);
    const [hi,lo]=decidingRanks(a,b).sort((a,b)=>b-a).map(rank);
    return t(`同型比点，${hi} 大于 ${lo}，按 1 分结算。`,`Same hand, ${hi} beats ${lo} for 1.`);
  }
  function settled(m){
    if(m.action!=='refresh')return outcome(m);
    const skips=m.swaps?.filter(v=>v==='skip').length??m.skipped??0;
    const swaps=m.swaps?m.swaps.length-skips:m.refreshes?.length||0;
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
  const attacker=()=>g.lastCombat?.attacker??g.attacker;
  function roleName(i){
    const attacking=attacker()===i;
    return t(who(i)+(attacking?aLabel:dLabel), i?(attacking?'Rival attacks':'Rival defends'):(attacking?'You attack':'You defend'));
  }
  // A wound occupies its slot even between playing the card and refilling it.
  function woundRow(i,pick){
    const table=g.players[i].table,limit=GK.deathThreshold(g.version);
    const label=t('伤牌','Wounds'),count=table.length;
    const rule=t('每张算一伤，满 5 伤输掉本局。打出后原位补牌，伤势不减。',
      'Each card counts as one wound. Five wounds lose the game. Played cards refill without healing.');
    const pending=t('已打出，待补牌，仍算一伤','Played, waiting for refill. Still counts as one wound.');
    const slots=table.map(({card})=>card===null
      ?`<span class="empty" role="img" aria-label="${pending}" title="${pending}">${t('待补','Out')}</span>`
      :pick(card));
    while(slots.length<limit){
      slots.push(`<span class="unhurt" aria-hidden="true"><svg viewBox="21 10 22 28">${SZBloomAssets.bract}</svg></span>`);
    }
    return `<div class="wounds${count>limit?' many':''}" role="group" aria-label="${who(i)} · ${label} ${count}/${limit}" aria-description="${rule}" style="--count:${count}">
      <small aria-hidden="true" title="${rule}">${label}</small>${slots.join('')}</div>`;
  }
  function seat(i){
    const p=g.players[i];
    const tag=i?(match.slot==='match'&&window.V3Opponents?V3Opponents.label():t('标准 AI','Standard AI')):displayName();
    const badge=`<div class="player ${i?'enemy':''}"><div class="identity"><span class="emblem" aria-hidden="true"></span><b>${tag}</b></div>
        <b class="seat-role">${V3.en?who(i)+' <span>'+roleLabel(attacker()===i)+'</span>':roleName(i)}</b></div>`;
    const targets=destinations();
    const pick=(id,gap=false,off=null)=>{
      const label=GK.label(id)+(id===wild()?t(' 花牌',' wild'):'');
      const front=card(id,{level:g.flowerLevel});
      if(i)return targets.has(String(id))?`<button class="pick" data-target="${id}" aria-label="${t('换对手伤牌 ','Swap for rival wound ')}${label}">${front}</button>`:front;
      if(!picking()&&!swapping())return front;
      const target=targets.has(String(id));
      const shown=hint&&suggestions()[0].cards.includes(id);
      return `<button class="pick${gap?' suit-start':''}${shown?' suggested':''}" data-card="${id}" ${off==null?'':'style="--off:'+off+'"'} ${target?'data-target="'+id+'"':''} aria-label="${target?t('换回 ','Trade for '):shown?t('建议 ','Suggested '):''}${label}" aria-pressed="${!hint&&sel.has(id)}">${front}</button>`;
    };
    const wounds=woundRow(i,pick);
    const bySuit=V3.sortPref()==='suit';
    const rack=i?zone(targets,'opponent','backs',t('盲换一张对手手牌','Trade for a random rival card'),
      Array.from({length:p.hand.length},()=>card(0,{back:true})).join(''),'--count:'+p.hand.length):
      `<div class="rack">${sorted(p.hand).map((id,j,ids)=>{
        const gap=bySuit&&j>0&&(ids[j-1]===wild()||GK.suit(id)!==GK.suit(ids[j-1]));
        const off=j-(ids.length-1)/2;
        return picking()||swapping()?pick(id,gap,off):`<span class="held${gap?' suit-start':''}" style="--off:${off}">${pick(id)}</span>`;
      }).join('')}</div>`;
    const order=bySuit?t('花色','Suit'):t('点数','Rank');
    const switchOrder=bySuit?t('按花色排列，切换为按点数','By suit. Switch to rank'):t('按点数排列，切换为按花色','By rank. Switch to suit');
    const detail=i?'':
      `<div class="sort"><button data-action="sort" aria-label="${switchOrder}" title="${switchOrder} (S)">${icon('sort')}${order}</button></div>`;
    return `${badge}${detail}${i?rack+wounds:wounds+rack}`;
  }
  function zone(targets,key,cls,label,content,style=''){
    return targets.has(key)?
      `<button class="${cls}" data-target="${key}" aria-label="${label}" title="${label}" style="${style}">${content}</button>`:
      `<div class="${cls}" style="${style}">${content}</div>`;
  }
  function supplies(){
    const count=g.stock.length;
    const left=t(`牌库剩余 ${count} 张`,`${count} ${count===1?'card':'cards'} left in the deck`);
    const draw=t(`弃掉所选的牌，摸一张新牌。${left}`,`Discard and draw. ${left}`);
    const targets=destinations();
    const stock=`<span class="stock" data-count="${count}" ${targets.has('deck')?'aria-hidden="true"':`role="img" aria-label="${left}" title="${left}"`}>
      <span class="pile-art"></span><span class="pile-count">${count}</span></span>`;
    return `<div class="supplies">${zone(targets,'deck','pile',draw,stock)}</div>`;
  }
  function duel(owner,m,result,side){
    const active=g.currentActor()===owner&&!g.lastCombat;
    const preview=active&&owner===0&&picking()&&(hint||sel.size>0);
    const role=side?dLabel:aLabel;
    const laneLabel=preview?(hint?t('建议出牌','Suggestion'):t(role+'预览','Preview'))
      :roleName(owner);
    const key=result?.keys?.[side];
    const rankText=key==null?'':`<span class="key-rank">${t('','Rank ')}${rank(key)}${t(' 点','')}</span>`;
    const info=m?.kind!=null?`${kind(m.kind)}<span class="score-divider"> · </span><span class="hand-score">${m.score}${t(' 分',m.score===1?' pt':' pts')}</span>${rankText}`
      :active&&owner?t('思考中…','Thinking…'):owner===0&&picking()?t('选牌中','Selecting'):t('等待出牌','Waiting');
    return `<div class="lane${preview?' preview':''}${active?' active':''}${result?.winner===side?' winner':''}" data-owner="${owner}" data-kind="${m?.kind??''}"><div class="lane-label">${laneLabel}</div>${spread(m,g.flowerLevel,key)}<strong>${info}</strong></div>`;
  }
  // Show the consequence here. Replay keeps the full comparison for review.
  function verdict(result,attack,defense){
    if(!result)return '';
    const {winner,mode,values,delta}=result;
    const preview=!g.lastCombat,defender=1-attack,n=Math.abs(delta);
    const state=preview?'forecast':'settled';
    if(winner===null)return `<div class="score verdict ${state} is-tie"><small>${t('同型同点','Exact tie')}</small><b>${t('平手','Draw')}</b></div>`;
    const won=(winner?defender:attack)===0;
    const top=won?(preview?t('你占优','You lead'):winner?t('你守住了','You held'):t('你攻下这手','You won'))
      :(preview?t('对手占优','Rival leads'):winner?t('对手守住了','Rival held'):t('对手攻下这手','Rival won'));
    const caption=mode==='rank'?t(`${values[winner]} 胜 ${values[1-winner]}`,`${values[winner]} beats ${values[1-winner]}`):top;
    const amount=`<em>${n}</em>`;
    let impact;
    if(winner){
      const noSwap=preview?(!g.players[defender].table.length&&defense.cards.length===g.players[defender].hand.length):g.lastCombat.action==='none';
      if(noSwap)impact=t('无牌可换','No swaps');
      else {
        const swaps=defender?`对手换 ${amount} 次`:preview?`可换 ${amount} 次`:`获 ${amount} 次换牌`;
        impact=t(swaps,`${amount} swap${n===1?'':'s'}`);
      }
    }else{
      impact=t(`${who(defender)}受 ${amount} 伤`,`${amount} wound${n===1?'':'s'}`);
    }
    const arrow=icon('arrow');
    const label=t(`${mode==='rank'?'比点':'比牌型'}，进攻 ${values[0]}，防守 ${values[1]}`,`${mode==='rank'?'Ranks':'Points'}, attack ${values[0]}, defense ${values[1]}`);
    return `<div class="score verdict ${state} is-${mode} ${won?'won':'lost'} ${winner?'right':'left-side'}" title="${label}">
      <small>${winner?'':arrow}${caption}${winner?arrow:''}</small><b>${impact}</b></div>`;
  }
  function arena(){
    const attack=attacker(),defense=1-attack;
    const moves=(g.lastCombat?.moves||g.active).slice();
    // Keep the draft untouched behind the suggestion until the player accepts it.
    if(picking()&&hint){
      const plan=suggestions()[0];
      moves[0]={cards:plan.cards,...plan.eval};
    }else if(picking()&&sel.size)moves[0]={cards:[...sel],...valid()};
    const result=comparison(moves[attack],moves[defense]);
    const field=$('#battle');
    const render=()=>{
      const center=`<div class="table-center">${supplies()}${verdict(result,attack,moves[defense])}</div>`;
      field.innerHTML=duel(attack,moves[attack],result,0)+center+duel(defense,moves[defense],result,1);
    };
    if(picking())V3.previewWild(field,render);
    else render();
  }
  function prompt(){
    let title,sub,controls='';
    if(picking()){
      const plan=hint?suggestions()[0]:null;
      const m=plan?.eval??valid(),def=g.phase==='defend';
      const need=3-sel.size;
      title=def?t('对手出'+kind(g.active[1].kind)+' · '+g.active[1].score+' 分','Your defense')
        :g.battleIndex?t('轮到你反攻','Your counterattack'):t('轮到你进攻','Your attack');
      const selectText=t(def?'选 3 张牌防守':'选 3 张牌进攻','Pick 3 cards.');
      if(sel.size)sub=t(`再选 ${need} 张牌`,`Select ${need} more`);
      else if(!showTips())sub=selectText;
      else if(g.players[0].table.length)sub=t('打出伤牌，伤势不减。','Playing a wound card won’t heal it.');
      else if(def)sub=t('选 3 张防守，赢几分换几次牌。','Pick 3 cards. <span class="point-tip">1 swap per point.</span>');
      else if(g.battleIndex)sub=t('用余牌进攻，打完补到 8 张。','Play 3 cards, then refill to 8.');
      else sub=t('选 3 张牌，赢几分对手受几伤。','Pick 3 cards. <span class="point-tip">1 wound per point.</span>');
      if(m){
        const result=def?GK.outcome(g.active[1],m):null;
        const survives=!def||g.players[0].table.length+result.effectiveDelta<5;
        const keep=!hint&&g.battleIndex===0&&survives?V3Tactics.remaining(g.view(0),[...sel]):null;
        title=points(m);
        if(result){
          // On narrow tables the hand and its score already sit beside the cards.
          // Give the actual cost or reward the full line in the action area.
          const impact=previewEffect(result.effectiveDelta,plan?.cards.length??sel.size,g.players[0],true);
          title=V3.en?`<span class="forecast-hand">${title} · </span>${impact}`:title+' · '+impact;
        }
        const alias=wildAs(m);
        if(!survives){
          sub=t('这手会让你受满 5 伤，输掉本局。','This would lose the game.');
        }else if(keep){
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
      const verb=def?dLabel:aLabel;
      const commit=m?verb:need>0?t(`${verb}<span class="pick-count"> · 再选 ${need} 张</span>`,`${verb}<span class="pick-count"> · ${need} more</span>`):t('重新选牌','Reselect');
      controls=hint
        ?tool('hint','idea',t('选用建议','Use suggestion'),'hint active')+tool('clear','undo',t('取消建议','Dismiss suggestion'))+action('adopt',t('选用','Select'),'primary')
        :tool('hint','idea',coach,'hint')+tool('clear','undo',t('清空选择','Clear'),sel.size?'':'vacant')+action('play',commit,'primary',!m);
    }else if(swapping()){
      const {remaining:left,total}=g.pendingRefresh;
      const dots=Array.from({length:total},(_,i)=>`<i class="${i<total-left?'used':''}"></i>`).join('');
      const leftLabel=t(`还可换 ${left} 次`,`${left} swap${left===1?'':'s'} left`)+
        `<span class="swap-count" aria-label="${t('共 '+total+' 次',total+' total')}">${dots}</span>`;
      title=sel.size?t('交出 ','Give ')+face(source())+' · '+leftLabel:leftLabel;
      sub=showTips()?t('先选要换出的牌，再选目标。','Pick a card to give, then a target.'):t('选择要换出的牌。','Choose a card to give.');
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
      controls=tool('last','log',reviewLabel)+action('advance',g.battleIndex?t('补牌继续','Refill'):t('交换攻守','Switch sides'),'primary');
    }else if(done()){
      const r=g.results.at(-1);title=r.winner?t('对手赢了','Rival wins'):t('你赢了','You win');
      sub=t(`终局伤势差 ${r.gain} · `,`Final gap ${r.gain} · `)+levelChange(r);
      controls=action('result',t('查看结果','Results'),'primary');
    }else{
      if(g.phase==='refresh'){
        const {remaining,total}=g.pendingRefresh;
        title=t(`对手换牌 · 还剩 ${remaining} 次`,`Rival swapping · ${remaining} left`);
        sub=t(`防守赢得 ${total} 次换牌机会。`,`Defense earned ${total} swap${total===1?'':'s'}.`);
      }else{
        title=g.phase==='attack'?t('等待对手进攻','Rival is attacking'):t('等待对手防守','Rival is defending');
        sub=g.phase==='attack'?t('可以先看看手里的牌。','Check your hand while you wait.'):t('你出了','You played ')+points(g.active[0]);
      }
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
        ${action('last',reviewLabel)}</div>`;
      return `<div class="note"><h3>${t('本局花牌','Wild card')} ${face(wild())}</h3><p>${t('手牌和伤牌里的花牌都能百搭。系统自动选最强牌型。','The wild card works in your hand or wounds and takes its best legal value.')}</p>${reference(g.flowerLevel)}</div>`;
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
  const roundLabel=m=>t(`第 ${m.game} 局 · 第 ${m.round} 轮`,`Game ${m.game} · Round ${m.round}`);
  const phaseName=()=>{
    const isMe=mine();
    if(g.phase==='attack')return isMe?t('你进攻','You attack'):t('对手进攻','Rival attacks');
    if(g.phase==='defend')return isMe?t('你防守','You defend'):t('对手防守','Rival defends');
    if(g.phase==='refresh')return isMe?t('你换牌','You swap'):t('对手换牌','Rival swaps');
    if(done())return g.phase==='match_over'?t('整场结束','Match over'):t('本局结束','Game over');
    return t('本手结算','Result');
  };
  function status(){
    const actor=g.currentActor(),state=phaseName();
    const label=roundLabel(g)+' · '+t('第 '+(g.battleIndex+1)+' 手','Play '+(g.battleIndex+1));
    const wildName=t('花牌','Wild');
    return `<button data-action="progress" aria-haspopup="dialog" title="${t('对局进度','Match progress')}" aria-label="${wildName} ${GK.label(wild())} · ${label} · ${t('查看进度','View progress')}">
      <span class="full-round">${roundLabel(g)}</span>${icon('chevron')}
      <span class="wild-level"><span>${wildName}</span>${face(wild())}</span></button>
      <b class="turn-name ${actor===0?'mine':actor===1?'theirs':''}">${state}</b>`;
  }
  const aceRule=t('双方各有三次冲 A 机会。只有打自己的 A 才计数。赢一次通关，累计失手三次回到 2。',
    'Each player gets three tries at Ace. Only your own Ace games count. Win once to finish. Three losses send you back to 2.');
  function levelChange(r,compact=false){
    if(r.match_won)return t('通关',compact?'Won':'Match won');
    if(r.from===r.to)return compact?rank(r.to):t('下局冲 A','Ace next');
    return rank(r.from)+' → '+rank(r.to);
  }
  function winSummary(r){
    const winner=who(r.winner);
    if(r.match_won)return t(winner+'闯关成功',winner+' won the match');
    return t(winner+'获胜',winner+' won')+' · '+levelChange(r);
  }
  function aceLights(losses,state=''){
    return `<span class="ace-lights" aria-hidden="true">${[0,1,2].map(i=>
      `<i class="${i<losses?'miss':i===losses?state:''}"></i>`).join('')}</span>`;
  }
  // The third loss resets the live counter. Read the result to keep all
  // three marks visible in the settlement and when reviewing that game.
  function aceResult(r,showPlayer=true){
    const player=r.ace_challenger;
    if(player==null)return '';
    const losses=r.a_reset?.failures??r.aLosses?.[player]??0;
    const message=r.match_won?t(`第 ${losses+1} 次冲 A 成功`,`Won on Ace attempt ${losses+1}`)
      :r.a_reset?t('第三次失手，A → 2','Third Ace loss, A → 2')
      :t(`冲 A 失手，还剩 ${3-losses} 次`,`Ace loss, ${3-losses} ${losses===2?'try':'tries'} left`);
    return `<span class="ace-event ${player?'theirs':'mine'}">${aceLights(losses,r.match_won?'won':'')}${showPlayer?who(player)+' · ':''}${message}</span>`;
  }
  function levelLine({full=false}={}){
    const [me,rival]=g.players.map(p=>p.level);
    const passed=g.phase==='match_over'?g.results.at(-1).winner:null;
    const playing=!done()&&g.flowerLevel===14?g.levelOwner:null;
    const profiles=g.players.map(({level},i)=>{
      const name=who(i)+' '+rank(level)+t(' 级','');
      if(level!==14)return name;
      if(passed===i)return name+t('，已通关',', won');
      const left=3-g.aLosses[i];
      return name+t(`，剩 ${left} 次`,`, ${left} ${left===1?'try':'tries'} left`)+
        (playing===i?t('，本局冲 A',', playing Ace'):'');
    });
    const marker=(i,level)=>{
      const state=passed===i?'won':playing===i?'current':'';
      // A short trail ends before the other marker, even one rank apart.
      const other=i?me:rival;
      const trail=Math.min(3,level-(level>=other?other:2));
      return `<span class="level-key ${i?'theirs':'mine'}" title="${profiles[i]}" style="--trail:${trail}">${levelDot}${level===14?aceLights(g.aLosses[i],state):''}</span>`;
    };
    return `<span class="track" role="img" aria-label="${profiles.join(' · ')}">${Array.from({length:13},(_,j)=>{
      const level=j+2;
      const players=(level===me?marker(0,level):'')+(level===rival?marker(1,level):'');
      const label=full||players||level===14?`<b>${rank(level)}</b>`:'';
      return `<span class="tick${level===me?' mine':''}${level===rival?' theirs':''}">${players||(level===14?aceLights(0):'')}${label}</span>`;
    }).join('')}</span>`;
  }
  function roundSteps(){
    if(done()){
      const r=g.results.at(-1);
      return `<div class="round-steps">${winSummary(r)}</div>`;
    }
    const step=g.phase==='resolved'?g.battleIndex+1:g.battleIndex;
    const stages=[t(who(g.first)+'先攻',g.first?'Rival leads':'You lead'),
      t(who(1-g.first)+'反攻',g.first?'You attack':'Rival attacks'),t('补牌','Refill')];
    return `<div class="round-steps">${stages.map((s,i)=>`<span ${step===i?'aria-current="step"':''}>${s}</span>`).join(icon('next'))}</div>`;
  }
  function progress(){
    return `<div class="p-title">${names[match.slot]}<span>${t(who(g.levelOwner)+'打级','Level owner · '+who(g.levelOwner))}</span></div>`+
      `<button class="level-line" data-action="progress" aria-haspopup="dialog" title="${t('对局进度','Match progress')}">${levelLine()}</button>`+roundSteps();
  }
  function progressSheet(){
    const owner=who(g.levelOwner);
    const turn=g.flowerLevel===14&&!done()
      ?t(`${owner}第 ${g.aLosses[g.levelOwner]+1} 次冲 A`,`${owner} · Ace attempt ${g.aLosses[g.levelOwner]+1} of 3`)
      :t(owner+'打级','Level owner · '+owner);
    const wins=g.results.filter(r=>r.winner===0).length;
    const resultRows=g.results.slice().reverse().map(r=>{
      const last=match.history.findLastIndex(m=>m.game===r.game);
      const score=t(`第 ${r.game} 局`,`Game ${r.game}`);
      const fields=`<span>${score}</span><b class="${r.winner?'theirs':'mine'}">${who(r.winner)}</b>
        <span>${r.damage.join(' ∶ ')}</span><strong>${levelChange(r,true)}</strong>`;
      const row=last<0?`<div class="result-row">${fields}</div>`:
        `<button class="result-row" data-review="${last}" title="${t('复盘最后一手','Review final play')}">${fields}${icon('next')}</button>`;
      return `<li>${row}${aceResult(r)}</li>`;
    }).join('');
    return `<section class="match-progress"><div class="progress-head"><b>${roundLabel(g)} · ${t('第 '+(g.battleIndex+1)+' 手','Play '+(g.battleIndex+1))}</b><span>${phaseName()}</span></div>${roundSteps()}
      <p>${t('本局花牌','Wild')} ${face(wild())} · ${turn}</p>
      <p class="wound-total">${t('伤势','Wounds')}${g.players.map((player,i)=>
        `<span class="${i?'theirs':'mine'}">${levelDot}${!i&&nickname()?'<bdi>'+displayName()+'</bdi>':who(i)} ${player.table.length}/5</span>`).join('')}</p>
      <div class="level-line">${levelLine({full:true})}</div>
      <p>${t('每轮双方各攻一次，再补到 8 张。满 5 伤输掉小局，赢家按伤势差升级。','Attack once each, then refill to eight. Five wounds end a game. Advance by the wound gap.')}</p>
      <p class="ace-rule">${aceRule}</p>
      <div class="ace-legend" aria-hidden="true">
        <span><i></i>${t('未用','Unused')}</span><span><i class="current"></i>${t('本局','In play')}</span>
        <span><i class="miss"></i>${t('失手','Lost')}</span><span><i class="won"></i>${t('通关','Won')}</span>
      </div>
      ${resultRows?`<div class="progress-head past-games"><h3>${t('已结束的牌局','Past games')}</h3>
        <span>${t(`你 ${wins} 胜 · 对手 ${g.results.length-wins} 胜`,`Wins · You ${wins} · Rival ${g.results.length-wins}`)}</span></div>
        <div class="result-row result-columns"><span>${t('局次','Game')}</span><span>${t('赢家','Winner')}</span>
        <span>${t('伤势 (你 / 对手)','You / Rival')}</span><span>${t('级别','Level')}</span></div>
        <ol>${resultRows}</ol>`:''}</section>${action('log',logLabel)}`;
  }
  const pageSize=12;
  let logLimit=pageSize,logRevision=0,renderedLog=-1;
  function swapDetail(m){
    const labels={
      deck:t('摸新牌','Draw'),opponent:t('盲换','Blind swap'),wound:t('换对方伤牌','Rival wound'),
      own:t('手牌换伤牌','Hand ↔ wound'),skip:t('跳过','Skip')
    };
    if(!m.swaps?.length)return '';
    const groups=[];
    for(const k of m.swaps){
      if(!Object.hasOwn(labels,k))continue;
      if(groups.at(-1)?.key===k)groups.at(-1).count++;
      else groups.push({key:k,count:1});
    }
    return groups.map(({key,count})=>labels[key]+(count>1?' × '+count:'')).join(m.swapOrderUnknown?' · ':' → ');
  }
  function logMove(move,owner,attack,level){
    const name=who(owner)+t('',' · ')+roleLabel(attack);
    return `<span class="log-move ${owner?'theirs':'mine'}">
      <span><b>${name}</b><span>${points(move)}</span></span>
      <span class="log-cards">${V3.ordered(move).map(id=>card(id,{level,move})).join('')}</span>
    </span>`;
  }
  function logResult(m){
    if(m.action==='damage'){
      const i=1-m.attacker;
      return t(`${who(i)}受 ${m.amount} 伤，累计 ${m.after[i]} 伤`,
        `${who(i)} +${m.amount} wound${m.amount===1?'':'s'} · ${m.after[i]} total`);
    }
    if(m.action==='refresh'&&m.swaps?.length===m.amount){
      return settled(m);
    }
    return outcome(m);
  }
  function eventLine(text){
    return `<div class="log-event">${text}</div>`;
  }
  function handLog(m,index){
    const a=m.attacker,b=1-a;
    const swaps=swapDetail(m);
    const review=t(`复盘第 ${m.battle+1} 手`,`Review play ${m.battle+1}`);
    return `<button data-review="${index}" title="${review}">
      ${logMove(m.moves[a],a,true,m.level)}${logMove(m.moves[b],b,false,m.level)}
      <span class="log-result">${logResult(m)} ${icon('next')}</span>
      ${swaps?`<small>${swaps}</small>`:''}</button>`;
  }
  function log(){
    // Each round reads newest hand first. Inside a hand the move and response
    // stay together. Never put a preview or a rival's private cards in the log.
    const entries=match.history,first=Math.max(0,entries.length-logLimit);
    let gameId,round,html='';
    function group(m){
      if(m.game===gameId&&m.round===round)return;
      const gameChanged=m.game!==gameId;
      gameId=m.game;round=m.round;
      html+=`<div class="log-round"><b>${roundLabel(m)}</b><span>${t('花牌','Wild')} ${face(m.level+11)}</span></div>`;
      const end=gameChanged&&g.results[gameId-1];
      if(end)html+=eventLine(winSummary(end));
    }
    group({game:g.game,round:g.round,level:g.flowerLevel});
    if(g.phase==='defend')html+=`<div class="log-live">${logMove(g.active[g.attacker],g.attacker,true,g.flowerLevel)}</div>`;
    const firstAttack=i=>t(who(i)+'先攻',i?'Rival leads':'You lead');
    const switchLine=i=>eventLine(t(`交换攻守，${who(i)}反攻`,i?'Roles switched. Rival attacks.':'Roles switched. You attack.'));
    if(!g.lastCombat&&g.battleIndex===1)html+=switchLine(g.attacker);
    for(let i=entries.length-1;i>=first;i--){
      const m=entries[i];
      group(m);
      if(m.refill)html+=eventLine(t(`轮末补牌 · 你 ${m.refill[0]} 张，对手 ${m.refill[1]} 张`,`Refill · You +${m.refill[0]} · Rival +${m.refill[1]}`));
      html+=handLog(m,i);
      if(m.battle===1)html+=switchLine(m.attacker);
      else if(m.round===1)html+=dealLine(m.attacker);
    }
    if(!g.lastCombat&&!g.battleIndex){
      html+=g.round===1?dealLine(g.first):eventLine(t('本轮','')+firstAttack(g.first));
    }
    if(first)html+=action('earlier',t('更早的记录','Earlier plays'),'earlier');
    else if(entries.length<g.stats.battles)html+=eventLine(t('仅保留了最近的记录。','Only recent plays were saved.'));
    if(!entries.length&&showTips())html+=`<p class="empty-log">${g.attacker===0
      ?t('进攻赢几分，对手就受几伤。先受满 5 伤的一方输掉这一局。','Win an attack by 2 points to deal 2 wounds. At 5 wounds, you lose the game.')
      :t('防守赢几分，就能换几次牌。同型比点数，胜方得 1 分。','Each point won on defense earns a swap. A rank tiebreak is worth one.')}</p>`;
    return `<div class="logs">${html}</div>`;
  }
  function dealLine(first){
    return eventLine(t(`发牌 · 各 8 张，${who(first)}先攻`, `Dealt 8 each · ${first?'Rival leads':'You lead'}`));
  }
  function side(){
    if(!$('#tabs').childElementCount)$('#tabs').innerHTML=[['log',logLabel],['advice',coach]].map(([k,v])=>`<button data-tab="${k}">${v}</button>`).join('');
    $$('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
    const panel=$('#panel');
    if(tab==='log'){
      if(renderedLog!==logRevision){
        panel.innerHTML=log();
        renderedLog=logRevision;
      }
      return;
    }
    renderedLog=-1;
    const focused=document.activeElement?.dataset.plan;
    panel.innerHTML=advice();
    if(focused!=null)$('#panel [data-plan="'+focused+'"]')?.focus({preventScroll:true});
  }
  function redraw(resort=false){
    const positions=resort?window.TableMotion?.handPositions():null;
    const active=document.activeElement?.dataset.card;
    const byAction=document.activeElement?.dataset.action;
    $('#rival').innerHTML=seat(1);
    $$('#rival .backs > .back').forEach((el,i)=>el.style.setProperty('--n',i));
    $('#you').innerHTML=seat(0);paintReserve();arena();prompt();side();
    if(positions)window.TableMotion.reorder(positions);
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
  let resultDue=null,firstPaint=true;
  function step(initial,restart=false){
    g=match.game;
    if(restart)window.TableMotion?.reset();
    const opening=firstPaint||restart;
    firstPaint=false;
    const before=opening?null:window.TableMotion?.capture();
    sel.clear();plans=null;hint=false;
    syncReserve();
    if(initial&&!sel.size)initial.forEach(id=>sel.add(id));
    else if(match.coverOpening&&!sel.size)V3.coverHand.forEach(id=>sel.add(id));
    save();
    $('#info').innerHTML=status();
    $('#progress').innerHTML=progress();
    logRevision++;
    if(!match.history.length)logLimit=pageSize;
    redraw();
    if(tab==='log')$('#panel').scrollTop=0;
    const duration=opening?deal(restart):
      window.TableMotion?.run(before,g.lastCombat,g.attacker,done()?g.results.at(-1):null);
    // Closing the restart sheet also reschedules the AI. Keep the same deadline.
    motionUntil=duration?performance.now()+duration:0;
    resultDue=null;
    if(done()){
      if(!before)return result();
      if(!g.results.at(-1).winner)sound('win');
      resultDue=performance.now()+(g.phase==='match_over'?600:760);
    }
    schedule();
  }
  function advance(){
    if(g.phase!=='resolved')return;
    $('#toast').hidden=true;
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
    // A horizontal swipe stays in the hand or wound row where it started.
    const row=[...b.parentElement.querySelectorAll('.pick')].filter(el=>el.offsetTop===b.offsetTop);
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
    const receipt=face(from)+' → '+face(idsOf(o.source));
    sound('swap');step();
    // The next selection renders a fresh prompt, so its instructions always
    // take precedence over this brief confirmation.
    const detail=$('#prompt>div'),previous=detail.innerHTML;
    detail.innerHTML=receipt;
    setTimeout(()=>{detail.innerHTML=previous},1800);
  }
  function replay(i,auto=false,entries=match.history){
    const m=entries[i];if(!m)return;
    reviewEntries=entries;
    const count=entries.length,demo=entries!==match.history;
    auto=auto&&i<count-1;
    reviewIndex=i;const a=m.attacker,b=1-a;
    const result=comparison(m.moves[a],m.moves[b]);
    open(demo?sampleLabel:reviewLabel,`<div class="review">
      ${count>1?`<div class="review-track">${action('autoplay',auto?t('暂停','Pause'):t('连播','Play all'))}
        <input type="range" aria-label="${reviewLabel}" min="0" max="${count-1}" value="${i}" id="seek">
        <output>${i+1} / ${count}</output></div>`:''}
      <p>${roundLabel(m)} · ${t('第 '+(m.battle+1)+' 手','Play '+(m.battle+1))}</p>
      <div class="replay-pair">${[a,b].map((j,side)=>`<div>${who(j)} · ${roleLabel(j===a)}${spread(m.moves[j],m.level,result?.keys?.[side])}
        <b>${points(m.moves[j])}</b><div>${wildAs(m.moves[j])}</div></div>`).join('')}</div>
      ${comparator(result)}
      <h3>${outcome(m)}</h3><p>${why(m)}</p>
      ${swapDetail(m)?`<p>${swapDetail(m)}</p>`:''}
      <p>${t('结算伤势','Wounds')} · ${who(0)} ${m.after[0]} / ${who(1)} ${m.after[1]}</p>
      <div class="what"><h3>${t('换个出法？','What if?')}</h3>
      <p>${a?t('用当时的牌重新防守，结果只在这里预览。','Try another defense without changing the game.'):t('对手可能改出其他牌。这里只比较出牌和余牌。','Compare your opening and reserves. The rival may respond differently.')}</p>
      <div class="picker">${[...V3.sorted(m.hand,m.level),...m.table.map(x=>x.card)].map(id=>`<button data-alt="${id}" aria-pressed="${m.moves[0].cards.includes(id)}" aria-label="${GK.label(id)}">${card(id,{level:m.level})}</button>`).join('')}</div><div id="alternative" aria-live="polite"></div></div>
      <div class="pair-actions">${action('prev',t('上一手','Prev'),'',!i)}${demo?action('records',logLabel):action('backToLog',t('全部记录','All plays'))}${action('next',t('下一手','Next'),'',i===count-1)}</div></div>`,'review');
    alternative();
    if(auto)replayTimer=setTimeout(()=>replay(i+1,true,entries),3200);
  }
  function stopReview(){
    clearTimeout(replayTimer);replayTimer=null;
    const b=sheet.querySelector('[data-action=autoplay]');
    if(b)b.textContent=t('连播','Play all');
  }
  sheet.addEventListener('close',stopReview);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopReview()});
  function alternative(){
    const m=reviewEntries[reviewIndex],ids=$$('[data-alt][aria-pressed=true]').map(b=>+b.dataset.alt);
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
    const fromTable=resultDue!==null;
    resultDue=null;
    const r=g.results.at(-1),won=!r.winner;
    if(g.phase==='match_over'){
      const view=V3Finale.summary(g);
      open(t('整场结果','Match result'),V3Finale.markup(view,aceResult(r,false),match.history.length>0),'finale');
      if(fromTable)V3Finale.bloom({fromTable:true});
      return;
    }
    const headline=won?t('你赢下了这一局','You won this game'):t('对手赢下了这一局','Rival won this game');
    open(t('对局结果','Results'),`<div class="result"><div class="banner ${won?'':'enemy'}"><h3>${headline}</h3></div>
      <p>${t('伤势','Wounds')} · ${who(0)} ${r.damage[0]} / ${who(1)} ${r.damage[1]}</p>
      ${r.from!==r.to?`<h3>${who(r.winner)} · ${levelChange(r)}</h3>`:''}
      ${aceResult(r)}
      <p>${r.to===14?t('下局由'+who(r.winner)+'冲 ','Next attempt · '+who(r.winner)+' '):t('下一局花牌 ','Next wild ')}${face(r.to+11)}</p>
      <div class="pair-actions">${action('last',reviewLabel)}${action('nextGame',t('下一局','Next game'),'primary')}</div></div>`,'result');
  }
  function rules(){
    const level=rank(g.flowerLevel);
    open(help,`<div class="rule-wild">${card(wild(),{level:g.flowerLevel})}<div><h3>${t('本局花牌','Wild card')} ${face(wild())}</h3><p>${t('可代替任意一张牌。出牌后，桌面显示替代的点数和花色。','It can be any card. Its rank and suit change only on the table.')}</p></div></div><p>${t('进攻赢，分差变成伤牌。防守赢，分差变成换牌次数。同型比点，赢 1 分。完全相同则平手。','Win by points to deal wounds on attack or earn swaps on defense. A tiebreak is worth one. Exact ties have no effect.')}</p>
      ${reference(g.flowerLevel)}<p>${t('每张伤牌算一伤，可以和手牌一起打。打出后原位显示「待补」，结算时补上新牌，伤势不减。双方各进攻一次后，手牌补到 8 张。','Each wound card counts as one wound and can be played alongside your hand. Slots marked “Out” refill after defense without healing. Hands refill to eight after both attacks.')}</p>
      <p>${t('满 5 伤输掉小局。赢家按总伤差升级，最高到 A。','Five wounds lose the game. The winner advances by the wound gap, up to Ace.')} ${aceRule}</p>
      <div class="pair-actions"><a class="btn" href="${V3.tableLink('deck.html')}&amp;rank=${level}&amp;wild=${level}">${t('牌面图鉴','Deck')}</a><a class="btn primary" href="${V3.tableLink('rules.html')}">${t('完整规则','Full rules')}${icon('arrow')}</a></div>`);
  }
  function settings(){
    const keys=['sort','speed','motion','tips','auto','theme'];
    if(match.slot==='match')keys.unshift('ai');
    open(setting,`<div class="prefs">
      <a class="field table-home" href="${V3.tableLink('index.html')}">${host}${icon('next')}</a>
      <label class="field">${t('昵称','Player name')}<input id="player-name" type="text" autocomplete="off" maxlength="128" placeholder="${who(0)}"></label>
      ${V3.tableControls(keys)}
      <div class="field">${t('音效','Sounds')}<button class="ib" data-sound></button></div>
      <label class="field">${t('语言','Language')}<span class="select-field"><select data-lang>${V3.languageOptions}</select>${icon('chevron')}</span></label>
      <button class="field table-home" data-action="records">${recordsLabel}${icon('next')}</button>
      <label class="field">${t('电路板彩蛋','Circuit board')}<span class="auto-toggle"><input type="checkbox" id="circuit" ${store.get('circuit')?'checked':''}><span class="switch"></span></span></label>
      <div class="key-guide">${[['1–9',t('选牌','Pick')],['Enter',t('确认','Confirm')],['Esc',t('取消','Cancel')],
        ['H',t('建议','Hint')],['S',t('排序','Sort')],['L',logLabel]].map(([key,label])=>`<span><kbd>${key}</kbd> ${label}</span>`).join('')}</div>
      <p class="touch-guide">${t('点按或横滑选牌，上滑已选牌打出。<br>松手前滑回原位即可取消。','Tap or swipe across cards to select. Swipe up on a selected card to play, or slide back before releasing to cancel.')}</p>
      <p>${names[match.slot]} · #${g.seed}</p>
      ${action('share',icon('share')+t('复制同局开局链接','Copy opening link'))}
      <div class="pair-actions">${match.slot!=='match'?`<a class="btn" href="play.html">${names.match}</a>`:''}${action('reset',match.slot==='match'?t('新开一场','New match'):t('重打本局','Restart'),'primary')}</div>
      ${V3.classicLink?`<nav class="other">${V3.classicLink}</nav>`:''}</div>`,'settings');
    V3.refresh();
    $('#player-name').value=nickname();
    window.V3Opponents?.mount();
  }
  function localClassic(){
    try{return localStorage.getItem('gk033_compact_play_'+GK.VERSION)}catch{return null}
  }
  function readClassic(text){
    try{imported=V3Records.rebuild(JSON.parse(text))}
    catch{return records(t('无法核验。请选择完整的 V3 备份或经典版 1.0 记录。','Select a complete V3 backup or Classic 1.0 record.'))}
    const old=imported.game;
    open(names.classic,`<div class="prefs"><h3>${roundLabel(old)} · #${old.seed}</h3>
      <p>${t('只替换上次导入的副本。原存档和自由对局都会保留。','Only the last imported copy will be replaced. Your original and Free Play saves stay intact.')}</p>
      <div class="pair-actions">${action('records',t('取消','Cancel'))}${action('confirmImport',t('复制并打开','Copy and open'),'primary')}</div></div>`,'import');
  }
  function records(error=''){
    imported=null;
    open(recordsLabel,`<div class="prefs records">
      <form id="custom-deal" class="prefs">
        <label class="field">${t('种子','Seed')}<input type="number" min="0" max="4294967295" step="1" inputmode="numeric" placeholder="${t('随机','Random')}" id="deal-seed"></label>
        <label class="field">${t('首局先攻','First attack')}<span class="select-field"><select id="first-player">
          <option value="">${t('随机','Random')}</option><option value="0">${who(0)}</option><option value="1">${who(1)}</option>
        </select>${icon('chevron')}</span></label>
        <p>${t('相同的种子与先攻设置能重现开局。新开局仅替换同局挑战。','Repeat the seed and first attack setting to reproduce a deal. This replaces the shared deal only.')}</p>
        <button type="submit" class="btn primary">${t('开始同局挑战','Start shared deal')}</button>
      </form>
      <h3>${logLabel}</h3>
      ${action('sample',sampleLabel)}
      ${action('exportLog',icon('download')+t('导出公开记录','Export public log'))}
      ${action('backup',t('下载私人备份','Download private backup'))}
      <p>${t('私人备份包含双方手牌，只供自己换设备时使用。','Private backups include both hands. Keep them to yourself.')}</p>
      <h3>${names.classic}</h3>
      <p>${t('可导入 V3 私人备份或经典版 1.0 导出的记录。文件仅在本机读取。','Open a V3 backup or a Classic 1.0 export. Files stay on this device.')}</p>
      ${error?`<p role="alert">${error}</p>`:''}
      ${store.get('classic')?`<a class="btn" href="play.html?classic=1&lang=${V3.lang}">${t('继续副本','Resume copy')}</a>`:''}
      ${localClassic()?action('importLocal',t('复制本机经典版进度','Copy local Classic save')):''}
      <input type="file" accept=".json,application/json" id="record-file" hidden>
      ${action('importFile',t('从文件导入','Import from file'))}
      ${action('settings',setting)}</div>`,'records');
    $('#custom-deal').onsubmit=e=>{
      e.preventDefault();
      const seed=$('#deal-seed').valueAsNumber,first=$('#first-player').value;
      const url=new URL('play.html',location.href);
      url.searchParams.set('seed',Number.isNaN(seed)?crypto.getRandomValues(new Uint32Array(1))[0]:seed);
      if(first)url.searchParams.set('first',first);
      url.searchParams.set('start','1');url.searchParams.set('lang',V3.lang);
      location.href=url.href;
    };
    $('#record-file').onchange=async e=>{
      const input=e.target,file=input.files[0];if(!file)return;
      let text=null;
      try{if(file.size<=32*1024*1024)text=await file.text()}catch{}
      if(input.isConnected&&sheet.open)readClassic(text);
    };
    if(error)$('#body [role=alert]').scrollIntoView({block:'nearest'});
  }
  function download(data,filename){
    const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
    const link=document.createElement('a');
    link.download=filename;link.href=URL.createObjectURL(blob);
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
  }
  const actions={
    records,
    sample:()=>replay(0,false,V3Records.sample()),
    autoplay(){
      if(replayTimer)return stopReview();
      replay(reviewIndex===reviewEntries.length-1?0:reviewIndex,true,reviewEntries);
      $('#body [data-action=autoplay]')?.focus({preventScroll:true});
    },
    importFile:()=>$('#record-file').click(),
    importLocal:()=>readClassic(localClassic()),
    confirmImport(){
      if(!imported)return;
      if(!store.set('classic',imported))return records(t('存储空间不足，请腾出空间再试。','Free up storage and retry.'));
      location.replace('play.html?classic=1&lang='+V3.lang);
    },
    exportLog(){download(V3Records.publicLog(match),'3Card-Royale-log.json')},
    backup(){
      try{download(V3Records.backup(match),'3Card-Royale-private-'+g.seed+'.json')}
      catch{records(t('本场早期记录不完整，只能导出公开记录。','Incomplete match history. Only the public log is available.'))}
    },
    bloom:()=>V3Finale.bloom(),
    report:()=>V3Finale.report(V3Finale.summary(g),open),
    close:()=>sheet.close(),rules,settings,result,reserve:toggleReserve,draw:()=>exchange('deck'),advance,
    advice:()=>open(coach,advice(),'tips'),
    hint(){
      if(!picking()||!suggestions().length)return;
      if(hint){choose(0);return}
      hint=true;redraw();sound('tap');
    },
    adopt(){if(hint)choose(0)},
    log:()=>open(logLabel,log(),'log'),
    backToLog(){
      logLimit=Math.max(logLimit,match.history.length-reviewIndex);
      actions.log();
      const current=$(`#body [data-review="${reviewIndex}"]`);
      current?.scrollIntoView({block:'nearest',behavior:'instant'});
      current?.focus({preventScroll:true});
    },
    prev:()=>replay(reviewIndex-1,false,reviewEntries),next:()=>replay(reviewIndex+1,false,reviewEntries),last:()=>replay(match.history.length-1),
    progress:()=>open(t('对局进度','Match progress'),progressSheet(),'progress'),
    earlier(){
      const first=match.history.length-logLimit;
      logLimit+=pageSize;logRevision++;
      const container=sheet.open?$('#body'):$('#panel'),scroll=container.scrollTop;
      if(sheet.open)container.innerHTML=log();
      else side();
      container.scrollTop=scroll;
      container.querySelector(`[data-review="${first-1}"]`)?.focus({preventScroll:true});
    },
    clear(){if(!hint)sel.clear();if(swapping())redraw();else selectionChanged();sound('undo')},
    sort(){
      const by=V3.sortPref()==='suit'?'rank':'suit';store.set('sort',by);
      redraw(true);
      if(!$('#you .sort').offsetWidth)toast(by==='suit'?t('已按花色排好','Sorted by suit'):t('已按点数排好','Sorted by rank'));
    },
    play(){if(picking()&&!hint&&valid()){match.play([...sel]);sound('play');step()}},
    skip(){if(swapping()){g.skipRefresh();step()}},
    nextGame(){if(!done())return;sheet.close();if(g.phase==='game_over')g.nextGame();else match.begin();step(null,true);sound('deal')},
    reset(){open(t('重新开始？','Restart?'),`<p>${t('将替换当前模式的进度，其他模式不受影响。','This replaces progress in this mode only.')}</p><div class="pair-actions">${action('close',t('取消','Cancel'))}${action('restart',t('确认重开','Restart'),'primary')}</div>`)},
    restart(){sheet.close();match.begin();step(null,true);sound('deal')},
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
      stopReview();
      const on=b.getAttribute('aria-pressed')==='true';
      if(on||$$('[data-alt][aria-pressed=true]').length<5){b.setAttribute('aria-pressed',!on);alternative()}
    }
  });
  window.addEventListener('storage',e=>{
    if(e.key==='sz3.tips'||e.key===null)logRevision++;
    if(e.key==='sz3.sort'||e.key==='sz3.tips'||e.key===null){cancelDrag();redraw(e.key!=='sz3.tips')}
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='player-name'){
      const name=nickname(e.target.value);
      e.target.value=name;store.set('name',name);redraw();
    }
    if(e.target.id==='seek'){stopReview();replay(+e.target.value,false,reviewEntries);$('#seek').focus({preventScroll:true});return}
    if(e.target.id==='circuit'){store.set('circuit',e.target.checked);circuit(e.target.checked)}
    const k=e.target.dataset.pref;
    if(e.target.id==='tips'){logRevision++;redraw()}
    if(k==='ai'||k==='sort')redraw(k==='sort');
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
  // Decorative layer only. The two signal paths sit behind the play surface.
  function circuit(on){
    if(!on){$('#circuit-layer')?.remove();return}
    const tracks=Array.from({length:5},(_,k)=>{
      const x=20+k*11,y=106+17*k;
      const path=`M0 ${y} H${x} l27 27 V${y+80} l-16 16 V${334-k*9} l17 17 H${188-k*7}`;
      return `<path d="${path}"/><circle cx="${188-k*7}" cy="${351-k*9}" r="3"/>`+
        (k===0||k===3?`<path d="${path}" class="pulse" style="animation-delay:-${k}s"/>`:'');
    }).join('');
    const side=`<g>${tracks}</g><g transform="translate(0 720) scale(1 -1)">${tracks}</g>`;
    $('.felt').insertAdjacentHTML('afterbegin',`<svg id="circuit-layer" aria-hidden="true" viewBox="0 0 480 720" preserveAspectRatio="none">
      ${side}<g transform="translate(480 0) scale(-1 1)">${side}</g></svg>`);
  }
  if(store.get('circuit'))circuit(true);
  // Preview the same straight flush as the design sample, without playing it.
  const flush=V3.query.get('lesson')==='flush'&&V3.query.get('start')==='1';
  step(draft()??(flush?V3.flushHand:null));
  if(V3.query.has('version')&&V3.query.get('version')!==GK.VERSION)
    toast(t('V3 采用标准 1.0，旧规则可在经典版中体验。','V3 uses Standard 1.0. Legacy rules remain in Classic.'));
  if(V3.query.get('transfer')==='1'){
    const url=new URL(location.href);
    url.searchParams.delete('transfer');window.history.replaceState(null,'',url.href);
    if(localClassic())readClassic(localClassic());else records();
  }
})();
