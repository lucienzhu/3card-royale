// The card gallery owns history and search. The map only loads local shapes
// and place data. A selected landmark may link to an external photo.
window.SZCityMap=function(options){
  'use strict';
  const {places,findPlace,lens,onSelect,onView,onClose}=options;
  const {t,face,card,icon}=V3;
  // On Pages the metadata URL is content-versioned. Reuse that revision so
  // a reassigned face cannot keep showing its previous photograph in WebViews.
  const photoScript=document.querySelector('script[src*="city-photos.js"]');
  const photoVersion=photoScript?new URL(photoScript.src).search:'';
  const $=id=>document.getElementById(id);
  const dialog=$('city-map'),view=$('map-viewport'),base=$('map-base');
  const list=$('map-list'),selection=$('map-selection'),pins=$('map-pins');
  const draw=path=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const folded=draw('M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16');
  const directions=draw('M21 3 3 10.5l7.5 3L13.5 21Z');
  const title=t('深圳五十二景','52 places in Shenzhen');
  const groupTitle=t('这一带的地标','Places in this group');
  const useGoogleMaps=V3.lang==='en';
  const routeLabel=useGoogleMaps?'Google Maps':t('高德地图','Directions in Amap');
  const embedded=/MicroMessenger|QQ\//i.test(navigator.userAgent);
  const hint=t('点数字展开地标','Tap a number to expand');
  const name=p=>t(p.art.zh,p.art.en);
  const area=p=>t(p.art.area,p.art.district);
  for(const id of ['open-map','detail-map'])$(id).innerHTML=folded+t('地图','Map');
  $('map-title').textContent=title;
  $('map-find').innerHTML=lens+'<span>'+t('查找地点','Find a place')+'</span>';
  $('map-find').setAttribute('aria-label',t('查找地点','Find a place'));
  $('map-find').onclick=findPlace;
  $('map-all').textContent=t('全部地标','All places');
  $('map-hint').textContent=hint;
  view.setAttribute('aria-label',title);
  function tool(id,graphic,label,click){
    const button=$(id);
    button.innerHTML=graphic;
    button.title=label;
    button.setAttribute('aria-label',label);
    button.onclick=click;
  }
  tool('map-exit',icon('close'),t('关闭','Close'),onClose);
  dialog.addEventListener('cancel',e=>{e.preventDefault();onClose()});
  tool('map-in',draw('M5 12h14M12 5v14'),t('放大','Zoom in'),()=>zoom(1.7));
  tool('map-out',draw('M5 12h14'),t('缩小','Zoom out'),()=>zoom(1/1.7));
  tool('map-fit',draw('M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0'),t('显示全部地标','Show all places'),reset);
  $('map-all').onclick=reset;

  const project=(lng,lat)=>({x:(lng-113.665)*1000,y:(23.03-lat)*1082});
  const width=1070,height=919.7;
  const points=places.map(p=>{
    const data=SZCityPlaces[p.id];
    return {...p,...project(data.lng,data.lat),data};
  });
  // City-wide captions sit on the same projection as the pins. A pin or
  // control always takes priority over a caption, especially on phones.
  const labels=[
    [113.79,22.478,'珠江口','Pearl River Estuary'],[114.38,22.493,'大鹏湾','Mirs Bay'],
    [114.655,22.624,'大亚湾','Daya Bay'],[114.112,22.376,'香港','Hong Kong'],
    [114.051,22.581,'福田','Futian'],[113.936,22.588,'南山','Nanshan'],
    [114.134,22.577,'罗湖','Luohu'],[113.863,22.674,'宝安','Bao’an'],
    [114.034,22.685,'龙华','Longhua'],[114.239,22.735,'龙岗','Longgang'],
    [114.25,22.622,'盐田','Yantian'],[114.408,22.689,'坪山','Pingshan'],
    [114.47,22.564,'大鹏','Dapeng'],[113.902,22.77,'光明','Guangming'],
    [113.975,22.491,'深圳湾','Shenzhen Bay']
  ].map(([lng,lat,zh,en],i)=>({...project(lng,lat),text:t(zh,en),sea:i<3||i===14}));
  let w,h,scale,minScale,cx,cy,active=null,subset=null;
  const maxScale=52;
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
  const screen=p=>({x:(p.x-cx)*scale+w/2,y:(p.y-cy)*scale+h/2});
  function fit(items){
    const xs=items.map(p=>p.x),ys=items.map(p=>p.y);
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    scale=clamp(Math.min((w-68)/(right-left),(h-105)/(bottom-top)),minScale,maxScale);
    cx=(left+right)/2;
    cy=(top+bottom)/2-17/scale;
    render();
  }
  // Merge closest pairs in screen space. The resulting groups partition all
  // 52 records, and can always be opened as a list, even at maximum zoom.
  let groups=[],lastScale,lastActive;
  function groupPins(){
    groups=points.map(p=>({x:p.x,y:p.y,items:[p]}));
    while(true){
      let a,b,nearest=42;
      for(let i=0;i<groups.length;i++)for(let j=0;j<i;j++){
        const gap=distance(groups[i],groups[j])*scale;
        if(gap<nearest){a=i;b=j;nearest=gap}
      }
      if(a===undefined)break;
      const first=groups[a],other=groups[b];
      const items=first.items.concat(other.items);
      // Keep a selected pin at its real coordinate, even inside a group.
      const mean=k=>items.includes(active)?active[k]:(first[k]*first.items.length+other[k]*other.items.length)/items.length;
      groups[b]={x:mean('x'),y:mean('y'),items};
      groups.splice(a,1);
    }
    const buttons=groups.map(g=>{
      const btn=document.createElement('button'),single=g.items.length===1;
      const picked=g.items.includes(active),pin=picked?active:single?g.items[0]:null;
      btn.type='button';
      btn.className=pin?'pin-card':'pin-group';
      btn.innerHTML=pin?face(pin.id):String(g.items.length);
      const text=pin?name(pin):groupTitle+' · '+g.items.length;
      btn.title=text;
      if(picked&&!single)btn.innerHTML+='<small>+'+(g.items.length-1)+'</small>';
      btn.setAttribute('aria-label',picked&&!single?text+' · '+groupTitle+' · '+g.items.length:text);
      if(picked)btn.setAttribute('aria-current','true');
      btn.onclick=()=>single?select(g.items[0].id):browse(g.items);
      g.button=btn;
      return btn;
    });
    pins.replaceChildren(...buttons);
    lastScale=scale;lastActive=active;
  }
  function render(){
    cx=clamp(cx,w/(2*scale),width-w/(2*scale));
    cy=clamp(cy,h/(2*scale),height-h/(2*scale));
    base.setAttribute('viewBox',[cx-w/(2*scale),cy-h/(2*scale),w/scale,h/scale].join(' '));
    if(lastScale!==scale||lastActive!==active)groupPins();
    const busy=[];
    for(const g of groups){
      const {x,y}=screen(g),b=g.button;
      b.hidden=x<16||y<19||x>w-16||y>h-19||(x>w-160&&y<77)||(x<180&&y>h-38);
      b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
      if(!b.hidden)busy.push({x,y,r:23});
    }
    for(const label of labels){
      const pos=screen(label),r=label.radius;
      const offsets=label.sea?[[0,0]]:[[0,0],[0,-20],[0,20],[-22,0],[22,0]];
      const spot=offsets.find(([dx,dy])=>{
        const x=pos.x+dx,y=pos.y+dy;
        return x>r&&x<w-r&&y>14&&y<h-22&&(x<w-r-145||y>69)&&
          !busy.some(p=>Math.abs(x-p.x)<r+p.r&&Math.abs(y-p.y)<p.r+10);
      });
      label.node.hidden=!spot;
      if(!label.node.hidden){
        const x=pos.x+spot[0],y=pos.y+spot[1];
        label.node.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
        busy.push({x,y,r});
      }
    }
    $('map-in').disabled=scale>=maxScale;
    $('map-out').disabled=scale<=minScale;
  }
  function resize(){
    if(!dialog.open||!view.clientWidth)return;
    if(w===view.clientWidth&&h===view.clientHeight)return;
    w=view.clientWidth;h=view.clientHeight;
    minScale=Math.max(w/width,h/height);
    if(active)center(active);
    else fit(subset||points);
  }
  function center(p){
    cx=p.x;cy=p.y;
    // Retain context (coast, major roads and nearby districts) even where
    // several landmarks share one block. The +N badge opens that block.
    scale=clamp(scale||0,minScale*4,minScale*7);
    render();
  }
  function zoom(factor,x=w/2,y=h/2){
    const before=scale;
    scale=clamp(scale*factor,minScale,maxScale);
    cx+=(x-w/2)*(1/before-1/scale);
    cy+=(y-h/2)*(1/before-1/scale);
    render();
  }
  const touches=new Map();
  let dragged=false;
  function gesture(){
    const [a,b]=touches.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:distance(a,b)}:{...a,span:0};
  }
  function local(e){
    const box=view.getBoundingClientRect();
    return {x:e.clientX-box.left,y:e.clientY-box.top};
  }
  view.onpointerdown=e=>{
    if(e.button!==0)return;
    if(!touches.size)dragged=false;
    touches.set(e.pointerId,local(e));
    if(touches.size>1){
      dragged=true;
      for(const id of touches.keys())view.setPointerCapture(id);
    }else if(!e.target.closest('button'))view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(!touches.has(e.pointerId))return;
    const before=gesture(),p=local(e);
    if(!dragged&&touches.size===1&&distance(touches.get(e.pointerId),p)<5)return;
    dragged=true;
    if(!view.hasPointerCapture(e.pointerId))view.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,p);
    const after=gesture();
    cx-=(after.x-before.x)/scale;cy-=(after.y-before.y)/scale;
    zoom(before.span?after.span/before.span:1,after.x,after.y);
  };
  view.onpointerup=view.onpointercancel=e=>touches.delete(e.pointerId);
  view.addEventListener('click',e=>{if(dragged&&e.detail)e.stopPropagation()},true);
  view.addEventListener('wheel',e=>{
    e.preventDefault();
    const p=local(e);
    zoom(Math.exp(-clamp(e.deltaY,-200,200)*.003),p.x,p.y);
  },{passive:false});
  view.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1/1.7:1.7);
    else if(e.key.startsWith('Arrow')){
      cx+=60/scale*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
      cy+=60/scale*((e.key==='ArrowDown')-(e.key==='ArrowUp'));
      render();
    }else return;
    e.preventDefault();
  };

  function route({to,zh}){
    // Both links use the visitor entrance, not the landmark's display pin.
    if(useGoogleMaps){
      const [lng,lat]=to;
      return 'https://www.google.com/maps/dir/?api=1&destination='+lat+'%2C'+lng+'&hl=en';
    }
    const native=/Android|iPhone|iPad/i.test(navigator.userAgent)&&!embedded;
    return 'https://uri.amap.com/navigation?to='+to.join(',')+','+encodeURIComponent(zh)+
      '&mode=car&src=3CardRoyale&callnative='+Number(native);
  }
  const photoView=$('map-photo-view');
  tool('map-photo-exit',icon('close'),t('关闭','Close'),()=>photoView.close());
  photoView.onclick=e=>{
    if(e.target!==photoView)return;
    const r=photoView.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)photoView.close();
  };
  function photoLink(url,text){
    const a=document.createElement('a');
    a.href=url;
    a.target='_blank';
    a.rel='noopener noreferrer';
    a.textContent=text;
    return a;
  }
  // The card and map show the very same frame, credit and full-size viewer.
  // Only create an image when a place is selected, never for the 52-card grid.
  function addPhoto(place,container){
    const data=window.SZCityPhotos?.[place.id];
    if(!data)return;
    const figure=document.createElement('figure');
    figure.className='map-photo';
    const label=data.caption?t(...data.caption):name(place);
    container.append(figure);
    function fallback(url,label){
      const link=photoLink(url,label);
      link.className='text-link';
      link.insertAdjacentHTML('beforeend',icon('upRight'));
      figure.replaceChildren(link);
    }
    const source=data.source||(data.unsplash?'https://unsplash.com/photos/'+data.unsplash:
      'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(data.title.replaceAll(' ','_')));
    const caption=document.createElement('figcaption');
    const credit=photoLink(source,data.author);
    caption.append(credit);
    if(data.source){
      credit.title=data.title;
      if(data.license)caption.append(' · ',t('仅限编辑用途',data.license));
    }else{
      const [,type,version]=data.license.split(' ');
      const license=data.unsplash?'https://unsplash.com/license':
        data.license==='Public domain'?'https://creativecommons.org/publicdomain/mark/1.0/':
        'https://creativecommons.org/'+(type?'licenses/'+type.toLowerCase()+'/'+version+'/':'publicdomain/zero/1.0/');
      credit.title=data.title+' · '+(data.unsplash?'Unsplash':'Wikimedia Commons');
      caption.append(' · ',photoLink(license,data.license));
    }
    // Name the precise viewpoint when it differs from the card (e.g. the
    // Geopark Museum at the foot of Mount Qiniang).
    if(data.caption){
      const scene=document.createElement('span');
      scene.textContent=label;
      caption.prepend(scene);
    }
    const button=document.createElement('button');
    if(data.position)button.style.setProperty('--photo-position',data.position);
    if(data.zoom)button.style.setProperty('--photo-zoom',data.zoom);
    if(data.origin)button.style.setProperty('--photo-origin',data.origin);
    button.setAttribute('aria-label',t('放大实景照片','Enlarge photo')+' · '+label);
    button.setAttribute('aria-haspopup','dialog');
    const img=new Image();
    button.disabled=true;
    img.onload=()=>{button.disabled=false};
    img.alt=label;
    img.referrerPolicy='no-referrer';
    img.onerror=()=>{
      if(!figure.isConnected)return;
      // Never silently swap the reviewed vista for a different camera angle.
      if(data.alternate&&img.src!==data.alternate){
        img.src=data.alternate;
        return;
      }
      fallback(source,t('前往来源网站查看实景','View photo at source'));
    };
    img.src=data.src||V3.media+'photos/'+place.key+'.jpg'+photoVersion;
    button.append(img);
    button.insertAdjacentHTML('beforeend',draw('M4 10V4h6m4 0h6v6m0 4v6h-6M4 14v6h6'));
    button.onclick=()=>{
      $('map-photo-title').textContent=label;
      photoView.querySelector('figure').replaceChildren(img.cloneNode(),caption.cloneNode(true));
      photoView.showModal();
    };
    // The photographer’s aerial footage stays on its original platforms.
    if(data.aerial){
      const aerial=document.createElement('div');
      aerial.className='map-aerial';
      aerial.textContent=t('航拍视频','Aerial video');
      for(const [site,url] of Object.entries(data.aerial)){
        const link=photoLink(url,site==='Bilibili'?t('哔哩哔哩',site):site);
        link.className='text-link';
        link.insertAdjacentHTML('beforeend',icon('upRight'));
        aerial.append(link);
      }
      caption.append(aerial);
    }
    figure.append(button,caption);
  }
  function panel(){
    selection.replaceChildren();
    let items=subset||points;
    if(active){
      const p=active,d=p.data;
      items=points.filter(q=>q!==p).sort((a,b)=>distance(p,a)-distance(p,b)).slice(0,5);
      selection.innerHTML='<div class="map-place"><button class="map-print">'+card(p.id)+'</button>'+
        '<div><small>'+area(p)+'</small><h3 tabindex="-1">'+name(p)+'</h3>'+
        '<p>'+(d.approach?t(...d.approach):t('导航至','Destination')+' · '+t(d.zh,d.en))+'</p></div></div>'+
        '<div class="map-actions"><button class="btn">'+t('查看牌面','View card')+'</button>'+
        '<a class="btn primary" target="_blank" rel="noopener noreferrer">'+directions+routeLabel+'</a></div>';
      selection.querySelector('.map-print').setAttribute('aria-label',t('查看牌面','View card')+' · '+name(p));
      for(const button of selection.querySelectorAll('button'))button.onclick=()=>onView(p);
      const link=selection.querySelector('a');
      link.href=route(d);
      link.setAttribute('aria-label',useGoogleMaps?'Get directions in Google Maps':t('高德地图导航','Directions in Amap'));
      if(embedded)link.target='_self';
      addPhoto(p,selection);
    }
    $('map-group').textContent=active?t('附近地标','Nearby places'):
      (subset?groupTitle:t('全部地标','All places'))+' · '+items.length;
    $('map-all').hidden=!active&&!subset;
    $('map-hint').hidden=!$('map-all').hidden;
    list.innerHTML=items.map(p=>'<button data-place="'+p.id+'">'+face(p.id)+'<span>'+name(p)+'</span><small>'+area(p)+'</small>'+icon('next')+'</button>').join('');
    document.querySelector('.map-panel').scrollTop=0;
    document.title=(active?name(active):title)+' · '+V3.brandName;
  }
  list.onclick=e=>{
    const row=e.target.closest('button');
    if(row)select(+row.dataset.place);
  };
  function select(id,push=false){
    active=points.find(p=>p.id===id);
    subset=null;
    center(active);
    panel();
    onSelect(active,push);
    selection.querySelector('h3').focus({preventScroll:true});
  }
  function browse(items,push=false){
    active=null;
    subset=items;
    fit(items||points);
    panel();
    onSelect(null,push);
  }
  function reset(){browse(null)}
  // Only map visitors need the vector layer. A local script also works in
  // the portable file:// build without fetch or an external tile provider.
  let loading=false;
  function loadShapes(){
    if(loading||base.childElementCount)return;
    loading=true;
    const script=document.createElement('script');
    script.src=base.dataset.src;
    script.onload=()=>{
      for(const [key,path] of Object.entries(window.SZCityGeometry)){
        const shape=document.createElementNS(base.namespaceURI,'path');
        shape.setAttribute('class','map-'+key);
        shape.setAttribute('d',path);
        base.append(shape);
      }
      loading=false;
      $('map-hint').textContent=hint;
      view.removeAttribute('aria-busy');
    };
    script.onerror=()=>{
      loading=false;
      view.removeAttribute('aria-busy');
      $('map-hint').textContent=t('底图加载失败，仍可使用列表导航','Map unavailable. Use the list for directions.');
    };
    view.setAttribute('aria-busy','true');
    document.head.append(script);
  }
  let observing=false;
  function show(id,push=false){
    if(photoView.open)photoView.close();
    loadShapes();
    if(!observing){
      observing=true;
      for(const label of labels){
        label.node=document.createElement('span');
        label.node.className=label.sea?'water':'';
        label.node.textContent=label.text;
        $('map-labels').append(label.node);
        label.radius=label.text.length*(V3.en?3.8:6.5)+5;
      }
      new ResizeObserver(resize).observe(view);
    }
    dialog.showModal();
    resize();
    scale=minScale;
    if(id===null)browse(null,push);
    else select(id,push);
  }
  function close(){
    touches.clear();
    if(photoView.open)photoView.close();
    dialog.close();
    document.title=t('牌面图鉴','The deck')+' · '+V3.brandName;
  }
  function showPhoto(container,id){
    if(container.dataset.photoId===String(id))return;
    container.replaceChildren();
    container.dataset.photoId=id;
    const place=points.find(p=>p.id===id);
    if(place)addPhoto(place,container);
  }
  return {get open(){return dialog.open},show,select,close,showPhoto};
};
