'use strict';
// Reference elevations, photographs and project descriptions. All geometry
// below is drawn in card coordinates; no bitmap or remote resources are used.
// A https://www.archilovers.com/projects/204268/ping-an-finance-centre.html
// 2 https://www.klook.com/ja/activity/156155-shenzhen-shekou-cruise-center-citigo-hotel/
// 3 https://www.yict.com.cn/news-publication/gallery/381.html?locale=zh_CN
// 4 https://www.gooood.cn/shenzhen-baoan-international-airport-terminal-3-by-fuksas.htm
// 5 https://zjj.sz.gov.cn/xxgk/gzdt/content/post_12746366.html
//   https://www.sohu.com/a/492277732_791225
// 6 https://unsplash.com/fr/photos/un-pont-qui-se-trouve-au-dessus-dun-plan-deau-sYV9P6-_y60
// 7 https://www.i-mad.com/projects/tencent-dachanwan?page=2
//   https://www.archiposition.com/items/660ff11d8e
// 8 https://arquitecturaviva.com/works/sede-de-la-bolsa-de-shenzhen-1
// 9 https://www.eyeshenzhen.com/content/2023-02/06/content_30063141.htm
// 10 https://inf.news/en/travel/0706af0a8ecc89939b3cc91b9c8e9138.html
// J https://www.gooood.cn/dji-headquarter-sky-city-by-foster-partners.htm
// Q https://www.skyscrapercenter.com/building/shun-hing-square/258
// K https://skyscraper.org/supertall/building/kk100/
// A https://www.kpf.com/project/ping-an-finance-centre/
// 2 https://zfcxjst.gd.gov.cn/attachements/2019/01/18/7d33092ad31479b28e68033eb5ac50af.pdf#page=1
// 8 https://www.oma.com/projects/shenzhen-stock-exchange
// 9 https://static.cninfo.com.cn/finalpage/2016-08-04/1202535654.PDF#page=23
// J https://zjj.sz.gov.cn/xxgk/gzdt/content/post_12746366.html
// 6 https://www.hyd.gov.hk/sc/information_corner/hyd_factsheets/doc/C_Shenzhen_Bay_Bridge.pdf#page=1
// 10 https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=172

module.exports=({path,rect,circle,group,repeat,line})=>{
  const areas={坪山:'Pingshan',南山:'Nanshan',福田:'Futian',龙华:'Longhua',罗湖:'Luohu',盐田:'Yantian',宝安:"Bao'an"};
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
  // Cloudrise from the water. The three terraces have different profiles,
  // with daylight below the first floor and a narrow bridge at mid-height.
  const cloud=(x,y,scale,profile)=>at(x,y,
    path('M-18 -18H17L12 0H-12Z','glass')+
    path('M-18 -18H-8L-5 0H-12Z','shade')+
    profile.map(([r0,r1],i)=>at(0,-13-i*10,
      path(`M-${r0} 0Q-${r1} -4 -${r1} -10H${r1}Q${r1} -4 ${r0} 0Z`,'alloy')+
      quiet(bars(4-r0,-8,2*r0-8,7,10,'paper',.8),.55)+
      path(`M-${r0} -2Q0 1 ${r0} -2V0Q0 4 -${r0} 0Z`,'paper')+
      rect(-r1-1,-11,r1*2+2,3.4,'paper','rx="1.7"')+
      line(`M-${r1} -11H${r1}`,'light',1.1))).join(''),scale);
  const yunhai=(x,y,w)=>at(x,y,
    path(`M0 ${281-y}V4Q0 -3 ${w*.5} 2Q${w} 7 ${w} 0V${281-y}Z`,'glass')+
    bars(2,6,w-4,275-y,11,'paper',1.1)+
    line(`M1 4Q${w*.2} 1 ${w*.5} 4T${w-1} 3`,'light',1.6));
  // DJI's glazed boxes hang from inverted V trusses at the top of each
  // volume. Leave the gaps open so the skybridge stays distinct at 62px.
  const core=(x,y)=>rect(x,y,18,281-y,'flank')+bars(x+1,y,16,281-y,6,'side',1.4);
  const box=(x,y,w,h,west)=>at(x,y,
    rect(1,h,w-2,2.2,'edge')+rect(0,0,w,h,'glass')+
    rect(0,0,w,17,'alloy')+bands(1,21,w-2,h-24,10,'paper',1.15)+
    quiet(bars(4,1,w-8,h-2,5,'light',.85),.7)+
    line(`M0 0H${w}V${h}H0ZM0 17H${w}`,'edge',1.35)+
    line(`M1 1L${west?w*.64:w*.36} 17L${w-1} 1M${west?w*.64:w*.36} 1V${h}`,'lead',2.65)+
    line(`M1 1L${west?w*.64:w*.36} 17L${w-1} 1M${west?w*.64:w*.36} 1V${h}`,'light',1.65)+
    line(`M0 1H${w}M0 18H${w}`,'light',1.5));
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
    place('2','蛇口邮轮母港','Shekou Cruise Homeport','南山','从海上望去，候船楼的玻璃幕墙沿码头缓缓升起，在最高处折出一道斜脊。','Seen from the water, the glass facade rises in a long curve and folds into a sharp ridge above the quay.',
      // The quay seen from the ferry, with the tall fold just right of centre.
      // https://commons.wikimedia.org/wiki/File:Shekou_Cruise_Center_15.jpg
      district([[0,186,16,-8],[16,204,16,-7],[32,187,22,-9],[54,217,13],[68,202,20],[90,225,19],[219,229,14],[239,211,9],[253,208,13]],.52)+
      line('M48 187V178M39 180L76 175M68 203V196M64 198L90 194','side',1.1)+
      // The screen follows the same fold as the glazing. Compress its cells
      // on the receding face and let the long low wing cut across it.
      '<defs><pattern id="quay" patternUnits="userSpaceOnUse" width="25" height="22">'+
        line('M0 5L7 0L15 3L19 0M0 17L7 22L11 14L5 10L0 12M7 0L5 10M15 3L11 14L20 15L25 17M20 15L19 8L25 5M19 8L15 3M19 8L25 12M19 22L20 15','paper',1.7)+
      '</pattern><pattern id="return" href="#quay" patternTransform="translate(158 190) skewY(25) scale(.62 1)"/></defs>'+
      path('M29 260C47 239 56 247 82 233S118 226 141 210Q155 201 163 199L202 251V274H29Z','alloy')+
      path('M163 199C179 215 176 221 188 229L204 251V272H161Z','shade')+
      path('M29 260C47 239 56 247 82 233S118 226 141 210Q155 201 163 199L161 268H29Z','url(#quay)')+
      path('M163 199C179 215 176 221 188 229L204 251V272H161Z','url(#return)')+
      line('M29 260C47 239 56 247 82 233S118 226 141 210Q155 201 163 199C179 215 176 221 188 229L204 251','edge',1.6)+
      line('M163 201L161 264','paper',1.4)+
      rect(174,264,113,10,'mist')+
      repeat(8,i=>rect(177+15*i,265,5,10,'shade'))+
      path('M180 246L286 239V266H180Z','side')+
      path('M188 249L286 244V247L188 252ZM197 258L286 254V257L197 261Z','shade')+
      path('M174 266V254Q197 243 222 252L271 264Z','glass')+
      path('M174 266V254Q197 243 222 252L271 264Z','url(#quay)')+
      line('M174 266H286','paper',1.8)+
      path('M0 263L156 257V274H0Z','side')+bars(4,263,150,10,21,'paper',1.4)+
      line('M0 262L156 256M181 245L287 238','paper',2.2)+
      repeat(2,i=>at(56+61*i,275,
        rect(0,-14,35,4,'paper')+rect(0,-10,35,2,'shade')+
        rect(1,-19,4,19,'paper')+rect(31,-19,4,19,'paper')+
        line('M2 0L8 -10L17 -1L26 -10L33 0M3 -18L13 -14M33 -18L25 -14','light',1.3)))+
      rect(0,274,300,7,'side')+line('M0 274H300','light',2)+
      repeat(16,i=>rect(5+19*i,275,4,6,'shade'))),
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
    place('5','比亚迪六角大楼','BYD Hexagon','坪山','沿宽阔的石阶抬头看，两根圆柱托起门廊，微翘的檐角衬着整面玻璃幕墙。','Broad steps lead to a pair of round columns at the entrance to BYD’s Hexagon. The eaves turn up gently against a wall of glass.',
      // Front elevation from the forecourt, with the canopy projecting
      // beyond the glass and a second flight of steps between the plinths.
      // https://commons.wikimedia.org/wiki/File:BYD_Company_Limited_headquarters_02.png
      rect(0,159,300,117,'glass')+bands(0,160,300,100,9,'paper',1.2)+
      repeat(2,i=>group(i?'translate(300 0) scale(-1 1)':'',
        path('M9 159H22L16 263H2Z','side')+
        repeat(17,j=>line('M'+(5+j*8.8)+' 159l'+(j*.5-8)+' 106','paper',1.35))))+
      line('M0 159H300','edge',1.6)+
      rect(61,202,178,56,'alloy')+bars(67,202,166,50,15,'paper',1.25)+
      line('M62 222H238','side',1.8)+rect(95,230,110,25,'shade')+
      rect(99,235,102,20,'glass')+rect(135,235,30,18,'alloy')+bars(102,235,96,18,7,'paper',1.6)+
      path('M30 183H270L232 204H68Z','shade')+
      path('M54 180H246L224 194H76Z','alloy')+
      // A shallow bow across the fascia, with stepped returns at each end.
      path('M30 176Q62 175 67 169V165Q150 174 233 165V169Q238 175 270 176V185Q232 185 230 177Q150 186 70 177Q68 185 30 185Z','paper')+
      quiet(repeat(15,i=>line('M'+(73+11*i)+' '+(170-.08*(i-7)**2)+'v8','side',.9)),.65)+
      line('M30 184Q68 183 68 175Q150 183 232 175Q232 183 270 184','edge',1.55)+
      line('M67 165Q150 174 233 165','light',1.8)+
      repeat(2,i=>group(i?'translate(300 0) scale(-1 1)':'',
        line('M67 168V175Q66 182 31 183','light',1.5)+
        path('M81 188H92L90 254H78Z','flank')+line('M83 190L80 253','paper',1.5)+
        rect(80,187,13,3,'shade','rx="1.5"')+rect(77,250,14,5,'shade')+
        path('M0 251Q13 241 35 247Q62 243 81 255V281H0Z','mist')+
        path('M0 260L38 252L69 255V273L0 281Z','side')+
        path('M0 256Q29 247 73 253L64 259L0 266Z','paper')+
        at(31,244,rect(-1,-17,2,25,'shade')+
          path('M-15 -5Q-22 -13 -13 -21Q-11 -33 -1 -32Q13 -33 13 -23Q23 -18 16 -7Q13 3 4 1Q-8 4 -15 -5Z','side')+
          path('M-15 -5Q-22 -13 -13 -21Q-11 -33 -1 -32Q13 -33 13 -23Q0 -23 -3 -13Q-14 -15 -15 -5Z','paper'))+
        rect(70,252,18,7,'side')+rect(69,251,20,2,'paper')+
        path('M74 250V244Q73 237 78 237Q84 237 83 244L86 250Z','alloy')))+
      path('M96 253H204L215 263H251L269 281H31L49 263H85Z','side')+
      repeat(4,i=>line('M'+(96-i*3)+' '+(253+i*3)+'H'+(204+i*3),'paper',1.45))+
      repeat(6,i=>line('M'+(49-i*3.5)+' '+(264+i*3)+'H'+(251+i*3.5),'paper',1.5))+
      line('M31 280L48 263H84L95 253M205 253L216 263H252L269 280','light',2.4)),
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
    place('7','腾讯企鹅岛','Tencent Penguin Island','宝安','大铲湾畔，腾云中心的三座云楼由空中连廊串起。楼底架空，海风从花园穿过。','At Dachan Bay, skywalks link the three rounded buildings of Tencent Cloudrise. The gardens below open to the sea breeze.',
      quiet(yunhai(10,157,40)+yunhai(58,143,35)+yunhai(108,161,32)+
        yunhai(167,114,41)+yunhai(213,129,31)+yunhai(260,148,37),.55)+
      quiet(grove(33,18,.85))+
      path('M59 239Q150 245 239 235V240Q148 251 59 244Z','shade')+
      cloud(39,276,1,[[23,32],[32,39],[39,34],[34,28]])+
      cloud(248,277,1.18,[[26,34],[34,40],[40,37],[37,32],[32,25]])+
      cloud(140,279,1.16,[[21,29],[29,39],[39,43],[43,34]])+
      path('M100 219Q108 212 119 212H161Q173 212 180 219Z','mist')+
      line('M101 219H179','light',1.5)+
      path('M0 278Q38 271 71 277T153 276Q216 273 241 277T300 275V281H0Z','side')+
      grove(0,4,.65)+grove(72,5,.81)+grove(180,4,.65)+grove(267,5,.9)),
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
    place('9','华强北·赛格广场','SEG Plaza, Huaqiangbei','福田','从深南中路走进华强北步行街，赛格广场就在街口。塔楼下的电子市场里，柜台一排紧挨着一排。','At the Shennan Road entrance to Huaqiangbei, the faceted tower of SEG Plaza rises above rows of electronics stalls.',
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
    place('J','大疆天空之城','DJI Sky City','南山','在留仙洞抬头看，玻璃楼体从两座塔芯向外悬挑。两塔之间，一座轻巧的吊桥跨过半空。','In Liuxiandong, glass blocks project from two slender towers. Look between them for the fine curve of the suspension bridge.',
      district([[0,182,19,-7],[24,211,15],[43,156,24,4],[71,213,39,-6],[112,231,24],[178,229,18],[198,215,19,-7],[284,179,17]],.53)+
      core(141,100)+core(241,86)+
      box(155,112,32,62,true)+box(155,186,32,58,true)+
      box(213,98,32,76,false)+box(213,186,32,58,false)+
      path('M157 182H243V186H157Z','shade')+line('M158 182H242','light',1.4)+
      line('M157 172Q200 187 243 172','lead',1.25)+
      line('M167 175V182M177 177V182M188 179V182M200 179V182M212 179V182M223 177V182M233 175V182','edge',.86)+
      box(121,133,35,60,true)+box(121,202,35,59,true)+
      box(244,121,35,65,false)+box(244,195,35,62,false)+
      rect(107,275,178,6,'side')+line('M106 274H285','paper',2)+
      district([[0,235,43,-4],[51,251,55,-3]],.84)+
      grove(-3,10,1.35)+grove(131,5,.81)+grove(188,5,1.19)+grove(259,7,.96)),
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
