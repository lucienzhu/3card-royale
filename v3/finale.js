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
    const caption=(rival?subject:t('我，','Me, '))+phrase;
    const record=t(`全场 ${games} 局 · ${rounds} 轮`,`${games} games · ${rounds} rounds`);
    const finish=t(`第 ${attempt} 次冲 A 成功`,`Ace cleared on attempt ${attempt}`);
    const wound=t(`末局伤势 · 你 ${r.damage[0]} / 对手 ${r.damage[1]}`,
      `Final wounds · You ${r.damage[0]} / Rival ${r.damage[1]}`);
    const move=t('决胜手','Winning hand')+' · '+kind(hand.kind);
    const other=game.lastCombat.moves[1-r.winner];
    const [high,low]=V3.comparison(hand,other).values;
    const decision=hand.kind===other.kind
      ?t(`${kind(hand.kind)}比点 · ${high} 胜 ${low}`,`${kind(hand.kind)} · ${high} beat ${low}`)
      :t(`${kind(hand.kind)} 胜 ${kind(other.kind)}`,`${kind(hand.kind)} beat ${kind(other.kind).toLowerCase()}`);
    return {rival,subject,phrase,caption,record,finish,wound,move,decision,hand};
  }

  // The bract in petal.svg repeats every 120° about (60,69). Keep that
  // point fixed as the three leaves unfold, then seat the playing-card heart.
  function flower(rival){
    const petals=[0,120,240].map(a=>`<g transform="rotate(${a} 60 69)">
      <path class="bract" d="M35.75 55C20 38 44 21 60 3C76 21 100 38 84.25 55L60 72Z"/></g>`).join('');
    return `<g fill="${rival?light.gold:brand.red}">${petals}</g>
      <g class="inlay"><g transform="translate(60 61) scale(2.02) translate(-12 -10)" fill="${rival?brand.red:'url(#foil)'}">
      ${suit(1)}</g></g>`;
  }
  function suit(s){
    return SZSuit.svg(s).replace(/^<svg[^>]*>|<\/svg>$/g,'');
  }
  // Self-contained vectors work in both a local file and an exported PNG.
  function art(rival,dark=false){
    const glow=dark?'#333c2b':'#fff1ce',edge=dark?'#19241f':'#f9f8f2';
    return `<defs>
      <linearGradient id="foil" x1=".08" y1=".09" x2=".89" y2=".95">
        <stop stop-color="#edb748"/><stop offset=".38" stop-color="#ffe49a"/>
        <stop offset=".64" stop-color="${brand.gold}"/><stop offset="1" stop-color="#da9e37"/>
      </linearGradient>
      <radialGradient id="sky" r=".66" cy=".64"><stop stop-color="${glow}"/><stop offset="1" stop-color="${edge}"/></radialGradient>
    </defs>
    <rect width="360" height="184" fill="url(#sky)"/>
    <g class="coast" opacity="${dark ? .49 : .28}"><g transform="translate(0 44) scale(.3 .25)">${V3Bay}</g></g>
    <g transform="translate(144 27) scale(.6)">${flower(rival)}</g>`;
  }

  function markup(view,ace,review){
    const {rival,subject,phrase,record,move,hand,wound}=view;
    const dark=document.documentElement.dataset.theme==='dark';
    const play=review?'button':'div';
    return `<div class="result finale">
      <div class="finale-cover">
        <svg class="finale-art" viewBox="0 0 360 184" aria-hidden="true">${art(rival,dark)}</svg>
        <button class="ib" data-action="bloom" title="${replayLabel}" aria-label="${replayLabel}">${icon('log')}</button>
      </div>
      <div class="finale-copy"><h3>${subject}<span>${phrase}</span></h3>${ace}<p>${record}</p></div>
      <${play} class="last-play" ${review?'data-action="last"':''}>
        <span><b>${move}</b><small>${wound}</small></span>
        ${V3.spread(hand,14)}
        ${review?`<span class="review-link">${t('逐手复盘','Review')}${icon('next')}</span>`:''}
      </${play}>
      <div class="pair-actions"><button class="btn" data-action="nextGame">${t('再来一场','Play again')}</button>
      <button class="btn primary" data-action="report">${icon('share')}${shareLabel}</button></div>
    </div>`;
  }

  function bloom(){
    const art=document.querySelector('.finale-art');
    if(!art||reduced.matches||document.hidden||!art.animate)return;
    const phrase=document.querySelector('.finale-copy h3 span');
    for(const a of [...art.getAnimations({subtree:true}),...phrase.getAnimations()])a.cancel();
    const motion=(el,frames,duration,delay=0)=>el.animate(frames,{
      duration,delay,fill:'backwards',easing:'cubic-bezier(.23,.68,.22,1)'
    });
    motion(art.querySelector('.coast'),[{translate:'0 12px',opacity:0},{translate:'0 0'}],890);
    art.querySelectorAll('.bract').forEach((el,i)=>motion(el,[
      {transform:'rotate(-34deg) scale(.05,.13)',opacity:0},
      {transform:'rotate(-16deg) scale(.46,.85)',opacity:1,offset:.32},
      {transform:'rotate(2deg) scale(1.04,1.025)',offset:.76},
      {transform:'none'}
    ],870,100+i*145));
    motion(art.querySelector('.inlay'),[
      {scale:'.38',opacity:0},{scale:'1.12',opacity:1,offset:.65},{scale:'1'}
    ],540,730);
    motion(phrase,[{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],480,740);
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
  window.V3Finale={summary,markup,bloom,report};
})();
