// Render the same local SVG reliefs and faces used in a standard deal.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'..','v3');
async function print(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage();
    await page.goto(pathToFileURL(path.join(dir,'atlas.html')).href);
    const count=await page.evaluate(async()=>{
      await document.fonts.ready;
      const art=new Set();
      for(const face of document.querySelectorAll('figure')){
        if(face.scrollWidth>face.clientWidth+1||face.scrollHeight>face.clientHeight+1)throw Error(face.textContent);
        const plate=getComputedStyle(face.querySelector('.engraving')).backgroundImage;
        art.add(plate.slice(5,-2));
      }
      await Promise.all([...art].map(url=>{
        const img=new Image();
        img.src=url;
        return img.decode();
      }));
      const nodes=Array.from(document.querySelector('main').children,n=>n.getBoundingClientRect());
      if(nodes.some((r,i)=>i&&r.top<nodes[i-1].bottom))throw Error('Atlas overflow');
      return art.size;
    });
    assert.equal(count,52);
    await page.pdf({path:path.join(dir,'atlas.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true});
    console.log(count+' reliefs printed on A3.');
  }finally{await browser.close()}
}
print().catch(error=>{console.error(error);process.exitCode=1});
