/* Free Play uses the same Standard 1.0 policies and local workers as the original table. */
(function(){
  'use strict';
  const {query,store,t,icon}=V3;
  // Resolve from the shared runtime, including when play.html is served at the site root.
  const base=new URL('../',document.getElementById('opponent-runtime').src);
  const localFile=base.protocol==='file:';
  const labels={standard:t('标准 AI','Standard AI'),easy:t('休闲 AI','Easy AI'),
    nn:'NN AI',godlike:t('明牌 AI','Godlike AI'),arena:t('竞技场 AI','Arena AI')};
  const defaultPolicy='code-table-v1';
  let mode=query.has('policy')?'arena':store.get('ai','standard');
  if(!Object.hasOwn(labels,mode))mode='standard';
  let policy=query.get('policy')||store.get('policy',defaultPolicy);
  let pending,neural,arena,catalog,failed=false;
  const advanced=()=>['arena','nn','godlike'].includes(mode);
  const fallback=()=>mode==='godlike'?'standard':'easy';
  const unavailable=()=>advanced()&&(failed||localFile);
  const label=()=>labels[unavailable()?fallback():mode];
  const warning=()=>[localFile?t('需通过本地服务器打开。','Requires a local server.'):t('策略不可用','Policy unavailable'),
    t('暂用','Using'),label()].join(' ');

  function dispose(){
    if(neural){neural.worker.terminate();neural.reject?.(Error('Canceled'));neural=null}
    if(arena){arena.client.cancel();arena=null}
    SZGodlikeAI.cancel();
  }
  function cancel(){
    if(!pending)return;
    pending=null;
    dispose();
  }
  window.addEventListener('pagehide',()=>{pending=null;dispose()});

  function neuralIndex(observation){
    if(!neural)neural={worker:new Worker(new URL('app/policy-worker.js',base)),id:0};
    const session=neural,id=++session.id;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>session.reject(Error('Timeout')),15000);
      const finish=(fn,value)=>{clearTimeout(timer);session.reject=null;fn(value)};
      session.reject=err=>finish(reject,err);
      session.worker.onerror=session.reject;
      session.worker.onmessage=({data})=>{
        if(data.id!==id)return;
        if(data.error)finish(reject,Error(data.error));
        else finish(resolve,data.index);
      };
      try{session.worker.postMessage({id,observation})}catch(err){session.reject(err)}
    });
  }
  // Only IDs in the local registry can be loaded. The worker verifies each artifact.
  function registered(){
    if(!catalog)catalog=import(new URL('policies/catalog.mjs',base)).then(m=>m.catalog())
      .then(entries=>entries.map(entry=>entry.manifest)).catch(err=>{catalog=null;throw err});
    return catalog;
  }
  async function arenaIndex(observation,game,turn){
    if(!arena){
      const [entries,{PolicyClient}]=await Promise.all([registered(),import(new URL('policies/client.mjs',base))]);
      if(pending!==turn)return;
      if(!entries.some(m=>m.id===policy))throw Error('Unknown policy');
      arena={client:new PolicyClient({decisionMs:3000,loadMs:15000})};
      await arena.client.load(policy);
      if(pending!==turn)return;
    }
    if(arena.game!==game||arena.number!==game.game){
      await arena.client.reset(crypto.getRandomValues(new Uint32Array(1))[0]);
      if(pending!==turn)return;
      arena.game=game;arena.number=game.game;
    }
    return (await arena.client.act(observation)).index;
  }
  function applyLocal(game,sdk,kind){
    if(kind==='easy')sdk.step(RoyaleEasyPolicy.chooseAction(sdk.observation(1)));
    else game.aiStep();
    return true;
  }
  async function decide(game,sdk){
    const turn=pending={};
    const current=()=>pending===turn&&game.currentActor()===1&&!document.hidden&&!document.querySelector('#sheet[open]');
    try{
      if(localFile)throw Error('Worker unavailable');
      let action;
      if(mode==='godlike'){
        // Its own allowlist includes the current enemy hand, never discard, deck or history.
        action=(await SZGodlikeAI.decide(game)).action;
      }else{
        const observation=sdk.observation(1);
        const index=await (mode==='nn'?neuralIndex(observation):arenaIndex(observation,game,turn));
        if(!Number.isInteger(index)||!observation.legal_actions[index])throw Error('Invalid index');
        action=observation.legal_actions[index];
      }
      if(!current())return false;
      sdk.step(action); // Revalidate against the live engine before applying.
      return true;
    }catch{
      if(!current())return false;
      failed=true;dispose();
      document.dispatchEvent(new CustomEvent('v3:opponent-notice',{detail:warning()}));
      return applyLocal(game,sdk,fallback());
    }finally{
      if(pending===turn)pending=null;
    }
  }
  function step(game){
    if(game.currentActor()!==1||pending)return false;
    const sdk=Object.create(ThreeCardRoyale.Game.prototype);
    sdk.g=game;
    if(!advanced()||failed)return applyLocal(game,sdk,failed?fallback():mode);
    return decide(game,sdk);
  }

  function setChoice(next,id){
    pending=null;dispose();failed=false;
    mode=next;policy=id;
    const url=new URL(location.href);
    for(const args of [query,url.searchParams]){
      if(mode==='arena')args.set('policy',policy);
      else args.delete('policy');
    }
    try{history.replaceState(history.state,'',url)}catch{}
    mount();
  }
  function updateRating(manifest,status){
    // Show the local rating only if it was measured for this exact policy.
    fetch(new URL('arena/results/leaderboard.json',base)).then(r=>r.json()).then(data=>{
      const record=data.policies.find(m=>m.id===manifest.id);
      const row=data.leaderboard.find(m=>m.id===manifest.id);
      if(JSON.stringify(record)===JSON.stringify(manifest)&&Number.isFinite(row?.elo)&&(row.reference||row.games>0)){
        status.textContent='Elo '+row.elo;
      }
    }).catch(()=>{}); // The leaderboard is optional.
  }
  function mount(){
    const input=document.querySelector('select[data-pref="ai"]');
    if(!input)return;
    input.value=mode;
    const field=input.closest('label');
    const host=document.createElement('div');
    host.className='prefs';host.dataset.opponentOptions='';
    if(field.nextElementSibling?.hasAttribute('data-opponent-options'))field.nextElementSibling.remove();
    if(!advanced()||mode==='nn'&&!unavailable())return;
    field.after(host);
    const note=document.createElement('p');
    note.setAttribute('role','status');
    if(unavailable())note.textContent=warning();
    else if(mode==='godlike')note.textContent=t('对手可见你的手牌，不记牌。','Sees your hand. No card memory.');
    if(mode==='arena'){
      if(!localFile){
        const row=document.createElement('label');
        row.className='field';
        row.innerHTML=t('天梯策略','Policy')+'<span class="select-field"><select data-policy></select>'+icon('chevron')+'</span>';
        const select=row.querySelector('select');
        select.add(new Option(t('加载中…','Loading…'),''));select.disabled=true;
        host.append(row);
        registered().then(entries=>{
          if(!host.isConnected)return;
          select.replaceChildren(...entries.map(m=>new Option(m.name,m.id)));
          const selected=entries.find(m=>m.id===policy);
          if(!selected)select.add(new Option(t('策略不可用','Policy unavailable'),''),0);
          select.value=selected?policy:'';
          select.disabled=false;
          if(!selected)note.textContent=t('策略不可用','Policy unavailable');
          else if(!failed)updateRating(selected,note);
        }).catch(()=>{select.replaceChildren(new Option(t('策略不可用','Policy unavailable'),''))});
      }
      const link=document.createElement('a');
      link.className='text-link';link.href=V3.pageUrl('arena.html');
      link.textContent=t('查看天梯','Leaderboard');
      const meta=document.createElement('div');
      meta.className='field';meta.append(note,link);host.append(meta);
    }else host.append(note);
  }
  document.addEventListener('change',e=>{
    if(e.target.matches('select[data-pref="ai"]'))setChoice(e.target.value,policy);
    if(e.target.matches('select[data-policy]')&&e.target.value){
      store.set('policy',e.target.value);setChoice('arena',e.target.value);
    }
  });
  window.V3Opponents={step,cancel,label,mount};
})();
