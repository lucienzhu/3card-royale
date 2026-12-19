// Apply the saved theme before the stylesheets paint a previous page's background.
(function(){
  'use strict';
  const dark=matchMedia('(prefers-color-scheme: dark)');
  const resolve=value=>value==='dark'||(value==='system'&&dark.matches)?'dark':'light';
  // Copy only known Classic preferences. Never touch its keys or match data.
  try{
    const adopt=(name,value)=>{
      if(value!=null&&localStorage.getItem('sz3.'+name)===null)
        localStorage.setItem('sz3.'+name,JSON.stringify(value));
    };
    const value=(key,choices)=>{
      const v=localStorage.getItem(key);if(choices.includes(v))return v;
    };
    adopt('theme',value('sz_visual_theme_v1',['system','light','dark']));
    adopt('motion',value('sz-card-motion',['system','on','off']));
    const circuit=value('sz_board_egg_v1',['0','1']);
    if(circuit)adopt('circuit',circuit==='1');
    adopt('name',localStorage.getItem('sz-player-name-v1')?.slice(0,128));
    const ai=value('sz_policy_ai_v1',['easy','code','nn','godlike','arena']);
    adopt('ai',ai==='code'?'standard':ai);
    const policy=localStorage.getItem('sz_arena_policy_v1');
    if(policy&&/^[a-z0-9_-]{1,80}$/i.test(policy))adopt('policy',policy);
    const tips=JSON.parse(localStorage.getItem('sz-onboarding-v1'))?.enabled;
    if(typeof tips==='boolean')adopt('tips',tips);
  }catch{}
  let saved;
  try{saved=JSON.parse(localStorage.getItem('sz3.theme'))}catch{}
  document.documentElement.dataset.theme=resolve(saved);
  if(!window.CSS?.registerProperty)document.documentElement.classList.add('simple-gold');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Some embedded browsers expose only the original MediaQueryList API.
  function watch(query,fn){
    if(query.addEventListener)query.addEventListener('change',fn);
    else query.addListener?.(fn);
  }
  const motion=new EventTarget();
  let mode='on',previous;
  // matchMedia updates before its change event. Read it at animation time.
  Object.defineProperty(motion,'matches',{get:()=>mode==='off'||(mode==='system'&&reduced.matches)});
  Object.defineProperty(motion,'mode',{get:()=>mode});
  function applyMotion(value){
    if(value===undefined){
      try{value=JSON.parse(localStorage.getItem('sz3.motion'))}catch{value=mode}
    }
    mode=value==='system'||value==='off'?value:'on';
    document.documentElement.dataset.motionMode=mode;
    updateMotion();
  }
  function updateMotion(){
    const off=motion.matches;
    if(previous===off)return;
    previous=off;
    document.documentElement.dataset.cardMotion=off?'off':'on';
    motion.dispatchEvent(new Event('change'));
  }
  applyMotion();
  watch(reduced,updateMotion);
  window.addEventListener('storage',event=>{if(!event.key||event.key==='sz3.motion')applyMotion()});
  // Older WebViews may animate opacity while silently dropping the individual
  // transform properties. Compose just those frames and keep the resting pose.
  const separate=['translate','rotate','scale'].every(k=>k in document.documentElement.style);
  function compose(el,frames){
    const base=getComputedStyle(el).transform;
    return frames.map(({translate,rotate,scale,...frame})=>{
      if(!translate&&!rotate&&!scale)return frame;
      const parts=[];
      if(translate)parts.push('translate('+translate.trim().split(/\s+/).join(',')+')');
      if(rotate)parts.push('rotate('+rotate+')');
      if(scale)parts.push('scale('+scale.trim().split(/\s+/).join(',')+')');
      if(base&&base!=='none')parts.push(base);
      return {...frame,transform:parts.join(' ')};
    });
  }

  // CSS keyframes are the fallback for engines without Element.animate.
  // A single element can have overlapping fades, transforms and delayed exits.
  const groups=new WeakMap();
  let sequence=0;
  function cssAnimation(el,frames,{duration,delay=0,easing='linear',fill='none'}){
    const name='szMotion'+(++sequence),rule=document.createElement('style');
    const property=k=>k==='easing'?'animation-timing-function':k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
    const offsets=frames.map(f=>f.offset);
    offsets[0]??=0;offsets[offsets.length-1]??=1;
    for(let i=1,last=0;i<frames.length;i++){
      if(offsets[i]==null)continue;
      for(let j=last+1;j<i;j++)offsets[j]=offsets[last]+(offsets[i]-offsets[last])*(j-last)/(i-last);
      last=i;
    }
    const steps=frames.map(({offset,...f},i)=>offsets[i]*100+'%{'+
      Object.entries(f).map(([key,v])=>property(key)+':'+v).join(';')+'}');
    rule.textContent='@keyframes '+name+'{'+steps.join('')+'}';
    document.head.append(rule);
    if(!groups.has(el))groups.set(el,{original:el.style.animation,items:new Map()});
    const {original,items}=groups.get(el);
    const sync=()=>{el.style.animation=items.size?[...items.values()].join(','):original};
    items.set(name,[name,duration+'ms',easing,delay+'ms',fill].join(' '));
    sync();
    let finished=false;
    const handle={cancel(){
      if(!items.delete(name))return;
      clearTimeout(timer);
      el.removeEventListener('animationend',end);
      sync();
      if(!items.size)groups.delete(el);
      rule.remove();
      if(!finished)handle.oncancel?.();
    }};
    function end(event){
      if(finished||(event&&event.animationName!==name))return;
      finished=true;
      clearTimeout(timer);
      el.removeEventListener('animationend',end);
      handle.onfinish?.();
      // The flower and finale groups cancel their own filled layers together.
      if(!el.isConnected||fill==='none'||fill==='backwards')handle.cancel();
    }
    el.addEventListener('animationend',end);
    const timer=setTimeout(end,duration+delay+100);
    return handle;
  }
  function animate(el,frames,options){
    if(!separate&&frames.some(f=>f.translate||f.rotate||f.scale))frames=compose(el,frames);
    if(typeof el.animate==='function'){
      try{
        const animation=el.animate(frames,options);
        if(typeof animation?.cancel==='function')return animation;
      }catch{/* A partial Web Animations implementation may reject an SVG property. */}
    }
    return cssAnimation(el,frames,options);
  }
  window.V3Appearance={dark,resolve,motion,applyMotion,watch,animate};
})();
