(function(){
  'use strict';
  const {store,query}=V3;
  const lesson=query.get('lesson');
  const cover=lesson==='aces';
  const lead=cover||lesson==='attack';
  const isDaily=!lesson&&query.has('daily');
  const custom=query.has('seed') && /^\d{1,10}$/.test(query.get('seed'));
  const slot=lesson?'lesson':isDaily?'daily':custom?'seed':query.get('classic')==='1'?'classic':'match';
  // The regular shuffle for deal 103 contains both black aces and the 2 of hearts.
  const seed=lead?103:slot==='lesson'?2:isDaily?V3.daily():custom?Number(query.get('seed'))>>>0:null;
  const first=lead?0:slot==='lesson'?1:custom&&/^[01]$/.test(query.get('first'))?Number(query.get('first')):undefined;
  const key=slot==='lesson'?slot+'.'+lesson:slot;
  let game,history=[],firstPlay,frame,reserve,exchanges={};
  // A practice link may only play a legal selection from the player's visible cards.
  function lessonMove(value){
    if(!/^\d+(\.\d+){2,4}$/.test(value))return;
    const ids=value.split('.').map(Number);
    const available=game.available(0);
    if(!ids.every(id=>available.includes(id)))return;
    try{GK.evaluate(ids,game.flowerLevel)}catch{return}
    play(ids);
  }
  function begin(){
    window.V3Opponents?.cancel();
    const n=seed??crypto.getRandomValues(new Uint32Array(1))[0];
    game=new GK.Game(n,{first,record:false});
    history=[];frame=null;reserve=null;exchanges={};firstPlay=game.first;
    if(slot==='lesson'&&!lead){
      game.aiStep();
      if(lesson==='wounds'){
        // The pair loses to a straight flush. Record the actual first play
        // and let the engine deal the three wounds before the counterattack.
        play([1,19,40]);
        game.advance();
      }else lessonMove(lesson);
    }
  }
  function restore(){
    const saved=store.get(key);
    if(!saved||saved.v!==1||saved.game?.version!==GK.VERSION)return false;
    if(seed!==null&&seed!==saved.game.seed)return false;
    if(saved.firstOption!==(first??null))return false;
    try{
      game=GK.Game.restore(saved.game);
      history=saved.history;firstPlay=saved.first;frame=saved.frame;
      reserve=saved.reserve??null;
      exchanges=saved.exchanges??{};
      if(!Array.isArray(history))return false;
      // A fresh Free Play starts a new deal. Refresh, language changes and
      // explicit returns to this table must preserve the completed report.
      if(slot==='match'&&game.phase==='match_over'&&query.get('resume')!=='1'&&query.get('transfer')!=='1'){
        const navigation=window.performance?.getEntriesByType?.('navigation')?.[0];
        if(!['reload','back_forward'].includes(navigation?.type))return false;
      }
      syncHistory();
      return true;
    }catch{return false}
  }
  // A battle enters history before either player spends their swaps. Keep
  // just the public actions, never the hand indices or the cards received.
  function syncHistory(){
    const m=history.at(-1);
    if(!m||m.game!==game.game)return;
    const refill=game.lastRefill;
    if(m.battle===1&&refill?.round===m.round&&game.round===m.round+1){
      m.refill??=refill.drawn.slice();
      return;
    }
    const combat=game.lastCombat;
    if(m.round!==game.round||m.battle!==game.battleIndex||
      m.action!=='refresh'||combat?.action!=='refresh')return;
    const {refreshes,skipped:totalSkips=0}=combat;
    if(!Array.isArray(refreshes)||!Number.isInteger(totalSkips)||totalSkips<0||totalSkips+refreshes.length>m.amount)return;
    // Private backup data stays separate from the public review log.
    if(refreshes.length)exchanges[history.length-1]=refreshes;
    const swaps=m.swaps??=[];
    if(swaps.length===refreshes.length+totalSkips)return;
    const skipped=swaps.filter(kind=>kind==='skip').length;
    const moreSkips=totalSkips-skipped;
    const moreSwaps=refreshes.slice(swaps.length-skipped).map(item=>
      item.exchange==='deck'?'deck':item.exchange==='opponent'?'opponent':item.who===combat.actor?'own':'wound');
    // Older saves tracked swaps and skips separately. The last event fixes
    // the final action, but may leave earlier steps in an unknown order.
    const lastEvent=game.lastEvent?.kind;
    const lastSwap=moreSkips>0&&lastEvent==='refresh'?moreSwaps.pop():null;
    if(moreSwaps.length&&moreSkips>(lastEvent==='refresh_skip'?1:0))m.swapOrderUnknown=true;
    swaps.push(...moreSwaps);
    for(let i=0;i<moreSkips;i++)swaps.push('skip');
    if(lastSwap)swaps.push(lastSwap);
  }
  function persist(){
    syncHistory();
    // No engine event snapshots are needed. The review log contains public plays and our own pool.
    const save={v:1,game:game.save(),history,frame,reserve,exchanges,first:firstPlay,firstOption:first??null};
    if(store.set(key,save))return true;
    // If storage is nearly full, preserve the deal and its most recent plays.
    return history.length>200 && store.set(key,{...save,exchanges:{},history:history.slice(-200)});
  }
  function log(){
    if(game.lastCombat&&frame){
      const {moves,attacker,after,amount,action,reason,effectiveDelta}=game.lastCombat;
      history.push({...frame,moves,attacker,after,amount,action,reason,effectiveDelta,game:game.game,round:game.round,battle:game.battleIndex});
      frame=null;
    }
    syncHistory();
  }
  function play(cards){
    const view=game.view(0);
    frame={hand:view.hand,table:view.table,level:view.flowerLevel};
    game.play(0,cards);log();
  }
  function ai(){
    // Only Free Play has a selectable opponent. Shared deals keep the same AI.
    if(slot==='match'&&window.V3Opponents){
      const active=game,played=window.V3Opponents.step(game);
      if(played instanceof Promise)return played.then(ok=>{
        if(!ok||game!==active)return false;
        log();return true;
      });
      if(!played)return false;
    }else game.aiStep();
    log();return true;
  }
  // A move carried from home is a one-time command, never part of a restart or resume.
  if((slot==='lesson'||slot==='seed')&&query.get('start')==='1'){
    begin();
    if(cover&&query.get('strike')==='1')play(V3.coverHand);
    if(lesson==='attack'||lesson==='wounds')lessonMove(query.get('move'));
    const url=new URL(location.href);
    url.searchParams.delete('move');
    url.searchParams.delete('strike');
    url.searchParams.delete('start');
    window.history.replaceState(null,'',url.href);
  }else if(!restore())begin();
  window.BayMatch={get reserve(){return reserve},set reserve(mark){reserve=mark},
    get exchanges(){return exchanges},
    get game(){return game},get history(){return history},get first(){return firstPlay},get coverOpening(){return cover&&game.game===1&&game.round===1&&game.battleIndex===0&&game.phase==='attack'},slot,begin,play,ai,persist};
})();
