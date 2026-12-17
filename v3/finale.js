(function(){
  'use strict';
  const {t,kind,icon,brandName}=V3;
  const {brand,light}=SZThemeTokens;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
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
    const wound=t(`末局伤势 · 你 ${r.damage[0]} / 对手 ${r.damage[1]}`,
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
  const silk='M0 -66C16 -48 40 -31 24.25 -14L0 3Q-10 -24 0 -66Z';
  const heart='M0 16.24C-1.62 15.03 -19.8 2.91 -19.8 -10.22C-19.8 -16.89 -14.95 -22.14 -8.89 -22.14C-5.05 -22.14 -2.02 -19.92 0 -16.89C2.02 -19.92 5.05 -22.14 8.89 -22.14C14.95 -22.14 19.8 -16.89 19.8 -10.22C19.8 2.91 1.62 15.03 0 16.24Z';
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

  // The airborne flowers and the two small sprays on the waterfront share a die.
  const petals=rival=>rival?['#ba8418',light.gold,'#f1c766']:[light.redDeep,brand.red,'#de7393'];
  const tips=[[6,148,15,-25],[17,155,9,13],[24,145,10,25],[37,153,8,-14],
    [46,149,5,10],[57,153,4,-7],[297,153,4,18],[308,150,6,-22],
    [318,154,7,24],[334,151,12,-8],[346,141,8,30],[355,150,16,-30]];
  function garden(rival){
    const tones=petals(rival);
    return tips.map(([x,y,r,a],i)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${r/66})" fill="${tones[(i*5+1)%3]}">
      <use href="#floret"/></g>`).join('');
  }
  // The hero, shoreline and city are also the static still for the report and reduced motion.
  function art(rival,dark=false){
    const glow=dark?'#344333':'#fff0cc',edge=dark?'#19241f':'#f9f8f2';
    return `<defs>
      <linearGradient id="foil" x1=".08" y1=".09" x2=".89" y2=".95">
        <stop stop-color="#edb748"/><stop offset=".38" stop-color="#ffe49a"/>
        <stop offset=".64" stop-color="${brand.gold}"/><stop offset="1" stop-color="#da9e37"/>
      </linearGradient>
      <linearGradient id="silk" x1=".05" y1="1" x2=".85" y2=".15">
        <stop stop-color="#46132a" stop-opacity=".42"/><stop offset=".66" stop-color="#fff3cf" stop-opacity=".15"/>
        <stop offset="1" stop-color="#fff" stop-opacity=".45"/>
      </linearGradient>
      <radialGradient id="sky" r=".54" cy=".53"><stop stop-color="${glow}"/><stop offset="1" stop-color="${edge}"/></radialGradient>
      <g id="floret">${angles.map(a=>`<path transform="rotate(${a})" d="${blade}"/>`).join('')}
        <path fill="url(#silk)" d="${silk}"/>
        <path d="${heart}" fill="${rival?brand.red:brand.gold}"/></g>
    </defs>
    <rect class="sky" width="360" height="${horizon}" fill="url(#sky)"/>
    <g class="bay">
      <g class="coast" opacity="${dark ? .53 : .34}"><g transform="translate(0 44) scale(.3 .25)">${V3Bay}</g></g>
      <g class="garden">${garden(rival)}</g>
    </g>
    <g class="cascade"></g>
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

  // A short time-lapse. The bracts are already separated when the cards
  // dissolve. Their veins and the three tubes develop before the flowers open.
  const lift=350,spreadAt=1250,markAt=2420,pull=3620,duration=1080;
  const fullSize=1.21,settle='cubic-bezier(.46,0,.28,1)';
  const out='cubic-bezier(.18,.78,.23,1)';
  const pose=(x,y,r=1,angle=0,thin=1)=>
    `translate(${x}px,${y}px) rotate(${angle}deg) scale(${r*thin},${r})`;
  let stop;

  const young='M5 -53C6 -45 10 -43 11 -33C12 -27 9 -15 7 -10C5 -5 2 -3 0 2C-3 -4 -7 -6 -10 -13C-16 -23 -14 -32 -9 -39C-5 -46 2 -46 5 -53Z';
  const mature='M-2 -66C5 -57 18 -55 23 -41C30 -26 23 -10 15 -6C10 -3 5 -6 0 2C-5 -2 -12 0 -17 -7C-24 -15 -29 -29 -21 -43C-15 -54 -5 -56 -2 -66Z';
  const pathMotion=CSS.supports('d','path("M0 0Z")');
  const curve=d=>`path("${d}")`;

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
    const start=lift+(n>3?135:0);
    const boxes=source.map(face=>face.getBoundingClientRect());
    for(const [i,face] of hand.entries()){
      const card=face.cloneNode(true),side=i-(n-1)/2;
      const x=cx+side*width*1.1,box=boxes[i];
      card.style.setProperty('--cw',width+'px');
      card.setAttribute('aria-hidden','true');
      stage.append(card);
      const from=box?.width?pose(box.x+box.width/2,box.y+box.height/2,box.width/width):pose(x,cy+75,.65);
      if(box?.width)move(source[i],0,320,[{opacity:0},{opacity:0}],'linear','none');
      // The middle two share a bract in a four-card play. In a five-card
      // play each outside pair shares one, with the centre card on its own.
      const axis=side<=-1?-1:side>=1?1:0;
      move(card,0,start+105,[
        {transform:from,easing:'cubic-bezier(.3,0,.22,1)'},
        {transform:pose(x,cy),offset:lift/(start+105),easing:settle},
        ...(n>3?[{transform:pose(cx+axis*width*1.1,cy),offset:start/(start+105)}]:[]),
        {transform:pose(cx+axis*width*1.1,cy+(axis ? .02 : -.06)*width)}
      ]);
      // Hide a covered face before the top one dissolves to avoid ghost pips.
      const covered=(n===4&&i===1)||(n===5&&(i===0||i===3));
      move(card,covered?start-25:start,covered?25:130,[{opacity:1},{opacity:0}],'ease-in-out');
    }
    return {width:width*66/(radius*fullSize),start};
  }

  // A curved midrib, alternating lateral veins and a translucent folded edge.
  // These details live only on the animated print, never on the small icon.
  function veins(){
    return `<g class="veins">
      <path d="M0 0Q-3 -26 -2 -61Q1 -30 0 0" fill="#fff2d4" opacity=".5"/>
      <g stroke="#fff0d2" stroke-width=".45" fill="none" stroke-linecap="round" opacity=".43">
        <path d="M-1 -12Q-12 -15 -19 -30M-1 -18Q12 -20 21 -36M-1.6 -27Q-11 -31 -16 -43M-2 -33Q8 -37 14 -47M-2 -42Q-8 -46 -9 -51M-2 -48L6 -53"/>
        <path stroke-width=".28" d="M-10 -17L-18 -21M-13 -21L-13 -28M9 -22L18 -23M15 -27L16 -33M-9 -32L-16 -35M7 -39L13 -41"/>
      </g></g>`;
  }

  function growBracts(hero,{width,start},rival,move){
    const colour=rival?light.gold:brand.red;
    const tint=rival?['#d7bd69','#c99a30','#dfa93a']:['#c74571','#b43362','#d65a7b'];
    hero.querySelectorAll('.bract').forEach((bract,i)=>{
      const surface=bract.firstElementChild,delay=[0,65,105][i];
      const span=markAt+480-start;
      const at=t=>(t-start)/span;
      const unfurl=at(820+delay*.4),spread=at(1480+delay);
      const pathFrames=[
        {d:curve(paperOutline(i,width)),offset:0,easing:'ease-in-out'},
        {d:curve(young),offset:unfurl,easing:'cubic-bezier(.32,0,.25,1)'},
        {d:curve(mature),offset:spread},
        {d:curve(mature),offset:at(markAt),easing:settle},
        {d:curve(blade)}
      ];
      if(pathMotion)move(surface,start,span,pathFrames);
      move(surface,start,span,[
        {fill:'#fff3db'},{fill:rival?'#e8d78a':'#e6e2b5',offset:at(start+130)},
        {fill:rival?'#efcd74':'#ed9897',offset:unfurl},
        {fill:tint[i],offset:spread},{fill:tint[i],offset:at(markAt)},{fill:colour}
      ]);
      const angle=angles[i],bend=[-6,7,-5][i];
      move(bract,start,span,[
        {transform:pose(0,0,pathMotion?1:.68,angle,pathMotion?1:.48),easing:settle},
        {transform:pose(0,0,.97,angle+bend,pathMotion?1:.55),offset:unfurl,easing:'ease-in-out'},
        {transform:pose(0,0,[1.02,.98,1][i],angle+bend*.63,[.99,1.04,.96][i]),offset:spread},
        {transform:pose(0,0,1,angle+bend*.35),offset:at(markAt),easing:settle},
        {transform:pose(0,0,1,angle)}
      ]);
      bract.insertAdjacentHTML('beforeend',`<g class="paper-detail"><path fill="url(#tissue)" d="${blade}"/>${veins()}</g>`);
      const detail=bract.lastElementChild;
      if(pathMotion)move(detail.firstElementChild,start,span,pathFrames);
      move(detail,655+delay,markAt+380-655-delay,[
        {opacity:0},{opacity:1,offset:.24},{opacity:1,offset:.78},{opacity:0}
      ]);
      move(detail.querySelector('.veins'),800+delay,610,[
        {transform:pose(0,0,.72,0,.58),opacity:0},{transform:pose(0,0),opacity:1}
      ],'ease-in-out');
    });
  }

  // Each flower is one tube. Its rim opens at five creases, with the
  // shallow notches reaching full width after the tips have turned out.
  function rim(throat,lip,curl){
    const point=(a,r)=>{
      const rad=a*Math.PI/180;
      return (Math.sin(rad)*r).toFixed(3)+' '+(-Math.cos(rad)*r).toFixed(3);
    };
    let d='M'+point(-36,throat);
    for(let i=0;i<5;i++){
      const a=i*72,r=lip*[1,.96,1.04,.91,.97][i];
      d+=`C${point(a-25,r)} ${point(a-13,r+curl)} ${point(a,r)}`+
         `C${point(a+12,r+curl*.6)} ${point(a+27,r)} ${point(a+36,throat)}`;
    }
    return d+'Z';
  }
  const closed=rim(1.5,1.8,.2),cupped=rim(2.3,4.8,1.3),openRim=rim(4.8,7,1.2);
  const ribs=Array.from({length:5},(_,i)=>`<path transform="rotate(${72*i})" d="M0 0L2.85 -3.88Q1.2 -1.1 0 0"/>`).join('');
  function florets(hero,move){
    const heart=hero.querySelector('.inlay');
    heart.insertAdjacentHTML('beforebegin',`<g class="truss">
      <defs>
        <linearGradient id="tissue" x1="0" y1=".65" x2="1" y2=".35">
          <stop stop-color="#600127" stop-opacity=".22"/><stop offset=".46" stop-color="#fff4cc" stop-opacity=".19"/>
          <stop offset=".53" stop-color="#711433" stop-opacity=".08"/><stop offset="1" stop-color="#fff4cc" stop-opacity=".28"/>
        </linearGradient>
        <radialGradient id="cream"><stop stop-color="#ce9434"/><stop offset=".31" stop-color="#ffe897"/>
          <stop offset=".69" stop-color="#fffbe4"/><stop offset="1" stop-color="#fffffb"/></radialGradient>
        <linearGradient id="tube" x2="0" y2="1">
          <stop stop-color="#ab4d46" stop-opacity="0"/><stop offset=".46" stop-color="#b75942"/>
          <stop offset=".84" stop-color="#eeb65c"/><stop offset="1" stop-color="#fff1ad"/>
        </linearGradient>
      </defs>
    </g>`);
    const truss=heart.previousElementSibling;
    for(const [i,angle] of angles.entries()){
      const reach=[10,9,11][i],turn=[9,-16,26][i],start=spreadAt+[0,220,500][i];
      truss.insertAdjacentHTML('beforeend',`<g transform="rotate(${angle})">
        <g class="tube">
          <path fill="url(#tube)" d="M-1 -26Q-4 -15 -1.5 -${reach}L1.5 -${reach}Q-2 -15 0 -26Z"/>
          <g transform="translate(0 -${reach}) rotate(${turn}) scale(${[1.03,.96,.91][i]})">
            <path class="rim" d="${openRim}" fill="url(#cream)"/>
            <g class="throat">
              <g fill="#c59138" opacity=".46">${ribs}</g>
              <circle r="1.25" fill="#ac7026"/>
              <path d="M-.8 -.55h.15M.65 -.92H.8M.2 .6h.15" stroke="#fff8d8" stroke-width=".86" stroke-linecap="round"/>
            </g>
          </g>
        </g>
      </g>`);
      const tube=truss.lastElementChild.firstElementChild;
      const bud=tube.querySelector('.rim');
      // Keep the base rooted on the midrib as the tube elongates.
      move(tube,840+i*90,start-840-i*90,[
        {transform:pose(0,-18.2,.3),opacity:0},{opacity:1,offset:.48},
        {transform:pose(0,0),opacity:1}
      ],'ease-in-out');
      if(pathMotion)move(bud,start,430,[
        {d:curve(closed)},{d:curve(cupped),offset:.43},{d:curve(openRim)}
      ],'ease-in-out');
      else move(bud,start,430,[{transform:'scale(.23)'},{transform:'scale(1)'}],'ease-in-out');
      move(tube.querySelector('.throat'),start+85,335,[
        {opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1)'}
      ],out);
    }
    // The heart belongs to the printed mark. Keep the three living flowers
    // readable first, then let the inlay cover their shared centre.
    move(truss,markAt,380,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.72)'}],settle);
    move(heart,markAt+25,495,[
      {opacity:0,transform:'scale(.18)'},{opacity:1,offset:.52},{transform:'scale(1)'}
    ],settle);
  }

  function bloomMark(svg,{x,y,r},paper,rival,move){
    const hero=svg.querySelector('.hero'),open=pose(x,y,r/66);
    move(hero,paper.start,pathMotion?92:210,[{opacity:0},{opacity:1}],'ease-in-out');
    move(hero,markAt,pull-markAt,[{transform:pose(x,y,r/66*fullSize)},{transform:open}],'ease-in-out');
    move(hero,pull,duration,[{transform:open},{transform:pose(0,0,size)}],settle,'forwards');
    growBracts(hero,paper,rival,move);
    florets(hero,move);
  }

  // Equal-area spiral. The second wave opens farther from the heart, leaving
  // breathing room around the title. A single bract falls out of each flower.
  function cascade(svg,{w,h,cx,cy,radius,unit,caption,bayScale},rival,move){
    const tones=petals(rival);
    const area=svg.querySelector('.cascade');
    const count=Math.min(106,Math.max(46,Math.round(w*h/7100)));
    const spacing=Math.sqrt(w*h/count);
    const reach=Math.hypot(w/2,Math.max(h-cy,cy));
    // Let four of the lower flowers seed the two banks. The same coordinates
    // are used by the poster, in the bay's own 360 x 184 space.
    const landings=[2,4,7,9].map(i=>({
      x:(tips[i][0]-180)*bayScale,y:(h-cy)/unit+(tips[i][1]-horizon)*bayScale
    }));
    const make=(name,attrs)=>{
      const node=document.createElementNS(svg.namespaceURI,name);
      for(const key in attrs)node.setAttribute(key,attrs[key]);
      area.append(node);
      return node;
    };
    for(let i=0;i<Math.ceil(Math.PI*reach*reach/spacing**2);i++){
      const theta=i*2.39996;
      const d=spacing*Math.sqrt((i+.5)/Math.PI);
      const dx=Math.cos(theta)*d,dy=Math.sin(theta)*d;
      const x=cx+dx,y=cy+dy;
      if(d<radius*1.25||x<0||x>w||y<0||y>h*.93)continue;
      if(Math.abs(y-caption.y)<caption.h*.7+spacing*.32&&Math.abs(dx)<caption.w*.58+18)continue;
      if(y<72&&x>w-95)continue;
      const k=d/reach,spin=Math.round(theta*36)%120-60;
      const grow=markAt-40+Math.round(600*k)+i%3*23;
      const landing=landings.findIndex(p=>Math.abs(p.x*unit-dx)<spacing*.66&&dy>h*.12&&dy<p.y*unit-25);
      const fall=landing<0?Math.max(grow+365,pull-600+Math.round(360*k)+i%7*54):Math.max(pull-720,grow+470);
      const color=tones[i%3],scale=spacing*(.128+.159*(i%7)/6)/(66*unit);
      const px=(dx/unit),py=(dy/unit);
      const bloom=make('use',{href:'#floret',fill:color});
      const end=pose(px,py,scale,spin);
      move(bloom,grow,fall-grow+230,[
        {transform:pose(px*.21-py*.16,py*.21+px*.16,.008,spin-39),opacity:0,easing:out},
        {opacity:1,offset:.17},
        {transform:pose(px*.98,py*.98,scale*1.12,spin-5),offset:.46,easing:'ease-in-out'},
        {transform:end,opacity:.95,offset:1-230/(fall-grow+230)},
        {transform:pose(px,py,scale*.82,spin+12),opacity:0}
      ]);
      const leaf=make('path',{d:blade,fill:color});
      const wind=(i%2?1:-1)*spacing/unit;
      const angle=spin+angles[i%3];
      if(landing>=0){
        const [to]=landings.splice(landing,1);
        move(leaf,fall,pull+170-fall,[
          {transform:pose(px,py,scale,angle),opacity:0},
          {transform:pose(px+.32*wind,py+5,scale,angle+48,.58),opacity:1,offset:.19},
          {transform:pose((px+to.x)/2+.52*wind,(py+to.y)/2,scale*.9,angle+125,.88),offset:.58},
          {transform:pose(to.x,to.y,scale*.45,angle+210),opacity:0}
        ]);
        continue;
      }
      move(leaf,fall,Math.min(1260,pull+870-fall),[
        {transform:pose(px,py,scale,angle),opacity:0},
        {transform:pose(px+.28*wind,py-6,scale,angle+43,.65),opacity:.92,offset:.17},
        {transform:pose(px+.54*wind,py+spacing*.72/unit,scale*.95,angle+112,.24),opacity:.82,offset:.48},
        {transform:pose(px-.25*wind,py+spacing*2.3/unit,scale*.78,angle+197),opacity:0}
      ]);
    }
  }
  function bloom({fromTable=false}={}){
    stop?.();
    const stage=document.querySelector('.bloom-stage');
    if(!stage||reduced.matches||document.hidden||!stage.animate)return;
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
    const scene={w,h,unit,x,y,cx,cy,radius,r:radius/unit,bayScale,
      caption:{y:caption.top+caption.height/2,h:caption.height,w:caption.width}};
    const layer=svg.querySelector('.cascade');
    layer.setAttribute('transform',`translate(${x+180} ${y+centre})`);
    Object.assign(svg.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px'});
    const animations=[],events=new AbortController();
    const move=(el,delay,ms,frames,easing='linear',fill='both')=>{
      const animation=el.animate(frames,{duration:ms,delay,easing,fill});
      animations.push(animation);
      return animation;
    };
    function finish(){
      events.abort();
      for(const animation of animations)animation.cancel();
      svg.querySelectorAll('.paper-detail,.truss').forEach(node=>node.remove());
      layer.replaceChildren();
      layer.removeAttribute('transform');
      stage.replaceChildren(svg);
      still?.remove();
      svg.removeAttribute('style');
      stage.classList.remove('playing');
      stop=null;
    }
    stop=finish;
    const opts={signal:events.signal};
    controls.addEventListener('click',finish,opts);
    const sheet=root.closest('dialog');
    sheet.addEventListener('close',finish,opts);
    sheet.addEventListener('cancel',e=>{e.preventDefault();finish()},opts);
    // A keyboard user can reach all result actions immediately.
    document.addEventListener('keydown',e=>{
      if(e.key==='Tab')finish();
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();finish()}
    },opts);
    window.addEventListener('resize',finish,opts);
    window.addEventListener('pagehide',finish,opts);
    document.addEventListener('visibilitychange',finish,opts);
    reduced.addEventListener('change',finish,opts);

    // Keep the winning hand in sight while the table dissolves into the sky.
    // On replay the visible source is the smaller spread on the result itself.
    const hand=[...root.querySelectorAll('.last-play .pc')];
    const source=fromTable?[...document.querySelectorAll(`.lane[data-owner="${root.dataset.side}"] .pc`)]:hand;
    if(fromTable)move(sheet,0,360,[{visibility:'hidden'},{visibility:'hidden'}],'linear','none');
    move(svg,0,300,[{opacity:0},{opacity:1}],'ease-in-out');
    move(controls,120,200,[{opacity:0},{opacity:1}],'ease-out','backwards');
    const from=(el,transform)=>move(el,pull,duration,[{transform},{transform:pose(0,0)}],settle);
    const bay=svg.querySelector('.bay');
    from(bay,pose(180+x-180*bayScale,(h-box.top)/unit-horizon*bayScale,bayScale));
    // Bleed the sky a pixel beyond the clip to cover fractional viewport edges.
    from(svg.querySelector('.sky'),`translate(${(-box.left-1)/unit}px,${(-box.top-1)/unit}px) scale(${(w+2)/box.width},${(h+2)/box.height})`);
    move(svg.querySelector('.coast'),0,1250,[{opacity:0},{opacity:svg.querySelector('.coast').getAttribute('opacity')}],out);
    svg.querySelectorAll('.garden use').forEach((item,i)=>{
      move(item,pull-60+Math.min(i,tips.length-i-1)*42,530,[{transform:'scale(.01)',opacity:0},
        {transform:'scale(1.21)',opacity:1,offset:.65},{transform:'scale(1)'}],out);
    });
    const paper=liftHand(stage,hand,source,scene,move);
    bloomMark(svg,scene,paper,rival,move);
    cascade(svg,scene,rival,move);
    const phrase=title.querySelector('span');
    const shift=(phrase.offsetWidth-parseFloat(getComputedStyle(title).paddingLeft))/2;
    move(title,855,990,[
      {opacity:0,transform:`translate(${shift}px,9px)`,easing:out},
      {opacity:1,transform:`translate(${shift}px,0)`,offset:.42,easing:settle},
      {opacity:1,transform:'translate(0,0)'}
    ]);
    move(phrase,spreadAt+110,560,[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],out);
    move(title,pull-130,370,[{opacity:1},{opacity:0}],'ease-in','forwards');
    move(controls,pull-130,240,[{opacity:1},{opacity:0}],'linear','forwards');
    // Carry the text with the closing edge so it never cuts through a line.
    // On short landscape screens the controls sit to the right of the cover.
    const beside=root.querySelector('.last-play').getBoundingClientRect().left>=box.right-1;
    function reveal(selector,delay){
      const end=pull+delay+290;
      for(const el of sheet.querySelectorAll(selector)){
        if(!el.matches('.sheet-head,.ib')){
          const start=beside&&!el.matches('.finale-copy')?pose(w-box.right,0):pose(0,h-box.bottom);
          move(el,pull,duration,[{transform:start},{transform:pose(0,0)}],settle,'none');
        }
        move(el,0,end,[
          {opacity:fromTable?0:1},{opacity:0,offset:250/end},
          {opacity:0,offset:1-290/end,easing:'ease-out'},{opacity:1}
        ]);
      }
    }
    reveal('.finale-copy',530);
    reveal('.last-play',670);
    reveal('.pair-actions,.sheet-head,.finale-cover>.ib',790);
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
      const file=new File([blob],filename,{type:'image/png'});
      const native=navigator.share&&navigator.canShare?.({files:[file]});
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
