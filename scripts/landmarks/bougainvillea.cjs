'use strict';

// Insert a local wedge of colour BETWEEN existing foreground and background planes.
// Drawing units and the reflected profile belong to the original 300 by 340 plate.
const path=(d,c,o=1)=>'<path fill="'+c+'"'+(o<1?' opacity="'+o+'"':'')+' d="'+d+'"/>';
const g=(t,d,o=1)=>'<g transform="'+t+'" opacity="'+o+'">'+d+'</g>';
const put=(x,y,s,r,d,o=1)=>g('translate('+x+' '+y+') rotate('+r+') scale('+s+')',d,o);
const mist='#eae8e1',half='#d8d5cf',cold='#c9c6bf';
const rose='#bf4962',wine='#b9475e',lit='#de8593',light='#e7adb1';
const defs='<defs><linearGradient id="blush" x1="0" x2=".14" y1="0" y2="1">'+
 '<stop stop-color="#da7e8b"/><stop offset=".46" stop-color="#d8949b"/><stop offset="1" stop-color="#d4c8c2"/></linearGradient>'+
 '<linearGradient id="flankRose" x1="0" x2="1" y1=".2" y2=".4"><stop stop-color="#e3c6bf"/><stop offset=".6" stop-color="#d7838d"/><stop offset="1" stop-color="#ce999b"/></linearGradient></defs>';
const blush='url(#blush)',drift='url(#flankRose)';
// Slightly cupped paper bracts, shown at an angle. The bases are occluded by the next leaf.
function tip(x,y,k,r,side=0){
 const paper=side?
  path('M0 .35Q-2 -.2-1.05-2.25Q.3-1.55 0 .35Z',lit)+
  path('M-.14 .24Q-.18-1.54 2-1.72Q1.8-.18-.14 .24Z',wine)+
  path('M-.2 .35Q-1.34-.98-2.59-.77Q-2 .33-.2 .35Z',light):
  path('M-.1 .42Q-1.58-1.31 .4-2.97Q1.39-.87-.1 .42Z',lit)+
  path('M.03 .3Q.36-1.22 2.45-1.29Q2.06 .5 .03 .3Z',wine)+
  path('M-.22 .51Q-1.95 .54-2.61-1.29Q-.35-1.1-.22 .51Z',rose)+
  path('M-.39-.43L.16-.26 .02 .23Z','#fff7e5');
 return put(x,y,k,r,paper);
}
// Curves in the far distance merge into a single, broken plane at playing size.
const swatches=[
 path('M-7 .7Q-6-1.4-4-1Q-3.1-2.35-1.9-1.7Q.4-3.5 1-1.85Q2.45-2.05 2.8-.95Q4.6-1.1 5.55 .8L.8 2.1Z',drift,.89)+
 path('M-4.6-.4Q-3.2-.85-2.1.04Q-1.6-1.42 .26-1.5L1-.8Q2-1.11 2.25-.6L-.58 .82Z',wine,.58)+
 path('M3.7-.1Q5-1.53 6.43-.79Q5.6 .3 3.7-.1Z',lit,.8),
 path('M-5 1Q-4.35-1.3-2.5-.47Q-2.5-2 .4-1.53Q1.1-2.39 2.5-2.1Q2.6-1.35 4.5-.86L5 2Z',blush)+
 path('M-3.83-.34Q-3.07-1.77-1.67-1.14Q-2.77-.08-3.83-.34ZM.38-.95Q1.56-2.9 2.9-2.04L2-.43Z',wine,.7),
 path('M-7.1 1Q-6.1-.85-4-.85Q-2.35-2.48-.67-1.28Q.51-3.49 2.18-1.66Q4.1-2.4 4.8-.64L7 1.2L-.2 2Z',blush,.88)+
 tip(.6,.13,.97,12)+tip(3.65,-.27,.66,35,1)+tip(-3.1,-.42,.61,-25,1)+
 path('M-6.3 .56Q-5.35-.83-3.19.37Q-1.95-.44-.2 .32Q2.57-.49 3.47 1.4Z',light,.72),
 path('M-6 1.8Q-6.3-1-4.68-1Q-3.3-2.49-1.68-1.52Q.9-3.1 2.3-.35Q4-1.67 6.6 1.23Z',drift,.8)+
 tip(-2.1,-.15,.88,-13)+tip(.73,-.16,.74,19,1)+tip(-4.55,.25,.63,-51,1)+
 path('M2.25 .07Q3-1.43 4.96-1.05Q4.55-.2 2.25 .07Z',rose,.65)
];
function bloom(x,y,k,r,kind,opacity=.91){return put(x,y,k,r,swatches[kind],opacity)}
const beds={};
// A soft line of planting on the landward side, in front of the buildings
// and clipped by the curb. Both trees remain in front of this low planting.
beds.tower =
 path('M28 280Q30 276 34 277Q37 272 41 274Q43 271 47 272Q50 270 53 273Q57 272 62 277V280Z',mist)+
 path('M28 280Q32 275 36 276Q37 273 42 274Q45 272 49 274Q55 272 57 276L62 279Z',half)+
 bloom(46.8,275,.76,-8,2)+bloom(38.5,276.4,.39,-4,1,.7)+
 path('M32 280Q35 275 42 277Q46 274 49 276Q52 274 59 278L60 280Z',cold)+
 path('M29 279L60 277.3V278.4L29 280Z',mist);
// Two low, clipped beds in plan, on the two flanks of the front steps.
const bank=path('M5 1L17 -5H33L29 1Z',half)+path('M4 2L16 -4H33L28 2Z',mist)+
 path('M4 3L12 -1Q16 -4 20 -3Q23 -5 26 -3Q28 -4 30 -1L28 4Q18 6 4 3Z',cold)+
 path('M3 3Q7 -.6 12 .5Q16 -1 20 1Q24 -.5 28 1V4H3Z',half);
beds.byd =
 g('translate(84 276)',bank+bloom(18,.12,.87,-4,0)+bloom(9,1.3,.45,-14,1,.84)+
 path('M4 4Q8 .8 14 1.7Q18 .15 22 2Q25 .9 28 3V5H3Z',half))+
 g('translate(216 276) scale(-1 1)',bank+path('M4 4Q8 .8 14 1.7Q18 .15 22 2Q25 .9 28 3V5H3Z',half));
// The outer curve of the path clips the bottom of the hedge.
beds.bayGlory =
 path('M35 262Q38 258 44 259Q47 255.6 51 257Q55 253 60 256Q65 253.6 68 257.6Q72 256.5 75 259Q80 258.4 84 263Z',half)+
 path('M39 262Q43 256.5 52 258.8Q56 255 61 257.4Q64 255.8 68 259L68 262Z',mist)+
 bloom(58,258.1,1.17,2,3)+bloom(68.6,258.95,.58,10,1,.77)+
 path('M50 260.5Q53 258.1 56 259Q60 257.6 63 259.2Q65 258 70 261Z',half);
// A row of three freestanding flower boxes along the shop windows at Dongmen.
function box(x,w,i){
 const leaves=path('M1 0Q.5 -5 4 -5Q5 -10 9 -7Q12 -10 14 -6Q18 -6 17 0Z',half)+
  path('M.5 0Q1 -4 6 -3Q8 -6 12 -4Q16 -5 17 0Z',cold);
 const flowers=i===1?bloom(9,-6.7,.95,-15,3)+tip(13,-7,.76,41,1):i===0?bloom(12,-5,.51,11,1,.81):'';
 return g('translate('+x+' 274) scale('+w+' 1)',leaves+flowers+
  path('M0 .1Q3 -5 7 -4Q11 -6 12 -3Q16 -3 18 0Z',half)+
  path('M0 0H18L17 7H1Z',cold)+path('M0 0H15L14 7H1Z',mist)+path('M0 0H18V1H0Z','#f7f6f1'));
}
beds.dongmen = box(3,1,0)+box(23,1,1)+box(43,.96,2);
// The second existing courtyard pot carries a woody central shoot, backlit foliage,
// and two uneven sprays at different heights. The nearer pot overlaps the left side.
beds.guanlan =
 path('M16 -14L17 -24L11 -31L18 -25L20 -31L18.7 -22L29 -28L20 -20L18 -14Z',cold)+
 path('M16 -18Q9 -19 9 -25Q4 -30 11 -35Q16 -40 20 -35Q22 -38 26 -34Q29 -31 28 -30Q35 -30 33 -24Q32 -20 24 -21L19 -17Z',half)+
 path('M12 -34Q18 -38 20 -32Q24 -36 27 -32Q25 -30 22 -29Q19 -33 13 -31Z',mist)+
 path('M17 -17Q21 -25 19 -33Q22 -32 21 -27L27 -29Q27 -27 21 -25L18 -16Z',cold)+
 bloom(21.1,-33.4,.97,10,2)+tip(16.9,-34.7,.87,-24)+bloom(29.7,-27.3,.65,40,3)+
 path('M15 -28Q14 -31 16 -33Q19 -33 20 -30Q20 -33 25 -32Q25 -30 21 -28L17 -26Z',half)+
 path('M17 -17Q11 -18 12 -23Q10 -29 14 -29Q18 -32 22 -29Q26 -31 27 -28Q32 -25 27 -22Q23 -24 21 -21Z',cold)+
 path('M20 -21Q18 -27 13 -27Q13 -23 20 -21ZM20 -21Q23 -26 29 -24Q27 -20 20 -21ZM21 -26Q19 -30 17 -31Q22 -33 21 -26Z',half)+
 path('M10 -14H27V-13H10Z',mist);
// Window of the World. The shallow bed to the right of the fountain.
beds.fountain =
 path('M239 281L249 274Q255 271 261 273Q265 270 268 272Q272 270 276 273Q284 271 291 273L300 272V281Z',half)+
 bloom(266,274.4,.92,1,3)+bloom(276,274.9,.46,3,1,.83)+
 path('M239 281Q250 274 254 276Q258 274 265 276Q269 274 274 276Q282 274 300 275V281Z',cold)+
 path('M241 279H300V281H239Z',mist);
beds.civicCenter =
 path('M67 280Q72 274 79 275Q83 271 86 274Q92 270 98 277Q104 276 107 280Z',half)+
 path('M73 280Q75 274 81 276Q84 272 89 275.5Q95 275 98 280Z',mist)+
 bloom(84.2,275.7,1.03,3,3)+bloom(76,276.6,.46,13,1,.72)+
 path('M69 280Q75 275.3 80 277.3Q85 275.6 90 276.9L97 280Z',half);
beds.library =
 path('M123 261Q134 253 139 256Q145 250 150 254Q158 249 163 253Q171 250 176 255L125 267Z',cold)+
 path('M126 261Q130 256 137 257Q140 252 148 255Q151 251 155 253Q160 249 165 253L175 255L122 267Z',mist)+
 bloom(149,255.3,.95,-10,3)+bloom(158,254.6,.65,-11,1)+path('M138 260Q140 256.7 146 257Q150 255.8 152 257.1Q157 255.8 163 256L155 259Z',half)+
 path('M125 259L175 253.2V254.6L125 261Z','#f8f7f5');
// Flowers in the foreground slope of the museum garden.
beds.museumSlope =
 path('M133 278Q136 270 145 270Q149 264 154 266Q160 259 164 262Q168 257 173 259Q180 254 184 257Q191 253 201 257L152 280Z',half)+
 path('M146 271Q153 264 157 266Q163 261 168 263Q174 259 179 261L162 270Z',mist)+
 bloom(163.6,264.3,1.13,-21,2)+tip(168,261.9,.78,1,1)+bloom(152.8,267.8,.55,-14,1)+
 path('M143 275Q148 268 157 269Q159 265 164 266Q168 262 172 263Q176 259 182 263Z',cold);
beds.tongxin =
 path('M0 254Q5 250 11 252Q16 246 23 250Q29 246 35 250Q43 250 42 256H0Z',half)+
 bloom(30.2,251.4,1,0,3)+bloom(19,251.2,.46,-3,1,.74);
// Express the flowers in the local coordinates of each shoreline grove.
beds.bayWest = bloom(1,-27.65,1.04/.38,-10,2)+tip(10.5,-27.3,1.83,18,1);
beds.bayEast = bloom(11,-24,.47/.32,15,1);
beds.bridgeNear = bloom(-14,-23,1.29/.91,-20,2)+tip(-5.9,-25,.74,-21,1);
beds.bridgeFar = bloom(7,-25,.72/.48,12,0);
// At the back of the lawn at Lianhuashan. Left and right interrupted by palm trunks.
beds.lotusHill =
 path('M33 214Q35 209 41 210Q46 205 50 207Q53 204 57 206Q61 202 67 204Q71 202 74 205Q81 203 84 205Q88 202 94 205Q102 204 108 211Z',half)+
 path('M43 212Q48 207 54 209Q56 205 62 207Q66 204 73 206L80 211Z',mist)+
 bloom(51,208.7,.63,-8,1,.77)+bloom(65.7,206.7,1.09,-9,3)+bloom(74.7,207.4,.6,5,1,.9)+
 bloom(86,206.9,.79,-7,0,.87)+
 path('M37 214Q47 209 56 210Q62 206 67 208Q72 206 78 209Q80 207 84 209Q89 205 100 210Z',cold);

const palette={path,g,put,mist,half,cold,rose,wine,lit,light,bloom,tip};
Object.assign(beds,
  require('./flowers-park.cjs')(palette),
  require('./flowers-street.cjs')(palette),
  require('./flowers-culture.cjs')(palette),
  require('./flowers-skyline.cjs')(palette)
);

// Place each bed between its own background and foreground. Expand after
// rounding the architecture to preserve the subpixel scales of small bracts.
function flowers(name){
  if(!Object.hasOwn(beds,name))throw Error('Unknown flower bed: '+name);
  return '<!--flowers:'+name+'-->';
}
function render(drawing){
  if(!drawing.includes('<!--flowers:'))return drawing;
  return drawing.replace('<g id="profile"',defs+'\n<g id="profile"')
    .replace(/<!--flowers:(\w+)-->/g,(_,name)=>beds[name]);
}
module.exports={flowers,render};
