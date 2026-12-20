'use strict';

// The drawings share a single orthographic eye line. Architecture is shown in
// elevation and the waterfront joins the rest of the deck at y=281.
// Place records and photograph references, in rank order.
// A  https://www.sz.gov.cn/szzt2010/gysz/csgy/content/post_10778389.html
//    https://ibaoan.sznews.com/content/2021-04/19/content_24142191.htm
// 2  https://zjj.sz.gov.cn/gkmlpt/content/12/12905/post_12905845.html
//    https://www.luoohu.com/content/2023-05/05/content_30212591.htm
//    https://depositphotos.com/br/editorial/shenzhen-china-july-2018-dong-men-pedestrian-street-old-shenzhen-210499018.html
// 3  https://wtl.sz.gov.cn/gkmlpt/content/12/12977/post_12977370.html
//    https://hmo.sz.gov.cn/zx/gqdt/content/post_1535744.html
// 4  https://commons.wikimedia.org/wiki/File:Gankeng_Historic_Hakka_Town_(Shenzhen)_08.jpg
// 5  https://tzb.sz.gov.cn/xwzx/gzdt/gqgz/content/post_1964205.html
//    https://commons.wikimedia.org/wiki/File:Dafen_art_museum,_Shenzhen,_China.jpg
// 6  https://www.szlhq.gov.cn/gkmlpt/content/11/11418/post_11418979.html
//    https://commons.wikimedia.org/wiki/File:深圳观澜版画村.jpg
// 7  https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=97
//    https://site.baoanone.com/content127982.html
// 8  https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=94
//    https://shenzhenshopper.com/3187-dapeng-fortress.html
// 9  https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=103
//    https://commons.wikimedia.org/wiki/File:大万世居_1.jpg
// 10 https://commons.wikimedia.org/wiki/File:OCT_LOFT,_SHENZHEN_(24).jpg
//    https://www.sohu.com/a/761204803_121124668
// J  https://www.sz.gov.cn/en_szgov/travel/cultural/content/post_1352121.html
//    https://commons.wikimedia.org/wiki/File:深圳欢乐谷—正门.jpg
// Q  https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=81
// K  https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=86
//    https://commons.wikimedia.org/wiki/File%3AMinghua_ship_at_Shekou_Seaworld_2018-10-12_2.jpg
// Additional details: museum drum and south wall construction.
// https://www.eyeshenzhen.com/content/2021-02/25/content_24169895.htm
// https://www.sz.gov.cn/szzt2010/szwtt/wtcg/whcg/content/post_11171158.html

module.exports = ({path,rect,circle,ellipse,group,repeat,line}) => {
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
      rank:'A', zh:'欢乐港湾·湾区之光', en:'Bay Glory at OH Bay', area:'宝安', district:'Bao’an',
      note:'从欢乐港湾的滨海步道看摩天轮，鱼鳍形支架托起一圈 28 个观景舱。',
      detail:'From the promenade at OH Bay, look for the fin-shaped support beneath the Ferris wheel’s 28 cabins.',
      art:
        background([[27,238,32],[52,219,14],[72,230,26],[213,227,32],[249,204,18],[268,245,18]])+
        at(150,204,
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
        path('M143 204C150 239 139 255 117 278H144L153 218L168 278H186C163 256 157 232 157 204Z','side')+
        path('M143 204Q149 246 117 278H132Q154 248 150 204Z')+
        path('M151 204Q156 252 173 278H183Q158 248 157 204Z','glass')+
        circle(150,204,11,'shade')+circle(149,203,10,'paper')+circle(149,203,5.5,'side')+
        circle(148,202,2.8,'light')+
        mirror(rect(16,261,91,20,'side')+row(10,18,262,9,rect(0,0,2.5,19,'light'))+
          path('M10 266Q38 246 68 252T113 267H10Z','glass')+
          path('M10 266Q38 246 68 252T113 267Q87 245 57 245T10 266Z')+
          crown(26,281,8))+
        rect(87,271,126,10,'glass')+band(84,270,132)+row(11,89,274,12,rect(0,0,2,7,'paper'))
    },
    {
      rank:'2', zh:'东门老街', en:'Dongmen Old Street', area:'罗湖', district:'Luohu',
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
        crown(89,281,23)+crown(103,278,37)+crown(120,256,31)+crown(131,245,18)+
        crown(132,270,21)+crown(93,270,25)
    },
    {
      rank:'3', zh:'中英街', en:'Chung Ying Street', area:'盐田', district:'Yantian',
      note:'中英街博物馆的弧形玻璃幕墙前，警世钟悬在方正的钟架下。',
      detail:'A bronze bell hangs in a square frame in front of the curved glass facade of Chung Ying Street Museum.',
      art:
        background([[19,200,38],[48,184,36],[230,203,31],[253,215,33]])+
        rect(32,195,147,78,'paper')+
        rect(51,160,103,104,'glass')+
        rect(51,175,103,55,'side')+
        repeat(4,i=>line('M51 '+(177+i*14)+'h103','paper',1.9))+
        [55,63,75,90,108,125,140,150].map(x=>rect(x,174,2,56,'light')).join('')+
        rect(49,159,107,6,'side')+
        band(50,171,105)+rect(74,145,20,89,'paper')+
        rect(76,146,14,80,'shade')+rect(80,148,9,78,'glass')+
        rect(49,229,107,12,'glass')+rect(58,241,88,25,'side')+
        row(6,63,246,13,pane(11,20))+
        band(44,241,115)+
        repeat(4,i=>at(42-i*5,265+i*4,rect(0,0,117+i*10,4,'side')+rect(0,0,117+i*10,1.7)))+
        crown(31,281,16)+crown(267,281,19)+
        at(205,0,
          path('M-53 281V161H53V281H35V179H-35V281Z','shade')+
          path('M-53 281V161H53V281H42V171H-42V281Z','paper')+
          rect(-53,161,106,3,'light')+rect(50,163,3,118,'side')+
          rect(-4,179,8,11,'shade')+ellipse(0,194,10,7,'side')+
          path('M-27 243Q-20 237 -20 212Q-20 196 0 196T20 212Q20 237 27 243Z','glass')+
          path('M8 198Q20 200 20 212T27 243H16Q16 204 8 198Z','shade')+
          rect(-20,212,40,3,'side')+rect(-23,235,46,2,'edge')+rect(-27,242,54,4,'shade')+
          rect(-37,269,74,12,'side')+rect(-37,267,74,3,'paper'))
    },
    {
      rank:'4', zh:'甘坑古镇', en:'Gankeng Ancient Town', area:'龙岗', district:'Longgang',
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
      rank:'5', zh:'大芬油画村', en:'Dafen Oil Painting Village', area:'龙岗', district:'Longgang',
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
        path('M8 236L293 267V281H207L8 258Z','mist')+
        line('M8 236L293 267','light',5)+line('M8 258L207 280','side',2)+
        crown(256,278,21)+crown(280,281,14)
    },
    {
      rank:'6', zh:'观澜版画村', en:'Guanlan Printmaking Village', area:'龙华', district:'Longhua',
      note:'观澜版画村的石坪边，青砖老屋一字排开，屋脊后露出一座碉楼。',
      detail:'At Guanlan Printmaking Village, a watchtower peeks above the brick houses lining the stone courtyard.',
      art:
        path('M8 210Q37 178 62 206T127 207Q183 173 225 181T292 143V281H8Z','mist')+
        crown(26,249,29)+crown(239,217,23)+crown(272,203,28)+
        rect(52,158,38,90,'glass')+rect(52,158,25,90,'paper')+
        row(3,54,171,8,pane(4,15,'side'))+at(81,176,pane(5,11,'shade'))+
        path('M51 162V154H61Q66 146 72 154H77Q82 142 87 154H91V162Z','side')+
        line('M51 160H91M54 155V150M88 155V149','edge',1.6)+
        // Successive pairs of tiled entrance and gable grow closer to the right.
        [[10,.49],[44,.61],[86,.77],[139,.98],[207,1.24]].map(([x,s],i)=>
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
            (i===3?at(48,-38,pane(10,13))+lantern(5,-50):
              rect(44,-42,19,42,'paper')+rect(47,-38,13,38,'shade')+band(45,-42,17)))).join('')+
        at(52,281,path('M-10 -16H10L7 0H-7Z','shade')+
          path('M0 -15Q-17 -25 -14 -39Q-2 -36 0 -15Q-8 -40 0 -48Q10 -33 0 -15Q1 -32 15 -35Q16 -22 0 -15Z','side'))
    },
    {
      rank:'7', zh:'南头古城', en:'Nantou Ancient City', area:'南山', district:'Nanshan',
      note:'南头古城里，新安县衙的四根石柱撑起雕花屋脊，门边还立着一面鼓。',
      detail:'In Nantou, four stone columns frame the entrance to the old Xin’an county office, with a drum beside the doorway.',
      art:
        background([[27,180,45],[51,197,57],[181,173,30],[211,150,54]])+
        rect(24,203,252,78,'mist')+stone(26,206,248,75,14,6)+
        mirror(rect(28,223,24,29,'side')+row(4,31,223,5,rect(0,0,2,29,'paper'))+
          band(17,201,52)+rect(19,191,41,7,'side'))+
        rect(64,182,172,99,'side')+
        rect(74,194,152,83,'paper')+rect(115,211,70,70,'shade')+
        rect(122,218,56,57,'side')+rect(130,224,40,51,'shade')+
        mirror(at(79,219,pane(19,29))+
          row(3,83,219,5,rect(0,0,1.7,29,'paper'))+
          row(2,59,189,47,rect(0,0,10,92,'glass')+rect(-4,0,18,7,'paper')+
            rect(-2,85,14,7,'side')+rect(-1,80,12,5,'paper')))+
        rect(51,185,198,9,'shade')+
        row(12,56,189,16,rect(0,0,10,6,'glass'))+
        roof(39,154,222,30,12)+
        mirror(path('M65 154Q77 157 85 146T109 145L127 149L139 144L134 152L111 150L99 148L89 156Z','shade')+
          circle(84,145,4,'side'))+
        circle(150,146,6,'glass')+
        rect(119,184,62,23,'paper')+rect(122,187,56,17,'shade')+
        row(2,110,201,80,lantern(0,0))+
        rect(190,258,29,3,'shade')+row(2,193,261,20,rect(0,0,3,20,'side'))+
        circle(204,246,13,'shade')+circle(203,245,11,'paper')+circle(203,245,7,'mist')+
        repeat(3,i=>at(118-4*i,272+3*i,rect(0,0,64+i*8,3,'side')+rect(0,0,64+i*8,1.5)))+
        crown(25,281,13)+crown(269,281,18)
    },
    {
      rank:'8', zh:'大鹏所城', en:'Dapeng Fortress', area:'大鹏新区', district:'Dapeng New District',
      note:'大鹏所城南门的墙体分成三段，拱门上方是城垛和门楼。',
      detail:'Three bands of masonry distinguish the south gate of Dapeng Fortress beneath the battlements and gatehouse.',
      art:
        path('M9 217L44 182L81 194L137 170L170 186L241 154L288 198V281H9Z','mist')+
        rect(11,220,278,61,'side')+stone(13,223,274,58,23,10)+
        row(14,11,208,20,rect(0,0,13,12,'side')+rect(-1,0,15,2,'paper'))+
        rect(82,164,136,47,'shade')+
        row(6,86,170,22,rect(0,0,16,32,'side')+rect(0,0,3,33,'paper'))+
        roof(64,137,172,28,12)+
        row(2,87,170,126,lantern(0,0))+
        rect(62,208,176,73,'mist')+
        rect(62,233,176,48,'side')+stone(63,234,174,47,19,8)+stone(63,209,174,24,11,5)+
        rect(62,205,176,4,'shade')+
        row(9,62,194,20,rect(0,0,16,11,'paper')+rect(0,9,16,2,'side'))+
        gateTunnel(150,258,20)+rect(133,211,34,15,'paper')+rect(136,213,28,10,'side')+
        row(2,50,163,200,line('M0 48V0','edge',2)+path('M0 2Q8 -1 19 5L11 8L20 14L0 13Z','side'))+
        crown(22,281,10)+crown(277,281,11)
    },
    {
      rank:'9', zh:'大万世居', en:'Dawan Residence', area:'坪山', district:'Pingshan',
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
        [[42,4],[62,5],[127,6],[159,7],[205,9],[263,11]].map(([x,w])=>
          at(x,256-x*.31,rect(0,-w,w,w,'shade')+rect(-1,-w-1,w+2,2,'paper')+
            path('M0 0h'+w+'l-2 4H0Z','side'))).join('')+
        rect(48,255,10,26,'side')+rect(51,259,5,22,'shade')+band(47,254,12)+
        // Double roof above the recessed gateway, left of the long wall.
        rect(76,199,42,82,'side')+rect(78,204,35,77,'paper')+
        roof(70,176,53,18,10)+roof(66,191,60,16,10)+band(75,211,42)+
        row(2,79,213,29,rect(0,0,4,68,'glass')+rect(-1,56,6,12,'side'))+
        rect(86,217,19,11,'side')+rect(88,219,15,7,'shade')+
        path('M87 281V243A9 12 0 0 1 105 243V281Z','side')+
        rect(89,245,14,36,'shade')+line('M96 246V280','side',1.6)+
        row(2,83,242,23,rect(0,0,2,29,'shade'))
    },
    {
      rank:'10', zh:'华侨城创意文化园', en:'OCT-LOFT', area:'南山', district:'Nanshan',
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
        crown(12,281,9)+crown(73,281,12)
    },
    {
      rank:'J', zh:'深圳欢乐谷', en:'Shenzhen Happy Valley', area:'南山', district:'Nanshan',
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
      rank:'Q', zh:'世界之窗', en:'Window of the World', area:'南山', district:'Nanshan',
      note:'世界之窗的喷泉在台阶前铺开一道水幕，两侧柱廊之间是微缩的埃菲尔铁塔。',
      detail:'Fountain jets fan out below a miniature Eiffel Tower framed by two classical colonnades.',
      art:
        line('M150 114V92','shade',2.4)+
        mirror(
          path('M89 244Q132 193 144 109H150V126Q145 182 110 244Z','shade')+
          path('M92 241Q133 193 145 110H149Q143 184 104 241Z','side')+
          line('M101 233L115 228L111 218L125 215L120 204L132 198L127 188L138 180L133 172L143 162L138 151L147 141L142 133','paper',1.6)+
          line('M108 242Q123 208 150 208','shade',5))+
        rect(143,108,14,7,'shade')+band(144,110,12)+
        rect(129,169,42,8,'side')+band(127,168,46)+
        rect(117,198,66,11,'glass')+row(14,120,198,4.5,rect(0,0,1.5,9,'shade'))+band(116,197,68)+
        mirror(
          crown(96,251,23)+crown(40,246,26)+
          rect(20,187,69,58,'side')+
          row(5,22,185,15,rect(0,0,6,61,'paper')+rect(4,0,2,61,'glass')+
            rect(-2,1,10,4,'light')+rect(-2,52,10,7,'paper'))+
          rect(15,178,79,8,'shade')+band(15,176,79)+
          rect(38,184,31,42,'paper')+rect(40,185,27,39,'glass')+
          row(4,45,190,5,rect(0,0,2,23,'side'))+
          rect(12,242,88,17,'mist')+band(11,242,89)+
          rect(24,260,82,21,'side')+rect(25,258,81,4,'paper')+
          crown(30,281,14)+crown(60,281,10)+crown(97,281,14))+
        rect(108,237,84,10,'side')+band(109,236,82)+
        row(6,120,239,11,rect(0,0,5,6,'paper'))+
        repeat(7,i=>at(116-3*i,246+i*5,rect(0,0,68+i*6,5,'side')+rect(0,0,68+i*6,2,'paper')))+
        mirror(rect(102,239,12,20,'mist')+band(102,239,12)+
          path('M103 237L106 226L104 220L111 218L114 221L111 226L113 237Z','glass')+
          circle(108,216,3,'side'))+
        // The central jet rises through a fan of water in front of the stairs.
        group('translate(35 81.48) scale(.76667 .71)',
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
      rank:'K', zh:'海上世界明华轮', en:'Minghua at Sea World', area:'南山', district:'Nanshan',
      note:'从水池这一侧望去，明华轮的圆舷窗、救生艇和高烟囱沿着船身排开。',
      detail:'Seen broadside from across the pool, the Minghua shows its rows of portholes, lifeboats and single tall funnel.',
      art:
        background([[24,197,21],[48,176,34],[84,185,21],[115,199,28],[213,169,17],[236,145,28],[268,197,16]])+
        line('M69 222V150M211 216V174M57 172H81M202 188H220','shade',2.5)+
        line('M14 234L69 151Q124 204 211 175L280 238','edge',1.5,'stroke-dasharray="1.6 2.5"')+
        path('M148 203L154 173H182L173 203Z','side')+
        path('M154 173H182L180 179H153Z','shade')+
        path('M149 201L153 180H164L158 201Z','paper')+
        rect(77,199,123,15,'paper')+row(13,81,202,9,pane(6,5,'shade'))+
        rect(84,186,34,13,'glass')+row(5,86,189,6,pane(5,6,'shade'))+band(82,186,38)+
        rect(52,215,188,28,'mist')+band(50,213,192)+
        row(21,55,219,9,pane(7,7,'shade'))+
        row(5,111,213,24,line('M0 5V-6H20V5','shade',1.5)+
          path('M-1 0H21L18 7H3Z','glass')+rect(0,0,21,2,'light'))+
        at(23,231,balustrade(247,31))+
        path('M10 225Q65 238 149 238H290Q284 267 250 281H44Q22 265 10 225Z','paper')+
        path('M31 268Q128 273 271 268L250 281H44Z','glass')+
        line('M13 231Q67 242 149 242H289','side',3)+
        row(21,55,248,10,pane(7,7,'shade'))+
        row(27,44,262,8.5,circle(0,0,1.8,'shade'))+
        ellipse(30,241,4,3,'shade')+ellipse(275,251,4,3,'side')
    }
  ];
};
