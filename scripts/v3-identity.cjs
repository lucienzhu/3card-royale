// Self-contained V3 assets for print, browsers and home screens.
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
// The three bracts share a contour. The gold inlay and the single-ink
// aperture both use the card heart, optically centred on their junction.
const {SZSuit}=(()=>{
  const scope={window:{}};
  require('node:vm').runInNewContext(read('app/card-face.js'),scope);
  return scope.window;
})();
const outline='M60 3C76 21 100 38 84.25 55C106.85 49.86 109.57 79.14 117.16 102C93.57 106.86 66.85 119.14 60 97C53.15 119.14 26.43 106.86 2.84 102C10.43 79.14 13.15 49.86 35.75 55C20 38 44 21 60 3Z';
const pip=SZSuit.svg(1).match(/<path d="([^"]+)"/)[1];
const round=n=>+n.toFixed(2);
const foil=`<defs>
  <linearGradient id="heart-gold" x1=".08" y1=".09" x2=".89" y2=".95">
    <stop stop-color="#edb748"/><stop offset=".38" stop-color="#ffe49a"/>
    <stop offset=".64" stop-color="${ds.brand.gold}"/><stop offset="1" stop-color="#da9e37"/>
  </linearGradient>
</defs>`;
function mark(color,size=2.02,finish='gold') {
  const heart=pip.replace(/([\d.]+) ([\d.]+)/g,(_,x,y)=>round(60+(x-12)*size)+' '+round(61+(y-10)*size));
  if(finish==='open')return `<path fill-rule="evenodd" fill="${color}" d="${outline}${heart}"/>`;
  const gradient=finish==='gold';
  const centre=gradient?'url(#heart-gold)':finish==='rival'?ds.brand.red:ds.brand.gold;
  return `${gradient?foil:''}<path class="petals" fill="${color}" d="${outline}"/>
<path fill="${centre}" d="${heart}"/>`;
}
const label='深圳花牌 · 3Card Royale';
const red=ds.brand.red;
write('petal',svg('0 0 120 120',label,mark(red)));
write('petal-gold',svg('0 0 120 120',label,mark(ds.light.gold,2.02,'rival')));
write('mono',svg('0 0 120 120',label,mark('currentColor',2.02,'open')));
// Use a larger, flat gold inlay at tab size. The system crops app icons itself.
write('favicon',svg('0 0 120 120',label,`<style>@media(prefers-color-scheme:dark){.petals{fill:${ds.dark.redText}}}</style>
${mark(red,2.18,'small')}`));
write('app-icon',svg('0 0 160 160',label,`<defs>
  <linearGradient id="paper" x1=".13" y1="0" x2=".85" y2="1">
    <stop stop-color="#fff1cf"/><stop offset=".58" stop-color="#f5e1b2"/><stop offset="1" stop-color="${ds.brand.goldBase}"/>
  </linearGradient>
</defs>
<rect width="160" height="160" fill="url(#paper)"/>
<g transform="translate(20 22)">${mark(red)}</g>`));
for(const mode of ['light','dark']){
  const ink=ds[mode].ink;
  // English navigation at its native size: 26px flower, 7px gap, 120px wordmark.
  // Align the cap height with the heart, allowing for the descender on the y.
  write('signature-en-'+mode,svg('0 0 153 26','3Card Royale',
    `<g transform="scale(.216667)">${content(read('v3/petal.svg'))}</g>
<g fill="${ink}" transform="translate(32.92 19.13) scale(.192092)">${word('en')}</g>`));
  write('signature-'+mode,svg('0 0 568 164','深圳花牌 · 3Card Royale',
    `<g transform="translate(5 14) scale(1.06)">${content(read('v3/petal.svg'))}</g>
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
