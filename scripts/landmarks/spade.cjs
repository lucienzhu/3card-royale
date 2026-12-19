'use strict';
// Reference elevations, photographs and project descriptions. All geometry
// below is drawn in card coordinates; no bitmap or remote resources are used.
// A https://www.archilovers.com/projects/204268/ping-an-finance-centre.html
// 2 https://www.klook.com/ja/activity/156155-shenzhen-shekou-cruise-center-citigo-hotel/
// 3 https://www.yict.com.cn/news-publication/gallery/381.html?locale=zh_CN
// 4 https://www.gooood.cn/shenzhen-baoan-international-airport-terminal-3-by-fuksas.htm
// 5 https://www.sohu.com/a/628805748_100155526
// 6 https://unsplash.com/fr/photos/un-pont-qui-se-trouve-au-dessus-dun-plan-deau-sYV9P6-_y60
// 7 https://www.gooood.cn/aube-designed-shenzhen-international-convention-and-exhibition-center-szicec-completed.htm
// 8 https://arquitecturaviva.com/works/sede-de-la-bolsa-de-shenzhen-1
// 9 https://www.eyeshenzhen.com/content/2023-02/06/content_30063141.htm
// 10 https://inf.news/en/travel/0706af0a8ecc89939b3cc91b9c8e9138.html
// J https://www.detail.de/de_en/skyscrapers-in-pleats-shenzhen-energy-mansion-by-big-33565
// Q https://www.skyscrapercenter.com/building/shun-hing-square/258
// K https://skyscraper.org/supertall/building/kk100/
// A https://www.kpf.com/project/ping-an-finance-centre/
// 2 https://zfcxjst.gd.gov.cn/attachements/2019/01/18/7d33092ad31479b28e68033eb5ac50af.pdf#page=1
// 8 https://www.oma.com/projects/shenzhen-stock-exchange
// 9 https://static.cninfo.com.cn/finalpage/2016-08-04/1202535654.PDF#page=23
// J https://css.big.dk/projects/shenzhen-energy-mansion-hq-2314
// 6 https://www.hyd.gov.hk/sc/information_corner/hyd_factsheets/doc/C_Shenzhen_Bay_Bridge.pdf#page=1
// 10 https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=172

module.exports=({path,rect,circle,group,repeat,line})=>{
  const areas={南山:'Nanshan',福田:'Futian',龙华:'Longhua',罗湖:'Luohu',盐田:'Yantian',宝安:"Bao'an"};
  const place=(rank,zh,en,area,note,detail,art)=>({rank,zh,en,area,district:areas[area],note,detail,art});
  const at=(x,y,drawing,s=1)=>group(`translate(${x} ${y}) scale(${s})`,drawing);
  const quiet=(drawing,opacity=.64)=>group('',drawing,`opacity="${opacity}"`);
  const bars=(x,y,w,h,count,ink='light',stroke=1.3)=>repeat(count,i=>
    line(`M${x+i*w/(count-1)} ${y}v${h}`,ink,stroke));
  const bands=(x,y,w,h,count,ink='light',stroke=1.3)=>repeat(count,i=>
    line(`M${x} ${y+i*h/(count-1)}h${w}`,ink,stroke));
  // The distant planes have no outlines. Each block is anchored at its foot.
  const district=(towers,opacity=.68)=>quiet(towers.map(([x,y,w,k=0])=>
    rect(x,y,w,281-y,'mist')+rect(x+w*.71,y,w*.29,281-y,'side')+
    (k>0?rect(x+w*.17,y-k,w*.66,k,'side'):'')+
    (k<0?bands(x+1,y+5,w-2,Math.min(265-y,65),-k,'light',1.2):'')).join(''),opacity);
  const ridge=(d)=>path(d+'V281H0Z','mist');
  const grove=(x,n,k=1)=>at(x,281,repeat(n,i=>{
    const h=[8,13,10,9,17,14,9][i%7];
    return at(i*10,0,rect(-.8,-h,1.6,h,'edge')+
      path(`M-6 -4Q-8 ${-h+1} 0 -${h}Q8 ${-h+1} 6 -4Z`,'side')+
      path(`M-6 -4Q-8 ${-h+1} 0 -${h}L1 -4Z`,'mist'));
  }),k);
  const palm=(x,h)=>at(x,281,
    path('M-1.8 0L-.7 -32H1L1.8 0Z','shade')+
    repeat(2,i=>group('scale('+(i?-1:1)+' 1)',
      path('M0 -31Q5 -43 14 -35Q5 -37 0 -30M0 -31Q9 -36 14 -26Q8 -31 0 -30M0 -31Q10 -31 7 -22Q4 -28 0 -30','side'))),h/40);
  const crane=(x,scale)=>at(x,275,
    path('M-36 0L-8 -115H-2L22 0H13L-5 -97L-27 0Z','side')+
    path('M-36 0L-8 -115H-5L-32 0Z','paper')+
    line('M-23 -35H12M-29 -12L-6 -35L14 -12M-5 -113L-93 -67M-5 -113L-62 -67M-5 -113L43 -67','edge',1.45)+
    rect(-102,-69,149,7,'paper')+rect(-102,-65,149,2,'shade')+
    rect(19,-62,23,12,'side')+rect(23,-60,8,5,'paper')+
    rect(-79,-63,15,6,'shade')+line('M-77 -57V-34M-66 -57V-34','edge',1.1)+
    rect(-84,-34,26,10,'side')+bars(-81,-32,20,6,6,'paper',.85)+
    rect(-41,-5,17,5,'shade')+rect(9,-5,17,5,'shade'),scale);
  // Sample a single soffit profile for the skin, its openings and the
  // bearing points. All parallel edges use exactly the same samples.
  const roof=(profile)=>{
    const edge=(dy,back=false)=>repeat(61,i=>{
      const x=5*(back?60-i:i);
      return (back||i?'L':'M')+x+' '+(profile(x)+dy);
    });
    return {edge,strip:(a,b)=>edge(a)+edge(b,true)+'Z',atX:profile};
  };
  const t3=roof(x=>160+22*Math.cos((x-43)*Math.PI/202));
  const hall=roof(x=>152+11*Math.cos((x-135)*Math.PI/108));
  const pleats=(x,y,w,h,fold,depth,n)=>at(x,y,rect(0,0,w,h,'glass')+
    repeat(n,i=>{
      const step=w/n,dx=depth*Math.sin(Math.PI*i/n),f=fold+(i/n-.5)*18;
      return at(i*step,0,
        path(`M0 0V${f-28}c0 19 ${dx} 19 ${dx} 35s${-dx} 22 ${-dx} 42V${h}h${step*.54}V${f+49}c0 -20 ${dx} -26 ${dx} -42s${-dx} -16 ${-dx} -35V0Z`,'paper')+
        line(`M0 0V${f-28}c0 19 ${dx} 19 ${dx} 35s${-dx} 22 ${-dx} 42V${h}`,'edge',1.1));
    }));
  return [
    place('A','平安金融中心','Ping An Finance Center','福田','看塔身竖向的银色棱线，到了顶端，它们向内折成尖冠。','The silver ribs turn inward into a pointed crown above the Futian skyline.',
      district([[0,240,26],[26,203,15,4],[42,213,11],[56,230,31],[99,211,21,-8],[122,187,16],[136,229,34],[172,241,10],[185,218,23],[208,198,21,4],[229,235,29],[257,221,16],[280,205,20]])+
      // The four tapering faces and the paired silver chevrons of the north tower.
      path('M91 132L103 153L109 265L115 281H67L73 265L79 153Z','alloy')+
      path('M91 132L103 153L109 265L115 281H96L95 155Z','flank')+
      path('M91 132L84 155L80 267H75L81 153Z','paper')+
      quiet(bands(82,160,17,104,22,'paper',.95),.52)+
      path('M91 132L87 155L84 268H88L89 155ZM91 132L95 155L98 268H94L93 155Z','light')+
      path('M91 132L101 153L107 265L112 278H108L103 266L99 154Z','paper')+
      line('M91 133L79 153L73 265L69 276M91 133L103 153L109 265L113 276','lead',1.7)+
      line('M82 262L87 252M101 262L96 252M83 216L86 207M99 216L95 207','paper',1.5)+
      path('M143 281V222L163 208V281Z','alloy')+rect(158,213,5,68,'side')+
      line('M147 221V280M152 218V280M157 214V280','light',1)+
      rect(23,257,42,24,'paper')+rect(24,256,42,3,'side')+bars(29,262,32,17,6,'side')+
      rect(68,270,109,11,'shade')+rect(72,268,101,3,'paper')+bars(75,273,96,7,17)+
      district([[180,252,25,-3],[206,243,12],[242,231,27,-6],[270,257,30]],.92)+
      grove(0,6,.94)+grove(175,11,1.24)+grove(286,3,.8)),
    place('2','蛇口邮轮母港','Shekou Cruise Homeport','南山','候船楼的屋面像船首推开的水波，沿码头一层层展开。','The overlapping roofs of the terminal spread along the quay like a bow wave.',
      ridge('M0 211Q23 203 43 215L75 198L88 205L118 190L175 215L238 201L300 222')+
      district([[155,185,20,5],[181,194,14],[220,167,21],[242,184,13],[263,198,16],[289,188,11]],.42)+
      // Ship in profile behind the pier.
      path('M0 253H124L161 235L143 274H0Z','shade')+
      path('M0 187H70L78 196H100L115 222L137 233L131 250H0Z','paper')+
      path('M22 187L17 165H36L43 187Z','side')+rect(17,165,20,5,'shade')+
      line('M73 195V164M68 172H78M65 178H81M73 165L91 195','edge',1.3)+circle(53,182,6,'glass')+
      repeat(5,i=>rect(0,199+i*8,95+i*4,3.4,'side')+bars(6,198+i*8,85+i*4,5,10,'light',1.5))+
      // Staggered stainless roof edges and triangulated glazing.
      path('M84 251Q133 189 206 200Q260 208 300 228V276H84Z','glass')+
      repeat(11,i=>line(`M${91+i*20} 271l10 -43 10 43`,'paper',1.6))+
      path('M71 254Q122 187 197 196T300 218V233Q193 185 71 264Z','side')+
      path('M71 254Q129 173 217 200T300 218V223Q169 167 71 257Z','paper')+
      path('M113 270Q180 203 244 228L300 243V250Q202 222 113 274Z','shade')+
      path('M108 271Q183 193 259 228L300 243V247Q208 206 108 273Z','paper')+
      line('M84 264H300','light',2)+rect(66,274,234,7,'side')+rect(63,272,237,3,'light')),
    place('3','盐田港','Yantian Port','盐田','群山和货轮之间，岸桥的悬臂沿着码头平行伸出。','A line of crane booms reaches over the ship, with the hills of Yantian behind.',
      ridge('M0 190L31 181L43 187L79 163L105 171L149 150L198 175L231 164L260 155L300 182')+
      quiet(path('M0 218L54 185L88 196L142 180L170 198L202 177L300 203V277H0Z','side'),.48)+
      crane(83,.73)+crane(157,1.05)+crane(250,1.37)+
      rect(0,271,300,10,'side')+
      repeat(7,i=>repeat(i===5?2:3,j=>at(12+24*i,228-j*11,
        rect(0,0,23,10,(i+j)%3?'side':'paper')+bars(3,1,17,8,6,'light',.95))))+
      rect(40,193,20,54,'paper')+rect(36,190,28,7,'glass')+rect(38,191,24,3,'shade')+
      line('M49 190V172M44 181H55','edge',1.45)+
      path('M0 236H178L222 228L211 264L193 281H14L0 266Z','glass')+
      path('M0 236H178L222 228L218 239H0Z','paper')+
      path('M5 266H210L193 281H14Z','shade')+
      circle(195,245,3,'shade')+line('M7 261H205','light',1.6)),
    place('4','深圳宝安国际机场 T3','Shenzhen Airport T3','宝安','航站楼外壳上的六边形开口随屋面起伏，像一张铺开的蜂巢。','The hexagonal openings of Terminal 3 follow the undulating roof.',
      path(t3.edge(40)+'V281H0Z','glass')+
      repeat(27,i=>{
        const x=5+i*11;
        return line(`M${x} ${t3.atX(x)+40}V281`,'paper',1.6);
      })+bands(0,240,300,32,4)+
      repeat(6,i=>{
        const x=13+i*55,y=t3.atX(x)+41;
        return at(x,y,path(`M-6 0H5L3 ${281-y}H-4Z`,'paper')+
          path(`M2 0H6L4 ${281-y}H1Z`,'side'));
      })+
      path(t3.strip(0,52),'side')+path(t3.strip(0,45),'paper')+
      repeat(19,i=>repeat(3,j=>{
        const x=5+i*16+(j%2)*8;
        return at(x,t3.atX(x)+8.5+j*13,
          path('M-6 -3L0 -6L6 -3V3L0 6L-6 3Z',j===1?'side':'mist')+
          path('M-6 -3L0 -6L6 -3L0 -3L-6 0Z','shade')+
          line('M-5 3L0 5L5 3','light',1));
      }))+
      line(t3.edge(45),'light',2)+
      rect(56,258,189,23,'side')+bars(60,259,180,21,15)+
      rect(43,255,215,6,'paper')+line('M43 261H258','shade',1.4)),
    place('5','深圳北站','Shenzhen North Station','龙华','从东广场望向站房，三组玻璃入口在大屋檐下排开。','Three glazed entrances line up beneath the broad eaves facing the east plaza.',
      district([[0,199,22],[24,165,22,-8],[49,186,21],[245,190,20,-5],[268,178,17],[291,192,12]],.45)+
      rect(22,182,256,96,'glass')+bars(25,191,250,75,25)+bands(25,197,250,58,6)+
      rect(14,229,272,7,'side')+
      repeat(6,i=>at(32+47*i,181,path('M-10 0H11L5 84H-4Z','paper')+
        path('M7 0H11L5 84H2Z','side')))+
      path('M3 160Q150 139 297 160L269 195Q150 185 31 195Z','side')+
      path('M3 160Q150 138 297 160L283 182Q150 174 17 182Z','paper')+
      line('M8 167Q150 145 292 167','light',2)+
      // The four raised characters on the east entrance, drawn as strokes.
      at(105,157,line('M0 1L3 3M0 6L3 8M0 17L3 12M6 6V2H17V6M10 4L7 8M13 4V7H17M5 11H18M11 8V18M11 11L5 17M11 11L18 17 M22 6H28M25 1V14M22 15L28 13M31 1V10L29 17M34 3V15M39 1V17 M50 1V17M44 6H50M44 15L50 12M55 1V16Q55 18 61 16V13M55 9L61 5 M69 1L70 3M66 5H74M67 8L68 14M73 8L71 14M66 16L74 15M79 1V10M79 5H84M76 10H83V17H76Z','shade',1.55))+
      rect(12,242,276,39,'mist')+rect(0,258,300,23,'paper')+
      repeat(3,i=>at(56+i*70,235,
        path('M0 46V9Q24 -3 48 9V46Z','side')+
        path('M4 46V12Q24 3 44 12V46Z','glass')+bars(9,12,30,34,6)+
        path('M12 46V23H36V46Z','shade')+line('M24 23V46M0 17H48','light',1.8)))+
      palm(15,45)+palm(282,45)+grove(0,5,.78)+grove(267,5,.85)),
    place('6','深圳湾大桥','Shenzhen Bay Bridge','南山','海平线上，倾斜的独塔把两组拉索撑成一面风帆。','The leaning pylon and two fans of cables describe a sail above the bay.',
      ridge('M0 228L31 215L55 220L93 196L120 199L178 223L201 202L218 210L260 193L289 206L300 205')+
      district([[0,235,30],[36,225,12],[51,223,12],[78,231,40],[150,239,62],[231,213,14],[247,221,10],[279,232,20]],.48)+
      repeat(12,i=>line(`M${8+i*10.7} 239L${187-i*1.95} ${99+i*9.25}L${316-i*10.4} 239`,'edge',1.35))+
      path('M185 87L194 91L162 274H137Z','side')+
      path('M185 87L146 274H137Z','paper')+path('M194 91L162 274H155Z','shade')+line('M185 87L137 274','edge',1.1)+
      rect(130,273,40,8,'side')+rect(126,270,48,4,'paper')+
      repeat(4,i=>at([15,70,232,285][i],247,path('M-9 0H9L4 11V34H-4V11Z','side')+rect(-4,8,5,26,'paper')))+
      rect(0,238,300,12,'paper')+rect(0,246,300,5,'shade')+
      line('M0 237H300','edge',1.5)+line('M0 242H300','light',2)+
      repeat(8,i=>line(`M${14+i*39} 237v-9h3`,'edge',1.2))),
    place('7','深圳国际会展中心','Shenzhen World Exhibition & Convention Center','宝安','入口处的白色柱子像树枝一样分叉，托起波浪形屋檐。','Branching white columns support the wave of the entrance canopy.',
      rect(9,185,282,96,'glass')+bars(15,185,270,96,31,'paper',1.1)+
      bands(9,209,282,56,7,'light',1.1)+rect(6,230,288,5,'shade')+
      rect(63,250,174,31,'shade')+bars(68,253,164,28,20,'paper',2.4)+
      rect(52,248,196,6,'paper')+
      repeat(4,i=>at(48+i*68,174,
        path('M-7 107L-5 55L-37 9L-30 6L-4 37L0 -3L5 36L31 3L37 8L7 55L9 107Z','paper')+
        path('M3 107V53L36 8L7 55L9 107Z','side')+
        path('M-5 55L-37 9L-7 59Z','side')))+
      path(hall.strip(0,46),'side')+
      repeat(4,i=>line(hall.edge(23+i*6),'paper',1.55))+
      path(hall.strip(0,18),'paper')+line(hall.edge(18),'light',2.3)+
      grove(0,4,.87)+grove(274,4,.84)),
    place('8','深圳证券交易所','Shenzhen Stock Exchange','福田','沿着塔楼往下看，悬起的裙楼与地面之间留出整片广场。','The lifted podium leaves an open plaza at the foot of the tower.',
      district([[0,204,28],[28,215,21],[55,174,25,-9],[83,228,33],[106,203,19],[215,166,31,5],[249,220,27],[278,207,22]],.51)+
      rect(157,54,44,227,'alloy')+rect(192,54,9,227,'shade')+
      bands(157,57,44,223,36,'paper',1.1)+bars(159,55,40,226,6,'light',1.45)+
      line('M156 280V54H201V280','edge',1.6)+
      rect(103,217,152,32,'flank')+rect(103,217,152,25,'alloy')+
      repeat(8,i=>at(104+i*18.75,218,path('M0 24L9.4 0L18.8 24H15L9.4 8L4 24Z','paper')))+
      rect(101,214,156,4,'paper')+rect(102,241,154,5,'paper')+
      line('M102 247H256','shade',1.2)+
      rect(152,249,53,32,'shade')+bars(157,252,42,28,8)+rect(152,249,53,4,'flank')+
      grove(1,9,1.35)+grove(95,5,.91)+grove(239,7,1.14)),
    place('9','赛格广场','SEG Plaza','福田','方形塔身的四个角被切平，窄长的侧面沿着塔身延伸到楼顶。','The chamfered corners form slim vertical faces along the tower above Huaqiangbei.',
      district([[0,168,33,-12],[39,222,12],[56,200,36,8],[105,220,57],[201,184,24],[230,160,20,4],[254,194,46,-9]],.53)+
      rect(164,65,29,12,'side')+rect(159,72,39,174,'glass')+
      rect(160,73,7,175,'paper')+rect(191,73,8,175,'shade')+
      rect(169,72,20,175,'alloy')+
      repeat(4,i=>at(158,78+39*i,
        bands(1,1,39,33,10,'paper',1.1)+rect(0,35,42,4,'shade')+
        rect(0,34,42,1.4,'light')))+
      bars(166,74,24,167,3,'light',1.5)+
      rect(103,239,156,42,'glass')+rect(105,238,149,5,'side')+
      bands(105,245,151,18,5,'light',2)+
      rect(104,263,155,18,'shade')+rect(137,258,84,23,'paper')+
      rect(149,268,60,13,'side')+bars(153,269,52,12,8)+
      rect(0,232,70,49,'paper')+rect(4,238,60,11,'side')+bands(4,255,61,23,4,'side',2)+
      grove(16,6,.9)+palm(79,33)+palm(271,39)),
    place('10','深圳国贸大厦','International Trade Centre','罗湖','楼身密集的横向窗带在屋顶收住，最上方是圆形旋转餐厅。','The horizontal window bands stop just below the round revolving restaurant.',
      district([[0,198,34],[38,174,28,-9],[69,162,38,4],[108,224,30],[227,198,19],[247,183,23,-8],[273,146,27]],.57)+
      rect(153,127,63,141,'paper')+rect(161,127,47,140,'alloy')+
      bands(159,135,51,126,28,'paper',2.15)+
      rect(153,130,6,139,'side')+rect(211,130,5,139,'shade')+
      line('M155 132V267M210 132V266','light',1.6)+
      rect(158,110,53,22,'glass')+bands(161,116,47,12,4)+
      rect(177,88,15,9,'side')+line('M184 87V71M181 80H187','edge',1.45)+
      path('M151 97Q183 88 217 97V114Q183 120 151 114Z','glass')+
      rect(151,101,66,10,'flank')+bars(154,102,60,9,14,'paper',1.1)+
      line('M149 99H219M149 112H219','light',2.6)+
      rect(118,261,132,20,'side')+rect(116,256,134,7,'paper')+
      bars(122,264,123,16,12,'paper',3)+
      district([[0,225,51,-6],[59,248,36,-4],[252,236,48,-5]],.81)+
      palm(18,48)+palm(37,45)+grove(36,9,1.15)+grove(236,6,1.4)),
    place('J','深圳能源大厦','Shenzhen Energy Mansion','福田','一高一低的双塔之间，裙楼把两边折扇般的竖向幕墙接在一起。','A shared podium joins two towers with folded skins of glass and metal.',
      district([[0,210,20],[21,192,23],[49,225,29,3],[110,175,21,-10],[140,220,16],[253,156,24],[279,182,21]],.4)+
      pleats(47,165,56,95,43,-7,11)+pleats(178,66,66,200,55,10,13)+
      path('M103 244H178V281H103Z','glass')+
      bars(107,243,68,35,12,'paper',2.8)+
      rect(47,249,197,32,'side')+bars(49,249,193,32,38,'paper',2.7)+
      path('M129 281C158 241 197 249 207 199L231 184C230 251 202 249 199 281Z','glass')+
      repeat(7,i=>line(`M${134+10*i} 281C${157+8*i} 249 ${212+3*i} 249 ${209+3.5*i} 181V175`,'paper',2.6))+
      path('M150 281Q166 264 188 260L190 281Z','shade')+
      grove(-2,6,1.07)+grove(81,6,.81)+grove(217,8,1.15)),
    place('Q','地王大厦','Shun Hing Square','罗湖','两侧的白色长柱穿过弧形塔冠，向上延伸为一对尖针。','Two pale shafts rise past a curved crown into the paired spires of Diwang.',
      ridge('M0 215L47 186L86 201L130 188L173 206L231 209L265 183L300 192')+
      district([[0,191,30],[32,213,22],[60,223,38],[115,194,19,4],[134,214,56],[230,188,14],[246,213,34],[280,198,20,-9]],.61)+
      // Rounded centre bay, flanking shafts and two fine aerials.
      path('M152 269V97Q176 67 202 97V269Z','glass')+
      path('M157 257V99Q176 71 197 99V257Z','alloy')+
      bands(156,102,42,153,36,'paper',1.3)+
      rect(174,91,6,164,'glass')+
      repeat(2,i=>at(150+44*i,0,line('M5 35V104','lead',1.9)+
        rect(3,67,4,29,'side')+path('M0 254V93L5 75L10 93V254Z','paper')+
        rect(7,96,3,158,'side')+line('M3 99V253','light',1.7)))+
      repeat(3,i=>rect(151,137+38*i,52,3.6,'paper'))+
      path('M67 270V180Q91 151 117 180V270Z','glass')+
      bands(69,185,46,73,17,'paper',1.4)+bars(73,179,38,79,4,'light',1.6)+
      rect(62,255,161,26,'side')+bands(63,257,159,18,4,'light',2.4)+
      grove(0,7,.91)+grove(85,5,1.06)+grove(210,9,1.2)+palm(52,36)),
    place('K','京基100','KK100','罗湖','完整的玻璃弧线从楼身两侧升起，在顶部合成一道拱。','Two long glass curves join in a parabolic arch at the tower’s summit.',
      district([[0,196,27],[31,217,14],[49,177,24,-11],[83,202,30],[116,224,36],[213,203,19],[234,182,27,-9],[265,193,36]],.61)+
      path('M154 263V124C154 62 170 38 181 38S208 62 208 124V263Z','alloy')+
      path('M181 38C201 80 186 105 187 263H208V124Q208 38 181 38Z','shade')+
      path('M181 38C156 55 161 164 161 263H154V124Q154 38 181 38','paper')+
      bands(161,116,41,143,31,'paper',1.05)+
      path('M164 112Q164 59 181 44Q198 60 198 112Z','alloy')+
      repeat(5,i=>line(`M${166+i*7.5} 110Q${166+i*7.5} 61 181 44`,'light',1.15))+
      path('M181 38C208 56 206 131 206 263H202C203 129 205 64 181 38Z','light')+
      line('M155 260V124Q155 50 181 38Q208 51 208 124V260','edge',1.45)+
      rect(62,232,37,40,'side')+bands(62,234,37,29,5,'paper',2)+
      path('M38 281V257Q98 246 147 253Q210 259 269 245V281Z','paper')+
      path('M38 263Q109 253 162 261T269 253V264Q203 276 149 269T38 273Z','side')+
      grove(0,6,1.25)+grove(85,6,.94)+grove(253,5,1.17))
  ];
};
