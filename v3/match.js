(function(){
  'use strict';
  const {store,query}=V3;
  const lesson=query.get('lesson');
  const cover=lesson==='aces';
  const isDaily=!lesson&&query.has('daily');
  const custom=query.has('seed') && /^\d{1,10}$/.test(query.get('seed'));
  const slot=lesson?'lesson':isDaily?'daily':custom?'seed':'match';
  // The regular shuffle for deal 103 contains both black aces and the 2 of hearts.
  const seed=cover?103:slot==='lesson'?2:isDaily?V3.daily():custom?Number(query.get('seed'))>>>0:null;
  const first=cover?0:slot==='lesson'?1:custom&&/^[01]$/.test(query.get('first'))?Number(query.get('first')):undefined;
  const key=slot==='lesson'?slot+'.'+lesson:slot;
  let game,history=[],firstPlay,frame,reserve;
  function begin(){
    const n=seed??crypto.getRandomValues(new Uint32Array(1))[0];
    game=new GK.Game(n,{first,record:false});
    history=[];frame=null;reserve=null;firstPlay=game.first;
    if(slot==='lesson'&&!cover){
      game.aiStep();
      if(/^\d+(\.\d+){2,4}$/.test(lesson)){
        const ids=lesson.split('.').map(Number);
        const available=game.available(0);
        if(ids.every(id=>available.includes(id))){
          try{GK.evaluate(ids,game.flowerLevel); play(ids)}catch{/* Ignore malformed practice links. */}
        }
      }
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
      return Array.isArray(history)&&!(slot==='match'&&game.phase==='match_over');
    }catch{return false}
  }
  function persist(){
    // No engine event snapshots are needed. The review log contains public plays and our own pool.
    return store.set(key,{v:1,game:game.save(),history:history.slice(-200),frame,reserve,first:firstPlay,firstOption:first??null});
  }
  function log(){
    if(!game.lastCombat||!frame)return;
    const {moves,attacker,after,amount,action,reason,effectiveDelta}=game.lastCombat;
    history.push({...frame,moves,attacker,after,amount,action,reason,effectiveDelta,game:game.game,round:game.round,battle:game.battleIndex});
    frame=null;
  }
  function play(cards){
    const view=game.view(0);
    frame={hand:view.hand,table:view.table,level:view.flowerLevel};
    game.play(0,cards);log();
  }
  function ai(){
    const v=game.view(1);
    if(store.get('ai')==='easy'&&slot==='match'&&['attack','defend'].includes(game.phase)){
      const all=GK.legalPlays([...v.hand,...v.table.filter(x=>x.up).map(x=>x.card)],v.flowerLevel,v.version);
      const ranked=all.map(c=>({cards:c,e:GK.evaluate(c,v.flowerLevel)})).sort((a,b)=>GK.outcome(b.e,a.e).effectiveDelta);
      game.play(1,ranked[Math.floor(ranked.length*.17)].cards);
    }else game.aiStep();
    log();
  }
  // The cover starts before the attack. The defense exercise starts after the chosen play.
  // On later reloads, the player resumes the swaps or attacks already made.
  if(slot==='lesson'&&query.get('start')==='1'){
    begin();
    if(cover&&query.get('strike')==='1')play(V3.coverHand);
    const url=new URL(location.href);
    url.searchParams.delete('strike');
    url.searchParams.delete('start');
    window.history.replaceState(null,'',url.href);
  }else if(!restore())begin();
  window.BayMatch={get reserve(){return reserve},set reserve(mark){reserve=mark},
    get game(){return game},get history(){return history},get first(){return firstPlay},get coverOpening(){return cover&&game.game===1&&game.round===1&&game.battleIndex===0&&game.phase==='attack'},slot,begin,play,ai,persist};
})();
