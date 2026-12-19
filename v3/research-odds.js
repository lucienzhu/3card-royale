(()=>{
  'use strict';
  const {t,kind,card,face,icon}=V3,{$,link,heading,section,disclosure,select,buttons,onChoice}=Study;
  const data=PROBABILITY_DATA;
  const sizes=[8,9,10,11,12,13];
  const levels=Array.from({length:13},(_,i)=>[i+2,GK.rankLabel(i+2)+' ♥']);
  const format=p=>p==null?'—':p>0&&p<.00005?'&lt;0.01%':p<1&&p>.99995?'&gt;99.99%':(100*p).toFixed(2)+'%';
  const count=n=>t(n+' 张',n+' cards');
  const rules=[[GK.VERSION,t('标准','Standard')+' · '+GK.VERSION],['0.3.2',t('三炸优先 · 0.3.2','Legacy · 0.3.2')],['0.3.1b',t('同花顺优先 · 0.3.1b','Legacy · 0.3.1b')]];
  const best=t('最高牌型','Best hand'),can=t('可打出','Available');
  let n=8,level=2,version=GK.VERSION;
  const deck=Array.from({length:52},(_,i)=>i);
  const random=new GK.RNG(Date.now());

  // Coefficients of the product of per-rank selection polynomials. With the
  // wild removed one rank has three cards left, the other twelve have four.
  function bounded(limit,removeWild){
    let counts=[1];
    for(let r=0;r<13;r++){
      const ways=removeWild&&r===0?[1,3,3,1]:[1,4,6,4,1];
      const next=Array(14).fill(0);
      counts.forEach((c,i)=>{
        for(let k=0;k<=limit&&k<ways.length&&i+k<14;k++)next[i+k]+=c*ways[k];
      });
      counts=next;
    }
    return counts;
  }
  const all51=bounded(4,true),cap3=bounded(3,true),cap2=bounded(2,true),normal=bounded(3,false);
  function probabilities(source,wild,mode){
    const {n,denominator:total,highest_counts:highest}=source;
    const top=highest.slice(),mc=mode.monte_carlo.find(x=>x.wild_level===wild)?.rows.find(x=>x.n===n);
    const available=[0,1,2,3].map(i=>mc?mc.available_counts[i]/data.samples:null);
    available[4]=source.trips_available_count/total;
    available[5]=(source.sf_available_count??highest[5])/total;
    // Every legal four/five also offers trips. Standard ranks triples like
    // 0.3.2, so only those pools move from trips to a higher category.
    if(version===GK.VERSION){
      const fourOrMore=wild?total-cap3[n]-cap2[n-1]:total-normal[n];
      const five=wild?all51[n-1]-cap3[n-1]:0;
      top[4]-=fourOrMore;
      top[6]=fourOrMore-five;
      top[7]=five;
      available[6]=fourOrMore/total;
      available[7]=five/total;
    }
    return {n,top:top.map(v=>v/total),available};
  }
  const records=wild=>{
    const mode=version==='0.3.1b'?data.previous_ranking:data;
    return mode.exact.find(m=>m.wild_level===wild).rows.map(row=>probabilities(row,wild,mode));
  };
  const approx=(i,p)=>(i<4&&p!=null?'≈':'')+format(p);
  const handTitle=t('随机取牌','Random draw');
  $('#main').innerHTML=heading(t('牌型概率','Hand odds'),
    t('从一副 52 张牌中随机取牌。多一张牌，能多多少机会？','How does one extra card change your chances? Try a random draw from a 52-card deck.'),
    link('rules.html#rule-3',t('牌型与分值','Hand rankings')))+`
    <section>
      <div class="section-heading">
        <div class="pool-choice"><span>${t('可用张数','Cards in play')}</span>
        ${buttons('size',t('可用张数','Pool size'),sizes)}</div>
        <div class="study-controls">
          ${select('level',t('花牌','Wild card'),[...levels,[0,t('无花牌','No wild')]])}
          ${select('rule',t('规则版本','Rules'),rules)}
        </div>
      </div>
      <div class="sample">
        <div class="draw" aria-label="${handTitle}"></div>
        <div class="draw-caption"><span id="draw-result" role="status"></span><button class="btn" id="shuffle">${icon('undo')} ${t('再抽一次','Draw again')}</button></div>
      </div>
      <p class="note" id="scope"></p>
    </section>
    <section id="distribution">
      ${section(t('能出什么牌？','What can you play?'),'<span class="note" id="context" role="status"></span>')}
      <div id="rates"></div>
      <p class="note">${t('最高牌型按每组牌中最强的一手统计，总和为 100%。同一组牌可以打出多种牌型，所以可打出的概率不能相加。','Each pool has one best hand. Available hands can overlap, so only the best-hand column adds up to 100%.')}</p>
      <p class="note">${t('≈ 表示 200 万次抽样的估计值，— 表示未计算。其余为精确计数后取整显示。','≈ marks estimates from two million samples. A dash means no estimate. Other values are rounded from exact counts.')}</p>
    </section>
    <section>
      ${section(t('同花顺的机会','Straight flush odds'))}
      <div id="trend"></div>
      <p class="note" id="conditional"></p>
      ${disclosure(t('完整数据与算法','Full tables and method'),`<div id="tables"></div>
        <p>${t('每组三张按能声明的最强牌型计算。标准规则沿用 0.3.2 的三张顺序，把能出四炸或五炸的牌组从三炸里单独计出。','Each triple counts as its strongest legal declaration. Standard rules keep the 0.3.2 ordering for triples. Pools that can play four or five of a kind move out of the three-of-a-kind total.')}</p>
        <p>${t('按点数分组计数组合。有花牌时，另外三张同点就能组成四炸，另外四张同点能组成五炸。没有花牌时，四炸需要四张自然同点牌。','Counts are grouped by rank. With the wild, three matching cards make four of a kind and four make five. Without it, four of a kind needs all four natural cards of one rank.')}</p>`,'method')}
    </section>`;

  function draw(){
    const cards=deck.slice(0,n);
    const plays=GK.legalPlays(cards,level,version);
    const moves=plays.map(ids=>({...GK.evaluate(ids,level,version),cards:ids}));
    const strongest=moves.reduce((best,m)=>GK.outcome(m,best,version).effectiveDelta>0?m:best);
    const hand=V3.sorted(cards,level);
    $('.draw').style.setProperty('--count',n);
    $('.draw').style.setProperty('--cols',Math.ceil(n/2));
    $('.draw').innerHTML=hand.map(id=>`<span class="${strongest.cards.includes(id)?'held':''}">${card(id,{level})}</span>`).join('');
    $('#draw-result').innerHTML=`<strong>${kind(strongest.kind)}</strong> <span>${strongest.cards.map(face).join(' ')}</span>`;
  }

  function render(){
    const rows=records(level),selected=rows[n-8],base=records(0),order=selected.top.map((_,i)=>i).sort((a,b)=>GK.points(b,version)-GK.points(a,version));
    draw();
    const combos=n*(n-1)*(n-2)/6;
    $('#scope').textContent=t(`${count(n)}中有 ${combos} 种三张组合。`,`${combos} triples in ${count(n)}. `)+
      (version===GK.VERSION?t('另计四炸和五炸。','Four and five of a kind are counted separately. '):version==='0.3.1b'?t('只计三张，同花顺最高。','Triples only. A straight flush ranks first. '):t('只计三张，三炸最高。','Triples only. Three of a kind ranks first. '))+
      t('这里模拟一次抽取，不考虑实际牌局的换牌和受伤过程。','One draw only. Swaps and wounds are excluded.');
    $('#context').innerHTML=count(n)+' · '+(level?t('花牌 ','Wild ')+face(level+11):t('无花牌','No wild'));
    $('#rates').innerHTML=`<div class="rate-row note"><span>${t('牌型','Hand')}</span><span></span><span>${best}</span><span>${can}</span></div>`+
      order.map(i=>`<div class="rate-row" data-kind="${i}"><strong>${kind(i)}</strong>
        <div class="bar-track" aria-hidden="true"><i style="width:${100*(selected.available[i]||0)}%"></i><b style="width:${100*selected.top[i]}%"></b></div>
        <b>${format(selected.top[i])}</b><span>${approx(i,selected.available[i])}</span></div>`).join('');
    const series=[[t('无花牌','No wild'),base.map(x=>x.available[5])]];
    if(level)series.push([t('随机抽牌','Random draw'),rows.map(x=>x.available[5])]);
    if(level===2)series.push([t('已持有 2♥','Holding 2♥'),data.wild_present_straight_flush.map(x=>x.numerator/x.denominator)]);
    $('#trend').innerHTML=`<div class="trend-lines" aria-hidden="true"><svg viewBox="0 0 500 112" preserveAspectRatio="none">
      ${series.map(([,values],i)=>`<polyline class="curve-${i}" points="${values.map((p,k)=>k*100+','+(106-100*p)).join(' ')}" fill="none" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}
      </svg></div><div class="trend-labels">${sizes.map(k=>`<b class="${k===n?'current':''}">${k}</b>`).join('')}</div>
      <div class="trend-values">${series.map(([name,values],i)=>`<span class="curve-${i}">${name} <b>${format(values[n-8])}</b></span>`).join('')}</div>`;
    $('#conditional').textContent=level?t(`抽 ${n} 张，含花牌的概率为 ${format(n/52)}。仅 2 级提供已持花牌的条件概率。`,`The chance of drawing the wild in ${n} cards is ${format(n/52)}. Conditional odds are available for 2♥ only.`):t('无花牌时，所有牌按原点数与花色计算。','Every card keeps its printed rank and suit.');
    const table=(title,labels,values)=>`<div class="table-scroll" tabindex="0" role="region" aria-label="${title}"><table><caption>${title}</caption>
      <thead><tr><th>${t('张数','Cards')}</th>${labels.map(x=>`<th>${x}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((row,i)=>`<tr class="${row.n===n?'current':''}"><th scope="row">${row.n}</th>${values(row,i).map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    $('#tables').innerHTML=table(best,order.map(kind),r=>order.map(k=>format(r.top[k])))+
      table(can,order.map(kind),r=>order.map(k=>approx(k,r.available[k])))+
      table(t('同花顺','Straight flush'),series.map(s=>s[0]),(_,i)=>series.map(s=>format(s[1][i])));
  }
  onChoice('size',i=>{n=sizes[i];render()});
  $('#rule').addEventListener('change',e=>{version=e.target.value;render()});
  $('#level').addEventListener('change',e=>{level=Number(e.target.value);render()});
  $('#shuffle').addEventListener('click',()=>{random.shuffle(deck);draw()});
  random.shuffle(deck);
  render();
})();
