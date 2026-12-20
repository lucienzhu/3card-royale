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
// 4  https://swj.sz.gov.cn/ztzl/swhjs/swllx/content/post_12328546.html
//    https://www.kkday.com/zh-hk/product/145246
// 5  https://tzb.sz.gov.cn/xwzx/gzdt/gqgz/content/post_1964205.html
//    https://divisare.com/projects/337634-urbanus-dafen-art-museum
// 6  https://www.szlhq.gov.cn/gkmlpt/content/11/11418/post_11418979.html
//    https://ilonghua.sznews.com/content/2023-09/12/content_30469176.htm
//    https://au.trip.com/moments/detail/shenzhen-26-119408826/
// 7  https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=97
//    https://site.baoanone.com/content127982.html
// 8  https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=94
//    https://shenzhenshopper.com/3187-dapeng-fortress.html
// 9  https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=103
//    https://www.sznews.com/news/content/2022-02/24/content_24953299.htm
// 10 https://zjj.sz.gov.cn/xxgk/gzdt/content/post_13037560.html
//    https://www.dailynewspot.com/%E6%B7%B1%E5%9C%B3%E5%A5%BD%E5%8E%BB%E8%99%95-%E7%89%B9%E8%89%B2%E7%BE%8E%E9%A3%9F-330763.html
// J  https://www.sz.gov.cn/en_szgov/travel/cultural/content/post_1352121.html
//    https://themeparkreview.com/parks/p_398_3540_happy_valley_shenzhen_snow_mountain_flying_dragon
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
      note:'月明楼的挑檐一层叠着一层，栏杆沿着临街的长廊铺开。',
      detail:'Layered eaves frame Yue Ming Lou, with long balcony rails tracing the shopping arcades below.',
      art:
        background([[23,212,41],[65,219,51],[193,208,34],[226,165,32],[250,191,28]])+
        mirror(rect(20,217,71,64)+rect(20,244,72,37,'side')+
          row(5,23,221,14,pane(10,16,'glass'))+
          row(5,27,253,14,rect(0,0,4,28,'light'))+band(17,241,71)+
          rect(21,212,66,4,'side')+band(18,209,69)+crown(25,281,12))+
        rect(85,170,130,111,'glass')+
        rect(76,216,148,65,'paper')+
        rect(93,226,114,55,'shade')+
        row(4,98,236,32,rect(0,0,8,45,'side')+rect(0,0,5,45))+
        repeat(2,i=>at(0,171+i*30,
          rect(87,0,126,24,'shade')+row(12,91,3,10,pane(8,18))+
          row(5,91,0,28,rect(0,0,4,28))+at(79,20,balustrade(142,19))))+
        row(2,82,222,130,rect(0,0,7,59,'glass')+rect(-2,54,11,5,'side'))+
        roof(58,216,184,16,12)+roof(68,184,164,15,9)+roof(78,144,144,27,11)+
        rect(125,164,50,23,'paper')+rect(127,166,46,19,'shade')+
        rect(129,168,42,15,'shade')+
        // 月明楼, outlined here to keep the small sign independent of fonts.
        at(130,170,line(
          'M0 11Q1 9 1 6V0H9V11H7M1 3.6H9M1 7H9'+
          'M13 1H17V9H13ZM13 5H17M18 11Q20 9 20 5V0H25V11H23M20 3.5H25M20 7H25'+
          'M28 3H32M30 0V11M30 4L28 8M30 5L32 7M33 0L34 1M39 0L38 1M33 2.5H39M36 0V5M36 2.5L33 5M36 2.5L39 5M32.5 6.5H39.5M35 5L33.5 8L39 11M38 6.5Q37 10 32.5 11',
          'paper',1.3))+
        rect(98,224,104,18,'paper')+rect(100,226,100,13,'shade')+
        row(14,102,227,7,rect(0,0,5,11,'side')+rect(2,0,1.3,11,'paper'))+
        row(2,76,234,148,lantern(0,0))+
        row(2,113,241,74,lantern(0,0))
    },
    {
      rank:'3', zh:'中英街', en:'Chung Ying Street', area:'盐田', district:'Yantian',
      note:'博物馆的弧形玻璃幕墙前，警世钟悬在方正的钟架下。',
      detail:'In front of the museum’s curved glass façade, a bronze bell hangs inside a square frame.',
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
      note:'南香楼门前，玻璃尖顶罩住一座木门楼，能看见两道不同的屋脊。',
      detail:'At Nanxiang Lou, a glass peak rises over a timber gate, framing two very different rooflines.',
      art:
        mirror(rect(18,204,72,77,'paper')+rect(22,198,69,9,'side')+
          rect(20,196,70,4,'paper')+
          stone(19,208,68,72,12,6)+
          row(3,29,220,20,pane(11,15))+row(3,29,251,20,pane(11,20)))+
        path('M55 281V213L150 137L245 213V281Z','glass')+
        path('M150 137L245 213V281H150Z','side')+
        repeat(6,i=>mirror(rect(64+i*15,209-i*12,2,72+i*12,'paper')))+
        repeat(4,i=>rect(132-i*22,155+i*18,36+i*44,2,'paper'))+
        line('M54 279V212L150 136L246 212V279','edge',4)+
        line('M58 279V214L150 140L242 214V279M150 141V204','light',2.6)+
        rect(99,213,102,68,'shade')+
        row(4,104,217,29,rect(0,0,5,64,'glass')+rect(-1,56,7,8,'side'))+
        rect(115,221,70,37,'side')+rect(122,224,56,56,'shade')+
        rect(128,232,44,49,'glass')+rect(149,233,2,48,'side')+
        roof(75,192,150,25,9)+
        rect(130,207,40,16,'paper')+rect(132,209,36,12,'shade')+
        row(2,95,222,110,lantern(0,0))+
        crown(35,281,19)+crown(249,281,13)+crown(265,281,21)
    },
    {
      rank:'5', zh:'大芬油画村', en:'Dafen Oil Painting Village', area:'龙岗', district:'Longgang',
      note:'大芬美术馆的混凝土墙上，倾斜的方窗和壁画错落相间。',
      detail:'Tilted square windows and murals alternate across the concrete shell of the Dafen Art Museum.',
      art:
        background([[16,202,46],[53,176,30],[76,190,37],[212,154,30],[244,185,33]])+
        rect(47,233,205,48,'side')+
        row(17,49,243,12,pane(11,35,'glass'))+
        path('M24 183H269V244H24Z','side')+
        path('M24 181H269V232H24Z')+
        rect(108,167,133,15,'paper')+
        line('M108 167H241V181','side',2)+
        [[52,201,-17],[83,216,12],[109,199,23],[144,210,-11],[171,198,20],[194,216,-18],[219,198,15],[244,213,-7]].map(([x,y,a],i)=>
          group('translate('+x+' '+y+') rotate('+a+')',
            rect(-11,-11,22,22,'shade')+rect(-9,-8,20,19,i%3===1?'paper':'glass')+
            (i%3===1?path('M-8 6L0 -4 5 1 11 -2V11H-8Z','side')+circle(6,-3,3,'shade'):'')+
            line('M-10 11H11V-9','light',1.6))).join('')+
        rect(140,236,42,45,'shade')+rect(143,239,38,42,'glass')+
        repeat(5,i=>rect(144+i*8,240,1.5,41,'paper'))+
        path('M13 279L144 256V269L70 281H13Z','side')+
        line('M13 277L144 254','light',3)+
        repeat(6,i=>at(137-i*3,257+i*4,rect(0,0,51+6*i,4,'mist')+rect(0,2,51+6*i,2,'side')))+
        crown(31,281,18)+crown(266,281,14)
    },
    {
      rank:'6', zh:'观澜版画村', en:'Guanlan Printmaking Village', area:'龙华', district:'Longhua',
      note:'石板路旁是一排灰瓦客家老屋，碉楼的窄窗从屋脊上方露出来。',
      detail:'A watchtower with narrow windows rises behind a row of tiled Hakka houses along the stone path.',
      art:
        path('M13 224Q39 219 48 207T94 204Q135 178 169 193T217 178Q238 171 286 193V281H13Z','mist')+
        crown(55,281,30)+crown(135,281,22)+crown(262,281,23)+
        rect(157,130,58,151,'glass')+
        rect(157,130,47,151,'paper')+
        rect(156,128,60,5,'shade')+
        rect(154,109,64,19,'side')+
        rect(152,106,68,4,'paper')+
        row(6,155,100,11,rect(0,0,7,7,'mist'))+
        row(5,159,114,12,pane(6,8))+
        repeat(3,i=>at(166,144+i*27,row(3,0,0,16,pane(7,12))+
          rect(-9,16,58,2,'mist')))+
        row(5,28,0,47,
          rect(0,229,48,52)+rect(0,235,48,5,'side')+
          rect(1,231,2,50,'side')+
          path('M-2 235L4 214H43L49 235Z','side')+
          row(9,5,216,4.5,rect(0,0,1.5,17,'mist'))+
          rect(3,212,41,3,'shade')+rect(-2,232,51,3,'paper')+
          rect(16,248,18,33,'shade')+rect(19,251,15,30,'side')+
          rect(24,251,1.4,30,'edge')+rect(12,246,25,3,'paper')+
          at(6,250,pane(6,9))+at(38,250,pane(6,9))+lantern(8,235))+
        crown(26,281,14)+crown(268,281,19)
    },
    {
      rank:'7', zh:'南头古城', en:'Nantou Ancient City', area:'南山', district:'Nanshan',
      note:'新安县衙的四根石柱撑起雕花屋脊，门边还立着一面鼓。',
      detail:'Four stone columns carry an ornate ridge at the old Xin’an county office. Look for the drum beside the doorway.',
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
      note:'池塘对岸，大万世居两端的角楼守着长墙。三道门里，正门的瓦脊最高。',
      detail:'Two corner towers flank the long wall across the pond. Of the three entrances, the middle one has the tallest ridge.',
      art:
        background([[53,179,25],[82,157,18],[104,179,23],[175,173,42],[220,149,19]])+
        crown(39,264,26)+crown(264,267,22)+
        rect(63,209,174,30,'mist')+
        mirror(path('M52 220L61 210H107L117 220Z','side')+
          row(10,61,211,5,rect(0,0,1.3,9,'light'))+rect(59,207,52,3,'shade'))+
        rect(31,230,238,51,'paper')+rect(31,260,238,21,'mist')+
        stone(32,262,236,19,14,6)+
        mirror(
          rect(42,219,81,12,'side')+band(41,232,81)+
          row(5,54,241,14,pane(4,7))+
          rect(16,193,35,88,'paper')+rect(16,263,35,18,'side')+
          rect(16,183,35,11,'mist')+band(15,193,37)+
          rect(14,180,39,3,'shade')+rect(19,177,29,3,'side')+
          row(3,20,203,10,pane(6,9))+row(2,23,232,16,pane(4,7))+
          rect(79,240,22,41,'side')+band(77,238,26)+rect(83,251,14,30,'shade')+
          rect(85,252,12,29,'glass')+rect(85,244,10,4,'paper'))+
        rect(121,219,58,62,'mist')+roof(110,194,80,25,6)+band(120,224,60)+
        rect(132,237,36,44,'paper')+rect(136,241,28,40,'shade')+
        row(2,138,243,13,rect(0,0,12,38,'glass')+circle(6,17,1.6,'paper'))+
        rect(137,227,26,8,'side')+row(2,127,234,46,lantern(0,0))
    },
    {
      rank:'10', zh:'华侨城创意文化园', en:'OCT-LOFT', area:'南山', district:'Nanshan',
      note:'华侨城创意文化园的旧厂房之间，一座白色外梯在 E6 楼前折返。',
      detail:'At OCT-LOFT, a white staircase doubles back across the face of the old E6 factory.',
      art:
        rect(115,141,41,24,'mist')+crown(262,272,24)+
        rect(23,153,169,128,'mist')+band(22,153,171)+
        repeat(4,i=>at(30,165+i*30,
          row(5,0,0,33,rect(0,0,24,19,'glass')+row(3,2,2,7,pane(6,15,'shade'))+
            rect(0,7,24,1.5,'mist'))+rect(-7,21,169,3,'paper')))+
        rect(63,155,79,126,'side')+
        repeat(4,i=>row(2,69,165+30*i,44,pane(17,24,'glass')))+
        repeat(3,i=>group('translate('+(i%2?149:56)+' '+(273-i*30)+') scale('+(i%2?-1:1)+' 1)',
          path('M0 0H16L77 -30H93V-21H78L17 8H0Z','shade')+
          line('M0 -11H16L77 -41H93','paper',1.6)+
          repeat(10,j=>rect(16+j*6.75,-11-j*3.32,1.5,11,'paper'))+
          path('M0 -2H16L77 -32H93V-26H78L17 4H0Z','paper')))+
        row(2,56,178,90,rect(0,0,3,103,'light'))+
        rect(192,178,78,103,'paper')+band(191,178,80)+
        line('M223 191H208V212H223M208 201H220M243 191H230V212H243V201H230','shade',3.4)+
        path('M192 251L219 223H253L227 251Z','mist')+
        path('M192 251L219 223V251Z','side')+
        rect(201,252,60,29,'shade')+row(5,205,255,11,pane(9,26,'glass'))+
        crown(26,281,14)+crown(267,281,19)+crown(252,281,13)
    },
    {
      rank:'J', zh:'深圳欢乐谷', en:'Shenzhen Happy Valley', area:'南山', district:'Nanshan',
      note:'雪山飞龙的轨道攀上高坡，再从林梢上方翻转，车厢悬在轨道下。',
      detail:'The suspended Flying Dragon climbs the lift hill and twists above the treetops, its cars hanging below the rails.',
      art:
        path('M10 248Q64 199 85 215Q136 177 164 201T229 195Q248 185 290 210V281H8Z','mist')+
        [[52,248],[85,224],[120,197],[154,171],[187,145],[213,138],[241,159],[261,208]].map(([x,y])=>
          rect(x-3,y,6,281-y,'side')+rect(x-2,y,2,281-y,'paper')).join('')+
        line('M21 276L195 141Q225 119 242 160C260 207 262 257 286 272','side',10)+
        line('M21 276L195 141Q225 119 242 160C260 207 262 257 286 272','paper',6,'stroke-dasharray="1.8 3.5"')+
        line('M21 267L189 136','edge',1.8)+
        group('translate(152 175) rotate(-38)',
          row(4,0,0,11,rect(0,0,8,13,'shade')+rect(1,2,3,7,'glass')))+
        [[28,210],[46,169],[78,162],[105,193],[140,237],[171,207],[201,193],[231,220],[268,250]].map(([x,y])=>
          rect(x-3,y,6,281-y,'glass')+rect(x+2,y,1.5,281-y,'shade')).join('')+
        ((rail)=>line(rail,'shade',10)+line(rail,'paper',6.5)+
          line(rail,'edge',5.5,'stroke-dasharray="1.7 4"'))(
          'M15 272C62 258 113 256 106 198C99 141 23 145 27 205C32 276 120 277 166 213Q208 163 235 229Q244 251 285 254')+
        [[25,13],[39,13],[57,17],[74,17],[92,10],[107,12],[124,15],[144,10],[163,13],[190,19],[215,12],[236,18],[256,14],[272,15],[280,9]]
          .map(([x,r])=>crown(x,281,r)).join('')
    },
    {
      rank:'Q', zh:'世界之窗', en:'Window of the World', area:'南山', district:'Nanshan',
      note:'缩小的埃菲尔铁塔立在两排古典柱廊之间，层层台阶通向水池。',
      detail:'A replica of the Eiffel Tower rises between classical porticoes above the terraced reflecting pool.',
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
          circle(108,216,3,'side'))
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
