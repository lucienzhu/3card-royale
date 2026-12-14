(function () {
  'use strict';
  const {t,card,face,pip,icon,sound}=V3;
  const $=id=>document.getElementById(id);
  const suits=[
    [t('黑桃','Spades'),t('城市轮廓','Skyline')],
    [t('红桃','Hearts'),t('人间烟火','City life')],
    [t('梅花','Clubs'),t('文体场馆','Arts & sport')],
    [t('方块','Diamonds'),t('山海公园','Outdoors')]
  ];
  const ranks=[14,2,3,4,5,6,7,8,9,10,11,12,13];
  const idFor=(s,r)=>s*13+r-2;
  const rankName=r=>GK.rankLabel(r);
  const zoomIcon=minus=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6'+(minus?'':'M10 7v6')+'"/></svg>';
  const gridIcon='<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/></svg>';
  const smallLabel=(s,r)=>t(suits[s][0]+' '+rankName(r),rankName(r)+' of '+suits[s][0].toLowerCase());
  const title=t('牌面图鉴','The deck');
  const showFace=t('查看正面','Show face'),showBack=t('查看背面','Show back');
  const full=t('全副 52 张','All 52 cards'),single=t('按点数看','By rank');
  const rankLabel=t('选择点数','Choose a rank');
  const viewer=$('viewer'),gallery=$('gallery'),detail=$('detail-card');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const query=V3.query;
  let rank=ranks.find(r=>rankName(r)===query.get('rank'))||14;
  let all=query.get('view')==='all',reverse=query.get('side')==='back';
  let level=all?null:ranks.find(r=>rankName(r)===query.get('wild'))||null;
  let suit=0,largeRank=rank,largeBack=false,zoomed=false;

  $('deck-title').textContent=title;
  $('deck-note').textContent=t('52 张牌，52 处深圳风景。','52 cards, 52 places in Shenzhen.');
  $('atlas').innerHTML=t('深圳五十二景 · 图鉴 PDF','52 views of Shenzhen · PDF')+icon('upRight');
  document.title=title+' · '+V3.brandName;
  $('exit').innerHTML=icon('close');
  $('exit').setAttribute('aria-label',t('关闭大图','Close viewer'));
  for(const [key,label] of [['prev',t('上一张','Previous card')],['next',t('下一张','Next card')]]){
    $(key).innerHTML=icon('arrow');
    $(key).setAttribute('aria-label',label);
  }
  for(const group of [$('rank-list'),$('detail-ranks')]){
    group.setAttribute('aria-label',rankLabel);
    group.innerHTML=ranks.map(r=>'<button data-rank="'+r+'">'+rankName(r)+'</button>').join('');
    group.addEventListener('click',e=>{
      const target=e.target.closest('[data-rank]');
      if(!target)return;
      const selected=+target.dataset.rank;
      if(group===$('detail-ranks')){
        if(selected===largeRank&&!largeBack)return;
        selectCard(suit,selected);
      }else{
        if(rank===selected&&!reverse)return;
        if(level===rank)level=selected;
        rank=selected;
        reverse=false;
        renderGallery();
        sound('tap');
      }
    });
  }
  function pressed(container,key,value){
    for(const btn of container.children)btn.setAttribute('aria-pressed',String(+btn.dataset[key]===value));
  }
  function updateQuery(){
    const url=new URL(location.href);
    for(const [k,v] of [['rank',rank===14?'':rankName(rank)],['wild',level?rankName(level):''],['view',all?'all':''],['side',reverse?'back':'']]){
      if(v)url.searchParams.set(k,v);
      else url.searchParams.delete(k);
    }
    if(url.href!==location.href)history.replaceState(null,'',url.href);
  }
  function subject(s,r,isBack){
    const art=SZLandmarks[idFor(s,r)];
    const name=t(art.zh,art.en),where=t(art.area,art.district);
    if(isBack)return [t('牌背','Card back'),t('金底三角梅','Bougainvillea on gold'),t('三片花瓣围着一枚金色的心。','Three petals surround a golden heart.')];
    if(s===1&&r===level)return [t('花牌','Wild card'),name,t('打 '+rankName(r)+' 时，这张红桃可以代替任意一张牌。点「看原牌」回到'+name+'。','At level '+rankName(r)+', this heart is wild. Choose Original to see '+name+'.')];
    return [name,where,t(art.note,art.detail)];
  }
  // The two faces share an axis. Tilt belongs to a separate parent so a flip
  // never changes the point under the pointer.
  function sheet(s,r){
    return '<span class="dk-tilt"><span class="dk-leaf">'+card(idFor(s,r),{level,convertible:s===1})+card(null,{back:true})+'</span></span>';
  }
  function exhibit(s,r){
    return '<button class="exhibit" data-suit="'+s+'" data-value="'+r+'" aria-haspopup="dialog">'+
      '<span class="dk-plate">'+sheet(s,r)+'</span>'+
      '<span class="dk-caption"></span>'+'</button>';
  }
  function labelGallery(){
    for(const btn of gallery.querySelectorAll('.exhibit')){
      const s=+btn.dataset.suit,r=+btn.dataset.value;
      const [name,area]=subject(s,r,reverse);
      btn.setAttribute('aria-label',t('放大查看','View')+' '+smallLabel(s,r)+' · '+name+' · '+area);
      const caption=btn.querySelector('.dk-caption');
      if(all){
        caption.textContent=reverse?smallLabel(s,r):name;
      }else{
        caption.innerHTML='<span class="dk-caption-name"><strong>'+name+'</strong>'+icon('upRight')+'</span><span class="dk-what">'+face(idFor(s,r))+' '+area+'</span>';
      }
    }
    $('deck-live').textContent=(all?full:rankName(rank))+' · '+(reverse?showBack:showFace);
    $('turn-set').innerHTML=icon('flip')+t(reverse?'看正面':'看背面',reverse?'Faces':'Backs');
    $('turn-set').setAttribute('aria-label',reverse?showFace:showBack);
    $('heart').setAttribute('aria-checked',String(level===rank));
    $('heart').innerHTML='<img src="petal.svg" alt="">'+t('红桃作花牌','Wild heart')+'<span class="switch"></span>';
    updateQuery();
  }
  function renderGallery(){
    $('collection').classList.toggle('all',all);
    $('collection').classList.toggle('reverse',reverse);
    $('layout').innerHTML=(all?icon('cards'):gridIcon)+(all?single:full);
    gallery.innerHTML=suits.map(([name,theme],s)=>all?
      '<section class="deck-suit"><h2>'+pip(s)+'<span>'+theme+'</span><small>'+name+'</small></h2>'+ranks.map(r=>exhibit(s,r)).join('')+'</section>':
      exhibit(s,rank)).join('');
    pressed($('rank-list'),'rank',rank);
    labelGallery();
  }
  $('turn-set').onclick=()=>{
    reverse=!reverse;
    $('collection').classList.toggle('reverse',reverse);
    labelGallery();
    sound('swap');
  };
  $('layout').onclick=()=>{
    all=!all;
    level=null;
    reverse=false;
    renderGallery();
    sound('deal');
  };
  $('heart').onclick=()=>{
    level=level===rank?null:rank;
    reverse=false;
    $('collection').classList.remove('reverse');
    V3.setGold(gallery.querySelector('.convertible'),level!==null);
    labelGallery();
    sound('play');
  };

  $('suit-list').setAttribute('aria-label',t('选择花色','Choose a suit'));
  $('suit-list').innerHTML=suits.map(([name],s)=>'<button data-suit="'+s+'" aria-label="'+name+'">'+pip(s)+'</button>').join('');
  $('suit-list').onclick=e=>{
    const target=e.target.closest('[data-suit]');
    if(target)selectCard(+target.dataset.suit,largeRank);
  };
  const cardNumber=()=>all?13*suit+ranks.indexOf(largeRank):4*ranks.indexOf(largeRank)+suit;
  function detailText(){
    const [name,area,note]=subject(suit,largeRank,largeBack);
    $('detail-index').textContent=String(cardNumber()+1).padStart(2,'0')+' / 52　'+(largeBack?title:suits[suit][1]+' · '+area);
    $('detail-title').innerHTML=face(idFor(suit,largeRank))+' '+name;
    $('detail-note').textContent=note;
    detail.setAttribute('aria-label',zoomed?t('拖动查看，点按还原','Drag to inspect. Tap to zoom out.'):largeBack?showFace:showBack);
    detail.classList.toggle('reverse',largeBack);
    $('turn-one').innerHTML=icon('flip')+(largeBack?showFace:showBack);
    $('wild-one').hidden=suit!==1;
    $('wild-one').setAttribute('aria-pressed',String(level===largeRank));
    $('wild-one').innerHTML='<img src="petal.svg" alt="">'+(level===largeRank?t('看原牌','Original'):t('作花牌','Wild heart'));
    pressed($('suit-list'),'suit',suit);
    pressed($('detail-ranks'),'rank',largeRank);
  }
  function setZoom(value){
    zoomed=value;
    detail.classList.toggle('zoomed',zoomed);
    detail.style.setProperty('--zx','50%');
    detail.style.setProperty('--zy','50%');
    $('zoom').innerHTML=zoomIcon(zoomed)+(zoomed?t('还原','Zoom out'):t('放大','Zoom in'));
    $('zoom').setAttribute('aria-pressed',String(zoomed));
  }
  function display(){
    setZoom(false);
    detail.innerHTML=sheet(suit,largeRank);
    detailText();
  }
  function selectCard(s,r){
    suit=s;
    largeRank=r;
    largeBack=false;
    display();
    sound('tap');
  }
  function move(dir){
    const step=(cardNumber()+dir+52)%52;
    if(all)selectCard(Math.floor(step/13),ranks[step%13]);
    else selectCard(step%4,ranks[Math.floor(step/4)]);
  }
  function flip(){
    setZoom(false);
    largeBack=!largeBack;
    detailText();
    sound('swap');
  }
  gallery.onclick=e=>{
    const btn=e.target.closest('.exhibit');
    if(!btn)return;
    suit=+btn.dataset.suit;
    largeRank=+btn.dataset.value;
    largeBack=reverse;
    display();
    viewer.showModal();
    sound('tap');
  };
  $('prev').onclick=()=>move(-1);
  $('next').onclick=()=>move(1);
  $('exit').onclick=()=>viewer.close();
  $('turn-one').onclick=flip;
  $('zoom').onclick=()=>{setZoom(!zoomed);detailText()};
  $('wild-one').onclick=()=>{
    level=level===largeRank?null:largeRank;
    largeBack=false;
    setZoom(false);
    V3.setGold(detail.querySelector('.convertible'),level!==null);
    detailText();
    sound('play');
  };
  viewer.addEventListener('close',()=>{
    const last=document.activeElement?.closest('.exhibit');
    rank=largeRank;
    if(all||level!==rank)level=null;
    renderGallery();
    if(last){
      const selector=all?'[data-value="'+rank+'"]':'';
      gallery.querySelector('[data-suit="'+suit+'"]'+selector)?.focus({preventScroll:true});
    }
  });
  viewer.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'&&zoomed){e.preventDefault();setZoom(false);detailText();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      move(e.key==='ArrowLeft'?-1:1);
    }
  });

  const clamp=n=>Math.max(0,Math.min(1,n));
  function position(e,rect){
    return [clamp((e.clientX-rect.left)/rect.width),clamp((e.clientY-rect.top)/rect.height)];
  }
  function tilt(e,el){
    if(motion.matches||e.pointerType==='touch')return;
    const [x,y]=position(e,el.getBoundingClientRect());
    el.style.setProperty('--rx',(0.5-y)*8+'deg');
    el.style.setProperty('--ry',(x-0.5)*10+'deg');
    el.style.setProperty('--lx',100*(el.closest('.reverse')?1-x:x)+'%');
    el.style.setProperty('--ly',100*y+'%');
    el.classList.add('lit');
  }
  function reset(el){
    el.classList.remove('lit');
    el.style.removeProperty('--rx');
    el.style.removeProperty('--ry');
  }
  gallery.addEventListener('pointermove',e=>{
    const plate=e.target.closest('.dk-plate');
    if(plate&&!all)tilt(e,plate);
  });
  gallery.addEventListener('pointerout',e=>{
    const plate=e.target.closest('.dk-plate');
    if(plate&&!plate.contains(e.relatedTarget))reset(plate);
  });
  let start=null,dragged=false;
  detail.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    start={x:e.clientX,y:e.clientY};
    dragged=false;
    detail.setPointerCapture(e.pointerId);
  });
  detail.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>9)dragged=true;
    if(zoomed){
      const [x,y]=position(e,detail.getBoundingClientRect());
      detail.style.setProperty('--zx',100*x+'%');
      detail.style.setProperty('--zy',100*y+'%');
    }else tilt(e,detail);
  });
  detail.addEventListener('pointerup',e=>{
    if(!e.isPrimary)return;
    if(!zoomed&&start&&Math.abs(e.clientX-start.x)>45&&Math.abs(e.clientX-start.x)>Math.abs(e.clientY-start.y)){
      move(e.clientX<start.x?1:-1);
    }
    start=null;
  });
  detail.addEventListener('pointercancel',()=>{start=null;dragged=true});
  detail.addEventListener('pointerleave',()=>reset(detail));
  detail.onclick=e=>{
    if(e.detail&&dragged){dragged=false;return}
    if(zoomed){setZoom(false);detailText()}
    else flip();
  };
  renderGallery();
})();
