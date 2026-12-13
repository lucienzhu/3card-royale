'use strict';

// City walks, old neighbourhoods and seaside memories. Local references by rank.
// A https://www.sz.gov.cn/szzt2010/gysz/csgy/content/post_10778389.html
// 2 https://zjj.sz.gov.cn/gkmlpt/content/12/12905/post_12905845.html
// 3 https://wtl.sz.gov.cn/gkmlpt/content/12/12977/post_12977370.html
// 4 https://swj.sz.gov.cn/ztzl/swhjs/swllx/content/post_12328546.html
// 5 https://tzb.sz.gov.cn/xwzx/gzdt/gqgz/content/post_1964205.html
// 6 https://www.szlhq.gov.cn/gkmlpt/content/11/11418/post_11418979.html
// 7 https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=97
// 8 https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=94
// 9 https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=103
// 10 https://zjj.sz.gov.cn/xxgk/gzdt/content/post_13037560.html
// J https://www.sz.gov.cn/en_szgov/travel/cultural/content/post_1352121.html
// Q https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=81
// K https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=86

module.exports = ({path, rect, circle, ellipse, group, repeat, line}) => {
  const at = (x, y, svg, scale = 1) => group('translate('+x+' '+y+') scale('+scale+')', svg);
  const row = (count, x, y, dx, svg) => repeat(count, i => at(x+i*dx, y, svg));
  const door = (x, y, scale = 1) => at(x,y,
    path('M-15 0V-25A15 15 0 0 1 15-25V0Z','shade') +
    path('M-15 0V-25Q-15-40 0-40Q-9-37-9-25V0Z','shadow') +
    line('M-17 0V-25A17 17 0 0 1 17-25V0','light',3),scale);
  const pool = y => rect(0,y,300,340-y,'mist') + repeat(8, i =>
    at((i*93)%243,y+5+i*(332-y)/8,
      path('M0 1Q31 -2 70 1Q42 5 0 1','light')+line('M3 1H36','edge',.65)));
  const ledge = (x,y,w) => rect(x,y,w,5,'shadow') + rect(x-1,y-3,w+2,3,'paper');
  const panes = (x,y,n,dx,w,h) => row(n,x,y,dx,rect(0,0,w,h,'shade') +
    rect(2,3,w-2,h-3,'side') + line('M0 '+h+'h'+w,'light',1.4));
  const grove = (x,y,s=1) => at(x,y,
    path('M-4 0L-6-26L-18-42L-5-33L4-67L3-33L23-45L5-25L4 0Z','side') +
    path('M-17-30C-44-22-55-48-36-58C-44-72-27-84-14-78C-6-97 28-94 30-71C55-62 41-37 29-36Q19-25 1-38Q-13-31-17-30','mist') +
    path('M-45-48Q-41-27-14-45Q-7-51 8-44Q30-40 42-61Q48-39 25-34Q16-27 1-38Q-31-14-45-48','side'),s);

  return [
    {
      rank:'A', zh:'湾区之光', en:'Bay Glory', area:'宝安', district:'Bao’an',
      note:'从欢乐港湾的亲水平台望去，沿着轮缘数一圈，能数到二十八个轿厢。',
      detail:'From the waterfront at OH Bay, count the 28 cabins around the rim of the wheel.',
      art: pool(303) +
        path('M0 279Q35 257 63 272T136 277L191 304H0Z','mist') +
        path('M89 306Q158 301 182 207Q196 271 265 306L247 309Q203 292 181 238Q154 288 117 308Z','side') +
        at(182,216,
          repeat(28,i=>group('rotate('+(i*360/28)+')',
            line('M0 0L-17-81M0 0L17-81','edge',.75) + line('M0 0V-81','side',1))) +
          circle(0,0,82,'none','stroke="#c3c1bb" stroke-width="5"') +
          circle(-1,-1,82,'none','stroke="white" stroke-width="3"') +
          repeat(28,i=>{
            const a = Math.PI*i/14;
            return at(Math.sin(a)*87, Math.cos(a)*87,
              rect(-7,-4,14,10,'shade','rx="4.5"') + rect(-7.5,-5,14,10,'paper','rx="4.5"') +
              rect(-6,-3,11,6,'glass','rx="3"') + line('M-2-3V3M2-3V3','light',1));
          })) +
        path('M130 310Q168 267 182 204Q201 271 239 309H220Q196 287 182 241Q167 289 150 311Z','side') +
        path('M126 307Q165 264 179 204Q198 271 235 307H218Q192 282 179 234Q163 288 146 309Z') +
        circle(182,216,11,'side')+circle(180,214,9)+circle(180,214,4,'glass') +
        path('M65 321L121 301Q180 303 274 300L300 307V313Z','side') +
        path('M65 321L119 297L261 296L300 302L224 303Z') +
        line('M84 326L197 316M129 334L285 323','light',2)
    },
    {
      rank:'2', zh:'东门老街', en:'Dongmen Old Street', area:'罗湖', district:'Luohu',
      note:'走到骑楼的柱廊下，沿一排拱洞望过去，街边的招牌一块挨着一块。',
      detail:'Look down the covered arcade and see how the arches frame one shop sign after another.',
      art: rect(0,254,300,86,'mist') +
        path('M0 156L119 226V270L0 310Z','side') +
        repeat(4,i=>at(i*28,165+17*i,rect(0,0,21,128-27*i,'paper') +
          rect(3,8,16,46-8*i,'glass') + rect(1,62-i*11,23,11,'side'))) +
        path('M71 340L122 260L300 327V340Z')+
        line('M0 340L122 260L267 340M79 340L122 260L164 340M36 305H205M0 324H255','side',1.5) +
        path('M118 220L300 77V328L118 264Z','side') +
        [[119,263,.23],[132,268,.34],[152,275,.52],[182,286,.79],[228,303,1.22]].map(([x,y,s])=>
          at(x,y,group('skewY(18)',rect(0,-172,59,172) + door(29,0,1.34) +
            rect(4,-77,51,15,'shade') + ledge(0,-81,59) + ledge(0,-143,59) +
            panes(7,-134,3,16,12,39) + rect(0,-172,5,172,'side') +
            path('M-2-172Q13-172 18-185Q30-195 41-185Q45-172 61-172V-166H-2Z','side') +
            rect(7,-161,45,9,'mist') + circle(29,-177,5,'glass')),s)).join('') +
        path('M227 90L300 70V146L227 96Z') +
        path('M220 90L300 66V72L220 98Z','side') +
        line('M227 125H186V140M227 192H186','shade',3) +
        rect(173,135,26,75,'shade','rx="4"') + rect(170,132,26,75,'paper','rx="4"') +
        at(182,145,repeat(3,i=>circle(0,20*i,5.2,'side')))
    },
    {
      rank:'3', zh:'中英街', en:'Chung Ying Street', area:'盐田', district:'Yantian',
      note:'在沙头角的老街上找一找石界碑，街道两侧分别是深圳和香港。',
      detail:'Look for the stone boundary markers in Sha Tau Kok, with Shenzhen on one side of the street and Hong Kong on the other.',
      art: rect(0,240,300,100,'mist') +
        path('M0 150L122 216V246L0 287Z','mist') +
        path('M0 178L118 221V228L0 199ZM0 222L88 236L0 240Z','side') +
        path('M300 125L160 210V249L300 278Z','side') +
        path('M300 167L169 221V231L300 189Z') +
        grove(238,257,1.75)+grove(115,247,.66) +
        line('M8 340L137 237L294 340M0 270H300M0 304H300','side',1.5) +
        path('M134 240L150 240L196 340H117Z','side') +
        line('M142 250L159 340','light',4) +
        path('M92 314L185 303L277 324L173 334Z','shadow') +
        path('M86 292L157 283L201 295V310L156 324L86 313Z','side') +
        path('M86 292L134 281L201 295L155 306Z')+
        path('M86 292L155 306V324L86 313Z','mist') +
        path('M108 161L147 143L180 153L181 290L144 302L106 294Z','shade') +
        path('M108 161L145 168L144 302L106 294Z') +
        path('M108 161L147 143L180 153L145 168Z','light') +
        path('M145 168L180 153L181 290L144 302Z','side') +
        line('M117 182L135 185M116 188L135 191M122 265L130 267','side',2) +
        line('M153 181L173 173M153 187L173 179','edge',2)
    },
    {
      rank:'4', zh:'甘坑古镇', en:'Gankeng Ancient Town', area:'龙岗', district:'Longgang',
      note:'站在小桥上顺着水道看，客家碉楼比两旁的瓦屋高出好几层。',
      detail:'Follow the stream from the footbridge and look for a Hakka watchtower rising above the tiled roofs.',
      art: pool(257)+grove(93,250,1.13)+grove(273,250,1.25) +
        path('M148 113L210 104L246 119V271L148 254Z','side') +
        path('M148 113L210 104V263L148 254Z') +
        path('M142 104L204 90L253 109V128L210 115L142 127Z','shade') +
        path('M142 101L208 88L253 105V124L208 111L142 123Z','paper') +
        path('M208 88L253 105V124L208 111Z','side') +
        path('M140 103L173 79L202 72L257 106L208 92Z','glass') +
        line('M140 104L208 92L257 106M145 159L210 154L250 162M145 201L210 198L250 204','edge',2.5) +
        repeat(3,i=>panes(159,130+i*40,3,15,7,14)+panes(219,132+i*40,2,12,5,14)) +
        repeat(4,i=>at(-22+i*47,209+i*4,
          path('M0 0L34-25L60-13V50H0Z') + path('M0 0L34-25L60-13L24 5Z','side') +
          panes(6,11,3,13,7,16))) +
        path('M300 226L244 205L220 225L165 224V267L300 291Z','paper') +
        path('M300 226L244 205L220 225L151 224L181 200L244 202Z','shade') + panes(184,233,5,23,13,22) +
        path('M0 275Q124 208 254 277V302L211 295C204 236 66 236 53 295L0 304Z','shade') +
        path('M0 270Q124 203 254 272V296L214 291C202 235 59 228 44 291L0 299Z') +
        line('M0 257Q124 188 249 261M0 266Q124 197 249 270','side',3) +
        repeat(11,i=>at(24*i,218+(i-5)*(i-5)*1.25,rect(0,0,5,22,'side')+rect(0,0,3,22,'paper')+circle(2,0,4))) +
        path('M0 291L63 282L89 288L43 307L16 340H0ZM300 267L210 280L195 289L265 340H300Z','side') +
        path('M0 287L61 279L89 288L0 308ZM300 266L219 278L195 289L300 316Z')
    },
    {
      rank:'5', zh:'大芬油画村', en:'Dafen Oil Painting Village', area:'龙岗', district:'Longgang',
      note:'沿着画室的敞门慢慢走，看看画架上的底稿和墙边刚画完的风景。',
      detail:'Walk past the open studios and compare a sketch on an easel with the finished landscapes against the wall.',
      art: rect(0,268,300,72,'mist') +
        path('M300 53L195 113V271L300 302Z','mist') +
        path('M300 109L200 151V165L300 136Z','side') +
        path('M300 140L232 159V276L300 292Z','shade') +
        path('M0 152L105 191V274L0 309Z','side') +
        path('M0 147L110 191L108 207L0 173Z') +
        group('translate(40 211) rotate(8)',rect(0,0,68,95)+rect(6,6,56,83,'glass')+circle(35,32,15,'paper')) +
        group('translate(220 204) rotate(-7)',rect(0,0,73,95,'side')+rect(5,4,61,84)+rect(10,10,50,71,'glass')) +
        ellipse(159,315,120,10,'shadow') +
        path('M157 103L168 105L232 305L220 309Z','shade') +
        path('M154 109L165 108L112 325L99 327ZM166 110L178 111L194 329L181 327Z','side') +
        group('translate(100 144) rotate(-7)',
          rect(56,-36,12,202,'shade')+rect(56,-36,8,200) +
          rect(0,0,125,141,'shade') + rect(-4,-4,125,141) +
          rect(3,4,111,125,'mist') + circle(78,38,18,'paper') +
          path('M3 91L34 48L71 90L114 62V129H3Z','side') +
          path('M3 116Q55 111 78 91L114 66V129H3Z','shade') +
          path('M3 129Q67 118 60 103Q53 96 83 94Q61 99 68 104Q93 123 49 129Z','light') +
          ledge(-13,140,151) + ledge(42,-3,44)) +
        line('M37 293L30 236M50 285L69 233M52 292L51 243','shade',4) +
        path('M31 246Q15 240 29 220Q39 239 31 246M65 242L69 224L79 227L70 244Z','side') +
        ellipse(47,274,24,6,'shade') + path('M23 274Q47 282 71 274L65 318Q46 325 29 318Z','glass')
    },
    {
      rank:'6', zh:'观澜版画村', en:'Guanlan Printmaking Village', area:'龙华', district:'Longhua',
      note:'盛夏从荷塘边回望版画村，荷叶上方露出一排高低错落的屋脊。',
      detail:'Look back across the lotus pond in midsummer to see the village rooflines stepping up above the leaves.',
      art: grove(234,231,1.42)+grove(99,235,1.09) + grove(44,234,.88) +
        path('M0 216L64 185L147 201L200 162L300 198V243H0Z','mist') +
        [[-15,189,1],[75,203,.77],[142,178,1.13],[242,198,.92]].map(([x,y,s])=>at(x,y,
          path('M0 0H94V62H0Z') +
          path('M0 0L25-16L48 1V62H0Z','side') +
          path('M-5 0L22-20L82-19L102 2L47 4L24-13Z','shade')+
          line('M-6 0L23-19L82-19M43 2L100 2','paper',2) +
          panes(9,10,2,20,10,15)+rect(57,22,16,38,'shade')+panes(78,16,1,1,9,14),s)).join('') +
        pool(239) + line('M0 238L300 237M87 249H241M3 257H118','side',2) +
        repeat(9,i=>at(24+i*35,258+(i%3)*28,
          path('M-42 7Q-44-9-17-8L-1-2L-8-11Q36-16 42-2Q27 10-13 13Z','side') +
          path('M-42 3Q-41-14-17-11L-1-2L-7-13Q32-21 43-5Q27 6-13 10Z') +
          line('M0-2L26-8M0-2L-31 3M0-2L10 3','side',.85),.65+i*.06)) +
        line('M176 340Q173 283 161 265M70 340L80 292M247 340L229 282','shade',3) +
        at(161,270,
          path('M0 0Q-30-11 2-60Q31-12 0 0','glass') +
          path('M2 0Q-37-2-38-43Q-6-40 2 0M2 0Q5-32 35-47Q35-7 2 0','side') +
          path('M2 0Q-32 7-52-24Q-16-27 2 0M2 0Q22-29 52-25Q33 5 2 0') +
          path('M1 1Q-20-12 1-43Q24-13 1 1','paper') +
          path('M1 1Q18-14 1-43Q27-11 1 1','side')) +
        path('M0 340V319Q57 279 109 314L78 323L128 321L153 340ZM191 340Q209 310 239 309L250 324L257 306Q287 301 300 321V340Z','glass')
    },
    {
      rank:'7', zh:'南头古城', en:'Nantou Ancient City', area:'南山', district:'Nanshan',
      note:'沿步道走近南城门，远处的高楼渐渐隐去，只剩门洞里的一线街景。',
      detail:'As you approach the south gate, the high-rises slip out of view and the arch frames a narrow slice of the street.',
      art: rect(160,103,32,96,'mist')+rect(188,62,47,132,'mist')+rect(235,93,29,99,'side')+
        repeat(10,i=>rect(195,71+i*11,32,5,'paper'))+grove(71,217,.91)+grove(266,206,1.07) +
        rect(0,280,300,60,'mist') +
        path('M0 174L213 134L300 171V291L222 308L0 284Z','side') +
        path('M0 174L213 134L222 308L0 284Z') +
        path('M0 178L213 139L300 176V191L213 155L0 189Z','shadow') +
        line('M0 170L213 130L300 169','paper',9) +
        repeat(11,i=>line('M0 '+(191+9*i)+'L218 '+(161+14*i)+'l81 '+(33-i*4.9),'side',.75) +
          row(6,i%2?3:19,189+9*i,35,line('M0 0v9','side',.7))) +
        path('M64 290V244A58 58 0 0 1 180 244V304Z','side') +
        path('M71 292V243A51 51 0 0 1 173 243V304Z','paper') +
        door(122,300,2.65) +
        path('M106 295V245A30 30 0 0 1 166 245V302Z','mist') +
        path('M106 245L132 259V282L106 298ZM166 234L143 257V282L166 301Z','side') +
        path('M98 163L143 157V178L98 182Z','shade') +
        path('M101 165L141 160V176L101 180Z') +
        path('M133 279L142 279L211 340H41Z') +
        line('M82 317H186M98 303H168M66 328H198M134 286L107 340M142 285L170 340','side',1.25)
    },
    {
      rank:'8', zh:'大鹏所城', en:'Dapeng Fortress', area:'大鹏新区', district:'Dapeng New District',
      note:'从南门前的广场抬头看，城楼的檐角从一道道城垛上方翘起。',
      detail:'From the square outside the south gate, look up at the upswept eaves above the battlements.',
      art: path('M0 208L56 157L78 168L127 141L166 165L243 127L300 187V293H0Z','mist') +
        path('M0 217L71 181L140 222L233 176L300 201V301H0Z','side') +
        rect(0,287,300,53,'mist') +
        rect(126,150,125,67) + panes(134,157,6,19,12,43) +
        rect(157,114,75,47,'side') + panes(162,121,4,18,10,20) +
        at(189,154,repeat(2,i=>at(i*6,-41*i,
          path('M-85-6Q-59 7-36-19L-31-24H31L36-19Q59 7 85-6L69 11Q0 18-69 11Z','shade') +
          path('M-88-13Q-64 1-36-24L-35-29H35L36-24Q64 1 88-13L73 3Q0 10-73 3Z','glass') +
          repeat(13,j=>line('M'+(j*5-30)+'-22L'+(j*9-54)+' 4','side',1))+
          line('M-45-34Q-39-26-25-27H25Q39-26 45-34','shade',3) +
          line('M-82-6Q0 12 82-6','paper',3),i ? .6 : .94))) +
        path('M0 224L89 211L98 189L261 189L268 214L300 221V289L261 299L70 301L0 290Z','side') +
        path('M98 189L261 189L276 302H77Z') + ledge(94,209,168) +
        row(7,97,185,24,rect(1,1,17,15,'side')+rect(0,0,14,15)) +
        row(4,1,210,22,rect(0,0,16,16,'mist'))+rect(279,208,17,16) +
        repeat(7,i=>line('M'+(91-2*i)+' '+(222+i*12)+'h'+(170+i*4),'side',.75)) +
        rect(158,214,41,12,'side')+rect(161,216,35,8) +
        door(179,302,1.67) + path('M154 302L204 302L254 340H66Z') +
        line('M122 316H222M91 329H239M162 302L135 340M190 302L206 340','side',1.2) + grove(43,302,.79)
    },
    {
      rank:'9', zh:'大万世居', en:'Dawan Residence', area:'坪山', district:'Pingshan',
      note:'隔着半月池看围屋，正面三道门中，居中的牌楼式券门最高。',
      detail:'Across the crescent pond, the arched gateway in the middle rises above the other two entrances to the Hakka compound.',
      art: grove(97,225,.97)+grove(212,213,1.18) +
        rect(0,218,300,122,'mist') +
        rect(12,185,277,74,'paper') + ledge(9,185,283) +
        path('M9 182L20 166H273L292 182Z','glass') +
        repeat(2,i=>at(5+i*242,150,
          rect(1,1,46,109,'side') + rect(0,0,36,107) +
          path('M-4 0L11-14L36-14L50 0Z','shade') +
          path('M-4 0L11-14L27-14L39 0Z','glass') +
          ledge(0,3,47)+panes(7,16,2,15,7,11)+panes(7,48,2,15,7,11)+panes(7,78,2,15,7,11))) +
        panes(62,195,8,24,7,9) +
        repeat(2,i=>at(79+i*142,259,rect(-18,-48,36,48,'side') +
          path('M-22-48L-12-55H12L22-48Z','glass') + door(0,0,.89))) +
        rect(108,180,84,79,'mist') + rect(128,162,44,95) +
        row(4,107,184,26,rect(0,0,6,75,'glass')) +
        path('M98 182Q116 181 123 165H177Q189 181 202 182L193 189H107Z','side') +
        rect(126,154,48,35) + rect(132,169,36,12,'side') + rect(135,171,30,8) +
        path('M114 157Q127 158 134 145H167Q172 158 186 157L177 164H122Z','glass') +
        line('M128 142Q150 148 172 142','shade',3) + door(150,259,1.44) +
        path('M0 260H300V275H0Z') + pool(277) +
        repeat(3,i=>at(79+i*71,276,path('M-15 0H15L7 6L13 8L-5 11L7 15L-11 16Z','side'),i===1?1.6:.95)) +
        path('M0 295Q150 367 300 295V340H0Z','paper') +
        line('M0 295Q150 367 300 295','edge',3)
    },
    {
      rank:'10', zh:'华侨城创意文化园', en:'OCT-LOFT', area:'南山', district:'Nanshan',
      note:'沿着旧厂房外墙走，留意树荫下的长排钢窗和通往楼上的室外楼梯。',
      detail:'Follow the old factory walls past long rows of steel-framed windows and outdoor stairs in the shade of the trees.',
      art: rect(0,268,300,72,'mist') +
        path('M0 201L128 165V273L0 303Z','side') + panes(8,221,7,17,13,29) +
        path('M100 161L218 93L300 115V305L218 320L100 278Z','paper') +
        path('M218 90L300 115V305L218 320Z','side') +
        path('M98 158L218 89L300 112V120L218 98L98 166Z','shade') +
        repeat(3,i=>group('translate(121 '+(159+42*i)+') skewY('+(-23+12*i)+')',
          panes(0,0,7,12,10,26)+line('M0 9H83','light',2))) +
        rect(153,269,45,29,'shade')+line('M175 271V295','side',2)+
        repeat(3,i=>group('translate(230 '+(133+52*i)+') skewY('+(14-9*i)+')',
          panes(0,0,4,17,14,29))) +
        line('M225 133V319M290 143V310M219 317H300','edge',4) +
        repeat(3,i=>group('translate(228 '+(318-56*i)+') scale('+(i%2?-1:1)+' 1) translate('+(i%2?-64:0)+' 0)',
          path('M-6 0L61-59L74-53L3 7Z','shade') +
          repeat(9,j=>at(j*7,-j*6,rect(0,0,8,4)+line('M2 0V-18','paper',1.8))) +
          line('M-4-13L63-71H75M-6 3L63-55H75','paper',3))) +
        grove(65,313,1.77) +
        path('M0 316L79 305L168 340H0Z','side') + path('M0 302L79 296L121 314L0 329Z') +
        path('M96 340L156 303L190 314L175 340Z')
    },
    {
      rank:'J', zh:'深圳欢乐谷', en:'Shenzhen Happy Valley', area:'南山', district:'Nanshan',
      note:'在过山车下方等一等，看整列车厢怎样顺着弯轨翻过树梢。',
      detail:'Pause below the roller coaster and watch the train swing over the treetops along the curved track.',
      art: path('M0 282L53 220L89 234L173 170L214 211L264 179L300 213V340H0Z','mist') +
        repeat(7,i=>at(28+i*42,323,line('M-17 0L0-115L17 0M-9-58H9','side',4),i===0?1.42:.72)) +
        line('M110 340L143 149L161 340M263 329L235 127L210 338','side',6) +
        line('M108 340L141 149L159 340M261 329L233 127L208 338','paper',3) +
        (() => {
          const rail = 'M-24 166C90 128 61 282 164 280C266 278 302 103 221 102C132 102 69 268 209 253Q250 250 319 188';
          return line(rail,'shade',17)+line(rail,'paper',12)+line(rail,'side',9,'stroke-dasharray="3 6"');
        })() +
        [[17,163,8],[42,178,37],[60,200,55],[74,226,57],[91,248,43]].map(([x,y,a])=>
          group('translate('+x+' '+y+') rotate('+a+')',
            rect(-12,-20,24,14,'shade','rx="3"')+
            path('M-13-23H-9L-6-16H13L10-9H-13Z') +
            circle(-7,-6,3,'side')+circle(7,-6,3,'side'))).join('') +
        grove(32,347,.77)+grove(289,335,1.03)+grove(241,364,.88) +
        path('M0 332Q14 306 57 310T124 324Q180 292 237 314L300 294V340H0Z','glass')
    },
    {
      rank:'Q', zh:'世界之窗', en:'Window of the World', area:'南山', district:'Nanshan',
      note:'从入口广场往里看，玻璃金字塔的斜边与园内铁塔的弧线恰好相对。',
      detail:'From the entrance plaza, compare the straight edges of the glass pyramid with the curved legs of the Eiffel Tower replica.',
      art: rect(0,267,300,73,'mist') + grove(46,276,1.18)+grove(262,276,1.19) +
        at(196,264,
          rect(-1.5,-232,3,32,'shade')+
          path('M-8-211H8C12-94 41-33 86 0H54C32-61-32-61-54 0H-86C-41-33-12-94-8-211Z','shade') +
          path('M-8-211H4C10-94 40-32 72 0H55C24-66-37-49-58 0H-86C-41-33-12-94-8-211Z','glass')+
          path('M-16-66L0-156L16-66Z','mist') +
          repeat(2,i=>group('scale('+(i ? 1 : -1)+' 1)',
            line('M5-195L0-181L8-171L3-155L12-144L5-128L18-112L13-99L25-84L20-70L35-57L29-39L53-29L46-19L67-8','shade',1.8))) +
          ledge(-49,-62,98)+ledge(-32,-104,64)+ledge(-12,-207,24)) +
        rect(0,248,300,36)+panes(12,254,12,24,15,29) + ledge(0,246,300) +
        path('M3 292L109 163L243 286L152 306Z','side') +
        path('M3 292L109 163L152 306Z','glass') +
        repeat(7,i=>line('M'+(3+13.25*i)+' '+(292-16.125*i)+'l'+(149-18.625*i)+' '+(14-1.75*i)+'l'+(91-11.375*i)+' '+(-20+2.5*i),'paper',1.6)) +
        repeat(6,i=>line('M'+(3+18.625*(i+1))+' '+(292+1.75*(i+1))+'l'+(106-13.25*(i+1))+' '+(-129+16.125*(i+1)),'light',1.35)) +
        line('M3 292L109 163L152 306L243 286','paper',2.5) +
        path('M0 294L151 308L300 278V295L148 330L0 311Z') +
        line('M0 301L149 316L300 285M0 311L147 328L300 295','side',2)
    },
    {
      rank:'K', zh:'海上世界明华轮', en:'Minghua at Sea World', area:'南山', district:'Nanshan',
      note:'从蛇口海上世界广场望向明华轮，沿成排的舷窗一直看到翘起的船首。',
      detail:'From Sea World Plaza in Shekou, follow the rows of portholes along the Minghua to the sweep of her bow.',
      art: pool(289) +
        path('M0 220L39 182L104 248L256 195L300 223V290H0Z','mist') +
        line('M35 240L81 137L159 224M97 214L226 84L290 210','edge',1.5) +
        line('M80 208L81 134M68 154H95M227 218L226 81M212 106H240M205 123H245','shade',3) +
        path('M145 185L145 121Q164 110 187 118L196 184Z','glass') +
        path('M145 130L145 121Q164 110 187 118L189 129Q165 124 145 130Z','shade') +
        repeat(3,i=>at(39+i*25,214-i*24,
          rect(0,0,209-i*35,28) + panes(8,6,12-i*2,16,11,9) +
          ledge(-4,1,217-i*35) +
          row(19-i*3,3,-11,11,line('M0 0V10','side',1.5)) +
          line('M-3-11h'+(215-i*35),'edge',2))) +
        path('M6 236C108 244 223 235 295 211L274 272Q263 291 242 298H54Q20 283 6 236Z','side') +
        path('M6 235C108 243 205 231 282 212L263 267Q252 289 234 292H51Q20 282 6 235Z') +
        line('M14 252Q175 261 289 230','side',2.5) +
        line('M38 280Q178 297 272 270','edge',1.75) +
        row(13,40,265,14,circle(0,0,3.2,'shade')+circle(-1,-1,1.9,'side')) +
        circle(244,246,6,'side')+circle(244,246,4,'shade') +
        path('M17 295L283 293L232 300L261 304L115 311L160 318L54 312L94 306Z','side') +
        line('M0 303H152M179 300H278M75 316H248M14 328H172','light',2)
    }
  ];
};
