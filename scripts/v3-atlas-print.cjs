// Render the same local SVG reliefs and faces used in a standard deal.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'..','v3');
async function print(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({colorScheme:'light'});
    await page.emulateMedia({media:'print'});
    const save=file=>page.pdf({path:path.join(dir,file),preferCSSPageSize:true,printBackground:true,tagged:true});
    async function load(file){
      await page.goto(pathToFileURL(path.join(dir,file)).href);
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
        const main=document.querySelector('main');
        if(main.scrollHeight>main.clientHeight+1||main.scrollWidth>main.clientWidth+1)throw Error('Print overflow');
        return plates.size;
      });
    }
    assert.equal(await load('atlas.html'),52);
    const count=await page.evaluate(()=>{
      // HTML uses sibling links, even offline. The downloaded PDF needs
      // permanent public links independent of the machine that printed it.
      const links=new Set();
      for(const link of document.querySelectorAll('section a')){
        link.href=new URL(link.getAttribute('href'),'https://lucienzhu.github.io/3card-royale/').href;
        const key=new URL(link.href).searchParams.get('card');
        if(!getComputedStyle(link.querySelector('.engraving')).backgroundImage.includes('/'+key+'.svg'))throw Error(key);
        links.add(key);
      }
      for(const face of document.querySelectorAll('figure')){
        if(face.scrollWidth>face.clientWidth+1||face.scrollHeight>face.clientHeight+1)throw Error(face.textContent);
      }
      const nodes=Array.from(document.querySelector('main').children,n=>n.getBoundingClientRect());
      if(nodes.some((r,i)=>i&&r.top<nodes[i-1].bottom))throw Error('Atlas overflow');
      return links.size;
    });
    assert.equal(count,52);
    await save('atlas.pdf');
    await load('proof.html');
    assert.equal(await page.locator('#cards .pc').count(),6);
    await save('card-proof.pdf');
    console.log('Printed 52 linked reliefs on A3 and 6 proof cards on A4.');
  }finally{await browser.close()}
}
print().catch(error=>{console.error(error);process.exitCode=1});
