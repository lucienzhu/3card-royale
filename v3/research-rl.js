(()=>{
  'use strict';
  const {t,card,face,kind}=V3,{$,repo,heading,link,section,buttons,onChoice,select,policyName,disclosure}=Study;
  const {baselines,examples,totalGames,pairGames}=RESEARCH_DATA;
  const A=RoyaleActions;
  const zoneNames=[t('你的手牌','Your hand'),t('你的伤牌','Your wounds'),t('对手伤牌','Rival wounds'),t('弃牌','Discards'),t('你的出牌','Your play'),t('对手出牌','Rival play')];
  const phaseNames=[t('进攻','Attack'),t('防守','Defense'),t('换牌','Swap'),t('已结算','Resolved'),t('小局结束','Game over'),t('整场结束','Match over')];
  const doc=name=>repo+'/blob/main/docs/'+name+t('.zh-CN','')+'.md';
  const benchmark=t('基线评估','Benchmark'),lab=t('策略实验室','Policy lab');
  const token=id=>id<52?GK.rankLabel(GK.rank(id))+GK.SUITS[GK.suit(id)]:id===A.PAD?'PAD':Object.keys(A.T)[id-52];
  const compact=value=>value==null?'—':(value*100).toFixed(1)+'%';
  const heads=[t('策略','Policy'),'ONNX','p95','vs Code AI','vs SDK Code AI'];
  const results=baselines.map(({id,bytes,ms,code,sdk})=>`<tr ${id==='godlike'?'id="godlike"':''}>
    <th scope="row">${policyName(id)}</th>${[bytes?(bytes/1e6).toFixed(2)+' MB':'—',ms.toFixed(2)+' ms',compact(code),compact(sdk)].map((v,i)=>`<td data-label="${heads[i+1]}">${v}</td>`).join('')}</tr>`).join('');
  $('#main').innerHTML=heading(lab,t('看一手牌如何变成模型能读懂的数字，再比较不同策略的实战表现。','See how a model reads a hand, then compare the results of different strategies.'),
    link('arena.html',t('AI 竞技场','AI Arena'))+link('#structured-results',benchmark))+
    `<section id="spaces">
      ${section(t('观察与动作','Observations and actions'),buttons('examples',t('示例局面','Example position'),phaseNames.slice(0,3)))}
      <div id="encoding" class="study-split">
        <div class="position"></div>
        <div><h3>${t('选择一个合法动作','Choose a legal move')}</h3>
          <div class="move-picker"></div>
          <div id="move" role="status"></div>
          <p class="note">${t('每个动作最多用 6 个数字表示。0–51 是实体牌，52–64 是操作和目标，65 补位。','Each move uses up to six numbers. Cards use 0–51, operations and targets use 52–64, and 65 is padding.')}</p>
        </div>
      </div>
      ${disclosure(t('下一步有哪些选择？','Which tokens can come next?'),'<div id="mask"></div>')}
      ${disclosure(t('观察向量 · 336 维','Observation vector · 336 features'),'<div id="state"></div>')}
    </section>
    <section id="structured-results"><span id="results"></span><span id="hard-results"></span><span id="experiments"></span>
      ${section(benchmark,`<span class="note">${t(`共 ${totalGames.toLocaleString('en')} 局 · 每组 ${pairGames.toLocaleString('en')} 局`,`${totalGames.toLocaleString('en')} games · ${pairGames.toLocaleString('en')} per pairing`)}</span>`)}
      <table class="metrics baseline"><thead><tr>${heads.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${results}</tbody></table>
      <p class="note">${t('两列胜率分别以网页 Code AI 和训练教师 SDK Code AI 为对手。跳过同策略对局。Godlike 可以看对手手牌，不参加天梯。','Win rates are against the browser’s Code AI and the training teacher, SDK Code AI. Self-play is omitted. Godlike sees the rival hand and is excluded from the ladder.')}</p>
      ${disclosure(t('评估方法与原始数据','Protocol and data'),`<p>${t('标准规则 1.0，从 2 级开局。每组使用相同的 500 个种子，互换座位并平衡先攻。p95 为各批次整次决策延迟的最高第 95 百分位，含编码和推理，不含初次加载。','Standard rules 1.0, starting at level 2. Each pairing uses the same 500 seeds, swaps seats and balances first moves. The maximum batch p95 includes encoding and inference and excludes initial loading.')} Apple M1 · Node 22 · WASM.</p>${link(repo+'/tree/main/docs/experiments/complete-baseline',t('查看记录','View records'))}`,'benchmark-method')}
    </section>
    <section id="reproduce">
      ${section(t('复现训练','Reproduce the training run'))}
      <p>${t('两个模型均以 SDK Code AI 的 10,000 局自对弈学习如何行动。整手评分逐个比较合法动作，自回归模型则逐步预测下一个数字。','Both models learn by imitating SDK Code AI over 10,000 self-play games each. One scores complete moves. The other predicts one token at a time.')}</p>
      <div class="study-split">
        <div><h3>${t('整手评分','Move scoring')} · 256 → 128</h3><p>${t('137,729 个参数 · 252,859 次决策','137,729 parameters · 252,859 decisions')}</p>${link('play.html?policy=nn-256-v1',t('挑战模型','Play this model'))}</div>
        <div><h3>${t('自回归','Autoregressive')} · 256 → 128</h3><p>${t('228,929 个参数 · 252,906 次决策','228,929 parameters · 252,906 decisions')}</p>${link('play.html?policy=nn-structured-v2',t('挑战模型','Play this model'))}</div>
      </div>
      <div class="page-actions">${link(doc('RL'),t('环境接口','Environment'))}${link(doc('MODEL'),t('模型说明','Model guide'))}${link(repo+'/tree/main/training',t('训练代码','Training code'))}</div>
    </section>`;
  function position(i){
    const {observation:o,action:example}=examples[i];
    const grammar=A.build(o),state=A.state(o),level=o.flower_level;
    const initial=grammar.validate(example).index;
    const areas=[o.hand,o.wounds,o.enemy_wounds,o.discard,o.active[o.player]?.cards||[],o.active[1-o.player]?.cards||[]];
    const area=index=>areas[index].length?`<div class="zone"><span>${zoneNames[index]}</span><div class="zone-cards">${areas[index].map(id=>card(id,{level})).join('')}</div></div>`:'';
    $('.position').innerHTML=`<div class="zone"><span>${t('对手手牌','Rival hand')} · ${o.enemy_hand_count}</span>
      <div class="zone-cards">${card(0,{back:true}).repeat(o.enemy_hand_count)}</div></div>${area(2)}${area(5)}
      <div class="position-info">${t('花牌 ','Wild ')}${face(level+11)} · ${t('牌堆 ','Deck ')}${o.deck_count} · ${t('合法动作 ','Legal moves ')}${grammar.rows.length}</div>
      ${area(4)}${area(1)}${area(0)}`;
    const targets={deck:t('牌堆','Deck'),blind:t('对手暗牌','Rival hand'),own_hand:zoneNames[0],own_wounds:zoneNames[1],rival_wounds:zoneNames[2]};
    function describe(a){
      if(a.cards)return kind(GK.evaluate(a.cards,level).kind)+' · '+a.cards.map(token).join(' ');
      if(a.target)return token(a.source)+' ⇄ '+targets[a.target.zone]+(a.target.card!=null?' '+token(a.target.card):'');
      return a.type==='skip_swap'?t('跳过一次','Skip once'):t('结束换牌','End swaps');
    }
    $('.move-picker').innerHTML=select('action',t('动作','Action'),grammar.rows.map(r=>[r.index,describe(r.action)]));
    $('#action').value=initial;
    function updateMove(){
      const {tokens:sequence,action}=grammar.rows[$('#action').value];
      const padded=sequence.concat(Array(A.LENGTH-sequence.length).fill(A.PAD));
      $('#move').innerHTML=`<div class="tokens">${padded.map(id=>`<span class="${id===A.PAD?'padding':''}"><b>${id}</b><small>${token(id)}</small></span>`).join('')}</div><code>${JSON.stringify(action)}</code>`;
      document.querySelectorAll('.position .pc').forEach(el=>{
        const id=Number(el.dataset.face);
        el.classList.toggle('held',action.cards?.includes(id)||id===action.source||id===action.target?.card);
        el.classList.toggle('blind',action.target?.zone==='blind'&&el.classList.contains('back'));
      });
      $('#mask').innerHTML=select('step',t('序列位置','Sequence step'),[...sequence.map((id,i)=>[i,(i+1)+' · '+token(id)]),[sequence.length,t('完成','Complete')]])+
        `<p class="note">${t('1 可以选，0 不可选。完成动作后全部为 0。','1 means allowed and 0 means unavailable. All tokens are unavailable once the move is complete.')}</p><div class="mask-grid"></div>`;
      function updateMask(){
        const prefix=sequence.slice(0,Number($('#step').value));
        const {mask}=grammar.next(prefix);
        $('.mask-grid').innerHTML=Array.from(mask,(value,id)=>`<span class="${value?'allowed':''}"><small>[${id}] ${token(id)}</small><b>${value}</b></span>`).join('');
      }
      $('#step').addEventListener('change',updateMask);
      updateMask();
    }
    $('#action').addEventListener('change',updateMove);
    updateMove();
    const fields=['levels[0]','levels[1]','flower_level','wounds.length','enemy_wounds.length','enemy_hand_count','deck_count','discard.length','a_losses[0]','a_losses[1]','first === player','attacker === player','battle_index','pending.remaining','actor === player','round','game','episode === match'];
    const raw=[...o.levels,level,o.wounds.length,o.enemy_wounds.length,o.enemy_hand_count,o.deck_count,o.discard.length,...o.a_losses,+(o.first===o.player),+(o.attacker===o.player),o.battle_index,o.pending?.remaining||0,+(o.actor===o.player),o.round,o.game,0];
    $('#state').innerHTML=`<p>${t('六个牌区各占 52 位，1 表示有这张牌。另有 6 位阶段、18 位局面信息。对手的暗牌和牌堆顺序不可见。','Each of six zones uses 52 bits. A 1 marks a present card. Six more bits encode the phase and 18 values describe the game. Rival cards and deck order stay hidden.')}</p>
      ${select('zone',t('牌区','Card zone'),zoneNames.map((name,i)=>[i,name+' · '+areas[i].length]))}
      <div id="bits"></div>
      <p>${t('阶段','Phase')} · ${phaseNames[i]} <code>[${state.slice(312,318).join(', ')}]</code></p>
      <table class="features"><thead><tr><th>#</th><th>${t('状态','Feature')}</th><th>${t('原值','Raw')}</th><th>${t('入模值','Encoded')}</th></tr></thead>
        <tbody>${fields.map((field,k)=>`<tr><td>${318+k}</td><th scope="row">${field}</th><td>${raw[k]}</td><td>${Number(state[318+k].toFixed(6))}</td></tr>`).join('')}</tbody></table>`;
    function updateBits(){
      const offset=Number($('#zone').value)*52;
      $('#bits').innerHTML=Array.from(state.slice(offset,offset+52),(x,k)=>`<span class="${x?'allowed':''}" title="state[${offset+k}]">${face(k)}<b>${x}</b></span>`).join('');
    }
    $('#zone').addEventListener('change',updateBits);
    updateBits();
  }
  onChoice('examples',position);
  position(0);
})();
