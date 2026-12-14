// Rebuild the 52 paper reliefs and the bilingual deck index. Ships without a build step.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const GK=require('../gamecore.js');
const dir=path.join(__dirname,'..','v3');
const inks={
  light:'#ffffff',edge:'#a4a39b',paper:['#fffefa','#e9e7e0'],
  // Reserve the deepest values for narrow ribs that would dissolve at hand size.
  lead:'#83847d',alloy:['#93958f','#d0d0ca','#82857f'],flank:['#767970','#a3a49b'],
  side:['#bdbbb4','#d8d6cf'],shade:['#918f88','#b6b3ab'],
  mist:['#f3f2ef','#e6e4df'],glass:['#babbb4','#f1f0eb','#9e9e97']
};
const clean=s=>String(s).replace(/-?\d+\.\d{3,}/g,v=>String(+Number(v).toFixed(2)));
const ink=k=>Array.isArray(inks[k])?'url(#'+k+')':inks[k]||k;
function defs(art){
  const ids=Object.keys(inks).filter(k=>art.includes('url(#'+k+')'));
  return ids.map(k=>{
    const colors=inks[k];
    const stops=colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('');
    return `<linearGradient id="${k}" x2="${k==='paper'?'.45':'1'}" y2="${k==='paper'?'.85':'.22'}">${stops}</linearGradient>`;
  }).join('\n');
}
// Zero-width or zero-height strokes cannot use objectBoundingBox gradients.
const pen={paper:'#f8f7f4',side:'#c3c1ba',shade:'#9f9e97',mist:'#e8e7e2',glass:'#cecec8'};
const attr=s=>s?' '+s:'';
const shape=(name,geometry,color='paper',extra)=>`<${name} ${geometry} fill="${ink(color)}"${attr(extra)}/>`;
const tools={
  path:(d,c,a)=>shape('path',`d="${d}"`,c,a),
  rect:(x,y,w,h,c,a)=>shape('rect',`x="${x}" y="${y}" width="${w}" height="${h}"`,c,a),
  circle:(x,y,r,c,a)=>shape('circle',`cx="${x}" cy="${y}" r="${r}"`,c,a),
  ellipse:(x,y,rx,ry,c,a)=>shape('ellipse',`cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`,c,a),
  group:(transform,children,a)=>`<g${transform?' transform="'+transform+'"':''}${attr(a)}>${children}</g>`,
  repeat:(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),
  line:(d,c='edge',w=1,a)=>shape('path',`d="${d}"`,'none',`stroke="${pen[c]||ink(c)}" stroke-width="${w}"${attr(a)}`)
};
// All horizons use the same elevation. Reflections are clipped copies of the
// actual profile. Only the water is broken up into horizontal ripples.
const shore={
  spade:{2:'sea',3:'sea',6:'sea'},
  heart:{A:'sea',9:'lake',Q:'lake',K:'lake'},
  club:{A:'sea',2:'sea',3:'lake',4:'lake',9:'sea',J:'sea',Q:'lake'},
  diamond:{A:'sea',3:'lake',4:'lake',5:'lake',6:'lake',8:'marsh',10:'beach',J:'sea',Q:'sea'}
};
function elevation(art,suit,rank){
  const kind=shore[suit][rank]||'land';
  const water=kind!=='land';
  const {path,line,rect,repeat}=tools;
  const pool=kind==='lake';
  // A quiet lake holds the image longer. At sea shorten it and use
  // shorter, more frequent breaks in the reflected edges.
  const depth=pool ? .92 : .72;
  const floor=water?'#e8e7e2':'#efeee9';
  let ground=rect(0,281,300,59,'url(#ground)');
  if(water){
    ground+='<g mask="url(#ripple)"><use href="#profile" transform="translate(0 281) scale(1 -'+depth+') translate(0 -281)"/></g>';
    ground+=repeat(pool?6:9,i=>{
      const y=284+i*(pool?6.7:4.8)+i*i*.124;
      return repeat(3,j=>{
        const x=(i*79+j*111)%347-53;
        const w=(pool?56:27)+(i*23+j*17)%43;
        const h=(pool?1.1:1.55)+i*.09;
        return path(`M${x} ${y+j%2}l${w*.75} -.5 ${w*.25} .65 ${-w*.8} ${h}Z`,'light','opacity=".86"');
      });
    });
    if(kind==='marsh')ground+=path('M0 305C40 298 112 309 167 302Q195 301 210 304Q82 313 0 311ZM67 325Q190 315 300 311V340H0Z','paper');
    if(kind==='beach')ground+=path('M0 302C68 307 166 340 300 315V340H0Z','paper')+line('M0 305C63 310 187 342 300 319','light',2);
  }else{
    // Short contact shadow and a paper lip, free of diagonal seams.
    ground+=line('M0 282H300','light',1.6)+line('M0 287H300','light',.9,'opacity=".65"');
  }
  return '<defs>'+
    '<linearGradient id="ground" x2="0" y2="1">'+
      (water?'':'<stop stop-color="#cccac3"/>')+
      '<stop offset="'+(water?0:.12)+'" stop-color="'+floor+'"/><stop offset="1" stop-color="#faf9f6"/></linearGradient>'+
    (water?'<linearGradient id="fade" x2="0" y2="1">'+
      '<stop stop-color="white" stop-opacity=".6"/><stop offset=".48" stop-color="white" stop-opacity="'+(pool ? .28 : .2)+'"/>'+
      '<stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>'+
      '<mask maskUnits="userSpaceOnUse" x="0" y="281" width="300" height="59" id="ripple"><rect y="281" width="300" height="59" fill="url(#fade)"/></mask>':'')+
    '</defs><g id="profile" stroke-linejoin="round" stroke-linecap="round">'+art+'</g>'+ground+
    line('M0 281H300','edge',1.25,'opacity=".68"');
}
function write(file,data){
  const target=path.join(dir,file);
  if(process.argv.includes('--check')){
    assert.ok(fs.readFileSync(target,'utf8')===data,'Rebuild '+file+' with node scripts/v3-landmarks.cjs');
  }else fs.writeFileSync(target,data);
}
const suits=['spade','heart','club','diamond'];
const only=process.argv.find(arg=>arg.startsWith('--suit='))?.split('=')[1];
if(only)assert.ok(suits.includes(only));
const artworks=new Set(),names=new Set(),records=[];
fs.mkdirSync(path.join(dir,'landmarks'),{recursive:true});
for(const [suit,key] of suits.entries()){
  if(only&&only!==key)continue;
  const cards=require('./landmarks/'+key+'.cjs')(tools);
  assert.equal(cards.length,13,key);
  for(const {rank,zh,en,area,district,note,detail,art} of cards){
    const r=Array.from({length:13},(_,i)=>i+2).find(n=>GK.rankLabel(n)===String(rank));
    assert.ok(r&&[zh,en,area,district,note,detail,art].every(s=>typeof s==='string'&&s.trim()),key+rank);
    const id=suit*13+r-2;
    const file='landmarks/'+key+'-'+rank+'.svg';
    assert.ok(!records[id]&&!artworks.has(art)&&!names.has(zh),'Duplicate '+file+' '+zh);
    assert.doesNotMatch(art,/undefined|NaN|Infinity|<image|<script|\[object /,file);
    assert.doesNotMatch(art,/\b(?:width|height|r|rx|ry)="-/,file+' has negative dimensions');
    const drawing=clean(elevation(art,key,rank)).replaceAll('><','>\n<');
    write(file,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 340" preserveAspectRatio="xMidYMax meet">
<title>${zh.replaceAll('&','&amp;')}</title>
<defs>
${defs(drawing)}
</defs>
${drawing}
</svg>\n`);
    artworks.add(art);names.add(zh);
    records[id]={zh,en,area,district:district.replace(' New District','').replace("'",'’'),note,detail};
  }
}
if(!only){
  assert.equal(artworks.size,52);
  write('landmarks.js','// Generated by scripts/v3-landmarks.cjs. Indexed by physical card ID.\nwindow.SZLandmarks=[\n'+
    records.map(rec=>'  '+JSON.stringify(rec)).join(',\n')+'\n];\n');
}
console.log(artworks.size+' individual landmark reliefs verified.');
