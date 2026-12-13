// Rasterize the full-bleed square artwork. Do not bake in the OS corner mask.
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs'), path=require('node:path');
const dir=path.resolve(__dirname,'../v3');
const src='data:image/svg+xml;base64,'+fs.readFileSync(path.join(dir,'app-icon.svg')).toString('base64');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage();
    for(const [size,name] of [[180,'apple-touch-icon.png'],[1024,'app-icon.png']]){
      const file=path.join(dir,name);
      const existing=process.argv.includes('--check')?'data:image/png;base64,'+fs.readFileSync(file).toString('base64'):null;
      await page.setViewportSize({width:size,height:size});
      await page.evaluate(async ({size,src,existing})=>{
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=size;
        const ctx=canvas.getContext('2d',{alpha:false});
        const img=new Image();
        img.src=src;
        await img.decode();
        ctx.drawImage(img,0,0,size,size);
        if(!existing){
          document.body.style.margin='0';
          document.body.replaceChildren(canvas);
          return;
        }
        const pixels=()=>ctx.getImageData(0,0,size,size).data;
        const expected=pixels();
        img.src=existing;
        await img.decode();
        if(img.naturalWidth!==size||img.naturalHeight!==size)throw Error('Unexpected icon size');
        ctx.drawImage(img,0,0);
        const actual=pixels();
        // Allow minor edge antialiasing differences across Chrome versions.
        let delta=0;
        for(let i=0;i<actual.length;i++)delta+=Math.abs(actual[i]-expected[i]);
        if(delta/actual.length>.5)throw Error('Refresh icons with node scripts/v3-icons.cjs');
      },{size,src,existing});
      if(!existing)await page.screenshot({path:file});
      console.log(name,size);
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
