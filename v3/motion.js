(function(){
  'use strict';
  const {motion:reduce,animate:playFrames}=V3Appearance;
  const active=new Map();
  let viewportWidth=innerWidth;
  function stop(){
    for(const [a,copy] of active){
      a.cancel();
      copy?.remove();
    }
    active.clear();
  }
  function reset(){stop();clearBlooms()}
  reduce.addEventListener('change',reset);
  // Embedded browser chrome can send consecutive height-only resizes just
  // as the cards leave the pile. The live targets already follow the layout.
  window.addEventListener('resize',()=>{
    if(innerWidth===viewportWidth)return;
    viewportWidth=innerWidth;
    reset();
  });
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
    return {el,stamp,angle,x:r.left+r.width/2,y:r.top+r.height/2,w:parseFloat(getComputedStyle(el).width)||r.width};
  }
  // Each petal follows a short ballistic arc. Animate only composited properties
  // and keep the entire flourish below the printed faces and outside hit testing.
  const bract=`<svg viewBox="0 0 60 66" aria-hidden="true">
    <path fill="currentColor" d="M30 1C46 19 70 36 54 53Q47 61 30 65Q13 61 6 53C-10 36 14 19 30 1Z"/>
    <path fill="white" opacity=".2" d="M30 1C46 19 70 36 54 53Q47 61 30 65C42 40 29 30 30 1Z"/></svg>`;
  const blooms=new Map();
  function removeBloom(node){
    const flights=blooms.get(node);
    if(!flights)return;
    blooms.delete(node);
    node.remove();
    for(const flight of flights)flight.cancel();
  }
  function clearBlooms(){for(const node of blooms.keys())removeBloom(node)}
  function canMove(){
    return !reduce.matches&&!document.hidden;
  }
  function scatter(host,target,{gold,count,reach,delay,wave=false}){
    const bounds=host.getBoundingClientRect(),r=target.getBoundingClientRect();
    if(!r.width||!bounds.width)return;
    const layer=document.createElement('span');
    layer.setAttribute('aria-hidden','true');
    layer.className='petal-flight'+(gold?' gilded':'');
    layer.style.left=(r.left+r.width/2-bounds.left)+'px';
    layer.style.top=(r.top+r.height/2-bounds.top)+'px';
    const radius=Math.min(reach,bounds.width*.49,bounds.height*.48);
    const size=Math.min(20,Math.max(11,radius*.098));
    host.append(layer);
    const flights=[];
    blooms.set(layer,flights);
    if(wave){
      const ring=document.createElement('i');
      ring.style.width=ring.style.height=radius*2+'px';
      layer.append(ring);
      flights.push(playFrames(ring,[{scale:'.16',opacity:0},{scale:'.47',opacity:.44,offset:.16},{scale:'1',opacity:0}],
        {delay,duration:510,fill:'both',easing:'cubic-bezier(.16,.55,.35,1)'}));
    }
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
      const flight=playFrames(leaf,frames,{delay:delay+i%3*9,duration:i?515+Math.random()*205:750,fill:'both'});
      flights.push(flight);
      if(!i)flight.onfinish=flight.oncancel=()=>removeBloom(layer);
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
    animate(spread,[{scale:'1'},{scale:strong?'.952':'.976',offset:.32},{scale:'1'}],172,delay-30);
    const verdict=host.querySelector('.verdict.settled');
    if(verdict)animate(verdict,[{translate:'0 4px',opacity:.25},{translate:'0 0',opacity:1}],190,delay-55);
    if(strong||kind===4||kind===5||spread.querySelector('.wild')){
      bloom(host,strong?lane.parentElement:spread,kind,delay);
    }
    if(combat?.action==='damage'){
      const enemy=combat.attacker===0;
      const wounds=host.querySelector(enemy?'#rival .wounds':'#you .wounds');
      // Unfilled slots follow the cards. Only the newest face takes the hit.
      const dealt=wounds.querySelectorAll('.pc');
      scatter(host,dealt[dealt.length-1]||wounds,{gold:enemy,count:Math.min(12,4+combat.amount*2),
        reach:Math.min(118,host.clientHeight*.15),delay:delay+170});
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
    const stock=document.querySelector('#battle .stock');
    if(!canMove()||!stock)return null;
    const faces=selector=>new Map(Array.from(document.querySelectorAll(selector),el=>[el.dataset.face,box(el)]));
    return {
      tied:!!document.querySelector('#progress .tick.mine.theirs'),
      deck:{...box(stock.querySelector('.pile-art')),type:'stock',stock,count:Number(stock.dataset.count)},
      edge:stock.closest('.felt').getBoundingClientRect().right,
      seats:faces('.seat .pc[data-face]'),
      battle:faces('#battle .lane:not(.preview) .spread .pc[data-face]'),
      backs:Array.from(document.querySelectorAll('#rival .backs > .back'),box)
    };
  }
  function animate(el,frames,duration,delay=0,temporary=false,easing='cubic-bezier(.22,.68,.28,1)'){
    const a=playFrames(el,frames,{duration,delay,fill:temporary?'both':'backwards',easing});
    active.set(a,temporary?el:null);
    a.onfinish=a.oncancel=()=>{
      active.delete(a);
      if(temporary)el.remove();
    };
  }
  // Temporary copies never enter the keyboard order, accessibility tree
  // or any query for the identity of a playable card.
  function copy(from,flight,local){
    const el=from.type?document.createElement('span'):from.el.cloneNode(true);
    if(from.type)el.className='pc back';
    el.dataset.flight=flight;
    el.removeAttribute('data-face');
    el.setAttribute('aria-hidden','true');
    const {layer,left,top}=local||{layer:document.body,left:0,top:0};
    el.style.cssText=`position:${local?'absolute':'fixed'};pointer-events:none;z-index:${local?0:8};--cw:${from.w}px;left:${from.x-left-from.w/2}px;top:${from.y-top-from.w*.7}px`;
    layer.append(el);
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
    // Independent transforms preserve the fan angle and the winning card's lift.
    animate(to.el,[
      {translate:offset(from,to),scale:String(from.w/to.w),opacity:1},
      {translate:'0px 0px',scale:'1',opacity:1}
    ],180,delay);
  }
  // A card travels as a back up to the turning point. Only the publicly
  // visible face at the destination is needed for the rest of the flight.
  function deliver(from,to,delay,{turn=false,play=false}={}){
    if(!from.w||!to.w)return 0;
    const dx=from.x-to.x,dy=from.y-to.y;
    const height=Math.min(play?32:20,Math.hypot(dx,dy)*.115);
    const mid={x:to.x+dx*.54,y:to.y+dy*.54-height};
    const width=(from.w+to.w)*.52;
    const tilt=dx>0?-5:5;
    const duration=play?270:224;
    const flip=turn?duration*.43:0;
    if(turn){
      animate(copy(from,'turn'),[
        {translate:'0 0',scale:'1',rotate:'0deg'},
        {translate:shift(mid,from),scale:`.025 ${width/from.w}`,rotate:tilt+'deg',opacity:1,offset:.99},
        {translate:shift(mid,from),scale:`.025 ${width/from.w}`,rotate:tilt+'deg',opacity:0}
      ],flip,delay,true,'cubic-bezier(.34,.04,.72,.58)');
    }
    const start=turn?[
      {translate:offset(mid,to),scale:`.025 ${width/to.w}`,rotate:tilt+'deg',opacity:0},
      {offset:.1,opacity:1}
    ]:[
      {translate:offset(from,to),scale:String(from.w/to.w),rotate:((from.angle||0)-to.angle)+'deg'},
      {translate:offset(mid,to),scale:String(width/to.w),rotate:tilt+'deg',offset:.43}
    ];
    animate(to.el,[...start,
      {translate:'0 1px',scale:'1',rotate:'0deg',offset:turn ? .73 : .86},
      {translate:'0 0',scale:'1',rotate:'0deg'}
    ],duration-flip,delay+flip,false,turn?'cubic-bezier(.19,.68,.36,1)':'cubic-bezier(.24,.16,.28,1)');
    return delay+duration;
  }
  function give(from,to){
    const peak={x:(from.x+to.x)*.5,y:(from.y+to.y)*.5-Math.min(44,from.w*.46)};
    animate(copy(from,'trade'),[
      {translate:'0 0',scale:'1',rotate:'0deg'},
      {translate:shift(peak,from),scale:String((from.w+to.w)*.54/from.w),rotate:'-8deg',offset:.45},
      {translate:shift(to,from),scale:String(to.w/from.w),rotate:'0deg',opacity:1,offset:.93},
      {translate:shift(to,from),scale:String(to.w/from.w),opacity:0}
    ],285,0,true,'cubic-bezier(.39,.08,.26,1)');
  }
  // A spent card leaves along the right edge of the felt. It never lands
  // on the draw stack or crosses into the log on a wide table.
  function discard(from,{deck,edge}){
    const end={x:edge-deck.w*.6,y:from.y+(deck.y-from.y)*.57};
    const mid={x:(from.x+end.x)*.5,y:(from.y+end.y)*.5-from.w*.32};
    animate(copy(from,'discard'),[
      {translate:'0 0',scale:'1',rotate:'0deg',opacity:1},
      {translate:shift(mid,from),scale:'.78',rotate:'5deg',opacity:.9,offset:.52},
      {translate:shift(end,from),scale:String(deck.w/from.w),rotate:'9deg',opacity:0}
    ],280,0,true,'cubic-bezier(.36,0,.4,1)');
  }
  // A marker is exactly one grid cell wide. Use that width for every
  // step, even when a player passes the other or falls back from Ace.
  function moveLevels(result,wasTied,tied){
    const track=document.querySelector('#progress .track');
    const delay=170,duration=380;
    function slide(player,from,to){
      if(from===to)return;
      const key=track.querySelector(player?'.level-key.theirs':'.level-key.mine');
      animate(key,[{translate:`${(from-to)*100}% 0`},{translate:'0 0'}],duration,delay);
      const lights=key.querySelector('.ace-lights');
      if(lights)animate(lights,[{opacity:0},{opacity:1}],110,delay+duration-60);
      const label=key.parentElement.querySelector('b');
      if(to!==14&&!key.parentElement.matches('.mine.theirs')){
        animate(label,[{opacity:0},{opacity:1}],140,delay+duration-130);
      }
    }
    slide(result.winner,result.from,result.to);
    const reset=result.a_reset;
    if(reset)slide(reset.who,reset.from,reset.to);
    // Split on departure and merge on arrival. Neither half travels alone.
    if(wasTied!==tied){
      for(const dot of track.querySelectorAll('.level-dot')){
        const half={clipPath:getComputedStyle(dot).getPropertyValue('--half')};
        const whole={clipPath:'inset(0)'};
        animate(dot,tied?[whole,half]:[half,whole],90,tied?delay+duration-95:delay);
      }
    }
  }
  function settlePile(pile,delay){
    animate(pile.el,[{scale:'1'},{scale:'.91',offset:.32},{scale:'1'}],180,delay);
  }
  function countChange(before,pile,delay){
    const el=pile.stock.querySelector('.pile-count');
    // The accessible count updates with the game. Visually switch digits
    // at contact, even when the player interrupts a flight to act again.
    const old=el.cloneNode(false);
    old.textContent=before.count;
    old.setAttribute('aria-hidden','true');
    el.after(old);
    animate(old,[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -5px'}],105,delay,true);
    animate(el,[{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],135,delay);
    settlePile(pile,delay);
  }
  function collect(prev,next){
    // These cards have already been scored. Only their public copies move.
    const cards=[...prev.battle.values()];
    // Keep collecting faces below the count even as they cross the midline.
    const layer=next.deck.el.closest('#battle');
    const {left,top}=layer.getBoundingClientRect();
    const width=Math.min(74,cards[0].w*.76);
    // Draw from the back itself, but gather spent cards beyond the counter.
    const right=next.deck.stock.getBoundingClientRect().right;
    const stack={x:right+width*.74+8,y:cards.reduce((sum,c)=>sum+c.y,0)/cards.length};
    const hinge={x:stack.x+Math.min(width*.65,(next.edge-stack.x)*.3),y:stack.y};
    // Close the fan first. Once squared up, all cards turn together instead
    // of chasing one another across the other player's hand.
    for(const [i,card] of cards.entries()){
      const d=i-(cards.length-1)*.5;
      const rest={x:stack.x+d*width*.043,y:stack.y-d*.85};
      const angle=(d*1.65)+'deg',scale=String(width/card.w);
      animate(copy(card,'collect',{layer,left,top}),[
        {translate:'0 0',scale:'1',rotate:'0deg',easing:'cubic-bezier(.38,.04,.24,1)'},
        {translate:shift(rest,card),rotate:angle,scale,offset:.49+i*.014},
        {translate:shift(rest,card),rotate:angle,scale,offset:.68,easing:'ease-in'},
        {translate:shift(hinge,card),rotate:'-6deg',scale:`.015 ${width*.74/card.w}`,opacity:1,offset:.992},
        {translate:shift(hinge,card),rotate:'-6deg',scale:`.015 ${width*.74/card.w}`,opacity:0}
      ],356,0,true,'linear');
    }
    const packet={...hinge,w:width*.74,type:'back'};
    const end={x:next.edge-packet.w*.6,y:stack.y-packet.w*.28};
    animate(copy(packet,'packet'),[
      {translate:'0 0',scale:'.02 1',rotate:'-6deg',opacity:0},
      {opacity:1,offset:.04},
      {translate:shift(end,packet,.26),scale:'.94',rotate:'0deg',opacity:.92,offset:.34},
      {translate:shift(end,packet),scale:'.66',rotate:'6deg',opacity:0}
    ],230,350,true,'cubic-bezier(.27,.08,.34,1)');
    for(const lane of document.querySelectorAll('#battle .lane'))animate(lane,[{opacity:0},{opacity:1}],160,420);
    return 580;
  }
  // The before/after table contains all necessary information. In particular,
  // never look up a rival's hand, a blind index or the next card in the deck.
  function run(prev,combat,attacker,result){
    if(!prev)return;
    const next=capture();
    if(!next)return;
    if(result)moveLevels(result,prev.tied,next.tied);
    const clearing=prev.battle.size&&!next.battle.size;
    let busy=0;
    if(!next.battle.size)clearBlooms();
    if(clearing)busy=collect(prev,next);
    let backIndex=next.backs.length,playDelay=0,landed;
    for(const [id,to] of next.battle){
      if(prev.battle.has(id))move(prev.battle.get(id),to);
      else{
        landed=to.el.closest('.lane');
        const from=prev.seats.get(id);
        const origin=from||prev.backs[backIndex++];
        if(origin)deliver(origin,to,playDelay,{turn:!from,play:true});
        V3.revealWild(to.el,from?.stamp,playDelay+(from?12:116));
        playDelay+=16;
      }
    }
    if(landed){
      land(landed,combat,205+playDelay);
      busy=270+playDelay;
    }
    // Public trades, blind swaps and skips leave the stock unchanged.
    const exchange=next.battle.size&&prev.battle.size===next.battle.size;
    const usedDeck=prev.deck.count!==next.deck.count;
    const sent=exchange&&[...prev.seats.keys()].find(id=>!next.seats.has(id));
    const blind=sent&&!usedDeck&&prev.backs.at(-1);
    const hiddenDraw=exchange&&usedDeck&&!sent&&combat?.actor===1&&combat.refreshes?.at(-1)?.source.zone==='hand';
    if(sent&&blind)give(prev.seats.get(sent),blind);
    else if(sent)discard(prev.seats.get(sent),next);
    if(hiddenDraw&&prev.backs.length)discard(prev.backs.at(-1),next);
    const drawStart=clearing?420:landed?190:exchange?105:0;
    if(usedDeck)countChange(prev.deck,next.deck,drawStart);
    const draws=[[],[]];
    for(const [id,to] of next.seats){
      if(prev.seats.has(id))move(prev.seats.get(id),to);
      else if(blind)deliver(blind,to,0,{turn:true});
      else draws[to.el.closest('#you')?0:1].push(to);
    }
    next.backs.forEach((to,i)=>{
      const redraw=hiddenDraw&&i===next.backs.length-1;
      if(prev.backs[i]&&!redraw)move(prev.backs[i],to);
      else draws[1].push(to);
    });
    const first=combat?.attacker??attacker;
    let stagger=0;
    for(const side of [first,1-first]){
      for(const to of draws[side]){
        const end=deliver(prev.deck,to,drawStart+stagger,{turn:!to.el.classList.contains('back')});
        busy=Math.max(busy,end);
        stagger+=clearing?19:28;
      }
    }
    return busy;
  }
  // The three cards retain their screen positions across the file: navigation.
  // The animation is presentational only. Cancelling it never runs a game action.
  function opening(match,restart=false){
    viewportWidth=innerWidth;
    let transfer;
    try{
      transfer=JSON.parse(sessionStorage.getItem('sz3.deal'));
      sessionStorage.removeItem('sz3.deal');
    }catch{}
    if(!canMove())return 0;
    const fromHome=!restart&&match.slot==='lesson'&&V3.query.get('lesson')==='aces'&&
      V3.query.get('start')==='1'&&transfer&&Date.now()-transfer.time<4500;
    const cards=fromHome&&Array.isArray(transfer.cards)?transfer.cards:[];
    const fresh=match.game.round===1&&(restart||match.game.game===1)&&match.game.battleIndex===0;
    if(fresh&&match.slot==='lesson'&&V3.query.get('start')==='1'){
      if(fromHome&&transfer.strike)land(document.querySelector('#battle .lane:first-child'),null,320);
      else if(match.history.length&&match.game.lastCombat)land(document.querySelector('#battle .lane:last-child'),match.game.lastCombat,120);
    }
    if(!fresh||(!restart&&!fromHome&&match.history.length))return 0;
    let busy=0;
    const deck={...box(document.querySelector('.stock .pile-art')),type:'stock'};
    const row=fromHome&&transfer.strike?'#battle .lane:first-child .pc':'.rack .pc';
    for(const el of document.querySelectorAll(row)){
      const old=cards.find(c=>c.id===Number(el.dataset.face));
      if(!old||!old.w)continue;
      const to=box(el);
      if(!to.w)continue;
      const spin=Number.isFinite(old.angle)?old.angle:0;
      animate(el,[{translate:offset(old,to),scale:String(old.w/to.w),rotate:(spin-to.angle)+'deg'},
        {translate:'0 0',scale:'1',rotate:'0deg'}],350);
      busy=350;
    }
    for(const zone of ['.backs','.rack']){
      document.querySelectorAll(zone+' .pc').forEach((el,i)=>{
        if(cards.some(c=>c.id===Number(el.dataset.face)))return;
        const to=box(el);
        const end=deliver(deck,to,i*25+(zone==='.rack'?12:0),{turn:zone==='.rack'});
        busy=Math.max(busy,end);
      });
    }
    return busy;
  }
  window.TableMotion={capture,run,opening,handPositions,reorder,preview,clearBlooms,reset};
})();
