// A continuous three-card print. Coordinates are in thirds of a single 1200 × 560 sheet.
// The buildings form a visual index of Shenzhen, not a geographically exact skyline.
(function(){
  'use strict';
  const {light,card,brand}=SZThemeTokens;
  const ink='#103E35',deep='#105545',jade=light.green,sea='#438E78',sage='#87B4A2',
    mist='#BFD8C9',air='#E0EDE4',paper=card.face,red=brand.red,gold=brand.goldBase;
  const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const path=(d,fill,stroke='none',w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line=(d,stroke,w)=>path(d,'none',stroke,w);
  const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const cut=(name,d,inside)=>`<clipPath id="${name}"><path d="${d}"/></clipPath><g clip-path="url(#${name})">${inside}</g>`;
  const group=(x,y,contents)=>`<g transform="translate(${x} ${y})">${contents}</g>`;
  // Fixed sequence keeps the number of distant windows and the reflections identical across cuts.
  let state=417;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const skyline=each(73,i=>{
    const x=i*17-10,y=Math.round(374-rand()*83-34*Math.sin(x*.015));
    return box(x,y,14+Math.floor(rand()*21),415-y,mist)+box(x+4,y-5,7,6,mist);
  });
  function block(x,y,w,side=jade,front=sea,vertical=true){
    return group(x,y,
      path(`M0 4L${w*.62} 0L${w} 5V${414-y}H0Z`,front)+
      path(`M${w*.62} 0L${w} 5V${414-y}H${w*.62}Z`,side)+
      (vertical?each(Math.floor(w*.62/6),i=>line(`M${i*6+3} 7V${410-y}`,air,1.4))
        :each(Math.floor((402-y)/8),i=>line(`M0 ${i*8+10}h${w*.62}`,air,1.4))));
  }
  const pingan=group(242,25,
    path('M0 0L23 69L44 318L55 389H-56L-44 318L-23 69Z',jade)+
    path('M0 0L23 69L44 318L55 389H0Z',deep)+
    path('M0 0L-23 69L-44 318L-29 233L-13 74Z',sage)+
    path('M0 0L23 69L44 318L29 233L13 74Z',ink)+
    each(7,i=>line(`M${(i-3)*4} 78L${(i-3)*8} 373`,i<4?mist:sea,1.35))+
    line('M-44 318L-19 73L0 1L19 73L44 318M0 1V367',paper,2.3)+
    path('M-37 391L-29 257L-25 391ZM37 391L29 257L25 391Z',mist));
  const shaft='M650 56C682 116 718 210 720 310Q720 365 703 416H597Q580 365 580 310C582 210 618 116 650 56Z';
  const bamboo=path(shaft,jade)+cut('bamboo',shaft,
    path('M650 56Q719 278 661 425H765V55Z',ink)+
    path('M650 56Q547 303 637 421H552V55Z',sage)+
    each(16,i=>line(`M${515+i*18} 108L${515+i*18} 430`,deep,1.2))+
    each(16,i=>{
      const x=469+i*24;
      return line(`M${x} 420Q${x+86} 260 ${650+(x-650)*.24} 58M${x} 420Q${x-86} 260 ${650+(x-650)*.24} 58`,mist,1.95);
    })+line('M650 56C697 156 712 314 680 415',air,2.1)
  );
  const hall=group(-40,306,
    box(94,32,65,59,gold)+box(159,29,51,60,red)+
    path('M0 31C120 41 126 -33 250 14Q316 43 380 27L403 45Q316 56 230 32C147 8 114 63 0 51Z',ink)+
    line('M2 47C141 49 124 -13 235 24Q320 53 388 35',air,2.5)+
    each(15,i=>line(`M${42+i*22} 46v52`,deep,3))+
    path('M0 96V62L105 72L130 96ZM207 96L222 64L362 49V96Z',deep));
  const shell='M738 410Q879 270 1100 343Q1004 358 967 412Z';
  const stadium=path(shell,deep)+cut('spring',shell,
    each(33,i=>line(`M${685+i*13} 310l57 112m-117 0l136 -112`,mist,2.1)))+
    path('M713 408Q865 265 1100 343Q880 302 768 409Z',paper)+
    path('M741 416Q873 300 1112 344Q938 324 810 416Z',sage)+
    path('M777 412Q874 319 1095 346Q896 329 828 412Z',paper)+
    path('M832 412Q969 356 1058 359Q979 369 940 412Z',ink);
  const shore=path('M0 396Q127 374 289 401T530 398Q597 382 770 400Q924 417 1002 396T1200 386V443H0Z',ink)+
    each(96,i=>{
      const x=i*13;
      const y=398+Math.sin((x-225)/92)*9-10*rand();
      return `<circle cx="${x}" cy="${y}" r="${7+rand()*12}" fill="${x>770&&x<991?deep:ink}"/>`;
    });
  const water=box(0,412,1200,148,deep)+box(0,412,1200,16,paper)+
    path('M0 432C483 425 798 476 1200 421V498C671 570 485 440 0 536Z',sea)+
    path('M0 486Q373 413 730 461L1200 435V463Q872 449 695 488T0 538Z',jade)+
    each(40,i=>{
      const x=Math.round(rand()*1215)-40,y=431+Math.round(rand()*109);
      return box(x,y,12+Math.round(rand()*95),i%4?1:2,[sage,mist,air,deep][i%4]);
    })+
    each(7,i=>box(0,421+i*14,1200,.85,mist))+
    path('M0 544Q320 495 730 539Q973 561 1200 493V560H0Z',ink);
  const bridge=path('M0 448C432 454 615 470 1200 416V425C615 479 432 463 0 457Z',ink)+
    path('M0 444Q477 461 846 440T1200 410V416Q691 473 0 449Z',paper)+
    each(14,i=>{const x=i*96-30,y=451+12*Math.sin(x/267)-21*x/1200;return path(`M${x} ${y}h22l-7 13v14h-7v-14Z`,ink)});
  const sail=group(1059,488,path('M-41 0H42L28 8H-27Z',paper)+path('M-31 -6L8 -71V-6Z',red)+path('M13 -47L35 -6H13Z',paper)+line('M8 -73V-1',ink,2)+line('M-56 11H42M-16 16H17',paper,2.4));
  const gulls=[[525,182,.72],[564,150,.47],[532,129,.39]].map(([x,y,k])=>group(x,y,`<g transform="scale(${k})">`+path('M-29 -4Q-6 -5 0 4Q8 -9 27 -11Q9 -3 1 12Q-10 1 -29 -4Z',ink)+'</g>')).join('');
  // The match print leaves the centre of the bay open for the flower.
  const finale=document.body?.dataset.page==='play';
  // Beyond the 1200-unit print, continue the shore and bridge into the wings
  // of a wide screen. The cover and exported poster crop at the original edges.
  const wings=finale?[
    path('M-3600 362L-505 290L-303 320L-188 264L0 362V420H-3600Z M1200 281L1360 345L1480 296L1770 348L4800 314V420H1200Z',air),
    each(30,i=>{
      const x=i<15?-32*(i+1):1200+32*(i-15),y=Math.round(314+rand()*65);
      return box(x,y,24+rand()*17,415-y,mist);
    }),
    block(-238,316,71,sea,sage,false),block(-139,251,54,jade,sea),block(-86,308,42,sea,sage),
    block(1228,303,40,sea,sage),block(1295,283,58,jade,sea,false),block(1377,332,82,sea,sage),
    path('M-3600 383H-298Q-142 374 0 396V420H-3600Z M1200 386Q1398 368 1620 390H4800V420H1200Z',ink),
    box(-3600,412,8400,148,deep),box(-3600,412,8400,16,paper),
    path('M-3600 442L0 432V536L-3600 491Z M1200 421L4800 432V520L1200 498Z',sea),
    each(7,i=>box(-3600,421+i*14,8400,.85,mist)),
    path('M-3600 500Q-322 484 0 544V560H-3600Z M1200 493Q1360 461 1650 494L4800 473V560H1200Z',ink),
    path('M-3600 411L0 448V457L-3600 420Z M1200 416L1490 393L4800 391V399L1490 401L1200 425Z',ink),
    path('M-3600 407L0 444V448L-3600 411Z M1200 410L1490 388L4800 386V391L1490 393L1200 416Z',paper)
  ].join(''):'';
  const scene=[
    wings,
    path('M0 362L100 326L143 330L252 247L380 306L496 249L541 256L688 218L894 317L1016 299L1076 305L1200 281V420H0Z',air),
    skyline,
    block(18,279,51,sea,sage),block(86,305,64,jade,sage,false),block(175,216,49,jade,sea),pingan,
    block(309,199,56,sea,sage,false),block(349,264,53,deep,jade),block(422,289,44,sea,sage,true),
    block(514,254,84,sea,sage,false),finale?group(314,0,bamboo):bamboo,block(736,233,56,jade,sage),block(781,244,38,deep,sea,false),
    block(1098,271,68,jade,sage),block(1152,238,61,deep,sea,false),
    block(482,326,48,ink,deep),block(547,312,48,deep,jade),hall,stadium,
    shore,water,bridge,sail,finale?group(-154,-20,gulls):gulls
  ].join('');
  if(finale){window.V3Bay=scene;return}
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560" preserveAspectRatio="none">'+scene+'</svg>';
  const url='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  document.documentElement.style.setProperty('--bay',url);
})();
