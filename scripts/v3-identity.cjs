// Rebuild the V3 files from the project's canonical mark, lettering and tokens.
// All three exports are self-contained for offline use, without fonts or scripts.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8').trim();
const {SZBloomAssets:art,SZThemeTokens:ds}=(()=>{
  const scope={window:{}};
  for(const name of ['theme-tokens','bloom-assets'])require('node:vm').runInNewContext(read('app/'+name+'.js'),scope);
  return scope.window;
})();
const content=svg=>svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'));
const flower=content(read('brand-mark.svg')).replace(/^<rect[^>]*\/>/,'');
const word=lang=>content(read('assets/wordmark-'+lang+'.svg')).replaceAll('currentColor','inherit');
const svg=(box,title,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="${title}">\n${inner}\n</svg>\n`;
function write(name,asset){
  const file=path.join(root,'v3',name+'.svg');
  if(process.argv.includes('--check'))require('node:assert/strict').ok(fs.readFileSync(file,'utf8')===asset,'Refresh '+name+' with node scripts/v3-identity.cjs');
  else fs.writeFileSync(file,asset);
}
for(const mode of ['light','dark']){
  const ink=ds[mode].ink;
  write('signature-'+mode,svg('0 0 568 164','深圳花牌 · 3Card Royale',
    `<g transform="translate(-40 -41) scale(3.5)">${flower}</g>
<g fill="${ink}" transform="translate(157 99)">${word('zh')}</g>
<g fill="${mode==='light'?ds.light.greenText:ds.brand.goldBase}" transform="translate(161 147) scale(.305)">${word('en')}</g>`));
}
// Offset to leave room for the index. The etched contour starts behind the
// stamp and repeats exactly the same bract at 120-degree intervals.
const curves=Array.from({length:28},(_,i)=>{
  const k=1+i*.134;
  return `<use href="#blade" stroke-width="${(.29/k).toFixed(4)}" transform="scale(${k.toFixed(3)}) translate(-32 -36)"/>`;
}).join('\n');
write('flower-stock',svg('0 0 100 140','深圳花牌 · 三角梅纹样',`<defs>
  <linearGradient id="stock" x2=".64" y2="1"><stop stop-color="#fff6d6"/><stop offset=".44" stop-color="#f7e1a5"/><stop offset=".85" stop-color="${ds.brand.goldBase}"/><stop offset="1" stop-color="#fae4aa"/></linearGradient>
  <linearGradient id="fade" x2=".76" y2="1"><stop offset=".28" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#fff"/></linearGradient>
  <mask id="corner"><rect width="100" height="140" rx="8.6" fill="url(#fade)"/></mask>
  <g id="blade">${art.bract.replace(/fill="[^"]+"/,'fill="none"')}</g>
  <g id="lines">${curves}</g>
</defs>
<rect width="100" height="140" rx="8.6" fill="url(#stock)"/>
<g mask="url(#corner)" stroke="#90570d" opacity=".27">
  ${[0,120,240].map(a=>`<use href="#lines" transform="translate(56 84) rotate(${a})"/>`).join('\n  ')}
</g>
<g transform="translate(56 84) scale(1.64) translate(-32 -35.2)">${flower}</g>`));
