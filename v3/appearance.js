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
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=new EventTarget();
  let mode,previous;
  // matchMedia updates before its change event. Read it at animation time.
  Object.defineProperty(motion,'matches',{get:()=>mode==='off'||(mode!=='on'&&reduced.matches)});
  function applyMotion(){
    try{mode=JSON.parse(localStorage.getItem('sz3.motion'))}catch{}
    const off=motion.matches;
    if(previous===off)return;
    previous=off;
    document.documentElement.dataset.cardMotion=off?'off':'on';
    motion.dispatchEvent(new Event('change'));
  }
  applyMotion();
  reduced.addEventListener('change',applyMotion);
  window.addEventListener('storage',event=>{if(!event.key||event.key==='sz3.motion')applyMotion()});
  window.V3Appearance={dark,resolve,motion,applyMotion};
})();
