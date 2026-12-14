(function(){
  'use strict';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const active=new Map();
  function stop(){
    for(const [a,copy] of active){
      a.cancel();
      copy?.remove();
    }
    active.clear();
  }
  function reset(){stop();clearBlooms()}
  reduce.addEventListener('change',reset);
  window.addEventListener('resize',clearBlooms);
  window.addEventListener('pagehide',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});

  // Measure centres so a wound and a full-size card can be the same moving object.
  function box(el){
    const r=el.getBoundingClientRect();
    // A stacked phone hand exposes a different part of the flower.
    const flower=el.querySelector('.watermark');
    const percent=(size,whole)=>100*size/whole+'%';
    const stamp=flower&&el.offsetWidth?{
      right:percent(el.offsetWidth-flower.offsetLeft-flower.offsetWidth,el.offsetWidth),
      bottom:percent(el.offsetHeight-flower.offsetTop-flower.offsetHeight,el.offsetHeight),
      width:percent(flower.offsetWidth,el.offsetWidth)
    }:null;
    const angle=el.parentElement?.parentElement?.classList.contains('rack')?
      parseFloat(getComputedStyle(el.parentElement).rotate)||0:0;
    return {el,stamp,angle,x:r.left+r.width/2,y:r.top+r.height/2,w:parseFloat(getComputedStyle(el).width)};
  }
  // Each petal follows a short ballistic arc. Animate only composited properties
  // and keep the entire flourish below the printed faces and outside hit testing.
  const bract=`<svg viewBox="0 0 60 66" aria-hidden="true">
    <path fill="currentColor" d="M30 1C46 19 70 36 54 53Q47 61 30 65Q13 61 6 53C-10 36 14 19 30 1Z"/>
    <path fill="white" opacity=".2" d="M30 1C46 19 70 36 54 53Q47 61 30 65C42 40 29 30 30 1Z"/></svg>`;
  const blooms=new Set();
  function clearBlooms(){
    for(const node of blooms)node.remove();
    blooms.clear();
  }
  function canMove(){
    return !reduce.matches&&!document.hidden&&!!Element.prototype.animate;
  }
  function scatter(host,target,{gold,count,reach,delay,wave=false}){
    const bounds=host.getBoundingClientRect(),r=target.getBoundingClientRect();
    if(!r.width||!bounds.width)return;
    const layer=document.createElement('span');
    layer.setAttribute('aria-hidden','true');
    layer.className='petal-flight'+(gold?' gilded':'');
    layer.style.left=(r.x+r.width/2-bounds.x)+'px';
    layer.style.top=(r.y+r.height/2-bounds.y)+'px';
    const radius=Math.min(reach,bounds.width*.49,bounds.height*.48);
    const size=Math.min(20,Math.max(11,radius*.098));
    if(wave){
      const ring=document.createElement('i');
      ring.style.width=ring.style.height=radius*2+'px';
      layer.append(ring);
      ring.animate([{scale:'.16',opacity:0},{scale:'.47',opacity:.44,offset:.16},{scale:'1',opacity:0}],
        {delay,duration:510,fill:'both',easing:'cubic-bezier(.16,.55,.35,1)'});
    }
    host.append(layer);
    blooms.add(layer);
    for(let i=0;i<count;i++){
      const leaf=document.createElement('span'),pollen=i%4===3;
      const length=size*(pollen ? .25 : .72+Math.random()*.54);
      leaf.style.width=length+'px';
      if(pollen)leaf.className='pollen';
      else if(wave&&i===2)leaf.className='blossom';
      else leaf.innerHTML=bract;
      layer.append(leaf);
      const theta=(i+.16+Math.random()*.52)*2*Math.PI/count;
      const distance=radius*(.78+Math.random()*.47);
      const vx=Math.cos(theta)*distance,vy=Math.sin(theta)*distance-radius*.26;
      const spin=(i%2?1:-1)*(95+Math.random()*150);
      const frames=[0,.12,.26,.42,.6,.8,1].map(u=>{
        const travel=1-Math.pow(1-u,2.3);
        const x=vx*travel+Math.sin(u*6)*size*.5;
        const y=vy*travel+radius*.75*u*u;
        const turn=pollen?1:.35+.65*Math.abs(Math.cos(i+u*4));
        return {offset:u,opacity:Math.min(u*9,1-u*u)*.95,
          transform:`translate(${x}px,${y}px) rotate(${spin*u+i*75}deg) scaleX(${turn})`};
      });
      const flight=leaf.animate(frames,{delay:delay+i%3*9,duration:i?515+Math.random()*205:750,fill:'both'});
      if(!i)flight.onfinish=flight.oncancel=()=>{layer.remove();blooms.delete(layer)};
    }
  }
  function bloom(host,target,kind,delay){
    const wave=kind>=6;
    const reach=wave?250:145;
    scatter(host,target,{gold:kind===7,count:wave?18:8,reach,delay,wave});
  }
  function land(lane,combat,delay){
    const host=lane.closest('.felt'),spread=lane.querySelector('.spread');
    const kind=Number(lane.dataset.kind),strong=kind>=6;
    // Hold the contact for just a few frames, without changing the deal timer.
    animate(spread,[{scale:strong?'1.07':'1.025'},{scale:strong?'.952':'.976',offset:.3},{scale:'1'}],205,delay-28);
    if(strong||kind===4||kind===5||spread.querySelector('.wild')){
      bloom(host,strong?lane.parentElement:spread,kind,delay);
    }
    if(combat?.action==='damage'){
      const enemy=combat.attacker===0;
      const wounds=host.querySelector(enemy?'#rival .wounds':'#you .wounds');
      scatter(host,wounds,{gold:enemy,count:Math.min(12,4+combat.amount*2),
        reach:Math.min(118,host.clientHeight*.15),delay:delay+92});
    }
  }
  function preview(host,target,kind){
    clearBlooms();
    if(canMove()){
      for(const card of target.querySelectorAll('[aria-pressed=true]')){
        animate(card,[{scale:'1'},{scale:'1.055',offset:.4},{scale:'1'}],220);
      }
      bloom(host,target,kind,110);
    }
  }
  // Follow each physical card across a resort. Move its wrapper so the fan
  // angle does not rotate the horizontal path and the exposed corner stays live.
  function handPositions(){
    if(!canMove())return;
    return new Map(Array.from(document.querySelectorAll('.rack .pc[data-face]'),el=>{
      return [el.dataset.face,box(el)];
    }));
  }
  function reorder(prev){
    if(!prev)return;
    const next=handPositions();
    if(!next)return;
    for(const [id,to] of next){
      const from=prev.get(id);
      if(!from||Math.abs(from.x-to.x)<1)continue;
      const lift=Math.min(14,Math.abs(to.x-from.x)*.085);
      animate(to.el.parentElement,[
        {translate:shift(from,to),rotate:from.angle+'deg'},
        {translate:`${(from.x-to.x)*.5}px ${(from.y-to.y)*.5-lift}px`,offset:.5},
        {translate:'0 0',rotate:to.angle+'deg'}
      ],220);
    }
  }

  function capture(){
    stop();
    const pile=document.querySelector('#rival .pile');
    if(!pile||!canMove())return null;
    const faces=selector=>new Map(Array.from(document.querySelectorAll(selector),el=>[el.dataset.face,box(el)]));
    const deck=box(pile);
    if(deck.w)deck.w=Math.min(32,deck.w*.6);
    else{
      // In short landscape layouts the deck counter is hidden.
      const edge=pile.closest('.seat').getBoundingClientRect();
      Object.assign(deck,{x:edge.right-16,y:edge.top+16,w:20});
    }
    return {
      deck,counts:pile.textContent,
      seats:faces('.seat .pc[data-face]'),
      battle:faces('#battle .lane:not(.preview) .spread .pc[data-face]'),
      backs:Array.from(document.querySelectorAll('#rival .backs > .back'),box)
    };
  }
  function animate(el,frames,duration,delay=0,temporary=false){
    const a=el.animate(frames,{duration,delay,fill:temporary?'both':'backwards',easing:'cubic-bezier(.22,.68,.28,1)'});
    active.set(a,temporary?el:null);
    a.onfinish=a.oncancel=()=>{
      active.delete(a);
      if(temporary)el.remove();
    };
  }
  // Only cards that left the DOM need a temporary copy. Keep these out of the
  // board, keyboard order, accessibility tree and all card identity queries.
  function copy(from){
    const el=from.el.cloneNode(true);
    el.removeAttribute('data-face');
    el.setAttribute('aria-hidden','true');
    el.style.cssText=`position:fixed;pointer-events:none;z-index:8;--cw:${from.w}px;left:${from.x-from.w/2}px;top:${from.y-from.w*.7}px`;
    document.body.append(el);
    return el;
  }
  const shift=(a,b,f=1)=>`${(a.x-b.x)*f}px ${(a.y-b.y)*f}px`;
  // A child's translation runs in its tilted card slot's coordinate system.
  function offset(from,to,f=1){
    if(!to.angle)return shift(from,to,f);
    const r=-to.angle*Math.PI/180,x=(from.x-to.x)*f,y=(from.y-to.y)*f;
    return `${x*Math.cos(r)-y*Math.sin(r)}px ${x*Math.sin(r)+y*Math.cos(r)}px`;
  }
  function move(from,to,delay=0){
    if(!from||!to||!from.w||!to.w)return;
    if(Math.hypot(from.x-to.x,from.y-to.y)<1&&Math.abs(from.w-to.w)<1)return;
    const draw=from.el.classList.contains('pile');
    // Independent transforms preserve the fan angle and the winning card's lift.
    animate(to.el,[
      {translate:offset(from,to),scale:String(from.w/to.w),opacity:draw ? .25 : 1},
      {translate:'0px 0px',scale:'1',opacity:1}
    ],180,delay);
  }
  function reveal(back,face,delay){
    // Turn an anonymous back edge-on, then show the newly public face.
    const width=(back.w+face.w)/2;
    animate(copy(back),[
      {translate:'0px 0px',scale:'1'},
      {translate:shift(face,back,.5),scale:`.04 ${width/back.w}`}
    ],75,delay,true);
    animate(face.el,[
      {translate:offset(back,face,.5),scale:`.04 ${width/face.w}`,opacity:0},
      {translate:'0px 0px',scale:'1',opacity:1}
    ],115,delay+75);
  }
  function give(from,to){
    animate(copy(from),[
      {translate:'0px 0px',scale:'1',opacity:1},
      {translate:shift(to,from),scale:String(to.w/from.w),opacity:0}
    ],175,0,true);
  }
  // The before/after table contains all necessary information. In particular,
  // never look up a rival's hand, a blind index or the next card in the deck.
  function run(prev,combat){
    if(!prev)return;
    const next=capture();
    if(!next)return;
    let backIndex=next.backs.length,playDelay=0,landed;
    for(const [id,to] of next.battle){
      if(prev.battle.has(id))move(prev.battle.get(id),to);
      else{
        landed=to.el.closest('.lane');
        const from=prev.seats.get(id);
        if(from)move(from,to,playDelay);
        else if(prev.backs[backIndex])reveal(prev.backs[backIndex++],to,playDelay);
        V3.revealWild(to.el,from?.stamp,playDelay+(from?0:75));
        playDelay+=7;
      }
    }
    if(landed)land(landed,combat,145+playDelay);
    if(!next.battle.size)clearBlooms();
    if(!next.battle.size)for(const from of prev.battle.values()){
      animate(copy(from),[{opacity:1,scale:'1'},{opacity:0,scale:'.9',translate:'0 -10px'}],125,0,true);
    }

    // Both plays remain visible during exchanges. A changed deck counter
    // distinguishes a redraw from a blind trade, even when the AI initiates it.
    const exchange=next.battle.size&&prev.battle.size===next.battle.size;
    const usedDeck=prev.counts!==next.counts;
    const sent=exchange&&[...prev.seats.keys()].find(id=>!next.seats.has(id));
    const blind=sent&&!usedDeck&&prev.backs.at(-1);
    if(sent)give(prev.seats.get(sent),blind||next.deck);
    const hiddenDraw=exchange&&usedDeck&&!sent;
    if(hiddenDraw&&prev.backs.length)give(prev.backs.at(-1),next.deck);

    let drawDelay=playDelay?65:0;
    for(const [id,to] of next.seats){
      if(prev.seats.has(id))move(prev.seats.get(id),to);
      else if(blind)reveal(blind,to,0);
      else{
        move(prev.deck,to,drawDelay);
        drawDelay+=7;
      }
    }
    next.backs.forEach((to,i)=>{
      const redraw=hiddenDraw&&i===next.backs.length-1;
      if(prev.backs[i]&&!redraw)move(prev.backs[i],to);
      else move(prev.deck,to,Math.max(0,i-prev.backs.length)*7);
    });
  }
  // The three cards retain their screen positions across the file: navigation.
  // The animation is presentational only. Cancelling it never runs a game action.
  function opening(match){
    let transfer;
    try{
      transfer=JSON.parse(sessionStorage.getItem('sz3.deal'));
      sessionStorage.removeItem('sz3.deal');
    }catch{}
    if(!canMove())return;
    const fromHome=match.slot==='lesson'&&V3.query.get('lesson')==='aces'&&
      V3.query.get('start')==='1'&&transfer&&Date.now()-transfer.time<4500;
    const cards=fromHome&&Array.isArray(transfer.cards)?transfer.cards:[];
    const fresh=match.game.round===1&&match.game.game===1&&match.game.battleIndex===0;
    if(fresh&&match.slot==='lesson'&&V3.query.get('start')==='1'){
      if(fromHome&&transfer.strike)land(document.querySelector('#battle .lane:first-child'),null,320);
      else if(match.history.length&&match.game.lastCombat)land(document.querySelector('#battle .lane:last-child'),match.game.lastCombat,120);
    }
    if(!fresh||(!fromHome&&match.history.length))return;
    const start=document.querySelector('.pile').getBoundingClientRect();
    const deck={x:start.width?start.x:innerWidth*.77,y:start.width?start.bottom:65};
    const row=fromHome&&transfer.strike?'#battle .lane:first-child .pc':'.rack .pc';
    for(const el of document.querySelectorAll(row)){
      const old=cards.find(c=>c.id===Number(el.dataset.face));
      if(!old)continue;
      const to=box(el);
      const spin=Number.isFinite(old.angle)?old.angle:0;
      animate(el,[{translate:offset(old,to),scale:String(old.w/to.w),rotate:(spin-to.angle)+'deg'},
        {translate:'0 0',scale:'1',rotate:'0deg'}],350);
    }
    for(const zone of ['.backs','.rack']){
      document.querySelectorAll(zone+' .pc').forEach((el,i)=>{
        if(cards.some(c=>c.id===Number(el.dataset.face)))return;
        const to=box(el);
        animate(el,[{translate:offset(deck,to),scale:'.4',opacity:.05},{translate:'0 0',scale:'1',opacity:1}],218,i*19);
      });
    }
  }
  window.TableMotion={capture,run,opening,handPositions,reorder,preview,clearBlooms};
})();
