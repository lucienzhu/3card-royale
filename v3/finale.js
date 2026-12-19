(function(){
  'use strict';
  const {t,kind,icon,brandName}=V3;
  const {brand,light}=SZThemeTokens;
  const reduced=window.V3Appearance?.motion||matchMedia('(prefers-reduced-motion: reduce)');
  const shareLabel=t('分享战报','Share result');
  const replayLabel=t('重播开花','Replay bloom');

  // Only the face-up winning play and public results leave the table.
  function summary(game){
    const r=game.results.at(-1);
    const games=game.results.length,rounds=game.results.reduce((sum,x)=>sum+x.rounds,0);
    const attempt=(r.aLosses?.[r.winner]??0)+1;
    const hand=game.lastCombat.moves[r.winner];
    const rival=!!r.winner;
    const subject=rival?t('对手，','Your rival, '):t('你，','You, ');
    const phrase=t('开花了。','in bloom.');
    const caption=(rival?t('对手，','My rival, '):t('我，','Me, '))+phrase;
    const record=t(`全场 ${games} 局 · ${rounds} 轮`,`${games} game${games===1?'':'s'} · ${rounds} round${rounds===1?'':'s'}`);
    const finish=t(`第 ${attempt} 次冲 A 成功`,`Ace cleared on attempt ${attempt}`);
    const wound=t(`末局伤势 · 你 ${r.damage[0]} / 对手 ${r.damage[1]}`,
      `Wounds · You ${r.damage[0]} / Rival ${r.damage[1]}`);
    const move=t('决胜手 · ','')+kind(hand.kind);
    const other=game.lastCombat.moves[1-r.winner];
    const [high,low]=V3.comparison(hand,other).values;
    const decision=hand.kind===other.kind
      ?t(`${kind(hand.kind)}比点 · ${high} 胜 ${low}`,`${kind(hand.kind)} · ${high} beat ${low}`)
      :t(`${kind(hand.kind)} 胜 ${kind(other.kind)}`,`${kind(hand.kind)} beat ${kind(other.kind).toLowerCase()}`);
    return {rival,subject,phrase,caption,record,finish,wound,move,decision,hand};
  }

  // Local (0,0) is (60,69) in petal.svg, where all three open petals meet.
  // Split both curved edges of the logo at their midpoint. The six cubics
  // follow the paper from the tip to the base and back through every stage.
  const blade='M0 -66C8 -57 18 -48.25 24.03125 -39.625C30.0625 -31 32.125 -22.5 24.25 -14C16 -8.22 8 -2.61 0 3C-8 -2.61 -16 -8.22 -24.25 -14C-32.125 -22.5 -30.0625 -31 -24.03125 -39.625C-18 -48.25 -8 -57 0 -66Z';
  // Share the exact six outer curves between the logo and the three
  // sectors that form it. The arcs run clockwise from the notch.
  const rightArc='C2.02 -19.92 5.05 -22.14 8.89 -22.14C14.95 -22.14 19.8 -16.89 19.8 -10.22';
  const pointArc='C19.8 2.91 1.62 15.03 0 16.24C-1.62 15.03 -19.8 2.91 -19.8 -10.22';
  const leftArc='C-19.8 -16.89 -14.95 -22.14 -8.89 -22.14C-5.05 -22.14 -2.02 -19.92 0 -16.89';
  const heart='M0 -16.89'+rightArc+pointArc+leftArc+'Z';
  const angles=[0,-120,120];
  const horizon=184, centre=74, size=.76;
  function flower(rival){
    const petals=angles.map(angle=>`<g class="bract" transform="rotate(${angle})">
      <path d="${blade}"/>
    </g>`).join('');
    return `<g transform="translate(180 ${centre})"><g class="hero" transform="scale(${size})">
      <g fill="${rival?light.gold:brand.red}">${petals}</g>
      <path class="inlay" fill="${rival?brand.red:'url(#foil)'}" d="${heart}"/>
    </g></g>`;
  }
  function suit(s){
    return SZSuit.svg(s).replace(/^<svg[^>]*>|<\/svg>$/g,'');
  }

  // Frame the water from the near bank. Keep the bridge and the sail clear.
  // Each spray is cropped by the print, with the larger one on the left.
  const sprays=[[[4,177,23,-13],[24,176,14,21],[39,182,10,40]],[[355,177,18,-29],[341,184,9,9]]];
  // Two bracts fall from the mark. The other three travel with the near
  // bank, so their small arcs stay attached to the corners during the pull.
  const drift=[
    {dx:-.86,dy:-.36,x:113,y:166,length:5,angle:71,tone:2,lag:70},
    {dx:.79,dy:-.6,x:287,y:176,length:6,angle:-55,tone:1,lag:20}
  ];
  const breeze=[
    {bank:0,sx:14,sy:173,rise:29,x:55,y:168,length:8,angle:58,tone:1,lag:0},
    {bank:0,sx:35,sy:178,rise:17,x:75,y:179,length:6,angle:-66,tone:2,lag:105},
    {bank:1,sx:366,sy:154,rise:15,x:331,y:175,length:7,angle:38,tone:2,lag:45}
  ];
  function foreground(rival){
    const tones=rival?['#ba8418',light.gold,'#f1c766']:[light.redDeep,brand.red,'#e68098'];
    const flower=([x,y,r,a],i)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${r/66})">
      <path fill="${tones[0]}" transform="rotate(-113)" d="${mature}"/>
      <path fill="${tones[i%2?1:2]}" transform="rotate(9) scale(.87 1)" d="${mature}"/>
      <path fill="${tones[i%2?2:1]}" transform="rotate(91) scale(1 .86)" d="${mature}"/>
      <circle fill="#fff3cc" r="7"/></g>`;
    const piece=({x,y,length,angle,tone})=>`<path class="loose" fill="${tones[tone]}" d="${mature}"
      transform="translate(${x} ${y}) rotate(${angle}) scale(${length/66*.72} ${length/66})"/>`;
    const banks=sprays.map((group,i)=>`<g clip-path="url(#shore)">${group.map(flower).join('')}
      ${breeze.filter(p=>p.bank===i).map(piece).join('')}</g>`).join('');
    return `<g class="garden">${banks}</g>
      <g class="cascade">${drift.map(piece).join('')}</g>`;
  }
  // The hero, shoreline and city are also the static still for the report and reduced motion.
  function art(rival,dark=false){
    const glow=dark?'#344333':'#fff0cc',edge=dark?'#19241f':'#f9f8f2';
    return `<defs>
      <linearGradient id="foil" x1=".08" y1=".09" x2=".89" y2=".95">
        <stop stop-color="#edb748"/><stop offset=".38" stop-color="#ffe49a"/>
        <stop offset=".64" stop-color="${brand.gold}"/><stop offset="1" stop-color="#da9e37"/>
      </linearGradient>
      <radialGradient id="sky" r=".54" cy=".53"><stop stop-color="${glow}"/><stop offset="1" stop-color="${edge}"/></radialGradient>
      <clipPath id="shore"><rect width="360" height="${horizon}"/></clipPath>
    </defs>
    <rect class="sky" width="360" height="${horizon}" fill="url(#sky)"/>
    <g class="bay">
      <g class="coast" opacity="${dark ? .53 : .34}"><g transform="translate(0 44) scale(.3 .25)">${V3Bay}</g></g>
    </g>
    ${foreground(rival)}
    ${flower(rival)}`;
  }
  function markup(view,ace,review){
    const {rival,subject,phrase,record,move,hand,wound}=view;
    const dark=document.documentElement.dataset.theme==='dark';
    const play=review?'button':'div';
    return `<div class="result finale" data-side="${rival?1:0}">
      <div class="finale-cover">
        <div class="bloom-stage"><svg class="finale-art" viewBox="0 0 360 184" aria-hidden="true">${art(rival,dark)}</svg></div>
        <button class="ib" data-action="bloom" title="${replayLabel}" aria-label="${replayLabel}">${icon('log')}</button>
      </div>
      <div class="finale-copy"><h3>${subject}<span>${phrase}</span></h3>${ace}<p>${record}</p></div>
      <${play} class="last-play" ${review?'data-action="last"':''}>
        <span><b>${move}</b><small>${wound}</small></span>
        ${V3.spread(hand,14)}
        ${review?`<span class="review-link">${t('逐手复盘','Review winning hand')}${icon('next')}</span>`:''}
      </${play}>
      <div class="pair-actions"><button class="btn" data-action="nextGame">${t('再来一场','Play again')}</button>
      <button class="btn primary" data-action="report">${icon('share')}${shareLabel}</button></div>
    </div>`;
  }

  // The completed mark and the whole line of type rest together. Nothing
  // else moves until the first loose bract leads the camera back to the bay.
  const lift=240,spreadAt=520,markAt=1000,heartAt=1300;
  const release=heartAt+460,pull=release+80,duration=560;
  const fullSize=1.09,settle='cubic-bezier(.36,0,.24,1)';
  const out='cubic-bezier(.18,.78,.23,1)';
  const pose=(x,y,r=1,angle=0,thin=1)=>
    `translate(${x}px,${y}px) rotate(${angle}deg) scale(${r*thin},${r})`;
  let stop;

  const young='M5 -53C6 -45 10 -43 11 -33C12 -27 9 -15 7 -10C5 -5 2 -3 0 2C-3 -4 -7 -6 -10 -13C-16 -23 -14 -32 -9 -39C-5 -46 2 -46 5 -53Z';
  const mature='M-2 -66C5 -57 18 -55 23 -41C30 -26 23 -10 15 -6C10 -3 5 -6 0 2C-5 -2 -12 0 -17 -7C-24 -15 -29 -29 -21 -43C-15 -54 -5 -56 -2 -66Z';
  // WebKit versions without animated CSS paths can still interpolate the
  // same outlines and easing curves using SVG's own animation clock.
  function morph(node,delay,ms,frames,move){
    if(window.CSS?.supports?.('d','path("M0 0Z")')&&typeof node.animate==='function'){
      move(node,delay,ms,frames.map(frame=>({...frame,d:`path("${frame.d}")`})));
      return true;
    }
    const effect=document.createElementNS(node.namespaceURI,'animate');
    if(typeof effect.beginElement!=='function')return false;
    const end=delay+ms;
    const linear='0 0 1 1';
    const splines=frames.slice(0,-1).map(({easing})=>
      easing?.startsWith('cubic-bezier(')?easing.slice(13,-1).replace(/,/g,' '):linear);
    const attrs={attributeName:'d',begin:'indefinite',dur:end+'ms',fill:'freeze',calcMode:'spline',
      keyTimes:[0,...frames.map(({offset=1})=>(delay+ms*offset)/end)].join(';'),
      values:[frames[0].d,...frames.map(f=>f.d)].join(';'),
      keySplines:[linear,...splines].join(';')};
    for(const [name,value] of Object.entries(attrs))effect.setAttribute(name,value);
    node.append(effect);
    try{effect.beginElement();return true}
    catch{effect.remove();return false}
  }

  // Put each paper outline in its bract's local coordinates. The side cards
  // use their outside corners as tips, so their faces never spin or fold in.
  function paperOutline(i,width){
    const a=angles[i]*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    const corners=[[0,-.7],[.5,-.7],[.5,.7],[0,.7],[-.5,.7],[-.5,-.7]];
    const points=corners.map((_,j)=>{
      const [u,v]=corners[(j+[0,4,2][i])%6],x=u+Math.sign(a)*1.1;
      return `${width*(c*x+s*v)} ${width*(c*v-s*x)}`;
    });
    return 'M'+points[0]+points.map((p,j)=>{
      const q=points[(j+1)%6];return `C${p} ${q} ${q}`;
    }).join('')+'Z';
  }

  function liftHand(stage,hand,source,{cx,cy,radius,w},move){
    const n=hand.length,width=Math.min((w-36)/(n*1.1),radius*.56);
    const start=lift+(n>3?70:0),land=start+65;
    const boxes=source.map(face=>face.getBoundingClientRect());
    for(const [i,face] of hand.entries()){
      const card=face.cloneNode(true),side=i-(n-1)/2;
      const x=cx+side*width*1.1,box=boxes[i];
      card.style.setProperty('--cw',width+'px');
      card.setAttribute('aria-hidden','true');
      stage.append(card);
      const from=box?.width?pose(box.x+box.width/2,box.y+box.height/2,box.width/width):pose(x,cy+75,.65);
      if(box?.width)move(source[i],0,lift,[{opacity:0},{opacity:0}],'linear','none');
      // The middle two share a bract in a four-card play. In a five-card
      // play each outside pair shares one, with the centre card on its own.
      const axis=side<=-1?-1:side>=1?1:0;
      move(card,0,land,[
        {transform:from,easing:'cubic-bezier(.32,0,.27,1)'},
        {transform:pose(x,cy),offset:lift/land,easing:settle},
        ...(n>3?[{transform:pose(cx+axis*width*1.1,cy),offset:start/land}]:[]),
        {transform:pose(cx+axis*width*1.1,cy+(axis ? .02 : -.06)*width)}
      ]);
      // Hide a covered face before the top one dissolves to avoid ghost pips.
      const covered=(n===4&&i===1)||(n===5&&(i===0||i===3));
      move(card,covered?start-20:start,covered?20:75,[{opacity:1},{opacity:0}],'ease-in-out');
    }
    return {width:width*66/(radius*fullSize),start};
  }

  function growBracts(hero,{width,start},rival,move){
    const colour=rival?light.gold:brand.red;
    hero.querySelectorAll('.bract').forEach((bract,i)=>{
      const surface=bract.firstElementChild,delay=[0,25,45][i];
      const span=heartAt-45-start;
      const at=t=>(t-start)/span;
      const unfurl=at(455+delay*.4),spread=at(720+delay);
      // Carry velocity across the narrow intermediate outline.
      const open='cubic-bezier(.38,0,.58,.75)',widen='cubic-bezier(.27,.22,.24,1)';
      const pathFrames=[
        {d:paperOutline(i,width),offset:0,easing:open},
        {d:young,offset:unfurl,easing:widen},
        {d:mature,offset:spread},
        {d:mature,offset:at(markAt),easing:settle},
        {d:blade}
      ];
      const pathMotion=morph(surface,start,span,pathFrames,move);
      move(surface,start,span,[
        {fill:'#fff3db'},{fill:rival?'#efcd74':'#ea97a9',offset:unfurl},
        {fill:colour,offset:spread},{fill:colour}
      ]);
      const angle=angles[i],bend=[-4,5,-3][i];
      move(bract,start,span,[
        {transform:pose(0,0,pathMotion?1:.68,angle,pathMotion?1:.48),easing:open},
        {transform:pose(0,0,.97,angle+bend,pathMotion?1:.55),offset:unfurl,easing:widen},
        {transform:pose(0,0,[1.02,.98,1][i],angle+bend*.63,[.99,1.04,.96][i]),offset:spread},
        {transform:pose(0,0,1,angle+bend*.35),offset:at(markAt),easing:settle},
        {transform:pose(0,0,1,angle)}
      ]);
      // Each bract takes its neighbour's place. Rotating around their shared
      // base keeps both the heart and the final printed bounds unchanged.
      move(bract,release,pull+duration-release,[
        {transform:pose(0,0,1,angle)},{transform:pose(0,0,1,angle+120)}
      ],'cubic-bezier(.42,0,.27,1)','forwards');
    });
  }

  // One nonzero path throughout. Each flower has five cubics. Two become
  // its share of the heart's outline and three overlap inside, without seams.
  const joined='M0 -16.89'+rightArc+'C19.8 -5 13 1 9 2C4 4 -2 0 -2 -6C-2 -11 -2 -13 0 -16.89Z'+
    'M-19.8 -10.22'+leftArc+'C2 -13 2 -11 2 -6C2 0 -4 4 -9 2C-13 1 -19.8 -5 -19.8 -10.22Z'+
    'M19.8 -10.22'+pointArc+'C-18 -11 -12 -12 -8 -13C-5 -14 5 -14 8 -13C12 -12 18 -11 19.8 -10.22Z';
  function rim(x,y,angle,base,tip){
    const point=(a,r)=>{
      const rad=(angle+a)*Math.PI/180;
      return (x+Math.sin(rad)*r).toFixed(3)+' '+(y-Math.cos(rad)*r).toFixed(3);
    };
    let d='M'+point(0,base);
    for(let a=0;a<360;a+=72){
      d+=`C${point(a+10,tip)} ${point(a+62,tip)} ${point(a+72,base)}`;
    }
    return d+'Z';
  }

  function florets(hero,rival,move){
    const centre=hero.querySelector('.inlay'),cream='#fff9e6';
    const begin=spreadAt,end=heartAt;
    const frames=[];
    // Keep the three blooms on the bract axes. Start their outlines on
    // the edges nearest their eventual arcs so none has to flip over.
    const positions=[[0,-9,-27,0],[-7.794,4.5,-100,80],[7.794,4.5,110,160]];
    const opening=240,lastBud=positions.at(-1)[3];
    for(let ms=begin;ms<=begin+lastBud+opening;ms+=20){
      const d=positions.map(([x,y,angle,lag])=>{
        const t=Math.min(1,Math.max(0,(ms-begin-lag)/opening));
        const u=t*t*(3-2*t);
        return rim(x,y,angle,4*u,8*u);
      }).join('');
      frames.push([ms,d]);
    }
    const open=frames.at(-1)[1];
    // Round off the small scallops as the flowers touch. The lower flower
    // then stretches into the tip while the other two rise into the lobes.
    const touch=rim(6.3,-6.2,-50,7.2,8.2)+rim(-5.5,-5.4,-112,7.2,8.2)+
      'M9.8 -1.4C9.6 3.8 3.5 10.4 .45 10.4C-2.6 10.4 -9 4 -9 -1.4C-9 -6.5 -8 -8.5 -6.8 -9C-4 -10 -1 -10 3 -9.5C7 -9 9 -5.5 9.8 -1.4Z';
    frames.push([markAt,open,'cubic-bezier(.4,0,.46,.72)'],
      [markAt+125,touch,'cubic-bezier(.26,.22,.3,1)'],[end,joined]);
    const span=end-begin;
    const pathFrames=frames.map(([ms,d,easing='linear'])=>({offset:(ms-begin)/span,d,easing}));
    if(!morph(centre,begin,span,pathFrames,move))
      move(centre,begin,span,[{transform:'scale(0)'},{transform:'scale(1)'}],settle);
    // All three contours share the same wash of colour. The replay cover
    // still uses the printed gold until it is hidden behind the sky.
    const ink=(node,prop,to)=>move(node,begin,span,[
      {[prop]:cream},{[prop]:cream,offset:(markAt-begin)/span,easing:'ease-in-out'},{[prop]:to}
    ],'linear','forwards');
    if(rival)ink(centre,'fill',brand.red);
    else hero.ownerSVGElement.querySelectorAll('#foil stop').forEach(stop=>
      ink(stop,'stopColor',stop.getAttribute('stop-color')));
  }

  function bloomMark(svg,{x,y,r},paper,rival,move){
    const hero=svg.querySelector('.hero'),open=pose(x,y,r/66*fullSize);
    move(hero,paper.start,55,[{opacity:0},{opacity:1}],'ease-in-out');
    move(hero,pull,duration,[{transform:open},{transform:pose(0,0,size)}],settle);
    growBracts(hero,paper,rival,move);
    florets(hero,rival,move);
  }
  function liftFromBank(garden,move){
    garden.querySelectorAll('.loose').forEach((path,i)=>{
      const {sx,sy,rise,x,y,length,angle,lag}=breeze[i];
      const start=release+lag,turn=Math.sign(x-sx);
      // Sample a continuous arc. The petal keeps moving sideways at its apex.
      const frames=Array.from({length:17},(_,j)=>{
        const t=j/16,arc=4*t*(1-t);
        const scale=length/66*(1+.6*arc);
        return {transform:pose(sx+(x-sx)*t,sy+(y-sy)*t-rise*arc,
          scale,angle-turn*113*(1-t),.72-.13*arc),opacity:Math.min(1,t*5)};
      });
      move(path,start,pull+duration-start,frames,'cubic-bezier(.23,.05,.33,1)');
    });
  }

  // Follow the camera sideways on wide screens, but fall in screen space.
  // Otherwise the rising horizon would carry the bracts back up with it.
  function cascade(layer,{x,y,r},move){
    move(layer,pull,duration,[{transform:pose(x,0)},{transform:pose(0,0)}],settle);
    drift.forEach(({dx,dy,x:tx,y:ty,length,angle,lag},i)=>{
      const s=length/66,sx=180+dx*r,sy=Math.min(ty-42,centre+y+dy*r);
      const start=release+lag;
      move(layer.children[i],start,pull+duration-start,[
        {transform:pose(sx,sy,s*1.55,angle-110),opacity:0,easing:'cubic-bezier(.25,0,.48,.72)'},
        {transform:pose(sx+(tx-sx)*.65-10,sy+(ty-sy)*.38,s*1.45,angle-51,.5),
          opacity:.76,offset:.42,easing:'cubic-bezier(.26,.2,.32,1)'},
        {transform:pose(tx,ty,s,angle,.72),opacity:1}
      ]);
    });
  }
  function bloom({fromTable=false}={}){
    stop?.();
    const stage=document.querySelector('.bloom-stage');
    if(!stage||reduced.matches||document.hidden)return;
    const svg=stage.querySelector('svg');
    const root=stage.closest('.finale');
    const rival=root.dataset.side==='1';
    const box=svg.getBoundingClientRect();
    if(!box.width)return;
    // A replay lifts the cards off the printed result. Leave the cover in
    // place underneath until the sky obscures it, reusing the original defs.
    const still=fromTable?null:svg.cloneNode(true);
    if(still){
      still.querySelectorAll('defs,clipPath').forEach(node=>node.remove());
      still.setAttribute('class','replay-cover');
      stage.after(still);
    }
    const controls=document.createElement('button');
    controls.className='skip-bloom';
    controls.innerHTML=`<span>${t('跳过','Skip')}${icon('next')}</span>`;
    const title=root.querySelector('.finale-copy h3').cloneNode(true);
    title.className='bloom-title';
    title.setAttribute('aria-hidden','true');
    stage.append(title,controls);
    stage.classList.add('playing');
    const {width:w,height:h}=stage.getBoundingClientRect();
    const unit=box.width/360;
    // Work backwards from the exact printed frame. No cut or swap of artwork.
    const caption=title.getBoundingClientRect();
    const cx=w/2,radius=Math.min(w*.269,h*.21,167);
    // Leave room above the tallest bract for the title on landscape phones.
    const cy=Math.max(h*.455,caption.bottom+radius*fullSize*1.02+14);
    const x=(cx-box.left)/unit-180,y=(cy-box.top)/unit-centre;
    const bayScale=Math.min(w,h*1.24)/box.width;
    const scene={w,h,unit,x,y,cx,cy,radius,r:radius/unit};
    Object.assign(svg.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px'});
    const animations=[],removeListeners=[];
    const animate=window.V3Appearance?.animate||((el,frames,options)=>el.animate(frames,options));
    const move=(el,delay,ms,frames,easing='linear',fill='both')=>{
      const animation=animate(el,frames,{duration:ms,delay,easing,fill});
      animations.push(animation);
      return animation;
    };
    // Some embedded engines drop finish events while the view is suspended.
    // Always release the full-screen layer so replay and sharing stay usable.
    const safety=setTimeout(finish,pull+duration+1000);
    function finish(){
      if(stop!==finish)return;
      stop=null;
      clearTimeout(safety);
      for(const remove of removeListeners)remove();
      for(const animation of animations)animation.cancel();
      svg.querySelectorAll('.hero animate').forEach(node=>node.remove());
      stage.replaceChildren(svg);
      still?.remove();
      svg.removeAttribute('style');
      stage.classList.remove('playing');
    }
    stop=finish;
    // Older WebViews accept the signal option but never detach its listener.
    function listen(target,type,fn){
      target.addEventListener(type,fn);
      removeListeners.push(()=>target.removeEventListener(type,fn));
    }
    listen(controls,'click',finish);
    const sheet=root.closest('dialog');
    listen(sheet,'close',finish);
    listen(sheet,'cancel',e=>{e.preventDefault();finish()});
    // A keyboard user can reach all result actions immediately.
    listen(document,'keydown',e=>{
      if(e.key==='Tab')finish();
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();finish()}
    });
    // Messaging browsers emit resize when their top or bottom bar retracts.
    // Only terminate for a real layout change such as device rotation.
    listen(window,'resize',()=>{
      const rect=stage.getBoundingClientRect();
      if(Math.abs(rect.width-w)>1||Math.abs(rect.height-h)>Math.max(110,h*.2))finish();
    });
    listen(window,'pagehide',finish);
    listen(document,'visibilitychange',()=>{if(document.hidden)finish()});
    listen(reduced,'change',()=>{if(reduced.matches)finish()});

    // Keep the winning hand in sight while the table dissolves into the sky.
    // On replay the visible source is the smaller spread on the result itself.
    const hand=[...root.querySelectorAll('.last-play .pc')];
    const source=fromTable?[...document.querySelectorAll(`.lane[data-owner="${root.dataset.side}"] .pc`)]:hand;
    if(fromTable)move(sheet,0,lift,[{visibility:'hidden'},{visibility:'hidden'}],'linear','none');
    move(svg,0,165,[{opacity:0},{opacity:1}],'ease-in-out');
    move(controls,70,110,[{opacity:0},{opacity:1}],'ease-out','backwards');
    const from=(el,transform)=>move(el,pull,duration,[{transform},{transform:pose(0,0)}],settle);
    const waterline=(h-box.top)/unit-horizon*bayScale;
    from(svg.querySelector('.bay'),pose(180+x-180*bayScale,waterline,bayScale));
    // Bleed the sky a pixel beyond the clip to cover fractional viewport edges.
    from(svg.querySelector('.sky'),`translate(${(-box.left-1)/unit}px,${(-box.top-1)/unit}px) scale(${(w+2)/box.width},${(h+2)/box.height})`);
    move(svg.querySelector('.coast'),0,spreadAt,[{opacity:0},{opacity:svg.querySelector('.coast').getAttribute('opacity')}],out);
    // Each bank stays flush with its own edge even in a panoramic crop.
    const garden=svg.querySelector('.garden');
    from(garden.firstElementChild,pose(-box.left/unit,waterline,bayScale));
    from(garden.lastElementChild,pose((w-box.left)/unit-360*bayScale,waterline,bayScale));
    move(garden,lift,420,[{transform:pose(0,8),opacity:0},{transform:pose(0,0),opacity:1}],settle);
    liftFromBank(garden,move);
    const paper=liftHand(stage,hand,source,scene,move);
    bloomMark(svg,scene,paper,rival,move);
    cascade(svg.querySelector('.cascade'),scene,move);
    move(title,markAt-40,340,[{opacity:0,transform:'translate(-50%,-50%) translateY(6px)'},
      {opacity:1,transform:'translate(-50%,-50%) translateY(0)'}],'cubic-bezier(.25,.1,.25,1)');
    move(title,release,145,[{opacity:1},{opacity:0}],'ease-in-out','forwards');
    move(controls,release,100,[{opacity:1},{opacity:0}],'linear','forwards');
    // The cover retreats to uncover the report, already in reading position.
    function reveal(selector,delay){
      for(const el of sheet.querySelectorAll(selector)){
        if(!fromTable)move(el,0,140,[{opacity:1},{opacity:0}],'ease-in','forwards');
        move(el,pull+delay,duration-delay,[{opacity:0},{opacity:1}],'ease-in-out',fromTable?'both':'forwards');
      }
    }
    // In landscape the play sits to the right, behind the closing edge.
    const beside=root.querySelector('.last-play').getBoundingClientRect().left>=box.right-1;
    reveal('.pair-actions,.last-play',beside?405:280);
    reveal('.sheet-head,.finale-cover>.ib',325);
    reveal('.finale-copy',405);
    const crop=`inset(${box.top}px ${w-box.right}px ${h-box.bottom}px ${box.left}px round 15px 15px 0 0)`;
    move(stage,pull,duration,[{clipPath:'inset(0 round 0)'},{clipPath:crop}],settle).onfinish=finish;
  }

  function printedCards(hand){
    return V3.ordered(hand).map((id,i)=>{
      const wild=id===hand.wild?.physical;
      const as=wild?hand.wild.as:id;
      const fifth=wild&&hand.kind===7;
      const color=!fifth&&SZSuit.isRed(GK.suit(as))?brand.red:'#202522';
      const x=158+(i-(hand.cards.length-1)/2)*50;
      return `<g transform="translate(${x} 292)">
        <rect width="44" height="62" rx="4" fill="${wild?'#fae1a8':'#fff'}" stroke="${wild?'#d8b776':'#d8dad5'}" stroke-width=".8"/>
        <text x="22" y="${fifth?39:28}" font-size="21" font-weight="800" fill="${color}">${GK.rankLabel(GK.rank(as))}</text>
        ${fifth?'':`<g fill="${color}" transform="translate(13 33) scale(.75)">${suit(GK.suit(as))}</g>`}</g>`;
    }).join('');
  }
  function poster(view){
    const {rival,caption,record,finish,decision,hand}=view;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 360 450">
      <rect width="360" height="450" fill="#f9f8f2"/>
      ${art(rival)}
      <g font-family="system-ui, PingFang SC, Microsoft YaHei, sans-serif" text-anchor="middle" fill="#1d2622">
        <g fill="${brand.red}"><text x="29" y="36" font-weight="800" font-size="24">A</text>
        <g transform="translate(21 40) scale(.66)">${suit(1)}</g></g>
        <text x="180" y="222" font-weight="700" font-size="26">${caption}</text>
        <text x="180" y="247" font-size="13.5" font-weight="550" fill="${rival?light.goldText:light.redText}">${finish}</text>
        <text x="180" y="270" font-size="13" fill="#586860">${record}</text>
        ${printedCards(hand)}
        <text x="180" y="377" font-size="14" font-weight="600">${decision}</text>
        <path d="M24 402H336" stroke="#daddd3"/>
        <text x="24" y="431" font-weight="700" text-anchor="start" font-size="15">深圳花牌</text>
        <text x="336" y="431" font-weight="650" text-anchor="end" font-size="14">3Card Royale</text>
      </g>
    </svg>`;
  }
  async function render(view){
    const img=new Image();
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(poster(view));
    await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    canvas.getContext('2d').drawImage(img,0,0);
    // Use one encoding for the long-press image, download and native file.
    // Background frames may defer a canvas.toBlob callback until the next tap.
    const src=canvas.toDataURL('image/png');
    const bytes=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0));
    const blob=new Blob([bytes],{type:'image/png'});
    return {src,blob};
  }

  // Prepare the file before asking for a second tap. The native sheet must
  // open inside that click, and cancellation must leave the preview intact.
  async function report(view,open){
    const copy=[brandName,view.caption,view.finish,view.record,view.decision].join('\n');
    open(shareLabel,`<div class="report">
      <div class="report-preview" aria-busy="true"></div>
      <div class="pair-actions"></div>
      <small role="status">${t('正在生成战报…','Preparing image…')}</small>
      <button class="text-link" data-action="result">${icon('back')}${t('返回结果','Back to result')}</button>
    </div>`,'report');
    const box=document.querySelector('#body .report'),preview=box.querySelector('.report-preview');
    const buttons=box.querySelector('.pair-actions'),message=box.querySelector('[role=status]');
    function fallback(){
      message.textContent=t('长按或选中下方文字复制战报。','Select and copy the text below.');
      const text=document.createElement('textarea');
      text.value=copy;text.className='copy';text.readOnly=true;text.rows=5;
      text.setAttribute('aria-label',shareLabel);
      preview.replaceChildren(text);text.select();
    }
    try{
      const {src,blob}=await render(view);
      if(!box.isConnected)return;
      const img=new Image();
      img.className='report-image';img.src=src;img.alt=copy;
      preview.replaceChildren(img);
      const filename='3card-royale.png',save=document.createElement('a');
      save.className='btn primary';save.download=filename;save.href=src;
      save.innerHTML=icon('download')+t('保存图片','Save image');
      buttons.append(save);
      message.textContent=t('也可以长按图片保存。','You can also press and hold the image.');
      // Embedded browsers can expose sharing APIs but reject capability probes.
      // Keep the image and download available even when that happens.
      let file,native=false;
      if(navigator.share&&navigator.canShare){
        try{
          file=new File([blob],filename,{type:'image/png'});
          native=navigator.canShare({files:[file]});
        }catch{}
      }
      const canCopy=window.ClipboardItem&&navigator.clipboard?.write;
      if(!native&&!canCopy)return;
      const send=document.createElement('button');
      send.className='btn';
      send.innerHTML=native?icon('share')+t('分享图片','Share image'):t('复制图片','Copy image');
      if(native){save.className='btn';send.className='btn primary';buttons.append(send)}
      else buttons.prepend(send);
      send.onclick=async()=>{
        try{
          send.disabled=true;
          if(native)await navigator.share({files:[file]});
          else{
            await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
            message.textContent=t('图片已复制，可以粘贴分享。','Image copied. Paste it to share.');
          }
        }catch(e){
          if(e.name!=='AbortError')message.textContent=t('请先保存图片，再从相册分享。','Save the image first, then share it from your photos.');
        }finally{send.disabled=false}
      };
    }catch(error){
      console.warn('Could not export the match image',error);
      if(box.isConnected)fallback();
    }
    finally{preview.setAttribute('aria-busy','false')}
  }
  window.V3Finale={summary,markup,bloom,report,stop:()=>stop?.()};
})();
