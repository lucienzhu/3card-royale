// Shared presentation for the three self-contained research pages.
const Study=(()=>{
  'use strict';
  const {t,icon,brandName}=V3;
  const $=s=>document.querySelector(s);
  const repo='https://github.com/lucienzhu/3card-royale';
  const link=(path,label)=>`<a class="text-link" href="${path}">${label}${icon(path.startsWith('https:')?'upRight':'arrow')}</a>`;
  const heading=(title,intro,actions)=>{
    document.title=title+' · '+brandName;
    return `<header class="page-heading"><div><h1>${title}</h1><p>${intro}</p></div><div class="page-actions">${actions}</div></header>`;
  };
  const section=(title,extra='')=>`<div class="section-heading"><h2>${title}</h2>${extra}</div>`;
  const disclosure=(title,body,id='')=>`<details ${id?'id="'+id+'"':''}><summary>${title}${icon('chevron')}</summary>${body}</details>`;
  const select=(id,name,options)=>`<span class="select-field"><select id="${id}" aria-label="${name}">${options.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select>${icon('chevron')}</span>`;
  const buttons=(id,name,list)=>`<div class="segment" id="${id}" role="group" aria-label="${name}">${list.map((label,i)=>`<button type="button" aria-pressed="${i===0}">${label}</button>`).join('')}</div>`;
  function onChoice(id,fn){
    const group=$('#'+id);
    group.addEventListener('click',e=>{
      const button=e.target.closest('button');
      if(!button)return;
      for(const b of group.children)b.setAttribute('aria-pressed',String(b===button));
      fn([...group.children].indexOf(button));
    });
  }
  const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const policyName=(id,fallback)=>({
    'random-v1':t('随机策略','Random'),'easy-v2':t('休闲 · 64','Easy · 64'),
    'sdk-code-v1':'SDK Code AI','code-table-v1':'Code AI','godlike':t('Godlike · 明牌','Godlike · Open hand'),
    'nn-structured-v2':t('自回归','Autoregressive')+' · 256 → 128',
    ...Object.fromEntries([['nn-64','64 → 32'],['nn-128','128 → 64'],['nn-256-v1','256 → 128'],['nn-256x512','256 → 512'],['nn-512-v1','512 → 256']].map(([id,layers])=>[id,t('整手评分','Move scoring')+' · '+layers]))
  })[id]||esc(fallback||id);
  return {$,repo,link,heading,section,disclosure,select,buttons,onChoice,policyName};
})();
