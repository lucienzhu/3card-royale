// Export complete card faces from the live component, including the rank font.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const target=process.argv[2];
if(!target)throw Error('Usage: node scripts/v3-export.cjs <output-directory>');
async function render(){
  fs.mkdirSync(target,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:300,height:420},deviceScaleFactor:3,reducedMotion:'reduce'});
    await page.goto(pathToFileURL(path.join(__dirname,'..','v3','deck.html')).href);
    await page.addStyleTag({content:'html,body{margin:0;padding:0;background:transparent;overflow:hidden}body{--cw:300px;--depth:0 0 transparent}'});
    const entries=await page.evaluate(async()=>{
      document.body.replaceChildren();
      const cards=SZLandmarks.map((place,id)=>{
        const rank=GK.rankLabel(GK.rank(id)),suit=GK.suit(id);
        const name=['spade','heart','club','diamond'][suit]+'-'+rank;
        return {file:name+'-'+place.zh,src:'landmarks/'+name+'.svg',html:V3.card(id)};
      });
      cards.push({file:'back',src:'petal.svg',html:V3.card(null,{back:true})});
      await Promise.all(cards.map(({src})=>{
        const img=new Image();
        img.src=src;
        return img.decode();
      }));
      await document.fonts.load('800 82px Rank');
      return cards;
    });
    assert.equal(entries.length,53);
    for(const entry of entries){
      await page.evaluate(html=>{document.body.innerHTML=html},entry.html);
      const png=await page.screenshot({path:path.join(target,entry.file+'.png'),omitBackground:true,animations:'disabled'});
      assert.equal(png.readUInt32BE(16),900);
      assert.equal(png.readUInt32BE(20),1260);
    }
    console.log('Exported 52 faces and one back, 900 × 1260 px.');
  }finally{await browser.close()}
}
render().catch(error=>{console.error(error);process.exitCode=1});
