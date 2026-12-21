'use strict';

// The drawings share a single orthographic eye line. Architecture is shown in
// elevation and the waterfront joins the rest of the deck at y=281.
// Source references by physical face.
// heart-A https://www.sz.gov.cn/szzt2010/gysz/csgy/content/post_10778389.html
//    https://ibaoan.sznews.com/content/2021-04/19/content_24142191.htm
// heart-2 https://zjj.sz.gov.cn/gkmlpt/content/12/12905/post_12905845.html
//    https://www.luoohu.com/content/2023-05/05/content_30212591.htm
//    https://depositphotos.com/br/editorial/shenzhen-china-july-2018-dong-men-pedestrian-street-old-shenzhen-210499018.html
// heart-7 https://wtl.sz.gov.cn/gkmlpt/content/12/12977/post_12977370.html
//    https://hmo.sz.gov.cn/zx/gqdt/content/post_1535744.html
//    https://commons.wikimedia.org/wiki/File:中英街的历史警钟_-_panoramio.jpg
// heart-J https://commons.wikimedia.org/wiki/File:Gankeng_Historic_Hakka_Town_(Shenzhen)_08.jpg
// club-6 https://tzb.sz.gov.cn/xwzx/gzdt/gqgz/content/post_1964205.html
//    https://commons.wikimedia.org/wiki/File:Dafen_art_museum,_Shenzhen,_China.jpg
// heart-8 https://www.szlhq.gov.cn/gkmlpt/content/11/11418/post_11418979.html
//    https://commons.wikimedia.org/wiki/File:深圳观澜版画村.jpg
// heart-4 https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=97
//    https://site.baoanone.com/content127982.html
// heart-Q https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=94
//    https://shenzhenshopper.com/3187-dapeng-fortress.html
// heart-6 https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=103
//    https://commons.wikimedia.org/wiki/File:大万世居_1.jpg
// heart-5 https://commons.wikimedia.org/wiki/File:OCT_LOFT,_SHENZHEN_(24).jpg
//    https://www.sohu.com/a/761204803_121124668
// heart-3 https://www.sz.gov.cn/en_szgov/travel/cultural/content/post_1352121.html
//    https://commons.wikimedia.org/wiki/File:深圳欢乐谷—正门.jpg
// heart-K https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=81
// heart-9 https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=86
//    https://commons.wikimedia.org/wiki/File%3AMinghua_ship_at_Shekou_Seaworld_2018-10-12_2.jpg
// Additional details: museum drum and south wall construction.
// https://www.eyeshenzhen.com/content/2021-02/25/content_24169895.htm
// https://www.sz.gov.cn/szzt2010/szwtt/wtcg/whcg/content/post_11171158.html

module.exports = ({flowers,path,rect,circle,ellipse,group,repeat,line}) => {
  const at=(x,y,art)=>group('translate('+x+' '+y+')',art);
  const row=(n,x,y,dx,art)=>repeat(n,i=>at(x+i*dx,y,art));
  const mirror=art=>art+group('translate(300 0) scale(-1 1)',art);
  const pane=(w,h,tone='side')=>rect(0,0,w,h,'shade')+
    rect(1.5,2,w-1.5,h-2,tone)+line('M0 '+(h-.7)+'h'+w,'light',1.4);
  const band=(x,y,w)=>rect(x,y,w,4,'side')+rect(x-1,y-2,w+2,3,'paper')+
    line('M'+x+' '+(y-2)+'h'+w,'light',1.4);
  const balustrade=(w,n)=>rect(0,0,w,7,'side')+
    row(n+1,0,0,w/n,rect(0,0,1.5,7,'paper'))+band(0,7,w);
  const background=(blocks)=>blocks.map(([x,y,w])=>
    rect(x,y,w,281-y,'mist')+rect(x+w*.7,y,w*.3,281-y,'side','opacity=".33"')+
    repeat(Math.floor((281-y-2)/7),i=>rect(x+1,y+3+i*7,w*.66,2,'light','opacity=".55"'))).join('');
  const crown=(x,b,r)=>at(x,b,
    line('M0 -1V-'+r,'edge',1.8)+
    group('translate(0 '+(-r*1.2)+') scale('+(r/10)+')',
      path('M-10 0Q-12 -6 -5 -7Q-2 -13 4 -9Q10 -9 10 -3Q14 2 8 6Q5 9 0 7Q-7 10 -8 5Q-13 4 -10 0Z','mist')+
      path('M-9 5Q7 6 8 -8Q11 -6 10 -3Q14 2 8 6Q4 9 0 7Q-6 9 -9 5Z','side')));
  const lantern=(x,y)=>at(x,y,
    rect(-1.5,0,3,15,'side')+ellipse(0,7,4.2,5,'shade')+ellipse(-1,6,2.6,4,'side'));
  const gateTunnel=(x,y,r)=>at(x,y,
    path('M-'+r+' '+(281-y)+'V0a'+r+' '+r+' 0 0 1 '+(2*r)+' 0V'+(281-y)+'Z','shade')+
    path('M-'+(r-7)+' '+(281-y)+'V0Q-'+(r-7)+' -'+(r-5)+' 2 -'+(r-5)+'Q'+r+' -'+(r-6)+' '+r+' 0V'+(281-y)+'Z','side')+
    repeat(11,i=>group('rotate('+((i-5)*16)+')',path('M-2 -'+(r+1)+'l-1 -6h6l-1 6Z','paper')))+
    rect(-r-7,0,6,281-y,'paper')+rect(r+1,0,6,281-y,'paper'));
  const stone=(x,y,w,h,gw,gh)=>at(x,y,
    line(repeat(Math.floor(h/gh),i=>'M0 '+(i*gh)+'h'+w+
      repeat(Math.floor(w/gw),j=>'M'+((j+(i%2?.25:.75))*gw)+' '+(i*gh)+'v'+gh)),'light',1.3,'opacity=".62"'));
  // Roof ends and pitch differ by district and period. The rhythm of the
  // narrow ceramic rolls, ridge and eave is common to the whole group.
  const roof=(x,y,w,h,flare=5)=>at(x,y,
    path('M0 '+(h-flare)+'Q'+(w*.12)+' '+h+' '+(w*.22)+' 0h'+(w*.56)+'Q'+(w*.88)+' '+h+' '+w+' '+(h-flare)+'L'+(w-7)+' '+(h+4)+'H7Z','shade')+
    path('M0 '+(h-flare)+'Q'+(w*.12)+' '+h+' '+(w*.22)+' 0h'+(w*.56)+'Q'+(w*.88)+' '+h+' '+w+' '+(h-flare)+'Q'+(w*.79)+' '+(h+2)+' '+(w*.5)+' '+h+'Q'+(w*.2)+' '+(h+2)+' 0 '+(h-flare)+'Z','side')+
    repeat(Math.floor(w*.56/5),i=>line('M'+(w*.22+2.5+i*5)+' 2v'+(h-3),'paper',1.3))+
    line('M'+(w*.17)+' -2l4 2h'+(w*.66-8)+'l4 -2','edge',2.5)+
    line('M2 '+(h-flare)+'Q'+(w*.2)+' '+h+' '+(w*.5)+' '+h+'T'+(w-2)+' '+(h-flare),'light',1.7));
  return [
    {
      face:'heart-A', zh:'欢乐港湾·湾区之光', en:'Bay Glory at OH Bay', area:'宝安', district:'Bao’an',
      note:'从欢乐港湾的滨海步道看摩天轮，鱼鳍形支架托起一圈 28 个观景舱。',
      detail:'From the promenade at OH Bay, look for the fin-shaped support beneath the Ferris wheel’s 28 cabins.',
      art:
        background([[14,226,19],[45,218,26],[73,229,24],[88,195,14],[105,219,25]])+
        // Leave the upper left 138 by 130 units clear for the index.
        at(150,203,
          repeat(28,i=>group('rotate('+i*(360/28)+')',
            line('M-3 0L0 -64L3 0','edge',1.35)+line('M0 -60L7.3 -64L14 -59','side',1.3)))+
          line('M0 -64a64 64 0 1 1 0 128a64 64 0 1 1 0 -128','edge',4.5)+
          line('M0 -63a63 63 0 1 1 0 126a63 63 0 1 1 0 -126','light',2)+
          repeat(28,i=>{
            const angle=i*Math.PI*2/28;
            return at(Math.sin(angle)*68,-Math.cos(angle)*68,
              rect(-5.3,-3.2,10.6,7.1,'shade','rx="3.2"')+
              rect(-5.3,-3.2,10.1,5.9,'glass','rx="2.7"')+
              rect(-3.9,-1.35,7.5,2.8,'shade','rx="1.35"')+
              line('M-3 -2h5','light',1.4));
          }))+
        at(0,14,
          path('M129 263L151 190Q158 176 165 190L192 264H180L159 198L139 264Z','shade')+
          path('M107 262L133 181Q140 164 149 181L177 264H164L141 193L119 264Z','glass')+
          path('M107 262L133 181Q139 167 142 179L118 262Z','paper')+
          line('M140 176L150 178L159 188','edge',2)+
          circle(140,183,6,'shade')+circle(139,182,4,'glass'))+
        // The promenade bends in from the lower right across a low tree line.
        [[28,18],[51,15],[74,12],[93,17],[117,12],[144,13],[173,11],[192,15],[218,18],[253,13],[278,18]]
          .map(([x,r])=>crown(x,276,r)).join('')+
        flowers('bayGlory')+
        path('M0 269Q49 252 100 266T190 264Q249 248 300 267V281H0Z','side')+
        path('M0 275Q49 258 100 272T190 270Q249 254 300 273V281H0Z','mist')+
        row(3,207,258,36,rect(0,0,5,20,'glass'))+
        path('M156 281C136 258 201 250 300 254V259C242 258 169 260 198 281Z','alloy')+
        path('M161 281C142 259 201 250 300 254V257C215 256 164 264 193 281Z','paper')+
        line('M158 281C136 258 201 250 300 254','light',2.5)
    },
    {
      face:'heart-2', zh:'东门老街', en:'Dongmen Old Street', area:'罗湖', district:'Luohu',
      note:'东门步行街的广场边，两座尖顶错落相叠，转角楼的层层挑檐伸向街口。',
      detail:'Two peaked roofs rise above the layered eaves of a corner building on Dongmen Pedestrian Street.',
      art:
        // OLD STREET (334). Keep the recessed wing behind the corner pavilion.
        group('',path('M0 133L50 153V281H0Z','mist')+
          path('M35 161Q81 144 98 169V281H35Z','glass')+
          repeat(5,i=>line('M35 '+(169+i*14)+'Q80 '+(156+i*16)+' 98 '+(177+i*13),'paper',3))+
          path('M0 131L53 147L48 273H0Z','paper')+
          repeat(3,i=>path('M0 '+(178+i*22)+'L50 '+(187+i*20)+'v14L0 '+(193+i*22)+'Z','glass'))+
          row(6,3,173,8,rect(0,0,1.5,86,'paper'))+
          rect(0,249,71,32,'shade')+row(8,2,248,10,rect(0,0,3,33,'paper'))+
          path('M55 235L109 242V281H55Z','side')+
          path('M229 207L300 194V281H229Z','mist')+
          row(7,232,241,11,pane(8,40))+
          path('M267 274V195Q270 173 300 159V281Z','side')+
          repeat(5,i=>line('M265 '+(201+i*11)+'Q269 '+(188+i*12)+' 300 '+(178+i*11),'light',3)),'opacity=".59"')+
        // Dark, narrow window bays fold around the shallow right return.
        rect(140,158,76,123,'glass')+path('M216 158L231 169V281H216Z','shade')+
        repeat(4,i=>at(140,164+20*i,
          rect(1,0,75,18,'alloy')+rect(79,1,12,16,'side')+
          row(10,2,1,7.3,rect(0,0,1.2,16,'paper'))+row(3,80,2,4,rect(0,0,1,14,'paper'))+
          row(4,1,0,24.3,rect(0,0,3.3,19,'light'))+
          path('M-5 14H77L95 17L91 21L76 19H0Z','shade')+
          path('M-6 12H77L95 15L93 18L77 16H-2Z','paper')+
          line('M-5 12H77L95 15M77 11L81 9M94 16L97 14','edge',1.4)))+
        group('translate(167 146)',line('M0 -11V3','lead',1.9)+circle(0,-8,2.5,'flank')+
          path('M-30 6Q-15 10 0 -6Q13 8 32 6L25 14H-22Z','side'))+
        at(182,146,
          line('M0 -16V-5','lead',1.8)+circle(0,-12,2.2,'flank')+
          path('M-36 10Q-14 11 0 -7Q18 12 52 5L38 17H-30Z','shade')+
          path('M0 -7Q13 10 36 8L30 15H-28Q-9 9 0 -7Z','side')+
          repeat(11,i=>line('M0 -5L'+(-24+5.1*i)+' 13','paper',.9))+
          path('M0 -7Q14 13 30 13L44 10Q15 9 0 -7Z','alloy')+
          line('M-39 6Q-34 16 -24 16H26Q35 16 39 5M30 15L46 11L54 5','paper',2)+
          line('M0 -7Q16 17 35 9M-36 13Q-12 10 0 -7','edge',1.4))+
        rect(141,244,90,37,'side')+rect(145,251,65,30,'shade')+
        row(6,146,252,12,rect(0,0,3,29,'paper'))+rect(215,248,4,33,'paper')+
        rect(130,248,78,4,'paper')+rect(129,252,79,3,'edge')+
        flowers('dongmen')+
        crown(89,281,23)+crown(103,278,37)+crown(120,256,31)+crown(131,245,18)+
        crown(132,270,21)+crown(93,270,25)
    },
    {
      face:'heart-7', zh:'中英街', en:'Chung Ying Street', area:'盐田', district:'Yantian',
      note:'中英街博物馆的弧形玻璃幕墙前，警世钟悬在方正的钟架下。',
      detail:'A bronze bell hangs in a square frame in front of the curved glass facade of Chung Ying Street Museum.',
      art:
        // The near corner of the canopy cuts across the rounded museum facade.
        background([[83,132,27],[108,136,12],[168,125,21],[194,141,13]])+
        path('M43 173L68 152V268H43Z','mist')+
        row(3,46,174,8,rect(0,0,5,89,'glass'))+
        path('M68 154C88 133 174 127 206 151V262H68Z','glass')+
        repeat(5,i=>line('M68 '+(154+i*22)+'C88 '+(133+i*26)+' 174 '+(127+i*26)+' 206 '+(151+i*22),'paper',1.4))+
        [73,82,96,111,127,144,166,183,197].map((x,i)=>
          rect(x,[151,146,141,139,138,138,139,143,147][i],1.5,116,'light')).join('')+
        path('M58 266L64 154L71 149L66 266Z','paper')+
        rect(120,167,100,100,'paper')+
        path('M124 190L213 175V226L124 235Z','mist')+
        repeat(3,i=>at(24-i*6,261+i*5,band(0,0,102+i*6)))+
        crown(28,279,18)+crown(254,281,31)+crown(277,281,16)+
        flowers('streetBell')+
        // Return wall, polished soffit and recessed tablets.
        path('M91 280L98 159L178 112L246 155L252 269L240 275H207L206 162L171 145L137 162L134 273L124 281Z','shade')+
        path('M91 276L98 159L178 112V124L129 149L124 281Z','side')+
        path('M178 112L246 155L252 269L246 271L239 163L178 124Z','paper')+
        path('M129 149L178 124L239 163L206 175L169 185L137 176L137 155Z','alloy')+
        path('M206 143L239 163L246 269L209 264Z','shade')+
        line('M127 278L130 149L178 124L239 163L246 270M178 113V124','paper',1.65)+
        repeat(3,i=>line('M214 '+(208+i*5)+'h20','side',1))+
        // Suspension eye and twin crest handles above the bronze shoulder.
        at(171,184,
          line('M0 -47V-28M-4 -31V-26Q0 -20 4 -26V-31ZM0 -24V6','lead',1.8)+
          path('M-12 10Q-6 9 -9 6L-13 7L-10 3Q-5 0 0 5Q5 0 10 3L13 7L9 6Q6 9 12 10L6 11Q5 8 5 6Q1 3 0 9Q-1 3 -5 6Q-5 8 -6 11Z','flank')+
          path('M-15 14C-13 8 13 8 15 14L22 63Q18 64 16 60Q11 56 6 61Q0 68 -6 61Q-11 56 -16 60Q-18 64 -22 63Z','alloy')+
          path('M-15 14L-22 63L-16 60L-10 12Z','shade')+
          // Inscription panels, a central boss and the low beaded band.
          line('M-15 15Q0 12 15 15M-16 31Q0 29 16 31M-17 40Q0 39 17 40M-20 52H20','paper',1.3)+
          line('M-6 15L-7 30M6 15L7 30M-18 41Q0 40 18 41M-20 50H20','edge',1.25)+
          row(2,-2,18,4,repeat(3,i=>rect(0,i*4,1.8,2.2,'shade')))+
          circle(0,35,3,'side')+circle(0,35,2,'shade')+
          row(11,-17,54,3.4,circle(0,0,.87,'paper'))+
          circle(0,60,3.7,'shade')+circle(0,60,2.6,'side'))+
        path('M124 281L136 266L209 263L247 269L218 274L228 281Z','glass')+
        line('M137 269L208 266L223 270','paper',1.3)
    },
    {
      face:'heart-J', zh:'甘坑古镇', en:'Gankeng Ancient Town', area:'龙岗', district:'Longgang',
      note:'甘坑碉楼旁，石阶另一侧的木楼檐下挂着一排灯笼。',
      detail:'Across the stone steps from Gankeng’s watchtower, a row of lanterns hangs from the eaves of a timber house.',
      art:
        background([[69,187,28],[112,162,39],[146,171,36],[236,172,27],[259,167,21]])+
        crown(99,229,28)+crown(149,231,33)+crown(255,231,27)+
        rect(125,196,29,51,'side')+rect(129,199,20,26,'paper')+at(132,201,pane(12,19))+
        roof(117,182,43,10,8)+
        rect(42,217,94,27,'glass')+row(5,47,219,18,pane(14,17))+roof(35,201,106,11,8)+
        rect(11,226,137,55,'side')+
        row(6,17,230,21,rect(0,0,16,46,'paper')+pane(12,19)+at(1,28,pane(11,21,'glass')))+
        row(6,20,228,21,group('scale(.72)',lantern(0,0)+ellipse(0,7,3.5,5,'shade')))+
        at(11,243,balustrade(137,28))+row(7,10,242,22,rect(0,0,3,9,'shade'))+
        band(8,252,142)+row(5,19,253,25,group('scale(.76)',lantern(0,0)))+
        flowers('streetGankeng')+
        roof(3,213,152,13,10)+
        rect(151,225,34,56,'glass')+path('M150 281L159 250H168L181 281Z','shade')+
        repeat(7,i=>rect(158-i*1.4,254+i*4,12+2.9*i,1.6,'paper'))+
        // Paired slits at the top, stacked windows below.
        path('M175 134L184 105V281H175Z','shade')+
        rect(184,105,68,176,'side')+rect(185,112,65,168,'paper')+
        rect(185,105,67,6,'glass')+line('M184 105H252','edge',1.8)+
        row(2,201,135,27,pane(5,9))+repeat(2,i=>at(210,171+i*37,
          rect(0,0,13,15,'side')+rect(2,1,8,12,'shade')+rect(2,1,2,12,'lead')+
          rect(-1,14,15,2,'light')))+
        rect(184,236,68,45,'mist')+stone(185,237,66,43,15,7)+
        rect(204,242,24,39,'paper')+rect(207,245,18,36,'shade')+
        line('M216 246V280','side',1.6)+line('M216 105V74','edge',1.6)+
        path('M215 75C212 84 204 89 200 97L204 104L215 94Z','side')+
        path('M215 75L211 91L204 104L215 94Z','shade')+
        rect(249,232,42,49,'paper')+rect(249,216,43,16,'glass')+band(247,231,46)+
        rect(278,249,12,32,'side')+crown(24,281,12)+crown(45,281,9)
    },
    {
      face:'club-6', zh:'大芬油画村', en:'Dafen Oil Painting Village', area:'龙岗', district:'Longgang',
      note:'油画村里，大芬美术馆的清水混凝土外墙上挂着两列展览海报。',
      detail:'In the painting village, two columns of exhibition posters hang on the bare concrete wall of Dafen Art Museum.',
      art:
        background([[76,139,64],[142,105,48],[199,111,41],[246,151,32]])+
        [[76,139,5],[142,105,8],[199,111,8],[246,151,5]].map(([x,y,n])=>at(x,y,
          rect(0,0,15,n*13,'side')+rect(15,0,15,n*13,'paper')+
          repeat(n,i=>rect(0,4+i*13,15,3,'paper')+rect(2,1+i*13,4,11,'mist')))).join('')+
        crown(266,253,34)+
        path('M16 180L51 164L80 170V190H16ZM83 189L111 178L172 188V209H83Z','mist')+
        path('M16 180L51 164V189H16ZM83 189L111 178V207H83Z','side')+
        path('M8 177L256 203V275H8Z','side')+
        group('translate(8 177) skewY(6)',
          rect(0,0,248,62,'paper')+rect(0,17,103,43,'shade')+rect(0,29,100,31,'glass')+
          rect(49,27,21,33,'mist')+row(5,4,28,23,rect(0,0,1.4,31,'light'))+
          rect(102,0,34,60,'shade')+rect(137,0,34,60,'glass')+
          rect(102,34,34,26,'side')+rect(137,24,34,17,'shade')+
          path('M137 24L148 9L171 24Z','side')+
          row(2,105,5,16,rect(0,0,10,2,'paper'))+
          repeat(4,i=>rect(106,12+i*3,14,1,'paper'))+
          line('M183 18H218M183 22H209M224 12L235 18L224 24','edge',2.5))+
        rect(16,253,251,28,'shade')+row(16,18,258,16,pane(14,23,'glass'))+
        flowers('streetDafen')+
        path('M8 236L293 267V281H207L8 258Z','mist')+
        line('M8 236L293 267','light',5)+line('M8 258L207 280','side',2)+
        crown(256,278,21)+crown(280,281,14)
    },
    {
      face:'heart-8', zh:'观澜版画村', en:'Guanlan Printmaking Village', area:'龙华', district:'Longhua',
      note:'观澜版画村的石坪边，青砖老屋一字排开，屋脊后露出一座碉楼。',
      detail:'At Guanlan Printmaking Village, a watchtower peeks above the brick houses lining the stone courtyard.',
      art:
        path('M8 210Q37 178 62 206T127 207Q183 173 225 181T292 143V281H8Z','mist')+
        crown(26,249,29)+crown(239,217,23)+crown(272,203,28)+
        group('translate(0 31) scale(1 .86)',rect(52,158,38,90,'glass')+rect(52,158,25,90,'paper')+
        row(3,54,171,8,pane(4,15,'side'))+at(81,176,pane(5,11,'shade'))+
        path('M51 162V154H61Q66 146 72 154H77Q82 142 87 154H91V162Z','side')+
        line('M51 160H91M54 155V150M88 155V149','edge',1.6))+
        // Successive pairs of tiled entrance and gable grow closer to the right.
        [[7,.57],[46,.67],[92,.79],[147,.95],[213,1.17]].map(([x,s],i)=>
          group('translate('+x+' 281) scale('+s+')',
            rect(0,-56,70,56,'paper')+stone(1,-52,68,51,12,6)+
            rect(0,-7,70,7,'side')+rect(1,-50,3,50,'side')+
            rect(10,-47,20,47,'mist')+rect(13,-40,15,40,'shade')+
            rect(15,-38,12,35,'side')+line('M21 -37V-3','edge',1.5)+band(9,-43,22)+
            path('M-3 -52L4 -69H53L39 -51Z','side')+
            repeat(9,j=>line('M'+(6+4*j)+' -67l-6 15','paper',1.3))+
            line('M-3 -52H40M3 -69H54','edge',2)+
            path('M37 0V-54L53 -68L70 -54V0Z','mist')+
            line('M38 0V-54L53 -68L69 -54V0','side',2.5)+
            line('M35 -54L53 -71L72 -54','shade',4)+
            line('M35 -52L53 -69L72 -52','paper',1.8)+
            (i===3?at(48,-38,pane(10,13))+row(2,7,-40,24,rect(0,0,3,35,'shade')):
              rect(44,-42,19,42,'paper')+rect(47,-38,13,38,'shade')+band(45,-42,17)))).join('')+
        at(51,281,path('M-10 -16H10L7 0H-7Z','shade')+
          path('M10 -14H27L25 0H13Z','side')+
          path('M17 -14Q4 -30 11 -34Q15 -33 17 -14Q21 -34 30 -30Q33 -19 17 -14Z','shade')+
          flowers('guanlan')+
          path('M0 -15Q-17 -25 -14 -39Q-2 -36 0 -15Q-8 -40 0 -48Q10 -33 0 -15Q1 -32 15 -35Q16 -22 0 -15Z','side'))
    },
    {
      face:'heart-4', zh:'南头古城', en:'Nantou Ancient City', area:'南山', district:'Nanshan',
      note:'南头古城里，新安县衙的石牌坊立在正门前，两只石狮分守门道。',
      detail:'At the old Xin’an county office in Nantou, two stone lions flank the freestanding gateway.',
      art:
        // The passage through the hall is much narrower than the outer gateway.
        background([[20,140,58],[59,148,24],[225,134,55]])+
        rect(87,169,126,89,'shade')+stone(88,174,124,83,10,4.5)+
        rect(125,198,50,56,'flank')+rect(137,202,26,44,'light')+
        path('M137 202H163V227L157 222L153 223L149 219L143 221L137 218Z','side')+
        path('M137 226L147 221L154 223L163 229Z','paper')+
        line('M137 243V202H163V243M127 198H173','lead',1.7)+
        repeat(3,i=>rect(136-i,237+i*3,28+i*2,1.4,'side'))+
        rect(85,249,130,10,'glass')+band(83,259,134)+
        mirror(row(2,91,179,28,rect(0,0,7,66,'glass')+
          rect(-1,62,9,6,'side')+band(-1,61,9))+
          // Foreshortened courtyard walls keep the sightline open.
          path('M11 171L90 195V251L45 281H11Z','side')+
          repeat(10,i=>line('M11 '+(176+i*11)+'L90 '+(197+i*5.5),'paper',1,'opacity=".72"'))+
          path('M10 156L65 178L89 191V197L10 173Z','shade')+
          line('M11 169L90 194M18 162L66 180','paper',2.3)+
          path('M77 177L99 143L111 153L191 153V177Z','side')+
          repeat(4,i=>line('M'+(99+4*i)+' 153l-15 22','paper',2))+
          line('M80 176L100 145M78 177H108','edge',2.8))+
        flowers('streetNantou')+
        // Ridge crest, cloud-shaped brackets and the 公生明 panel (right to left).
        mirror(path('M125 157L123 146L134 149L137 144Q138 150 145 149H150V157Z','shade')+
          path('M116 179Q101 187 95 175Q92 172 92 177Q98 190 116 190Z','glass')+
          path('M114 190H132L125 194L118 199H114Z','side'))+
        mirror(path('M142 149Q140 144 145 142L147 145Q143 147 148 148H150V155H145Z','side'))+
        circle(150,143,4.6,'alloy')+
        rect(111,155,78,35,'shade')+rect(114,163,72,18,'side')+
        rect(131,164,38,16,'alloy')+
        row(2,126,163,44,rect(0,0,4,18,'paper'))+
        line('M134 168h3v7h-3zM134 171h3M138 177l1 -3v-7h4v10h-1M139 170h4M139 173h4'+
          'M148 167l-2 4M147 169h7M147 173h6M146 176h8M150 167v9'+
          'M159 167l-3 4M162 167l4 4M160 171l-3 5 7 -1M163 173l2 4','paper',1.1)+
        repeat(2,i=>at(114,158+26*i,
          line('M0 -3H72M0 5H72','paper',1.3)+
          row(6,1,0,12,line('M0 3Q1 -2 5 1T10 -1','side',1.6))))+
        // Two stone lions rest on drums in front of the taller square posts.
        mirror(rect(103,132,12,139,'glass')+rect(104,133,8,136,'paper')+
          rect(102,132,13,23,'side')+line('M103 155H115M104 134H112','light',1.3)+
          path('M95 279L99 261H122L120 279Z','mist')+
          band(96,277,24)+rect(102,255,13,16,'shade')+
          path('M102 256L108 264L115 256ZM104 265H113V268H104Z','side')+
          rect(101,252,15,4,'alloy')+
          rect(102,242,13,10,'glass')+ellipse(102,247,2,5.6,'shade')+
          ellipse(115,247,2.5,5.6,'alloy')+
          path('M101 246Q102 239 105 237L104 234Q99 234 102 230Q102 226 107 228Q110 225 113 228Q117 226 116 232L114 236L115 244H111L109 241L106 246Z','flank')+
          path('M104 231Q108 229 113 231L111 234H106Z','side')+
          circle(106,231,1,'lead')+circle(111,231,1,'lead')+
          line('M107 236H111M104 245L106 241M112 243L111 240','paper',1.3))
    },
    {
      face:'heart-Q', zh:'大鹏所城', en:'Dapeng Fortress', area:'大鹏新区', district:'Dapeng New District',
      note:'大鹏所城南门的墙体分成三段，拱门上方是城垛和门楼。',
      detail:'Three bands of masonry distinguish the south gate of Dapeng Fortress beneath the battlements and gatehouse.',
      art:
        // Broad shallow eave, three bays and one unbroken line of crenellations.
        rect(65,150,170,50,'shade')+
        row(3,69,166,55,
          row(4,0,0,12.5,rect(0,0,10.5,26,'side')+row(2,3,1,4,rect(0,0,1.1,25,'paper')))+
          repeat(5,i=>line('M0 '+(4+i*5)+'h48','paper',1.2)))+
        path('M32 138Q47 151 150 151T268 138L235 165H65Z','shade')+
        path('M32 133Q39 142 83 142L87 134Q109 140 150 140T213 134L217 142Q261 142 268 133L265 144Q250 153 150 153T35 144Z','side')+
        line('M32 133Q39 142 83 142L87 134Q109 140 150 140T213 134L217 142Q261 142 268 133','edge',2.4)+
        line('M34 143Q51 152 150 152T266 143','paper',3.5)+
        mirror(path('M70 141L74 135L78 141Z','shade'))+circle(150,136,3.7,'glass')+
        rect(23,193,254,88,'side')+stone(24,193,252,88,18,7)+
        row(9,26,182,28,rect(0,0,23,12,'side')+rect(0,0,23,2,'paper')+rect(9,7,5,4,'shade'))+
        line('M24 194H276','edge',2)+
        mirror(path('M0 164L29 181V277L16 281H0Z','glass')+
          repeat(11,i=>line('M0 '+(168+i*10)+'L29 '+(185+i*8.5),'paper',1.6))+
          rect(25,257,35,24,'shade')+rect(27,259,31,19,'glass')+band(23,277,39))+
        flowers('streetDapeng')+
        gateTunnel(150,249,24)+
        path('M140 281V249A11 15 0 0 1 162 249V281Z','paper')+
        repeat(4,i=>rect(137-i*2,266+i*4,28+i*4,2,'shade'))+
        rect(144,200,12,15,'shade')+rect(146,202,8,11,'side')
    },
    {
      face:'heart-6', zh:'大万世居', en:'Dawan Residence', area:'坪山', district:'Pingshan',
      note:'沿着大万世居的外墙望去，正门上方的两层翘檐从长墙的轮廓中探出。',
      detail:'Looking along the outer wall of Dawan Residence, two tiers of upturned eaves mark the main gate.',
      art:
        background([[10,211,31],[44,201,34],[80,185,23]])+
        crown(19,281,19)+
        path('M30 238L291 130V281H30Z','side')+
        path('M30 246L291 163V281H30Z','paper')+
        path('M30 272L291 246V281H30Z','mist')+
        line('M30 237L291 129','shade',4)+line('M30 240L291 132','light',1.7)+
        line('M30 249L291 168','side',2)+
        line('M30 256L291 191','side',1.6)+
        line('M31 245L291 150','paper',1.5,'opacity=".6"')+
        [[42,3],[62,3],[127,4],[159,5],[205,6],[263,7]].map(([x,w])=>
          at(x,250-x*.31,rect(0,-w,w,w,'shade')+rect(-1,-w-1,w+2,2,'paper')+
            path('M0 0h'+w+'l-2 4H0Z','side'))).join('')+
        rect(48,255,10,26,'side')+rect(51,259,5,22,'shade')+band(47,254,12)+
        flowers('streetDawan')+
        // Double roof above the recessed gateway, left of the long wall.
        group('translate(6 45) scale(.85 .84)',rect(76,199,42,82,'side')+rect(78,204,35,77,'paper')+
        roof(70,176,53,18,10)+roof(66,191,60,16,10)+band(75,211,42)+
        row(2,79,213,29,rect(0,0,4,68,'glass')+rect(-1,56,6,12,'side'))+
        rect(86,217,19,11,'side')+rect(88,219,15,7,'shade')+
        path('M87 281V243A9 12 0 0 1 105 243V281Z','side')+
        rect(89,245,14,36,'shade')+line('M96 246V280','side',1.6)+
        row(2,83,242,23,rect(0,0,2,29,'shade')))
    },
    {
      face:'heart-5', zh:'华侨城创意文化园', en:'OCT-LOFT', area:'南山', district:'Nanshan',
      note:'2025 年春，南区旧厂房墙上的「深圳」二字嵌在两段拼音之间。',
      detail:'In spring 2025, the old factory wall at OCT-LOFT spelled out 深圳 in pixels, flanked by SHEN and ZHEN.',
      art:
        background([[19,179,21],[41,171,25],[259,104,25]])+
        line('M19 179L37 176L41 178V171H66','side',1.4)+
        rect(7,239,88,42,'side')+row(5,9,245,17,pane(14,33,'glass'))+
        crown(49,273,41)+crown(18,271,27)+crown(76,269,30)+
        // The gable and the long eave seen from the tree-lined approach.
        path('M77 281V212L123 151L294 110V281Z','paper')+
        path('M77 281V212L123 151L139 152L91 216V281Z','side')+
        path('M125 152L294 111V126L137 162L91 216L76 212Z','shade')+
        line('M76 212L123 151L294 110','light',3)+
        line('M92 216L138 162L294 126','side',2)+
        line('M91 216V281M136 164V281M181 153V281M239 139V281','side',1,'opacity=".58"')+
        repeat(6,i=>line('M'+(133+28*i)+' '+(151-6.8*i)+'l8 9','side',1.2))+
        // Block lettering is drawn as paths so the relief needs no fonts.
        group('translate(104 229) skewY(-10)',line(
          'M6 0H0V5H6V10H0M10 0V10M10 5H16M16 0V10M26 0H20V10H26M20 5H25M30 10V0L36 10V0',
          'shade',2.2,'stroke-linecap="square"'))+
        group('translate(149 206) skewY(-9)',
          path('M0 4H3V7H6V11H3V8H0ZM0 14H3V17H6V21H3V18H0ZM0 37V28H3V24H6V31H3V37Z','shade')+
          path('M8 4H27V12H24V8H11V12H8ZM13 11H16V15H13V18H9V15H13ZM19 11H22V15H26V18H22V15H19Z','shade')+
          path('M9 21H16V17H20V21H27V25H21V28H24V31H27V36H24V33H21V30H20V40H16V30H15V33H12V36H9V31H12V28H15V25H9Z','shade')+
          path('M32 11H36V5H40V11H44V15H40V28H44V32H32V28H36V15H32ZM47 2H51V29H48V35H45V39H41V35H44V30H47ZM54 4H58V35H54ZM61 0H65V41H61Z','shade')+
          rect(13,4,4,4,'side')+rect(16,21,4,4,'side')+rect(36,11,4,4,'side'))+
        group('translate(224 208) skewY(-10) scale(1.36 1.6)',line(
          'M0 0H6V3H4V5H2V7H0V10H6M10 0V10M10 5H16M16 0V10M26 0H20V10H26M20 5H25M30 10V0L36 10V0',
          'shade',2.2,'stroke-linecap="square"'))+
        rect(90,276,204,5,'side')+row(4,107,273,51,rect(0,0,5,4,'shade'))+
        flowers('streetLoft')+
        crown(12,281,9)+crown(73,281,12)
    },
    {
      face:'heart-3', zh:'深圳欢乐谷', en:'Shenzhen Happy Valley', area:'南山', district:'Nanshan',
      note:'深圳欢乐谷正门的三个大字下，三组雨棚沿着弧形支架向上翘起。',
      detail:'Three curved canopies sweep up from the entrance to Happy Valley, one beneath each character of its Chinese name.',
      art:
        background([[82,211,43],[126,184,20],[183,171,33],[200,195,23]])+
        // The two turrets frame the signs above the entrance.
        rect(17,202,111,79,'mist')+
        path('M11 199L25 177L39 199Z','side')+rect(14,199,22,33,'paper')+
        row(3,16,201,7,pane(4,9))+band(12,199,26)+
        rect(14,214,112,9,'side')+row(6,19,226,18,rect(0,0,14,41,'glass','rx="7"'))+
        path('M188 212L221 182L252 212V281H188Z','paper')+
        rect(239,180,40,101,'mist')+rect(267,180,12,101,'side')+
        path('M235 180L258 166L283 180Z','glass')+
        line('M258 159V166','edge',1.6)+band(237,180,44)+
        row(3,243,184,12,pane(7,12))+band(237,198,44)+
        row(3,246,210,12,circle(0,0,4,'shade')+circle(1,0,3,'glass'))+
        rect(237,233,45,48,'paper')+band(234,234,51)+
        row(3,241,239,14,pane(10,42,'side'))+
        flowers('streetValley')+
        // Sign letters and flags descend gently toward the right.
        repeat(3,i=>at(78+58*i,152+i*5,
          rect(-2,14,5,86-i*5,'shade')+rect(-.6,14,1.4,82-i*5,'light')+
          line('M0 -21V-12M0 11V14M-12 13H12','edge',1.4)+path('M0 -20L-10 -13H0Z','side')+
          group('skewX(-9)',line([
            'M-12 -7H-4Q-5 3 -12 9M-12 -2L-4 7M3 -10L0 -1M2 -6H12L10 -1M5 -3Q5 6 -2 10M5 0Q7 8 12 10',
            'M8 -10L-8 -7L-10 0H11M1 -5V10H-3M-5 4L-10 9M6 4L11 9',
            'M-5 -10L-10 -6M5 -10L10 -6M-12 2L0 -5L12 2M-7 3H7V10H-7Z'
          ][i],'lead',3.2))))+
        rect(28,243,190,38,'shade')+
        row(3,32,250,60,rect(0,0,40,31,'side')+row(3,2,3,12,pane(10,14,'glass'))+
          rect(0,18,40,3,'paper'))+
        // Each roof has a pair of upturned fins and a curved truss.
        repeat(3,i=>at(142-i*60,0,
          line('M24 216Q65 216 97 279','shade',9)+
          line('M24 216Q65 216 97 279','paper',5)+
          line('M24 216Q65 216 97 279','edge',4.5,'stroke-dasharray="2 4"')+
          group('translate(0 '+(i-1)*2+')',
            path('M-7 242H20Q55 242 85 204H102Q69 249 26 249H-7Z','shade')+
            line('M18 242Q55 242 85 204H102','light',2.5)+
            path('M-7 242Q29 242 61 203H78Q41 250 -7 250Z','glass')+
            line('M-7 242Q29 242 61 203H102','paper',3.5))+
          rect(89,273,16,8,'side')))+
        crown(13,281,11)+crown(284,281,10)
    },
    {
      face:'heart-K', zh:'世界之窗', en:'Window of the World', area:'南山', district:'Nanshan',
      note:'世界之窗的喷泉在台阶前铺开一道水幕，两侧柱廊之间是微缩的埃菲尔铁塔。',
      detail:'Fountain jets fan out below a miniature Eiffel Tower framed by two classical colonnades.',
      art:
        line('M150 110V89','shade',2.4)+
        mirror(
          path('M112 225Q140 182 145 107H150V153Q146 191 128 225Z','shade')+
          line('M116 222L133 213L128 201L141 192L135 181L146 171L140 161L148 149L144 139L148 127L145 119','paper',1.4)+
          line('M121 221Q131 205 150 205','shade',4))+
        rect(143,101,14,11,'shade')+band(144,103,12)+
        rect(130,183,40,12,'shade')+row(8,132,185,4.5,rect(0,0,1.4,8,'side'))+band(128,182,44)+
        mirror(
          rect(0,220,75,31,'mist')+
          row(5,1,172,14,rect(0,0,6,51,'glass')+rect(4,0,2,51,'shade')+
            rect(-2,1,10,4,'light')+rect(-2,45,10,7,'paper'))+
          rect(0,162,68,11,'shade')+band(0,162,69)+
          path('M0 250H26L64 221H119V281H0Z','side')+
          path('M35 264L72 225H112L78 264Z','paper')+
          repeat(8,i=>line('M'+(69-i*4)+' '+(228+i*4)+'h39','side',1.6))+
          crown(15,281,8)+crown(32,281,10)+crown(48,281,9))+
        rect(108,237,84,10,'side')+band(109,236,82)+
        row(6,120,239,11,rect(0,0,5,6,'paper'))+
        repeat(7,i=>at(116-3*i,246+i*5,rect(0,0,68+i*6,5,'side')+rect(0,0,68+i*6,2,'paper')))+
        mirror(group('translate(-7 -15)',rect(102,239,12,20,'mist')+band(102,239,12)+
          path('M103 237L106 226L104 220L111 218L114 221L111 226L113 237Z','glass')+
          circle(108,216,3,'side')))+
        // The central jet rises through a fan of water in front of the stairs.
        flowers('fountain')+
        group('translate(30 33.72) scale(.8 .88)',
        path('M46 281Q150 126 254 281Z','mist','opacity=".5"')+
        mirror(
          repeat(9,i=>{
            const x=51+i*10.5,h=197+i*.55;
            const d='M'+x+' 280Q'+((x+150)/2-1)+' '+h+' 150 '+h;
            return line(d,'edge',2.9,'opacity=".52"')+line(d,'light',1.75);
          })+
          repeat(6,i=>line('M'+(8+i*9)+' 280Q49 '+(247+i*2)+' 77 280','light',2.3))+
          path('M124 281C141 273 143 238 149 195L150 193V281Z','light','opacity=".82"')+
          line('M144 281Q145 251 149 205','side',1.7)+
          repeat(7,i=>line('M137 281q-12 -22 -'+(21+i*9)+' -'+(3+i*1.3),'light',1.8)))+
        ellipse(150,279,89,2,'light'))
    },
    {
      face:'heart-9', zh:'海上世界明华轮', en:'Minghua at Sea World', area:'南山', district:'Nanshan',
      note:'从水池这一侧望去，明华轮的圆舷窗沿着船身排开，两层舱窗上方立着一对高烟囱。',
      detail:'Seen from across the pool, the Minghua has a row of portholes, two tiers of windows and a pair of tall stacks.',
      art:
        background([[8,169,22],[55,168,33],[93,178,23],[126,161,29],[196,178,32],[235,175,16],[258,150,24]])+
        path('M0 187Q32 180 90 204V254H20Z','glass')+
        line('M0 187Q32 180 90 204','paper',3)+
        flowers('streetMinghua')+
        // Paired stacks on the stepped hotel decks, facing a broad curved bow.
        line('M191 156V189M160 164L191 157L228 171','edge',1.7)+
        row(2,178,163,16,rect(0,0,10,28,'glass')+rect(0,0,3,28,'paper')+band(-1,0,12))+
        rect(109,188,121,26,'paper')+row(11,112,193,10.5,pane(8,8,'shade'))+band(108,188,124)+
        rect(87,211,169,32,'mist')+band(85,211,173)+
        repeat(2,i=>row(15,91,214+i*13,11,pane(9,11,'shade')))+
        line('M91 225H254','light',2.5)+
        at(15,226,balustrade(78,10))+at(254,231,balustrade(31,6))+
        path('M7 234Q55 237 91 237H280Q276 268 260 281H36Q16 270 7 234Z','paper')+
        path('M15 254Q19 267 36 281H260L275 264Q216 274 42 275Z','side')+
        row(6,14,239,11,rect(0,0,9,6,'shade','rx="1.6"'))+
        row(24,83,243,8,circle(0,0,1.7,'shade'))+
        row(28,29,255,8.5,circle(0,0,1.65,'shade'))+
        path('M92 275L97 261H104V275Z','shade')+
        line('M19 263L35 278H258L269 267','light',1.6)
    }
  ];
};
