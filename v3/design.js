(function(){
  'use strict';
  const {t,card,icon,kind,wildAs,face,sound,store,themePref}=V3;
  const byId=id=>document.getElementById('ds-'+id);
  const sections=[
    ['identity',t('品牌','Identity'),t('标志与字标','Brand identity')],
    ['palette',t('色彩','Color'),t('主题色彩','Palette')],
    ['cards',t('牌面','Cards'),t('牌面与选牌','Card states')],
    ['details',t('字体与音效','Type & sound'),t('字体与音效','Type & sound')]
  ];
  const title=t('设计系统','Design System');
  document.title=title+' · '+t('深圳花牌','3Card Royale');
  byId('title').textContent=title;
  byId('print').innerHTML=card(12)+card(25)+card(null,{back:true});
  // On file: the SVG already exists on disk. Chrome opens local SVGs as
  // documents, so keep the guide open and label the links as previews.
  const local=location.protocol==='file:';
  byId('assets').innerHTML=[
    ['signature-light',t('浅底组合','On light')],
    ['signature-dark',t('深底组合','On dark')],
    ['petal',t('标志','Mark')],
    ['app-icon',t('应用图标','App icon')]
  ].map(([file,name])=>`<a ${local?'target="_blank" rel="noopener"':'download'} href="${file}.svg"><span><img src="${file}.svg" alt=""></span>${name} <small>SVG ${icon(local?'upRight':'download')}</small></a>`).join('');
  byId('usage').textContent=t('三片苞片，一手三张。花心的红桃取自牌面，每一局的红桃级牌就是花牌。','Three bracts for a hand of three. The heart cut into the centre comes from the cards. At each level, the matching heart is wild.');
  byId('formats').innerHTML=[
    ['mono.svg',t('单色 SVG','Monochrome SVG')],
    ['favicon.svg',t('标签页 SVG','Favicon SVG')],
    ['apple-touch-icon.png','180 × 180 PNG'],
    ['app-icon.png','1024 × 1024 PNG']
  ].map(([file,name])=>`<a class="text-link" ${local?'target="_blank" rel="noopener"':'download'} href="${file}">${name} ${icon(local?'upRight':'download')}</a>`).join('');
  byId('print-note').textContent=t('从左到右依次是牌背、手里的花牌和打出的花牌。首页的两张黑 A 加上红桃 2，正好补成三炸。','From left to right, the back, a wild in hand and the played wild. The two black aces from the home page become a triple with the wild 2 of hearts.');
  byId('paper').innerHTML=`<a class="text-link" href="deck.html">${t('城市版图鉴','City edition')} ${icon('next')}</a><br>${t('图鉴收录四种城市插画。实战牌面以点数和花色为主。','Explore four city illustrations in the collection. In play, the indices take priority.')}`;
  byId('wild').innerHTML=card(null,{back:true})+card(13,{level:2})+card(13,{level:2,move:GK.evaluate([12,38,13],2)});
  byId('corners').textContent=t('看花牌的两个角。左上是你拿到的牌，右下是它在这一手里代替的牌。只有在牌桌上确定用法后，才会出现第二个角标。','Read the flower card from top left to bottom right. The first index shows the card you hold. The second appears at the table to show what it stands for in that play.');
  byId('index').setAttribute('aria-label',t('本页目录','On this page'));
  sections.forEach(([id,label,heading],i)=>{
    byId('index').insertAdjacentHTML('beforeend',`<a href="#${id}">${label}</a>`);
    byId(id).innerHTML=`<small>0${i+1}</small>${heading}`;
  });

  const picker=byId('theme');
  picker.setAttribute('aria-label',t('主题','Theme'));
  picker.innerHTML=[['dark',t('主板','Mainboard')],['light',t('绿牌','Pale green')],['system',t('跟随系统','System')]]
    .map(([value,name])=>`<option value="${value}">${name}</option>`).join('');
  picker.insertAdjacentHTML('afterend',icon('chevron'));
  const palette=[
    ['primary',t('红花','Flower')],['day',t('绿牌','Day')],['night',t('主板','Night')],
    ['gold-base',t('金牌','Gold card')],['rival',t('对手金','Rival')],['green',t('电路板绿','Circuit')],
    ['bg',t('页面','Page')],['panel',t('面板','Panel')],['mat',t('牌桌','Table')],
    ['ink',t('正文','Text')],['accent',t('红字','Red text')],['gold',t('金字','Gold text')]
  ];
  byId('proof').textContent=t('首页与实战牌面样张 · 63 × 88 mm','Cover and playing cards · 63 × 88 mm');
  byId('story').textContent=t('三角梅的三片苞片，恰好是一手牌的张数。红花代表你，金色代表对手。昼夜切换，实战牌背和花牌的金底保持不变。','Three bougainvillea bracts echo a three-card hand. Red marks your side and gold marks your rival. The gold card back and wild card stay the same in both themes.');
  const copyTip=t('点选色块，复制当前主题的色值。','Select a swatch to copy its hex value.');
  let feedback;
  function paint(){
    clearTimeout(feedback);
    picker.value=themePref();
    const style=getComputedStyle(document.documentElement);
    byId('colors').innerHTML=palette.map(([key,name])=>{
      const value=style.getPropertyValue('--'+key).trim().toUpperCase();
      return `<button data-color="${value}" title="--${key}" aria-label="${t('复制','Copy')} ${name} ${value}"><span style="background:var(--${key})"></span>${name}<code>${value}</code></button>`;
    }).join('');
    byId('copy').textContent=copyTip;
  }
  paint();
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  byId('colors').addEventListener('click',async e=>{
    const button=e.target.closest('[data-color]');
    if(!button)return;
    const value=button.dataset.color;
    let copied=false;
    try{await navigator.clipboard.writeText(value);copied=true}
    catch{
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.selectAllChildren(button.querySelector('code'));
    }
    clearTimeout(feedback);
    byId('colors').querySelectorAll('span').forEach(s=>s.replaceChildren());
    if(copied)button.querySelector('span').innerHTML=icon('check');
    byId('copy').textContent=copied?t(`已复制 ${value}`,`Copied ${value}`):t(`已选中 ${value}，请手动复制。`,`${value} selected. Copy it manually.`);
    feedback=setTimeout(()=>{
      button.querySelector('span').replaceChildren();
      byId('copy').textContent=copyTip;
    },2400);
  });

  const view={hand:[13,10,11,12,25,38,51,17],table:[],role:'attack',flowerLevel:2};
  const plans=V3Tactics.suggest(view);
  let selected=new Set([13,10,11]);
  const hand=byId('hand');
  hand.setAttribute('aria-label',t('示例手牌，红桃 2 是花牌','Sample hand. The two of hearts is wild.'));
  hand.innerHTML=view.hand.map(id=>`<button data-card="${id}" aria-label="${GK.label(id)}${id===13?t(' 花牌',' wild'):''}">${card(id,{level:2})}</button>`).join('');
  const buttons=[...hand.querySelectorAll('button')];
  const sizes=[['S',54,8,6.5],['M',84,10.5,8],['L',104,12.7,9.4]];
  byId('size').setAttribute('aria-label',t('牌面大小','Card size'));
  function resize(size){
    const [,width,mobile,desktop]=sizes[size];
    hand.style.setProperty('--sample-width',width+'px');
    hand.style.setProperty('--mobile-width',mobile+'vw');
    hand.style.setProperty('--desktop-width',desktop+'vw');
    [...byId('size').children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===size)));
  }
  sizes.forEach(([label],i)=>{
    const button=document.createElement('button');
    button.textContent=label;
    button.onclick=()=>resize(i);
    byId('size').append(button);
  });
  resize(1);
  const samples=[
    ['power',t('五炸','Five of a kind')],['reserve',t('四炸','Four of a kind')],
    ['deal',icon('cards')+t('演示发牌','Replay deal')],['clear',icon('undo')+t('清空','Clear')]
  ];
  byId('controls').innerHTML=samples.map(([key,label])=>`<button class="btn${key==='power'?' primary':''}" data-example="${key}">${label}</button>`).join('');
  const result=byId('eval');
  function evaluate(){
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(selected.has(Number(b.dataset.card)))));
    byId('controls').querySelector('[data-example=clear]').disabled=selected.size===0;
    const ids=Array.from(selected);
    let value;
    if(ids.length>=3){
      try{value=GK.evaluate(ids,2)}
      catch{result.textContent=t('四张须组成四炸，五张须组成五炸。','Four or five cards must all share one rank, including the wild.');return}
    }
    if(!value){
      result.innerHTML=`<strong>${ids.length} / 3</strong> ${t('点选三张牌，或试试四炸和五炸。','Choose three cards, or try four or five of a kind.')}`;return;
    }
    const remaining=V3Tactics.remaining(view,ids);
    result.innerHTML=`<strong>${kind(value.kind)} · ${value.score} ${t('分','pts')}</strong>${wildAs(value)}
      ${remaining?`<span>${t('余牌最强','Best left')} · ${remaining.cards.map(face).join(' ')} ${kind(remaining.eval.kind)}</span>`:''}`;
  }
  hand.addEventListener('click',e=>{
    const button=e.target.closest('[data-card]');
    if(!button)return;
    const id=Number(button.dataset.card);
    if(selected.has(id)){selected.delete(id);sound('undo')}
    else if(selected.size===5){result.textContent=t('已选满五张，点选已选的牌可撤回。','Five selected. Deselect a card first.');return}
    else{selected.add(id);sound('tap')}
    evaluate();
  });
  function deal(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    buttons.forEach((b,i)=>{
      b.getAnimations?.().forEach(a=>a.cancel());
      b.animate?.([{opacity:0,transform:'translate(-42%, -16%) rotate(-7deg)'},{opacity:1,transform:'none'}],
        {duration:310,delay:i*45,easing:'cubic-bezier(.2,.78,.24,1)',fill:'backwards'});
    });
  }
  byId('controls').addEventListener('click',e=>{
    const action=e.target.closest('[data-example]')?.dataset.example;
    if(!action)return;
    const plan=plans.find(p=>p.style===action);
    selected=new Set(plan?.cards||[]);
    evaluate();
    if(action==='deal')deal();
    sound(action==='deal'?'deal':action==='clear'?'undo':'play');
  });
  evaluate();

  byId('type').innerHTML=`<div><img class="wordmark sample-title" src="../assets/wordmark-zh.svg" alt="深圳花牌"><small>${t('思源黑体 Bold','Source Han Sans Bold')}</small></div>
    <div><span class="sample-rank">2 3 4 5 6 7 8 9 10 J Q K A</span><small>Archivo</small></div>
    <div><span>${t('一副牌，两个人。','One deck, two players.')}</span><small>System UI</small></div>`;
  byId('sound-title').textContent=t('出牌音效','Table sounds');
  const tones=[['tap',t('选牌','Pick')],['swap',t('换牌','Swap')],['win',t('获胜','Win')]];
  byId('samples').innerHTML=tones.map(([key,name])=>`<button class="btn" data-tone="${key}">${icon('play')}${name}</button>`).join('');
  byId('samples').addEventListener('click',e=>{
    const key=e.target.closest('[data-tone]')?.dataset.tone;
    if(key)sound(key);
  });
  function syncAudio(){
    const enabled=store.get('sound',false);
    byId('samples').querySelectorAll('button').forEach(b=>b.disabled=!enabled);
    byId('sound-note').textContent=enabled?t('点按试听，牌桌上也会播放。','Preview the sounds used at the table.'):t('打开右侧音效开关即可试听。','Turn on sound to preview the cues.');
  }
  syncAudio();
  document.addEventListener('click',e=>{if(e.target.closest('[data-sound]'))syncAudio()});
  window.addEventListener('pageshow',syncAudio);
})();
