// Standalone A4 reference in the site's two languages. Use the same local
// Chrome and PLAYWRIGHT_MODULE override as tests/v3-browser.cjs.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const dir=path.join(__dirname,'..','v3');

function drawSheet(){
  const {t,coverHand,card,face,kind}=V3;
  if(GK.VERSION!=='1.0.0')throw Error('Recheck the quick reference against the new standard.');
  // These are the hands in the opening practice on the home page.
  const game=new GK.Game(103,{first:0,record:false});
  game.play(0,coverHand);
  game.aiStep();
  const [attack,defense]=game.lastCombat.moves;
  if(attack.wild.as!==25||attack.score!==5||defense.score!==3)throw Error('Opening example changed.');
  const cards=coverHand.map(id=>card(id,{level:2,move:attack})).join('');
  const rows=[
    [[12,25,38,51,13],t('四张自然同点牌加花牌','All four natural cards plus the wild')],
    [[5,18,31,44],t('四张同点，可以用花牌','Four equal ranks')],
    [[10,23,36],t('三张同点，可以用花牌','Three equal ranks')],
    [[30,31,32],t('同花色，点数连续','Three in sequence, same suit')],
    [[40,45,50],t('同花色，点数不连续','Same suit, out of sequence')],
    [[2,16,30],t('点数连续，花色不全相同','Three in sequence, mixed suits')],
    [[7,20,37],t('两张同点，另一张不同点','Two equal ranks and a kicker')],
    [[1,19,37],t('其余三张组合','Any other three cards')]
  ];
  const rules=[
    [t('开局与花牌','Deal and wild card'),
      t('两人共用 52 张牌，去掉大小王。双方从 2 级开始，各发 8 张手牌，牌面保密。首局随机决定先攻方。双方共用红桃 2 作花牌，整局固定。花牌按最强合法组合代牌。',
        'Deal eight cards each from a 52-card deck. Both players start at level 2. Pick the first attacker at random. The 2 of hearts is wild throughout game one. Play it for its best legal hand.')],
    [t('一轮怎么打','Play a round'),
      t('进攻先亮牌，防守再出。可混用手牌和自己的公开伤牌。通常出 3 张，四炸出 4 张，五炸出 5 张。无需跟花色、牌型或张数。接着交换攻守，手牌暂不补。',
        'Attack face up. Defend with any legal play. Choose from your hand and face-up wounds. Play three cards unless making four or five of a kind. Switch roles without refilling.')],
    [t('比较大小','Compare hands'),
      t('先比分数。同分看点数，A 最大，2 最小。对子先比对子，再比单张。同花和高牌从大到小逐张比。A23 最小，QKA 最大，KA2 不成顺。花色不分大小。',
        'Higher score wins, then higher rank. Compare pairs before kickers. For a flush or high card, compare from highest down. Straights run from A23 to QKA. KA2 is not a straight. Suits never break ties.')],
    [t('受伤与换牌','Wounds and swaps'),
      t('弃掉打过的牌，先补回用过的伤牌。进攻胜，对手按分差增加公开伤牌。防守胜，按分差获得换牌次数。同分比点胜算 1，平手无伤也不换牌。',
        'Discard played cards. Replace spent wounds face up. Win on attack to inflict wounds, on defense to earn swaps. Count the point gap, one for a rank win or zero for a tie.')],
    [t('换牌与补牌','Swap and refill'),
      t('拿一张牌换对手随机手牌、你指定的对手伤牌、自己另一区的牌或牌库新牌。可跳过。换牌不减伤。双方各攻一次后补到 8 张手牌，下轮换人先攻。',
        'Swap for a random card in the rival’s hand or a chosen rival wound, exchange hand and wound cards or draw a replacement. You may skip. Swaps never heal. After both attacks, refill to eight and change who opens.')],
    [t('升级与闯关','Win the match'),
      t('满 5 伤输掉小局，赢家按完整伤差升级，最高到 A。清伤重发，赢家先攻，新等级的红桃为花牌。赢下自己的 A 局即获胜，冲 A 失败三次回到 2 级。',
        'You lose at five wounds. The winner goes up by the full wound gap, capped at ace. Clear wounds and redeal. The winner leads and their level sets the wild heart. Win your own ace game to win the match. Three failures reset you to level 2.')]
  ];
  const name=t('深圳花牌','3Card Royale'), title=t('玩法速查','Quick reference');
  document.title=name+' · '+title;
  document.body.dataset.page='reference';
  const row=(r,index)=>{
    const [ids,definition]=r;
    const move=GK.evaluate(ids,2);
    if(move.score!==7-index)throw Error('Score examples out of date');
    return `<tr><td>${move.score}</td><th scope="row">${kind(move.kind)}</th><td>${definition}</td>
      <td><div class="hand">${ids.map(id=>face(id)).join('')}</div></td></tr>`;
  };
  const topics=rules.map(([label,text])=>`<section><h2>${label}</h2><p>${text}</p></section>`);
  document.body.innerHTML=`<main>
    <header><img src="petal.svg" alt=""><h1>${name}</h1><strong>${title}</strong></header>
    <section class="opening">
      <div class="cards">${cards}</div>
      <div><h2>${t('第一手，三张 A','Open with three aces')}</h2>
        <p>${t(`首局的 ${face(13)} 可以当作 ${face(25)}，与两张黑 A 组成三炸。<br>用三炸进攻，遇上同花，防守方受 2 伤（5 − 3）。`,
               `In game one, ${face(13)} can join the two black aces as ${face(25)}.<br>Beat a flush on attack to inflict two wounds (5 − 3).`)}</p>
      </div>
    </section>
    <table>
      <thead><tr><th scope="col">${t('分数','Pts')}</th><th scope="col">${t('牌型','Hand')}</th>
      <th scope="col">${t('条件','Requirement')}</th><th scope="col">${t('例牌','Example')}</th></tr></thead>
      <tbody>${rows.map(row).join('')}</tbody>
    </table>
    <article>${topics.join('')}</article>
    <footer><b>${t('标准规则 1.0','Standard rules 1.0')}</b><span>${t('3Card Royale','深圳花牌')}　/　V3</span></footer>
  </main>`;
}

const style=`
  @page {size:A4;margin:0}
  body{background:white;color:#1e211f;-webkit-print-color-adjust:exact;print-color-adjust:exact;font:10.5pt/1.52 -apple-system,"PingFang SC","Helvetica Neue",Arial,sans-serif}
  main{width:210mm;height:296mm;padding:11.5mm 13.5mm 10mm;display:flex;flex-direction:column;justify-content:space-between}
  main>*{flex-shrink:0}
  header,footer{display:flex;align-items:center;gap:2.6mm}
  header{padding-bottom:4.5mm;border-bottom:.35mm solid currentColor}
  header img{width:11mm;height:11mm}
  h1{font-weight:700;letter-spacing:-.02em;font-size:19pt;line-height:1.1}
  header strong{font-weight:550;font-size:12pt;margin-left:auto}
  h2{font-size:12pt;line-height:1.25;font-weight:650;letter-spacing:-.01em}
  p{margin-top:1.4mm;color:#343a38;text-wrap:pretty}
  .opening{display:flex;align-items:center;gap:8mm}
  .opening h2{font-size:14pt}
  .opening p{margin-top:1.6mm;line-height:1.8}
  .cards{display:flex;--cw:19mm;gap:1.3mm}
  .cards .pc{--depth:0 0 transparent}
  table{width:100%;border-collapse:collapse;text-align:left;font-size:10pt;line-height:1.15}
  thead th{font-size:9pt;color:#575f5c;font-weight:550;border-bottom:.3mm solid #7f8783;padding-bottom:2.7mm}
  td,th{padding:0}
  tr>:first-child{width:16mm}
  tr>:nth-child(2){width:38mm}
  tr>:last-child{width:49mm}
  tbody td:first-child{font:800 11.5pt/1 Rank,Arial,sans-serif}
  tbody th{font-weight:600}
  tbody tr{height:8.7mm;border-bottom:.18mm solid #cfd3d1}
  tbody td:nth-child(3){color:#444b48}
  .hand{display:flex;gap:2.4mm}
  .face{font-size:10.5pt;gap:0;vertical-align:middle}
  .face.hot{color:var(--accent)}
  article{display:grid;grid-auto-flow:column;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,auto);gap:4.5mm 10mm}
  footer{border-top:.3mm solid #858d89;padding-top:3mm;font-size:8.7pt;line-height:1.1;color:#4e5753;justify-content:space-between}
  footer b{font-weight:500}
  :lang(en) body{font-size:9.8pt;line-height:1.37}
  :lang(en) article{gap:3.5mm 9mm}
  :lang(en) h2{letter-spacing:-.015em}
`;

async function main(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({colorScheme:'light',reducedMotion:'reduce'});
    await page.emulateMedia({media:'print'});
    for (const lang of ['zh-CN','en']){
      // Bootstrap the same offline renderer, card art and type as the proof.
      const source=pathToFileURL(path.join(dir,'proof.html'));
      source.searchParams.set('lang',lang);
      await page.goto(source.href);
      await page.evaluate(()=>document.head.querySelectorAll('style').forEach(node=>node.remove()));
      await page.addStyleTag({content:style});
      await page.evaluate(drawSheet);
      const gap=await page.evaluate(async()=>{
        await new Promise(requestAnimationFrame);
        await document.fonts.ready;
        await Promise.all([...document.images].map(i=>i.decode()));
        const cards=document.querySelectorAll('.cards .pc');
        for(const element of cards){
          const rect=element.getBoundingClientRect();
          if(Math.abs(rect.height/rect.width-1.4)>.01)throw Error('Invalid card aspect ratio');
        }
        const nodes=Array.from(document.querySelector('main').children);
        const boxes=nodes.map(n=>n.getBoundingClientRect());
        return Math.min(...boxes.slice(1).map((b,i)=>b.top-boxes[i].bottom));
      });
      if(gap<5)throw Error('Tight page or overflow in '+lang+' (gap '+gap+'px)');
      const target=path.join(dir,'rules-print.'+lang+'.pdf');
      await page.pdf({path:target,preferCSSPageSize:true,printBackground:true,tagged:true});
      console.log(target,Math.round(gap)+'px between sections');
    }
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
