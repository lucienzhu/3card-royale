// Render the same local SVG reliefs and faces used in a standard deal.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'..','v3');
const origin='https://lucienzhu.github.io/3card-royale/';

async function load(page,file,lang){
  const url=pathToFileURL(path.join(dir,file));
  url.searchParams.set('lang',lang);
  await page.goto(url.href);
  assert.equal(await page.getAttribute('html','lang'),lang);
  return page.evaluate(async()=>{
    const plates=new Set([...document.querySelectorAll('.engraving,.imprint')].map(
      el=>getComputedStyle(el).backgroundImage.slice(5,-2)));
    await Promise.all([...plates].map(url=>{
      const img=new Image();
      img.src=url;
      return img.decode();
    }));
    await Promise.all([...document.images].map(img=>img.decode()));
    await document.fonts.ready;
    for(const el of document.querySelectorAll('main,header,footer,section a,figure,figcaption,#swatches div')){
      if(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)throw Error('Print overflow: '+el.textContent.trim().slice(0,100));
    }
    const boxes=Array.from(document.querySelector('main').children,n=>n.getBoundingClientRect());
    if(boxes.some((r,i)=>i&&r.top<boxes[i-1].bottom))throw Error('Overlapping print sections');
    return plates.size;
  });
}

async function print(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({colorScheme:'light',reducedMotion:'reduce'});
    await page.emulateMedia({media:'print'});
    async function save(name,lang){
      const file=path.join(dir,name+'.'+lang+'.pdf');
      await page.pdf({path:file,preferCSSPageSize:true,printBackground:true,tagged:true});
      // Preserve previously published links and bookmarks.
      if(lang==='zh-CN')fs.copyFileSync(file,path.join(dir,name+'.pdf'));
    }
    for(const lang of ['zh-CN','en','ja','ko','es']){
      assert.equal(await load(page,'atlas.html',lang),52);
      const count=await page.evaluate(({lang,origin})=>{
        // The HTML works offline. PDF links return to the same language on Pages.
        const links=new Set();
        for(const link of document.querySelectorAll('section a')){
          const target=new URL(link.getAttribute('href'),origin);
          const key=target.searchParams.get('card');
          if(target.searchParams.get('lang')!==lang||
             !getComputedStyle(link.querySelector('.engraving')).backgroundImage.includes('/'+key+'.svg'))throw Error(key);
          link.href=target.href;
          const label=link.querySelector('figcaption');
          if(!label.textContent||label.clientHeight>parseFloat(getComputedStyle(label).lineHeight)*2+1)throw Error('Check '+key+' '+label.textContent);
          links.add(key);
        }
        return links.size;
      },{lang,origin});
      assert.equal(count,52);
      await save('atlas',lang);
      await load(page,'proof.html',lang);
      assert.equal(await page.locator('#cards .pc').count(),6);
      await page.evaluate(()=>{
        const mm=96/25.4;
        for(const face of document.querySelectorAll('#cards .pc')){
          const r=face.getBoundingClientRect();
          if(Math.abs(r.width/mm-63)>.05||Math.abs(r.height/mm-88)>.05)throw Error('Proof dimensions');
        }
        if(Math.abs(document.querySelector('.scale').getBoundingClientRect().width/mm-50)>.05)throw Error('Scale dimensions');
      });
      await save('card-proof',lang);
      console.log(lang,'printed 52 linked reliefs on A3 and 6 proof cards on A4.');
    }
  }finally{await browser.close()}
}
print().catch(error=>{console.error(error);process.exitCode=1});
