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
  const motion=V3Appearance.motion;
  const query=V3.query;
  let rank=ranks.find(r=>rankName(r)===query.get('rank'))||14;
  let all=query.get('view')==='all',reverse=query.get('side')==='back';
  let level=all?null:ranks.find(r=>rankName(r)===query.get('wild'))||null;
  let suit=0,largeRank=rank,largeBack=false,zoomed=false;
  const finder=$('finder'),input=$('place-input'),results=$('place-list');
  const places=suits.flatMap((_,s)=>ranks.map(r=>({
    s,r,key:['spade','heart','club','diamond'][s]+'-'+rankName(r),art:SZLandmarks[idFor(s,r)]
  })));
  const getCard=key=>places.find(p=>p.key.toLowerCase()===key?.toLowerCase());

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
    for(const btn of container.children){
      const selected=+btn.dataset[key]===value;
      btn.setAttribute('aria-pressed',String(selected));
      btn.tabIndex=selected?0:-1;
    }
  }
  // Tab crosses a group in one step. Arrows choose its next rank or suit.
  for(const group of [$('rank-list'),$('detail-ranks'),$('suit-list')]){
    group.addEventListener('keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey||(viewer.open&&zoomed))return;
      const buttons=Array.from(group.children),i=buttons.indexOf(e.target);
      const shift={ArrowRight:1,ArrowLeft:-1,Home:-i,End:buttons.length-1-i}[e.key];
      if(i<0||shift===undefined)return;
      e.preventDefault();
      e.stopPropagation();
      const next=buttons[(i+shift+buttons.length)%buttons.length];
      next.click();
      next.focus();
    });
  }
  function updateQuery(push=false){
    if(city.open)return;
    const url=new URL(location.href);
    url.searchParams.delete('map');
    for(const [k,v] of [['rank',rank===14?'':rankName(rank)],['wild',level?rankName(level):''],['view',all?'all':''],['side',reverse?'back':'']]){
      if(v)url.searchParams.set(k,v);
      else url.searchParams.delete(k);
    }
    if(getCard(url.hash.slice(1)))url.hash='';
    if(viewer.open){
      url.searchParams.set('card',places[13*suit+ranks.indexOf(largeRank)].key);
      if(largeBack)url.searchParams.set('flip','back');
      else url.searchParams.delete('flip');
    }else{
      url.searchParams.delete('card');
      url.searchParams.delete('flip');
    }
    if(push)history.pushState({deckViewer:true,fromMap:new URL(location.href).searchParams.get('map')},'',url.href);
    else if(url.href!==location.href)history.replaceState(history.state,'',url.href);
  }
  const introduction=art=>window.SZCityNotes?.[art.zh]?.[V3.lang]||t(art.note,art.detail);
  function subject(s,r,isBack){
    const art=SZLandmarks[idFor(s,r)];
    const name=t(art.zh,art.en),where=t(art.area,art.district);
    if(isBack)return [t('牌背','Card back'),t('金底三角梅','Bougainvillea on gold'),t('三片花瓣围着一枚金色的心。','Three petals surround a golden heart.')];
    if(s===1&&r===level)return [t('花牌','Wild card'),name,t('打 '+rankName(r)+' 时，这张红桃可以代替任意一张牌。点「看原牌」回到'+name+'。','At level '+rankName(r)+', this heart is wild. Choose Original to see '+name+'.')];
    return [name,where,introduction(art)];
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
  let pendingQuery=false;
  function detailText(){
    const [name,,note]=subject(suit,largeRank,largeBack);
    document.title=name+' · '+title+' · '+V3.brandName;
    const id=idFor(suit,largeRank),art=SZLandmarks[id];
    const district=t(art.area.endsWith('区')?art.area:art.area+'区',art.district);
    $('detail-index').textContent=String(cardNumber()+1).padStart(2,'0')+' / 52　'+(largeBack?title:suits[suit][1]+' · '+district);
    $('detail-title').innerHTML=face(id)+' '+name;
    $('detail-note').textContent=note;
    city.showPhoto($('detail-photo'),largeBack?null:id);
    detail.setAttribute('aria-label',zoomed?t('拖动查看，点按还原','Drag to inspect. Tap to zoom out.'):largeBack?showFace:showBack);
    detail.classList.toggle('reverse',largeBack);
    $('turn-one').innerHTML=icon('flip')+(largeBack?showFace:showBack);
    $('wild-one').hidden=suit!==1;
    $('wild-one').setAttribute('aria-pressed',String(level===largeRank));
    $('wild-one').innerHTML='<img src="petal.svg" alt="">'+(level===largeRank?t('看原牌','Original'):t('作花牌','Wild heart'));
    for(const button of [$('turn-one'),$('zoom'),$('wild-one')]){
      button.title=button.textContent;
      button.setAttribute('aria-label',button.textContent);
    }
    pressed($('suit-list'),'suit',suit);
    pressed($('detail-ranks'),'rank',largeRank);
    if(viewer.open&&!pendingQuery){
      pendingQuery=true;
      queueMicrotask(()=>{
        pendingQuery=false;
        if(viewer.open)updateQuery();
      });
    }
  }
  function setZoom(value){
    zoomed=value;
    detail.classList.toggle('zoomed',zoomed);
    pan(.5,largeBack ? .5 : .72);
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
  // All 52 locations share one viewer history entry. A new location updates
  // that entry so Back always returns to the deck in one step.
  function openCard(s,r,back=false,push=true){
    suit=s;
    largeRank=r;
    largeBack=back;
    display();
    if(!viewer.open)viewer.showModal();
    updateQuery(push);
    if(push)sound('tap');
  }
  function restoreCard(url){
    const place=getCard(url.hash.slice(1))||getCard(url.searchParams.get('card'));
    if(!place)return false;
    level=ranks.find(r=>rankName(r)===url.searchParams.get('wild'))||null;
    openCard(place.s,place.r,url.searchParams.get('flip')==='back',false);
    return true;
  }
  gallery.onclick=e=>{
    const btn=e.target.closest('.exhibit');
    if(btn)openCard(+btn.dataset.suit,+btn.dataset.value,reverse);
  };
  $('prev').onclick=()=>move(-1);
  $('next').onclick=()=>move(1);
  viewer.addEventListener('close',()=>{
    if(!viewer.open)city.showPhoto($('detail-photo'),null);
  });
  function leave(){
    if(history.state?.deckViewer)history.back();
    else closeCard();
  }
  $('exit').onclick=leave;
  viewer.addEventListener('cancel',e=>{e.preventDefault();leave()});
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
  function closeCard(){
    if(!viewer.open)return;
    viewer.close();
    document.title=title+' · '+V3.brandName;
    rank=largeRank;
    if(all||level!==rank)level=null;
    renderGallery();
    const current=gallery.querySelector('[data-suit="'+suit+'"][data-value="'+rank+'"]');
    current.focus({preventScroll:true});
    // Restore the actual place reached by swiping, even after a jump to a
    // different suit far below the original row.
    requestAnimationFrame(()=>{
      if(viewer.open||!current.isConnected)return;
      const {top,bottom}=current.querySelector('.dk-plate').getBoundingClientRect();
      if(top<0||bottom>innerHeight)current.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  }
  viewer.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'&&zoomed){e.preventDefault();setZoom(false);detailText();return}
    if(zoomed&&e.key.startsWith('Arrow')){
      e.preventDefault();
      const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
      const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
      pan(zx+dx*.15,zy+dy*.15);
      return;
    }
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
  let start=null,dragged=false,zx=.5,zy=.5;
  function pan(x,y){
    zx=clamp(x);
    zy=clamp(y);
    detail.style.setProperty('--zx',100*zx+'%');
    detail.style.setProperty('--zy',100*zy+'%');
  }
  detail.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    start={x:e.clientX,y:e.clientY,zx,zy};
    dragged=false;
    detail.setPointerCapture(e.pointerId);
  });
  detail.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>9)dragged=true;
    if(zoomed){
      if(!start)return;
      const rect=detail.getBoundingClientRect();
      pan(start.zx+(start.x-e.clientX)/(rect.width*1.4),start.zy+(start.y-e.clientY)/(rect.height*1.4));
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
  // The jump list searches the localized names as well as both original names. It
  // does not filter or reorder the 52 cards behind the viewer.
  const findLabel=t('查找地点','Find a place');
  const lens='<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>';
  $('find-place').innerHTML=lens+'<span>'+findLabel+'</span>';
  $('find-place').setAttribute('aria-label',findLabel);
  finder.setAttribute('aria-label',findLabel);
  input.insertAdjacentHTML('beforebegin',lens);
  input.setAttribute('aria-label',findLabel);
  input.placeholder=t('搜地名、区名或牌点','Place, district or card');
  results.setAttribute('aria-label',findLabel);
  $('find-close').textContent=t('取消','Cancel');
  $('find-close').setAttribute('aria-label',t('关闭查找','Close search'));
  $('no-place').textContent=t('没有匹配的牌，试试其他地名或牌点。','No matches. Try another place or card.');
  const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[\s’'·.,-]/g,'');
  // Visitors often know the district nickname, company or attraction rather
  // than the name on the building. Keep the short printed captions intact.
  const aliases={
    '比亚迪六角大楼':['比亚迪全球总部','比亚迪总部','产业','制造业','BYD Headquarters'],
    '腾讯企鹅岛':['腾讯总部','腾讯大铲湾','腾讯腾云中心','云海大厦','产业','Tencent Cloudrise','Tengyun Center','飞碟','MAD'],
    '深圳人才公园':['孔雀亭','Peacock Pavilion'],
    '大疆天空之城':['大疆总部','大疆创新','无人机','产业','DJI Headquarters'],
    '华强北·赛格广场':['华强北步行街','赛格电子市场','产业','Huaqiang North'],
    '深圳证券交易所':['深交所','SZSE'],
    '地王大厦':['信兴广场','Diwang'],
    '欢乐港湾·湾区之光':['摩天轮','Ferris wheel'],
    '深圳市当代艺术与城市规划馆':['两馆','MOCAPE'],
    '深圳文化新两馆':['龙华两馆','深圳图书馆北馆','深圳美术馆新馆','Shenzhen Library North','Shenzhen Art Museum'],
    '锦绣中华民俗村':['锦绣中华民俗文化村','中国民俗文化村','侗寨鼓楼'],
    '深圳博物馆同心路馆':['深博','深圳博物馆老馆','古代艺术馆','Shenzhen Museum of Ancient Art'],
    '深圳保利剧院':['后海保利剧院','深圳保利劇院','Shenzhen Poly Theatre','Poly Theater'],
    '杨梅坑':['鹿嘴山庄','美人鱼洞','鹿嘴岩洞','鹿嘴山莊','美人魚洞','Luzui','Mermaid Cave'],
    '大芬油画村':['大芬美术馆','Dafen Art Museum'],
    '中英街':['中英街警世钟','Chung Ying Street Bell'],
    '甘坑古镇':['甘坑碉楼','甘坑炮楼','Gankeng Watchtower'],
    '华侨城创意文化园':['深圳墙','Shenzhen Wall'],
    '深圳欢乐谷':['欢乐谷正门','Happy Valley main entrance'],
    '西湾红树林公园':['宝安西湾红树林公园','西湾红树林湿地公园','西湾红树林观海栈桥','Xiwan Mangrove Wetland Park'],
    '西涌沙滩':['西冲沙滩','西涌海滩','Xichong Beach'],
    '深圳湾公园':['灯塔纪念台地','深圳湾公园灯塔','Lighthouse Terrace'],
    '深圳科学技术馆':['深圳科技馆','光明科学城'],
    '深圳市天文台':['深圳天文台','西涌天文台'],
    '华润大厦':['春笋','Spring Bamboo'],
    '深圳湾体育中心':['春茧','Spring Cocoon'],
    '七娘山':['大鹏半岛国家地质公园','大鹏地质公园','Dapeng Geopark']
  };
  function matches({s,r,key,art},q){
    const label=rankName(r),symbol='♠♥♣♦'[s],zh=['黑桃','红桃','梅花','方块'][s];
    const suitKey=key.split('-')[0];
    if(/^(10|[2-9ajqk])$/.test(q))return q===label.toLowerCase();
    return [art.zh,art.en,t(art.zh,art.en),t(art.area,art.district),...(aliases[art.zh]||[]),art.area.endsWith('区')?art.area:art.area+'区',art.district,zh+label,label+zh,suitKey+label,
      suitKey+'s'+label,label+' of '+suitKey+'s',label+symbol,symbol+label].some(v=>normalize(v).includes(q));
  }
  let found=[],cursor=-1;
  function highlight(index){
    if(!found.length)return;
    results.children[cursor]?.setAttribute('aria-selected','false');
    cursor=(index+found.length)%found.length;
    const active=results.children[cursor];
    active.setAttribute('aria-selected','true');
    input.setAttribute('aria-activedescendant',active.id);
    active.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function listPlaces(){
    const q=normalize(input.value);
    found=q?places.filter(p=>matches(p,q)):places;
    // Only look inside descriptions after direct matches, so a neighbouring
    // sight mentioned in the caption never outranks its own card.
    if(!found.length&&q.length>1)found=places.filter(({art})=>normalize(art.note+' '+art.detail+' '+introduction(art)).includes(q));
    results.innerHTML=found.map(({s,r,art},i)=>
      '<div role="option" id="place-'+i+'" aria-selected="false">'+face(idFor(s,r))+
      '<span>'+t(art.zh,art.en)+'</span><small>'+t(art.area,art.district)+'</small></div>').join('');
    $('no-place').hidden=found.length>0;
    $('find-live').textContent=found.length?t(found.length+' 张牌',found.length+' results'):$('no-place').textContent;
    input.removeAttribute('aria-activedescendant');
    results.scrollTop=0;
    highlight(0);
  }
  function findPlace(){
    input.value='';
    finder.showModal();
    listPlaces();
  }
  function choose(index){
    if(!found[index])return;
    const {s,r}=found[index];
    finder.close();
    if(city.open){city.select(idFor(s,r));return}
    level=null;
    reverse=false;
    openCard(s,r);
  }
  $('find-place').onclick=findPlace;
  $('find-close').onclick=()=>finder.close();
  finder.addEventListener('click',e=>{
    if(e.target!==finder)return;
    const box=finder.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)finder.close();
  });
  input.addEventListener('input',listPlaces);
  input.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();
      highlight(cursor+(e.key==='ArrowUp'?-1:1));
    }else if(e.key==='Enter'){
      e.preventDefault();
      choose(cursor);
    }
  });
  results.onclick=e=>{
    const option=e.target.closest('[role=option]');
    if(option)choose(+option.id.slice(6));
  };
  document.addEventListener('keydown',e=>{
    if(e.key!=='/'||e.metaKey||e.altKey||e.ctrlKey||viewer.open||finder.open||$('map-photo-view').open||e.isComposing)return;
    e.preventDefault();
    findPlace();
  });

  // The map gets one history entry. Panning, drilling into a group and
  // changing the pin never trap Back in a long series of map positions.
  const city=SZCityMap({
    places:places.map(p=>({...p,id:idFor(p.s,p.r)})),findPlace,lens,
    onSelect(place,push){
      const url=new URL(location.href);
      url.searchParams.set('map',place?.key||'all');
      url.searchParams.delete('card');
      url.searchParams.delete('flip');
      if(getCard(url.hash.slice(1)))url.hash='';
      if(push)history.pushState({deckMap:true,fromCard:new URL(location.href).searchParams.get('card')},'',url.href);
      else if(url.href!==location.href)history.replaceState(history.state,'',url.href);
    },
    onView({s,r,key}){
      if(history.state?.fromCard===key){history.back();return}
      city.close();
      openCard(s,r);
    },
    onClose(){
      if(history.state?.deckMap)history.back();
      else{city.close();updateQuery()}
    }
  });
  $('open-map').onclick=()=>city.show(null,true);
  $('detail-map').onclick=()=>{
    if(history.state?.fromMap===places[13*suit+ranks.indexOf(largeRank)].key){history.back();return}
    viewer.close();
    city.show(idFor(suit,largeRank),true);
  };
  function restore(url){
    if($('map-photo-view').open)$('map-photo-view').close();
    const pin=url.searchParams.get('map'),place=getCard(pin);
    if(pin==='all'||place){
      if(viewer.open)viewer.close();
      city.show(place?idFor(place.s,place.r):null);
    }else{
      if(city.open)city.close();
      if(!restoreCard(url))closeCard();
    }
  }
  window.addEventListener('popstate',()=>restore(new URL(location.href)));
  const initial=new URL(location.href);
  renderGallery();
  restore(initial);
})();
