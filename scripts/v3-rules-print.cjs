// Standalone A4 reference in each supported language. Use the same local
// Chrome and PLAYWRIGHT_MODULE override as tests/v3-browser.cjs.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const dir=path.join(__dirname,'..','v3');
const sheets=require('./v3-rules-sheet.cjs');

function drawSheet(copy){
  const {t,lang,brandName,coverHand,card,face,kind}=V3;
  const {title,standard,opening,example,columns,conditions,topics}=copy;
  if(columns.length!==4||conditions.length!==8||topics.length!==6)throw Error('Incomplete reference for '+lang);
  if(GK.VERSION!=='1.0.0')throw Error('Recheck the quick reference against the new standard.');
  // These are the hands in the opening practice on the home page.
  const game=new GK.Game(103,{first:0,record:false});
  game.play(0,coverHand);
  game.aiStep();
  const [attack,defense]=game.lastCombat.moves;
  if(attack.wild.as!==25||attack.score!==5||defense.score!==3)throw Error('Opening example changed.');
  const cards=coverHand.map(id=>card(id,{level:2,move:attack})).join('');
  const rows=[
    [12,25,38,51,13],[5,18,31,44],[10,23,36],[30,31,32],
    [40,45,50],[2,16,30],[7,20,37],[1,19,37]
  ];
  document.title=brandName+' · '+title;
  document.body.dataset.page='reference';
  const row=(ids,index)=>{
    const definition=conditions[index];
    const move=GK.evaluate(ids,2);
    if(move.score!==7-index)throw Error('Score examples out of date');
    return `<tr><td>${move.score}</td><th scope="row">${kind(move.kind)}</th><td>${definition}</td>
      <td><div class="hand">${ids.map(id=>face(id)).join('')}</div></td></tr>`;
  };
  const sections=topics.map(([label,text])=>`<section><h2>${label}</h2><p>${text}</p></section>`);
  document.body.innerHTML=`<main>
    <header><img src="petal.svg" alt=""><h1>${brandName}</h1><strong>${title}</strong></header>
    <section class="opening">
      <div class="cards">${cards}</div>
      <div><h2>${opening}</h2>
        <p>${example.join('<br>').replace('{wild}',face(13)).replace('{ace}',face(25))}</p>
      </div>
    </section>
    <table>
      <thead><tr>${columns.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(row).join('')}</tbody>
    </table>
    <article>${sections.join('')}</article>
    <footer><b>${standard}　/　V3</b>
      <a href="https://lucienzhu.github.io/3card-royale/rules.html?lang=${lang}">${t('完整规则','Full rules')} ↗</a>
    </footer>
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
  main{font-variant-ligatures:none}
  footer a{color:var(--accent);font-weight:550}
  :is(:lang(en),:lang(es)) body{font-size:9.8pt;line-height:1.37}
  :is(:lang(en),:lang(es)) article{gap:3.5mm 9mm}
  :is(:lang(en),:lang(es)) h2{letter-spacing:-.015em}
  :lang(es) body{font-size:9.4pt;line-height:1.31}
  :lang(es) table{font-size:9.4pt}
  :lang(ja) body{font:9.4pt/1.45 -apple-system,"Helvetica Neue","Hiragino Sans","Yu Gothic",sans-serif}
  :lang(ja) table{font-size:9pt}
  :lang(ko) body{font:10pt/1.4 -apple-system,"Helvetica Neue","Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all}
  :is(:lang(ja),:lang(ko)) article{gap:3mm 9mm}
`;

async function main(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({colorScheme:'light',reducedMotion:'reduce'});
    await page.emulateMedia({media:'print'});
    for(const [lang,copy] of Object.entries(sheets)){
      // Bootstrap the same offline renderer, card art and type as the proof.
      const source=pathToFileURL(path.join(dir,'proof.html'));
      source.searchParams.set('lang',lang);
      await page.goto(source.href);
      await page.evaluate(()=>document.head.querySelectorAll('style').forEach(node=>node.remove()));
      await page.addStyleTag({content:style});
      await page.evaluate(drawSheet,copy);
      const gap=await page.evaluate(async()=>{
        await new Promise(requestAnimationFrame);
        await document.fonts.ready;
        await Promise.all([...document.images].map(i=>i.decode()));
        const cards=document.querySelectorAll('.cards .pc');
        for(const element of cards){
          const rect=element.getBoundingClientRect();
          if(Math.abs(rect.height/rect.width-1.4)>.01)throw Error('Invalid card aspect ratio');
        }
        const main=document.querySelector('main');
        if(document.querySelectorAll('tbody tr').length!==8||cards.length!==3)throw Error('Missing hand example');
        for(const node of [main,...main.querySelectorAll('td,th,p,h2')]){
          if(node.scrollWidth>node.clientWidth+1||node.scrollHeight>node.clientHeight+1)
            throw Error('Print overflow in '+V3.lang+' '+node.textContent.slice(0,50));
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
