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
  reduce.addEventListener('change',stop);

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
    return {el,stamp,x:r.left+r.width/2,y:r.top+r.height/2,w:parseFloat(getComputedStyle(el).width)};
  }
  function capture(){
    stop();
    const pile=document.querySelector('#rival .pile');
    if(!pile||reduce.matches||document.hidden||!Element.prototype.animate)return null;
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
  function move(from,to,delay=0){
    if(!from||!to||!from.w||!to.w)return;
    if(Math.hypot(from.x-to.x,from.y-to.y)<1&&Math.abs(from.w-to.w)<1)return;
    const draw=from.el.classList.contains('pile');
    // Independent transforms preserve the fan angle and the winning card's lift.
    animate(to.el,[
      {translate:shift(from,to),scale:String(from.w/to.w),opacity:draw ? .25 : 1},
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
      {translate:shift(back,face,.5),scale:`.04 ${width/face.w}`,opacity:0},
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
  function run(prev){
    if(!prev)return;
    const next=capture();
    if(!next)return;
    let backIndex=next.backs.length,playDelay=0;
    for(const [id,to] of next.battle){
      if(prev.battle.has(id))move(prev.battle.get(id),to);
      else{
        const from=prev.seats.get(id);
        if(from)move(from,to,playDelay);
        else if(prev.backs[backIndex])reveal(prev.backs[backIndex++],to,playDelay);
        V3.revealWild(to.el,from?.stamp,playDelay+(from?0:75));
        playDelay+=7;
      }
    }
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
    if(reduce.matches||document.hidden||!Element.prototype.animate)return;
    const fromHome=match.slot==='lesson'&&V3.query.get('lesson')==='aces'&&
      V3.query.get('start')==='1'&&transfer&&Date.now()-transfer.time<4500;
    const cards=fromHome&&Array.isArray(transfer.cards)?transfer.cards:[];
    const fresh=match.game.round===1&&match.game.game===1&&match.game.battleIndex===0;
    if(!fresh||(!fromHome&&match.history.length))return;
    const start=document.querySelector('.pile').getBoundingClientRect();
    const deck={x:start.width?start.x:innerWidth*.77,y:start.width?start.bottom:65};
    const row=fromHome&&transfer.strike?'#battle .lane:first-child .pc':'.rack .pc';
    for(const el of document.querySelectorAll(row)){
      const old=cards.find(c=>c.id===Number(el.dataset.face));
      if(!old)continue;
      const to=box(el);
      const spin=Number.isFinite(old.angle)?old.angle:0;
      animate(el,[{translate:shift(old,to),scale:String(old.w/to.w),rotate:spin+'deg'},
        {translate:'0 0',scale:'1',rotate:'0deg'}],350);
    }
    for(const zone of ['.backs','.rack']){
      document.querySelectorAll(zone+' .pc').forEach((el,i)=>{
        if(cards.some(c=>c.id===Number(el.dataset.face)))return;
        const to=box(el);
        animate(el,[{translate:shift(deck,to),scale:'.4',opacity:.05},{translate:'0 0',scale:'1',opacity:1}],218,i*19);
      });
    }
  }
  window.TableMotion={capture,run,opening};
})();
