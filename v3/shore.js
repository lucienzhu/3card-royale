// A continuous shoreline, composed in separate groups so the bay can be
// reframed on phones without squeezing the towers or the observation wheel.
(function(){
  'use strict';
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const tower=(x,h,w,fluted=false)=>{
    const y=188-h;
    const windows=fluted?repeat(Math.floor(w/4),i=>`M${i*3+2} 1V${h}`):
      repeat(Math.floor((h-6)/4),i=>`M1 ${i*4+5}H${w*.73}`);
    return `<g transform="translate(${x} ${y})">
      <path fill="currentColor" opacity=".52" d="M0 3L${w*.77} 0L${w} 4V${h}H0Z"/>
      <path fill="currentColor" opacity=".54" d="M${w*.77} 0L${w} 4V${h}H${w*.77}Z"/>
      <path d="${windows}" fill="none" stroke="var(--sky)" stroke-width=".9" opacity=".65"/>
    </g>`;
  };
  const wheel=`<g transform="translate(202 135) rotate(-8)" stroke="currentColor" fill="none">
    <circle r="55" stroke-width="2"/><circle r="52" stroke-width="1.5"/>
    ${repeat(28,i=>`<g transform="rotate(${360*i/28})">
      <path d="M-4 -4L0 -51L5 -4" opacity=".58" stroke-width=".8"/>
      <rect x="-3.4" y="-59" width="6.8" height="4" rx="2" fill="currentColor"/></g>`)}
    <circle r="5" fill="var(--sky)" stroke-width="2"/>
    <path d="M-25 56L0 0 25 56M-21 56L0 0 21 56" stroke-width="2.6"/>
  </g>`;
  const bay=`<svg width="1660" height="256" viewBox="0 0 1660 256" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="tide" x2="0" y2="1">
        <stop stop-color="currentColor" stop-opacity=".16"/><stop offset="1" stop-color="currentColor" stop-opacity=".025"/>
      </linearGradient>
      <clipPath id="spring">
        <path d="M1119 187Q1106 105 1140 29Q1177 100 1160 187Z"/>
      </clipPath>
    </defs>
    <g fill="currentColor">
      <path opacity=".085" d="M-4800 134L-650 146 -413 91 -120 149 -66 133 0 153 65 140 107 148 163 130 231 143 342 110 378 119 466 97 603 140 705 117 728 121 794 111 900 133 1063 94 1224 125 1346 94 1463 127 1558 87 1606 101 1660 86 1876 139 2079 119 2120 128 2345 102 2480 137 6400 129V190H-4800Z"/>
      <path opacity=".09" d="M-4800 153L-500 156 -240 118 -97 146 0 96 32 123 67 119 183 165 312 142 359 149 488 124 611 153 667 143 727 155 895 129 979 153 1111 116 1321 155 1498 128 1660 158 1800 123 1950 156 2074 138 2130 158 2381 128 6400 156V192H-4800Z"/>
      <g opacity=".19">${repeat(290,index=>{
        const i=index-72;
        const h=14+Math.round((1+Math.sin(i*13.5))*(9+8*Math.cos(i*.17)));
        return `<path d="M${i*11.6} 191v-${h}h4v-3h4v3h5v${h}Z"/>`;
      })}</g>
    </g>
    <g opacity=".5">
      ${repeat(30,i=>tower(i%2?-24-i*24:1664+i*24,44+Math.round(30*(1+Math.sin(i*17))),29,i%3))}
      ${tower(-9,67,41)}${tower(43,98,28,true)}${tower(77,83,28)}${tower(114,50,19,true)}
      ${tower(264,55,22)}${tower(294,77,31,true)}${tower(340,63,20)}${tower(373,41,33)}
      ${tower(572,63,24)}${tower(598,94,27,true)}${tower(644,127,34,true)}${tower(690,71,20)}
      ${tower(734,53,21,true)}${tower(831,52,34,true)}${tower(888,44,19)}
      ${tower(1044,58,34)}${tower(1087,74,20,true)}${tower(1179,82,28)}
      ${tower(1219,52,32,true)}${tower(1280,57,28)}${tower(1325,81,23)}${tower(1356,75,23)}
      ${tower(1449,115,29,true)}${tower(1496,85,33)}${tower(1550,101,32)}${tower(1604,136,28,true)}
    </g>
    <g opacity=".67">
      ${wheel}
      <path fill="currentColor" d="M766 188L777 53 788 10 800 53 810 188Z"/>
      <path fill="var(--sky)" opacity=".53" d="M770 185L778 56 788 10V185Z"/>
      <path stroke="var(--sky)" stroke-width="1.4" d="M773 180L781 55 788 13 796 55 804 180M780 180L784 54 788 17 793 54 798 180M788 18V181"/>
      <g clip-path="url(#spring)">
        <path fill="currentColor" d="M1110 28h62v161h-62z"/>
        <path fill="var(--sky)" opacity=".4" d="M1110 34L1140 29Q1160 97 1137 187H1110Z"/>
        <g stroke="var(--sky)" opacity=".75" stroke-width=".9">${repeat(15,i=>`<path d="M${1095+i*7} 188Q${1126+i*5} 111 ${1133+i*1.1} 27M${1095+i*7} 188Q${1085+i*5} 111 ${1133+i*1.1} 27"/>`)}</g>
      </g>
      ${tower(818,114,21,true)}${tower(863,80,21)}${tower(1386,123,22,true)}${tower(1419,91,22)}
      <path d="M509 163Q543 170 597 151T687 150Q747 172 852 154L863 161Q770 181 677 159Q635 147 595 159Q540 175 509 168Z" fill="currentColor"/>
      <path d="${repeat(57,i=>`M${514+i*6} ${155+12*Math.cos(i*.13)}V190`)}" stroke="currentColor" stroke-width="1.6"/>
      <path d="M1161 186Q1230 115 1365 140Q1280 153 1266 187Z" fill="currentColor"/>
      <path d="M1168 186Q1236 122 1363 140Q1239 132 1184 187M1200 188Q1244 141 1334 143Q1240 150 1222 187Z" fill="var(--sky)"/>
    </g>
    <path fill="currentColor" opacity=".68" d="M-4800 178H-594Q-489 158 -219 178T0 178Q106 170 168 177T347 178Q411 173 543 180T751 173Q824 170 926 178T1170 183Q1210 175 1346 181T1526 171Q1610 168 1660 176T1970 173T2360 174H6400V191H-4800Z"/>
    <path fill="url(#tide)" d="M-4800 193H6400V256H-4800Z"/>
    <path stroke="currentColor" stroke-width="1.25" opacity=".4" d="${repeat(115,i=>`M${(i*211)%1680-12} ${195+(i*19)%57}h${6+i%17*2.5}`)}"/>
    <g fill="currentColor" opacity=".77">
      <path d="M-780 142L-4 193Q352 216 645 201T1164 201Q1380 205 1664 164L1870 134V140L1664 170Q1380 210 1164 205Q924 197 645 205T-4 199L-780 148Z"/>
      ${repeat(48,i=>{
        const x=(i-14)*54+15,y=x<0?194+x*.066:x<645?194+12*Math.sin(x/267):x<1164?201-3*Math.sin((x-645)/165):x<1664?201-37*((x-1164)/500)**2:164-(x-1664)*.146;
        return `<path d="M${x} ${y}h12l-4 6v${Math.max(10,189-y)}h-4V${y+6}Z"/>`;
      })}
    </g>
    <g class="skiff" transform="translate(960 226)">
      <path fill="currentColor" d="M-22 0H21L14 4H-16Z"/>
      <path fill="var(--primary)" d="M-17 -3L2 -39V-3Z"/>
      <path fill="var(--panel)" d="M4 -31L17 -3H4Z"/>
      <path stroke="currentColor" d="M3 -40V0M-32 8H19M-10 12H10"/>
    </g>
    <path fill="currentColor" opacity=".9" d="M426 77Q434 74 441 80Q450 70 459 72Q451 73 441 84Q433 78 426 77ZM461 60Q467 58 471 62Q476 56 485 57Q477 59 471 65Q466 60 461 60ZM422 47Q427 46 430 49Q435 44 440 46Q435 47 430 51Q427 48 422 47Z"/>
  </svg>`;
  document.getElementById('shore').innerHTML=bay;
})();
