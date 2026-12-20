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
  byId('summary').textContent=t('三片花瓣，一枚红桃。','Three petals, one heart.');
  byId('wild-title').textContent=t('花牌变化','How the wild changes');
  byId('print-title').textContent=t('深圳五十二景','52 views of Shenzhen');
  const deck=V3.query.get('from')==='table'?V3.tableLink('deck.html'):'deck.html';
  byId('print').innerHTML=['spade','heart','club','diamond'].map((suit,i)=>{
    const id=12+13*i,place=SZLandmarks[id];
    const href=deck+(deck.includes('?')?'&':'?')+'card='+suit+'-A';
    return `<a href="${href}" title="${t(place.zh,place.en)}" aria-label="${t('查看','Open')} ${t(place.zh,place.en)}">${card(id)}</a>`;
  }).join('');
  // On file: the SVG already exists on disk. Chrome opens local SVGs as
  // documents, so keep the guide open and label the links as previews.
  const local=location.protocol==='file:';
  byId('assets').innerHTML=[
    [V3.signature('light'),t('浅底组合','On light')],
    [V3.signature('dark'),t('深底组合','On dark')],
    ['petal',t('标志','Mark')],
    ['app-icon',t('应用图标','App icon')]
  ].map(([file,name])=>`<a ${local?'target="_blank" rel="noopener"':'download'} href="${V3.media}${file}.svg"><span><img src="${V3.media}${file}.svg" alt=""></span>${name} <small>SVG ${icon(local?'upRight':'download')}</small></a>`).join('');
  byId('usage').textContent=t('三片苞片代表一手三张牌，花心沿用牌上的红桃轮廓。牌桌顶栏用无底花标搭配当前语言的字标，浏览器标签页单用花标，手机主屏用金底方形图标。小图标用纯金色 #F2CD5D，放大后加一层浅金高光。',
    'Three petals stand for three cards. The center echoes the heart suit. Pair the flower with the wordmark in the header. Use the flower alone in browser tabs and on a gold tile for the app icon. Use solid gold (#F2CD5D) for the heart at small sizes and a soft highlight at larger sizes.');
  byId('usage').textContent+=' '+t('深浅主题下，标志的花瓣都用品牌玫红 #C5416B。','The petals stay rose (#C5416B) in both themes.');
  byId('formats').innerHTML=[
    [V3.media+'mono.svg',t('单色 SVG','Monochrome SVG')],
    [document.querySelector('link[rel=icon]').getAttribute('href'),t('标签页 SVG','Favicon SVG')],
    [V3.media+'apple-touch-icon.png','180 × 180 PNG'],
    [V3.media+'app-icon.png','1024 × 1024 PNG']
  ].map(([file,name])=>`<a class="text-link" ${local?'target="_blank" rel="noopener"':'download'} href="${file}">${name} ${icon(local?'upRight':'download')}</a>`).join('');
  // This straight flush is one of the two opening defenses in the live lesson.
  const demo=byId('wild');
  const flush=GK.evaluate(V3.flushHand,2);
  const stages=[
    [t('原牌','Original'),face(13),t('红桃 2 的浮雕是东门老街。','The two of hearts carries Dongmen Old Street.')],
    [t('花牌','Wild'),face(13),t('这一局打 2。点一下金牌，看看它怎样补成同花顺。','The two of hearts is wild. Tap the gold card to complete a straight flush.')],
    [t('当作','Plays as'),face(flush.wild.as),t('配上方块 J、Q，花牌就当方块 K。再点一次，回到红桃 2。','With the jack and queen of diamonds, the wild plays as the king of diamonds. Tap to restore the two of hearts.')]
  ];
  demo.innerHTML='<button class="demo-card">'+card(13,{level:2,move:flush,convertible:true})+'</button><div role="group" aria-label="'+t('花牌变化','Wild card states')+'">'+stages.map(([name,index],i)=>
    '<button data-stage="'+i+'">'+name+index+'</button>').join('')+'</div>';
  const sample=demo.querySelector('.pc');
  const stageNote=byId('print-note');
  stageNote.setAttribute('role','status');
  let stage=1;
  function showStage(i){
    stage=i;
    V3.setDeclaration(sample,i===2);
    if(i!==2)V3.setGold(sample,i!==0);
    demo.querySelectorAll('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stage===i)));
    const action=i===1?t('，点按变为方块 K',' · Show the king of diamonds'):t('，点按恢复红桃 2 花牌',' · Restore the wild two of hearts');
    demo.querySelector('.demo-card').setAttribute('aria-label',sample.getAttribute('aria-label')+action);
    stageNote.textContent=stages[i][2];
  }
  showStage(1);
  demo.onclick=e=>{
    const control=e.target.closest('button');
    if(control)showStage(control.hasAttribute('data-stage')?+control.dataset.stage:stage===1?2:1);
  };
  byId('paper').innerHTML=t('每张牌画一处深圳风景，52 幅浮雕共用一条地平线。点按上方任意一张 A，放大看细节。','The 52 reliefs share a single horizon. Tap any ace above to explore its landmark.')+` <a href="${deck}">${t('牌面图鉴','Deck')} ${icon('next')}</a>`;
  byId('atlas').innerHTML=t('图鉴 PDF','Atlas PDF')+icon('upRight');
  byId('lesson').innerHTML=t('试打这手','Try this hand')+icon('next');
  byId('corners').textContent=t('手牌显示原牌，桌面显示这手用到的点数和花色。金底和三角梅始终保留。五炸只补点数。点下方的三炸、四炸或五炸，可以重看落牌效果。','The wild card keeps its gold face and flower. Its rank and suit change when played. In five of a kind, it takes only a rank. Choose a hand below to replay the bloom.');
  byId('index').setAttribute('aria-label',t('本页目录','On this page'));
  sections.forEach(([id,label,heading])=>{
    if(id==='details')byId('index').insertAdjacentHTML('beforeend',`<a class="text-link" href="#ds-wild">${t('花牌','Wild')}</a>`);
    byId('index').insertAdjacentHTML('beforeend',`<a class="text-link" href="#${id}">${label}</a>`);
    byId(id).textContent=heading;
  });

  const picker=byId('theme');
  picker.setAttribute('aria-label',t('主题','Theme'));
  picker.innerHTML=V3.themes
    .map(([value,name])=>`<option value="${value}">${name}</option>`).join('');
  picker.insertAdjacentHTML('afterend',icon('chevron'));
  const palette=[
    ['primary',t('三角梅','Flower')],['gold-base',t('金牌','Gold card')],['rival',t('对手','Rival')],
    ['green',t('留牌','Reserved')],['face',t('牌面','Card face')],['spade',t('黑色花色','Black suit')],
    ['bg',t('页面','Page')],['panel',t('面板','Panel')],['mat',t('牌桌','Table')],
    ['ink',t('正文','Text')],['accent',t('红字','Rose text')],['leaf',t('胜出','Winner')]
  ];
  byId('proof').innerHTML=t('样张 · 63 × 88 mm','Proof · 63 × 88 mm')+icon('upRight');
  byId('story').textContent=t('玫红代表你，金色代表对手，绿色标记留牌。切换外观时，纸色和花色保持不变。','Rose marks your side, gold your rival and green your reserved cards. Paper and suits stay the same in both themes.');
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

  const view={hand:[13,12,25,38,51,11,10,17],table:[],role:'attack',flowerLevel:2};
  let selected=new Set(V3.coverHand);
  const hand=byId('hand');
  hand.setAttribute('aria-label',t('示例手牌，红桃 2 是花牌','Sample hand. The two of hearts is wild.'));
  hand.innerHTML=view.hand.map(id=>`<button data-card="${id}" aria-label="${GK.label(id)}${id===13?t(' 花牌',' wild'):''}">${card(id,{level:2})}</button>`).join('');
  const buttons=[...hand.querySelectorAll('button')];
  byId('settings-title').textContent=t('牌桌控件','Table controls');
  byId('settings-note').innerHTML=t('更改后自动保存，实战中同步生效。','These settings are saved for your games.')+` <a href="#cards">${t('查看手牌排序','Check hand order')} ${icon('next')}</a>`;
  byId('fields').innerHTML=V3.tableControls(['sort','speed','auto']);
  function arrange(){
    V3.sorted(view.hand,view.flowerLevel).forEach(id=>hand.append(buttons.find(b=>+b.dataset.card===id)));
  }
  arrange();
  window.addEventListener('pageshow',arrange);
  window.addEventListener('storage',e=>{if(!e.key||e.key==='sz3.sort')arrange()});
  document.addEventListener('change',e=>{if(e.target.dataset.pref==='sort')arrange()});
  const sizes=[['S',54,11,6.5],['M',84,15,8],['L',104,19,9.4]];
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
    button.setAttribute('aria-label',t(['小号牌面','中号牌面','大号牌面'][i],['Small cards','Medium cards','Large cards'][i]));
    button.onclick=()=>resize(i);
    byId('size').append(button);
  });
  resize(1);
  const samples=[
    ['aces',t('三炸','Three of a kind')],['reserve',t('四炸','Four of a kind')],['power',t('五炸','Five of a kind')],
    ['deal',icon('cards')+t('演示发牌','Replay deal')],['clear',icon('undo')+t('清空','Clear')]
  ];
  const examples={aces:V3.coverHand,reserve:[12,25,38,51],power:[13,12,25,38,51]};
  byId('controls').innerHTML=samples.map(([key,label])=>`<button class="btn" data-example="${key}">${label}</button>`).join('');
  const result=byId('eval');
  function evaluate(){
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(selected.has(Number(b.dataset.card)))));
    for(const [key,ids] of Object.entries(examples)){
      const active=selected.size===ids.length&&ids.every(id=>selected.has(id));
      const button=byId('controls').querySelector('[data-example='+key+']');
      button.setAttribute('aria-pressed',String(active));
      button.classList.toggle('primary',active);
    }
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
    const alias=wildAs(value);
    result.innerHTML=`<strong>${kind(value.kind)} · ${value.score} ${t('分',value.score===1?'pt':'pts')}</strong>${alias?'<span class="wild-change">'+alias+'</span>':''}
      ${remaining?`<span class="remainder">${t('余牌最强','Best remaining hand')} · <span>${remaining.cards.map(face).join(' ')}</span> ${kind(remaining.eval.kind)}</span>`:''}`;
    return value;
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
  const dealt=new Map();
  function deal(){
    if(V3Appearance.motion.matches)return;
    [...hand.children].forEach((b,i)=>{
      dealt.get(b)?.cancel();
      const animation=V3Appearance.animate(b,[{opacity:0,transform:'translate(-42%, -16%) rotate(-7deg)'},{opacity:1,transform:'none'}],
        {duration:310,delay:i*45,easing:'cubic-bezier(.2,.78,.24,1)',fill:'backwards'});
      dealt.set(b,animation);
      animation.onfinish=()=>{if(dealt.get(b)===animation)dealt.delete(b)};
    });
  }
  V3Appearance.motion.addEventListener('change',()=>{
    for(const animation of dealt.values())animation.cancel();
    dealt.clear();
  });
  byId('controls').addEventListener('click',e=>{
    const action=e.target.closest('[data-example]')?.dataset.example;
    if(!action)return;
    if(action==='deal'){
      TableMotion.clearBlooms();
      deal();sound('deal');return;
    }
    selected=new Set(examples[action]||[]);
    const value=evaluate();
    if(value)TableMotion.preview(hand.closest('.spec-board'),hand,value.kind);
    else TableMotion.clearBlooms();
    sound(action==='clear'?'undo':'play');
  });
  evaluate();

  byId('type').innerHTML=`<div><img class="wordmark sample-title" src="${V3.shared}assets/wordmark-${t('zh','en')}.svg" alt="${V3.brandName}"><small>${t('思源黑体 Bold','Archivo · Wordmark')}</small></div>
    <div><span class="sample-rank">2 3 4 5 6 7 8 9 10 J Q K A</span><small>${t('Archivo','Archivo · Card ranks')}</small></div>
    <div><span>${t('一副牌，两个人。','One deck, two players.')}</span><small>${t('System UI','System UI · Body text')}</small></div>`;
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
  window.addEventListener('storage',syncAudio);
})();
