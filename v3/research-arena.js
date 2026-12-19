(()=>{
  'use strict';
  const {t,icon}=V3,{$,repo,link,heading,section,disclosure,buttons,onChoice,policyName}=Study;
  const {ratings,protocol,date}=RESEARCH_DATA;
  const games=ratings.reduce((sum,p)=>sum+(p.reference?0:p.games||0),0);
  const format=p=>p.type==='onnx'?'ONNX':'JavaScript';
  const labels=['#',t('策略','Policy'),'Elo',t('胜率','Wins'),t('局数','Games'),'p95',t('挑战','Play')];
  const lab=t('策略实验室','Policy lab'),submit=t('提交策略','Submit a policy');
  const deepLinks=['#spaces','#structured-results','#encoding','#results','#hard-results','#experiments','#godlike','#reproduce','#benchmark-method'];
  if(deepLinks.includes(location.hash)){
    location.replace('rl.html'+location.search+location.hash);
    return;
  }
  $('#main').innerHTML=heading(t('AI 竞技场','AI Arena'),
    t('同一副牌，不同的打法。挑一个对手，在牌桌上试试它的策略。','Pick a policy from the ladder and try it at the table.'),
    link('rl.html',lab)+link('#submit',submit))+
    `<section id="ladder">
    ${section(t('策略天梯','Policy ladder'),buttons('filter',t('策略类型','Policy type'),[t('全部','All'),'JavaScript','ONNX']))}
    <table class="metrics ladder"><thead><tr>${labels.map((l,i)=>`<th scope="col" ${i===6?'class="sr"':''}>${l}</th>`).join('')}</tr></thead><tbody></tbody></table>
    <p class="note" id="summary" role="status"></p>
    ${disclosure(t('如何计分','How ratings work'),`<p>${t(
        `每个参赛策略分别与 ${protocol.opponents.length} 个固定基准各打 ${protocol.gamesPerOpponent} 局，从 2 级开局，交换座位并平衡先攻。基准分固定，参赛分暂定。网页挑战不计分。`,
        `Each entrant plays ${protocol.gamesPerOpponent} games against each of ${protocol.opponents.length} fixed references. Both players start at 2, with seats swapped and first moves balanced. Entrant ratings are provisional. Your games are unrated.`)}</p>
      <p>${t('基准和参赛策略的对手不同，胜率不能直接比较。p95 取各对手批次中最高的决策延迟第 95 百分位。','References face entrants and entrants face references, so their win rates cover different opponents. Latency is the highest batch p95 across opponents.')}</p>
      <div class="page-actions">${link(repo+'/blob/main/arena/README.md',t('评分方法','Method'))}${link(repo+'/blob/main/arena/results/leaderboard.json',t('评分记录','Ratings data'))}</div>`)}
    </section>
    <section id="research">${section(lab)}
      <div class="study-split">
        <div><h3>${t('AI 看到了什么？','What can the AI see?')}</h3><p>${t('在进攻、防守和换牌三个局面中，查看每个动作是怎样编码的。','Inspect the cards, legal moves and model inputs for an attack, a defense and a swap.')}</p>${link('rl.html#spaces',t('查看局面','Explore positions'))}</div>
        <div><h3>${t('哪种策略更有效？','How do the policies compare?')}</h3><p>${t('在相同种子和先攻条件下，对比各策略的胜率、模型大小与决策时间。','Compare wins, model size and decision time using the same seeds and first-move schedule.')}</p>${link('rl.html#structured-results',t('对比基线','Compare baselines'))}</div>
      </div>
    </section>
    <section id="submit">${section(submit)}
      <p>${t('用公开信息决策。提交一个 JavaScript 策略或 ONNX 模型，单文件最多 5 MB。','Use only public information. Submit a single JavaScript policy or ONNX model up to 5 MB.')}</p>
      <p>${t('按模板登记策略，本地完成 4 局验证，把 validation.json 随代码一起提交。合并后，下一次天梯发布时评分。','Register the policy, validate it in four games locally and include validation.json in your pull request. Merged policies receive a rating when the ladder is next published.')}</p>
      <div class="page-actions">${link(repo+'/blob/main/policies/README'+t('.zh-CN','')+'.md',t('接口与模板','Policy guide'))}${link(repo+'/compare',t('发起合并请求','Open a pull request'))}</div>
    </section>`;
  function draw(filter){
    const rows=ratings.map((p,i)=>{
      if(filter&&p.type!==['','javascript','onnx'][filter])return '';
      const name=policyName(p.id,p.name),status=p.reference?t('固定基准','Reference'):p.games?t('暂定','Provisional'):t('待评估','Unrated');
      const handle=encodeURIComponent(p.github);
      return `<tr><td>${p.elo==null?'—':i+1}</td>
        <th scope="row">${name}<small>${format(p)} · ${status} · <a href="https://github.com/${handle}">@${handle}</a></small></th>
        <td data-label="Elo"><strong>${p.elo??'—'}</strong></td>
        <td data-label="${labels[3]}">${p.games?(100*p.wins/p.games).toFixed(1)+'%':'—'}</td>
        <td data-label="${labels[4]}">${p.games||'—'}</td>
        <td data-label="p95">${p.latencyP95Ms?.toFixed(1)??'—'} ms</td>
        <td><a class="btn" href="play.html?policy=${encodeURIComponent(p.id)}" aria-label="${labels[6]} ${name}">${labels[6]} ${icon('arrow')}</a></td></tr>`;
    }).filter(Boolean);
    $('.ladder tbody').innerHTML=rows.join('');
    $('#summary').textContent=t(`显示 ${rows.length} / ${ratings.length} 个策略 · 全榜 ${games} 评分局 · ${date}`,`Showing ${rows.length} of ${ratings.length} policies · ${games} rated games across the ladder · ${date}`);
  }
  onChoice('filter',draw);
  draw(0);
})();
