// Shenzhen playing cards. All paths are drawn here in print coordinates.
// Build once to share the same vector plates across HTML, print and the live table.
'use strict';
const fs=require('node:fs'),root=require('node:path').join(__dirname,'../v3/plates/');
const rnd=n=>Math.round(n*100)/100;
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,c,stroke='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const stroke=(d,c,w)=>path(d,'none',c,w);
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const group=(tr,html)=>`<g transform="${tr}">${html}</g>`;
const alpha=(n,html)=>`<g opacity="${n}">${html}</g>`;
const disc=(x,y,r,c,l='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${l}" stroke-width="${w}"/>`;
const clip=(name,d,html)=>`<clipPath id="${name}"><path d="${d}"/></clipPath><g clip-path="url(#${name})">${html}</g>`;
const grad=(id,colors,x=0,y=1)=>`<linearGradient id="${id}" x2="${x}" y2="${y}">${colors.map((c,i)=>`<stop offset="${rnd(i/(colors.length-1))}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const save=(name,html,view='0 0 320 448')=>{
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}">${html}</svg>\n`;
  if(process.argv.includes('--check'))require('node:assert/strict').ok(fs.readFileSync(root+name+'.svg','utf8')===svg,name);
  else fs.writeFileSync(root+name+'.svg',svg);
};
const paper='#fffaf0',gold='#b78536',honey='#ecc469',pearl='#ffffeb',jade='#0c483e',forest='#082e29';
const foil=grad('foil',['#9f7228','#eacf88','#aa7c34','#f5d68a','#99691f'],.88,.55);
const sun=grad('sun',['#fce9b0','#eda947'],.6,1);
const ink='url(#foil)';
const bract='M0 1 C-28 -15 -51 -42 -34 -72 C-24 -89 -10 -98 0 -114 C11 -97 27 -87 35 -71 C52 -41 27 -14 0 1Z';
const three=f=>series(3,i=>group('rotate('+120*i+')',f(i)));
// Contours of the three bracts are also the common security pattern on the back.
const rosette=(n,start,delta,shade,w,turn=0)=>three(()=>series(n,i=>{
  const k=rnd(start+delta*i);
  return group('rotate('+rnd(turn*i)+') scale('+k+')',stroke(bract,shade,rnd(w/k)));
}));
const petals=three(i=>{
 const tones=[['#d14468','#bc2c59','#931844'],['#d2395d','#b42150','#912043'],['#ed647b','#d93965','#ac1b48']][i];
 const v=series(15,j=>{
   const k=rnd((j+1)/16),d=rnd(1+6*k),y=rnd(-16-92*k);
   return stroke(`M0 ${y} Q-17 ${y-4} -47 ${y-45} M0 ${y+5} Q${d} ${y+2} 44 ${y-38}`,'#ffe2bc',.79);
 });
 return path(bract,tones[0],gold,1)+clip('p'+i,bract,
  path('M0 0 Q8 -44 0 -114 L48 -59 L51 -20Z',tones[1])+
  path('M0 1Q-26 -38 -32 -83L-51 -30Z M0 1 L40 -56 L37 -12Z',tones[2])+
  path('M-39 -55L0 -114Q-6 -103 -8 -74Z',i===2?'#ff9191':'#ef6483')+
  alpha(.48,v)+stroke('M0 -4Q8 -53 0 -114','#ffd893',1.05)
 );
});
const floret=group('translate(0 -16)',series(5,j=>group('rotate('+72*j+')',path('M0 0Q-6 -3 -4 -8L0 -11L4 -8Q6 -4 0 0Z',pearl))))+disc(0,-16,4.5,honey,gold,.75)+disc(0,-16,1.7,'#8b5322');
const bloom=petals+three(()=>floret);
const sparks=series(72,i=>group('rotate('+i*5+')',stroke('M0 -116v'+(i%3?-4:-10),ink,i%3?.85:1.45)));
const grain=grad('warm',['#fff5cc','#efd08b','#f4dc9f','#e9bb68'],.95,.3);
const seal=group('translate(160 230)',alpha(.51,rosette(52,.95,.037,gold,.67,.36))+disc(0,0,113,'none',ink,1)+sparks+group('scale(.98)',bloom));
save('wild',foil+grain+box(0,0,320,448,'url(#warm)')+seal);
save('bloom',foil+group('translate(130 139)',bloom),'0 0 260 260');
const border=(c,d)=>`<rect x="10" y="10" width="300" height="428" rx="12" fill="none" stroke="${c}" stroke-width="1.8"/>`+
  [0,180].map(a=>group('rotate('+a+' 160 224)',
    stroke('M84 17h56l5 5h30l5 -5h97l26 26v93m0 -8v71l-6 7v36l6 6v112',c,.88)+
    stroke('M276 21h22v22m-8 -13l-6 -6h11v11Z',c,1.2)+
    path('M160 12l5 5 -5 5 -5 -5Z',d)+disc(84,17,2,c)+disc(303,360,2,c)
  )).join('');
save('keyline',foil+border(ink,gold));
const back=group('translate(160 224)',alpha(.48,rosette(53,.65,.042,'#eacd8d',.8,.62))+disc(0,0,83,jade,honey,1.2)+
  group('scale(.65)',sparks+three(()=>path(bract,ink))+three(()=>floret)));
save('back',foil+grad('board',['#155a50','#093c35','#0d5145'],.5,1)+box(0,0,320,448,'url(#board)')+
  alpha(.24,series(50,i=>stroke('M0 '+(i*16-320)+'l320 320M0 '+(i*16)+'l320 -320','#98c8a6',.72)))+
  border(honey,honey)+back);
// An individual architectural drawing sits inside each suit.
const forms=[
 'M160 95C137 126 48 182 48 237C48 300 116 319 150 278Q148 313 119 345H201Q172 313 170 278C204 319 272 300 272 237C272 182 183 126 160 95Z',
 'M160 342C141 316 43 250 43 184C43 114 120 88 160 149C200 88 277 114 277 184C277 250 179 316 160 342Z',
 'M160 99C117 99 85 141 111 190C74 179 39 208 39 246C39 307 112 329 149 281Q145 316 119 345H201Q175 316 171 281C208 329 281 307 281 246C281 208 246 179 209 190C235 141 203 99 160 99Z',
 'M160 85L267 224L160 363L53 224Z'
];
const blue=[forest,jade,'#197263','#67a798','#bdd8c6','#ecedcf'];
const rose=['#70243b','#982749','#c5416b','#de8191','#edb9ad','#fae7ce'];
function towers(c){
  return series(36,i=>{
    const x=i*7+32,w=6+i%6,y=229-Math.round((Math.sin(i*217)+1)*19);
    return box(x,y,w,265-y,c[3])+box(x,y,2,265-y,c[4])+box(x+2,y-3,3,3,c[3]);
  });
}
function pingan(c){
 const shape='M160 93L172 137L185 242H135L148 137Z';
 return path(shape,c[2])+path('M160 93L172 137L185 242H160Z',c[0])+
    path('M160 93L148 137L135 242H148L153 153Z',c[3])+
    clip('tower',shape,series(24,i=>stroke('M133 '+(132+i*5)+'h54',c[4],.64)))+
    series(7,i=>stroke('M'+(154+i*2)+' 136L'+(146+i*4.6)+' 242',i<3?paper:c[1],1))+
    stroke('M136 242L148 137L160 93L172 137L185 242M160 92V242',paper,1.35)+
    path('M42 244Q100 244 127 229L185 239L221 225L277 235V265H42Z',c[1])+
    path('M45 225C114 244 126 199 193 220Q229 234 271 217L275 233Q230 248 192 234C121 210 110 262 45 239Z',c[0])+
    stroke('M45 224C114 244 126 199 193 220Q229 234 271 217',paper,3)+
    stroke('M47 229C113 249 126 204 193 225Q229 239 271 222',honey,1.5)+
    box(118,233,26,21,honey)+box(144,231,26,24,rose[2])+
    series(24,i=>stroke('M'+(61+i*8.7)+' 242v14',paper,.73));
}
function bamboo(c){
 const shape='M160 109C139 147 126 201 134 245H186C194 201 181 147 160 109Z';
 return path(shape,c[2])+clip('tower',shape,path('M160 109Q191 218 147 263H200V100Z',c[0])+
     path('M160 109Q126 180 164 275H120V110Z',c[3])+
     series(16,i=>stroke('M'+(101+i*8)+' 250Q'+(130+i*7)+' 160 '+(147+i*4)+' 108 M'+(101+i*8)+' 250Q'+(96+i*7)+' 160 '+(118+i*4)+' 108',paper,.8)))+
     stroke('M160 109C139 147 126 201 134 245',paper,2)+
     path('M56 261Q122 197 257 223Q222 230 208 261Z',c[1])+
     series(19,i=>stroke('M'+(80+i*8)+' 226l18 35m-15 0l27 -35',c[4],1))+
     path('M46 260Q117 194 266 222Q125 211 70 260Z',paper)+
     stroke('M56 260Q120 203 258 222',honey,2);
}
function wheel(c){
 return group('translate(159 200)',series(30,i=>group('rotate('+i*12+')',
  stroke('M0 -67L-14 -53L0 0L14 -53Z',c[1],1)+disc(0,-69,3.6,c[1],paper,.7)))+
  [55,61,66].map(r=>disc(0,0,r,'none',c[1],1.8)).join('')+
  path('M-6 -5L-36 73H-27L0 9L27 73H36L6 -5Z',c[0],paper,1)+disc(0,0,7,honey,c[1],2));
}
function harbor(c){
 return path('M54 253V210H70V244H84V186L104 190V251H124V170H136V183H142V250H190V192H206V225H265V284H54Z',c[2])+
  series(18,i=>stroke('M'+(81+i*9)+' 192v69',c[4],1.35))+
  path('M57 248Q73 217 121 225Q159 189 198 230Q234 222 252 248Z',c[1],paper,1.9)+
  series(9,i=>stroke('M'+(64+i*11)+' 251q22 -47 61 1',paper,1.5))+
  path('M85 255Q150 237 226 248L287 273H50Z',c[0]);
}
const names=['spade','heart','club','diamond'];
forms.forEach((s,i)=>{
 const c=i%2?rose:blue;
 const sky=grad('mist',[c[3],c[5],paper]);
 const art=box(0,0,320,448,'url(#mist)')+disc(i===0?132:191,i===2?153:177,23,'url(#sun)')+
   alpha(.45,series(21,j=>stroke('M40 '+(116+j*5)+'h260',pearl,.95)))+
   path('M36 243L86 189L122 216L209 177L289 213V294H35Z',c[4])+towers(c)+
   series(4,j=>{
    const x=[84,99,200,219][j],y=[199,175,184,202][j];
    return box(x,y,16,257-y,c[1])+box(x,y,6,257-y,c[3])+series(5,k=>stroke('M'+(x+4+k*2.2)+' '+(y+1)+'v65',c[4],.75));
   })+[pingan,wheel,bamboo,harbor][i](c)+
   box(26,255,275,104,c[0])+
   series(15,j=>stroke('M26 '+(258+j*6)+'q81 '+(j%3-2)*7+' 149 0t145 -3',j%3===0?honey:c[3],j<4?1.7:.9))+
   stroke('M42 256H281',paper,3)+
   group('translate('+(i===2?212:96)+' 275)',path('M-15 0H15L11 4H-10Z',paper)+path('M-11 -2L3 -27V-2Z',i%2===0?rose[2]:honey)+path('M5 -15L11 -2H5Z',paper));
 const outside=group('translate(160 222)',alpha(.53,series(16,j=>{
    const k=rnd(1.05+j*.022);
    return group('scale('+k+') translate(-160 -222)',stroke(s,gold,.54));
 })));
 const birds=series(3,j=>group('translate('+(i%2?107:186+j*12)+' '+(155+j*9)+')',path('M0 0Q6 0 8 3Q10 -1 17 -1Q10 1 8 6Q6 2 0 0',c[1])));
 const surround=clip('safe','M86 24H294V358H237V424H26V97H86Z',outside);
 save(names[i],foil+sky+sun+surround+path(s,paper,ink,5)+clip('s',s,art+birds)+stroke(s,c[0],1.8));
});
save('texture',`<filter id="n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".76" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="180" height="180" filter="url(#n)"/>`,'0 0 180 180');
