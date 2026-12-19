/* Read Classic 1.0 action records through the engine. Never install imported
   objects or HTML as a game state. The only constructed state is local. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('../gamecore.js'));
  else root.V3Records=factory(root.GK);
})(globalThis,GK=>{
  'use strict';
  const ensure=ok=>{if(!ok)throw Error('Invalid Classic match')};
  function rebuild(data){
    const old=data?.save||data,events=old?.events;
    ensure(old?.version===GK.VERSION && Number.isInteger(old.seed) && old.seed===(old.seed>>>0));
    ensure(Array.isArray(events)&&events.length<20000&&events[0]?.kind==='deal');
    const first=events[0].state.first;
    ensure(first===0||first===1);
    const g=new GK.Game(old.seed,{first:old.firstWasChosen?first:undefined,record:false});
    const history=[],exchanges={};
    let frame=null;
    // The SDK's stop_swaps action ends the refresh phase without an event.
    // Only infer it when the next recorded state requires a finished combat.
    function finishSwaps(){
      if(g.phase!=='refresh')return;
      g.pendingRefresh=null;
      g.finishCombat();
    }
    for(let i=1;i<events.length;i++){
      const e=events[i],a=e.actor;
      switch(e.kind){
        case 'deal':g.nextGame();break;
        case 'round':case 'swap':
          finishSwaps();
          g.advance();
          if(e.kind==='round')history.at(-1).refill=g.lastRefill.drawn.slice();
          break;
        case 'attack':case 'defend':{
          ensure((a===0||a===1)&&a===g.currentActor()&&g.phase===e.kind);
          const ids=e.state.active[a].cards;
          ensure(Array.isArray(ids)&&ids.length<=5&&ids.every(Number.isInteger));
          if(!a){
            const {hand,table,flowerLevel}=g.view(0);
            frame={hand,table,level:flowerLevel};
          }
          g.play(a,ids);
          if(e.kind==='defend'){
            const {moves,attacker,after,amount,action,reason,effectiveDelta}=g.lastCombat;
            history.push({...frame,moves,attacker,after,amount,action,reason,effectiveDelta,game:g.game,round:g.round,battle:g.battleIndex});
            frame=null;
          }
          break;
        }
        case 'refresh':case 'refresh_skip':{
          ensure(a===g.currentActor()&&g.phase==='refresh');
          const swaps=history.at(-1).swaps??=[];
          if(e.kind==='refresh_skip'){g.skipRefresh();swaps.push('skip');break}
          const x=e.target;
          g.refresh(x); // the engine resolves the source against its own legal options
          exchanges[history.length-1]=g.lastCombat.refreshes;
          swaps.push(x.exchange==='card'?(x.who===a?'own':'wound'):x.exchange);
          break;
        }
      }
    }
    if(old.phase==='resolved'&&!old.pendingRefresh)finishSwaps();
    g.check();
    // Reject truncated or incompatible records even when the last action was legal.
    const fingerprint=s=>JSON.stringify([s.game,s.round,s.battleIndex,s.phase,s.attacker,s.rng.state,
      s.stock,s.discard,s.players.map(p=>[p.level,p.hand,p.table.map(x=>x.card)]),
      s.active.map(m=>m?.cards),s.pendingRefresh?.remaining,s.aLosses,s.results]);
    ensure(fingerprint(old)===fingerprint(g));
    return {v:1,game:g.save(),history,exchanges,first,firstOption:null,frame,reserve:null};
  }
  // The private file has one command per action. Replay it before offering a
  // download, so an incomplete old history never becomes a broken backup.
  function backup({game,first,history,exchanges={}}){
    const events=[{kind:'deal',state:{first}}];
    function move(kind,actor,cards){
      events.push({kind,actor,state:{active:{[actor]:{cards}}}});
    }
    for(const [i,m] of history.entries()){
      ensure(!m.swapOrderUnknown);
      const a=m.attacker,b=1-a;
      move('attack',a,m.moves[a].cards);move('defend',b,m.moves[b].cards);
      let target=0;
      for(const swap of m.swaps||[]){
        if(swap==='skip')events.push({kind:'refresh_skip',actor:b});
        else events.push({kind:'refresh',actor:b,target:exchanges[i]?.[target++]});
      }
      const next=history[i+1]||game;
      if(m.game!==next.game)events.push({kind:'deal'});
      else if(m.round!==next.round)events.push({kind:'round'});
      else if(m.battle!==(next.battle??next.battleIndex))events.push({kind:'swap'});
    }
    if(game.phase==='defend')move('attack',game.attacker,game.active[game.attacker].cards);
    const data={format:'3Card Royale V3 private backup 1',save:{...game.save(),events}};
    rebuild(data);
    return data;
  }
  function publicLog(match){
    const {game:g,history}=match;
    return {format:'3Card Royale • public log v1',version:g.version,results:g.results,
      plays:history.map(m=>({
        game:m.game,round:m.round,battle:m.battle,level:m.level,attacker:m.attacker,
        moves:m.moves.map(({cards,kind,score,wild})=>({cards,kind,score,wild})),
        after:m.after,action:m.action,amount:m.amount,swaps:m.swaps,refill:m.refill
      }))};
  }
  // Same seed and lead as Classic's standard demo. A detached game gives us
  // the same plays without distributing the historical replay archive.
  function sample(){
    const g=new GK.Game(20261019,{first:0});
    while(g.phase!=='game_over'&&g.phase!=='match_over')g.aiStep();
    return rebuild(g.save()).history;
  }
  return {rebuild,publicLog,backup,sample};
});
