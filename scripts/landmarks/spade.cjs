'use strict';
// Reference elevations, photographs and project descriptions. All geometry
// below is drawn in card coordinates; no bitmap or remote resources are used.
// spade-K https://www.archilovers.com/projects/204268/ping-an-finance-centre.html
// spade-9 https://www.klook.com/ja/activity/156155-shenzhen-shekou-cruise-center-citigo-hotel/
// spade-7 https://www.yict.com.cn/news-publication/gallery/381.html?locale=zh_CN
// spade-8 https://www.gooood.cn/shenzhen-baoan-international-airport-terminal-3-by-fuksas.htm
// spade-6 https://zjj.sz.gov.cn/xxgk/gzdt/content/post_12746366.html
//   https://www.sohu.com/a/492277732_791225
// spade-5 https://unsplash.com/fr/photos/un-pont-qui-se-trouve-au-dessus-dun-plan-deau-sYV9P6-_y60
// spade-3 https://www.i-mad.com/projects/tencent-dachanwan?page=2
//   https://www.archiposition.com/items/660ff11d8e
// spade-4 https://arquitecturaviva.com/works/sede-de-la-bolsa-de-shenzhen-1
// heart-10 https://www.eyeshenzhen.com/content/2023-02/06/content_30063141.htm
// spade-10 https://inf.news/en/travel/0706af0a8ecc89939b3cc91b9c8e9138.html
// spade-2 https://www.gooood.cn/dji-headquarter-sky-city-by-foster-partners.htm
// spade-J https://www.skyscrapercenter.com/building/shun-hing-square/258
// spade-Q https://skyscraper.org/supertall/building/kk100/
// spade-K https://www.kpf.com/project/ping-an-finance-centre/
// spade-9 https://zfcxjst.gd.gov.cn/attachements/2019/01/18/7d33092ad31479b28e68033eb5ac50af.pdf#page=1
// spade-4 https://www.oma.com/projects/shenzhen-stock-exchange
// heart-10 https://static.cninfo.com.cn/finalpage/2016-08-04/1202535654.PDF#page=23
// spade-2 https://zjj.sz.gov.cn/xxgk/gzdt/content/post_12746366.html
// spade-5 https://www.hyd.gov.hk/sc/information_corner/hyd_factsheets/doc/C_Shenzhen_Bay_Bridge.pdf#page=1
// spade-10 https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=172

module.exports=({flowers,path,rect,circle,ellipse,group,repeat,line})=>{
  const areas={坪山:'Pingshan',南山:'Nanshan',福田:'Futian',龙华:'Longhua',罗湖:'Luohu',盐田:'Yantian',宝安:"Bao'an"};
  const place=(face,zh,en,area,note,detail,art,foreground)=>({face,zh,en,area,district:areas[area],note,detail,art,foreground});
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
  const t3=roof(x=>178+10*Math.cos((x-58)*Math.PI/162));
  // Tengyun Center has three distinct roofs. Project the terrace rims,
  // the window bands and the oculi from the same shallow ellipse.
  const cloud=(x,y,size,form)=>{
    const arc=(r,b)=>'M-'+r+' '+b+'a'+r+' '+r*.218+' 0 0 0 '+2*r+' 0';
    const radii=form==='ring'?[62,68,73,78]:[66,78,75,68];
    return at(x,y,
      rect(-32,26,15,34,'glass')+rect(21,26,14,34,'side')+
      ellipse(0,32,radii[0],14,'shade')+
      radii.map((r,i)=>{
        const b=30-i*10;
        return rect(-r+3,b,r*2-6,8,'alloy')+
          ellipse(0,b+7.5,r-3,(r-3)*.218,'flank')+
          repeat(19,j=>{
            const a=(j+1)*Math.PI/20;
            return line('M'+(r-4)*Math.cos(a)+' '+(b+.218*(r-4)*Math.sin(a))+'v7','side',.9);
          })+
          ellipse(0,b,r,r*.218,'paper')+
          line(arc(r,b),'edge',2.7)+line(arc(r,b-1.8),'light',2.4);
      }).join('')+
      (form==='cap'?
        ellipse(0,-3,60,13,'shade')+ellipse(0,-7,60,13,'paper')+
        path('M-60 -7Q0 -38 60 -7Z','paper')+ellipse(0,-15,33,6.5,'side')+
        ellipse(0,-15,29,5.4,'light')+ellipse(0,-15,22,4.3,'glass')+ellipse(0,-15,17,3.6,'paper'):
        ellipse(0,-4,57,12.8,'glass')+ellipse(0,-10,57,12.8,'paper')+
        ellipse(0,-10,40,8.4,'shade')+ellipse(0,-8,37,6.7,'alloy')+
        line(arc(41,-10),'light',1.3)+
        (form==='terrace'?ellipse(0,-9,27,4.6,'side')+ellipse(0,-8,21,3.9,'paper'):'')),size);
  };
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
    place('spade-K','平安金融中心','Ping An Finance Center','福田','在福田的天际线上，银色棱线沿塔身向上收拢，汇成尖顶。','Silver ribs run up the tower and meet in a sharp point above the Futian skyline.',
      // The silver chevrons converge on a single point. Keep the lower
      // skyline in one pale plane so the tower reads even in a fanned hand.
      district([[0,250,19],[20,236,18],[40,245,31],[72,218,25],[99,238,14],[115,231,20],[211,245,19],[232,222,18],[251,238,24],[277,247,24]],.3)+
      path('M170 24L188 55L196 240L204 272H136L144 240L152 55Z','alloy')+
      path('M170 24L188 55L196 240L204 272H185L182 242L178 55Z','flank')+
      path('M170 24L161 55L155 241L144 271H139L147 240L154 55Z','paper')+
      quiet(bands(158,64,24,174,41,'light',.95),.6)+
      path('M170 24L164 56L160 242L153 270H159L165 242L166 56ZM170 24L176 56L180 242L187 270H181L175 242L174 56Z','light')+
      path('M170 24L186 55L194 240L201 270H196L189 242L183 55Z','paper')+
      line('M170 24L152 55L144 240L136 271M170 24L188 55L196 240L204 271','lead',1.5)+
      path('M164 39H176L179 49H161Z','flank')+
      line('M170 27V268M163 44H177M156 112L163 156L152 203M184 112L177 156L188 203','paper',1.7)+
      rect(113,268,114,13,'shade')+rect(110,266,120,3,'paper')+bars(117,270,106,11,17)+
      quiet(grove(-2,12,.94)+grove(220,9,1.14),.7)+flowers('skylinePingAn')),
    place('spade-9','蛇口邮轮母港','Shekou Cruise Homeport','南山','从海上望向蛇口，候船楼的玻璃幕墙沿码头升起，折出一道斜脊。','Seen from the water, the glass facade of Shekou’s cruise terminal rises to a sharp ridge above the quay.',
      // The quay seen from the ferry, with the tall fold meets the low pier.
      // https://commons.wikimedia.org/wiki/File:Shekou_cruise_center_01.jpg
      district([[0,199,16,-8],[16,209,16,-7],[32,201,22,-9],[54,217,13],[68,212,20],[90,225,19],[219,234,14],[239,228,9],[253,225,13]],.33)+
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
      flowers('skylineQuay')+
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
    place('spade-7','盐田港','Yantian Port','盐田','背靠盐田群山，码头上一排岸桥把长臂伸向停泊的货轮。','A line of crane booms reaches over the ship, with the hills of Yantian behind.',
      // The hull sits broadside. The cranes recede in pairs towards the left.
      ridge('M0 244L32 236L51 240L78 232L103 243L142 230L222 240L283 222L300 226')+
      quiet(crane(95,.73)+crane(117,.78)+crane(156,.88),.72)+
      crane(190,.96)+crane(241,1.08)+
      rect(0,273,300,8,'side')+
      rect(142,187,22,48,'paper')+rect(134,184,37,8,'glass')+
      rect(137,185,31,3,'shade')+line('M153 184V173M149 177H159','edge',1.45)+
      repeat(9,i=>repeat([3,4,4,4,3,5,4,4,3][i],j=>at(12+25*i,227-j*9.5,
        rect(0,0,24,9,(i+2*j)%4===0?'alloy':(i+j)%3?'side':'paper')+bars(3,1,18,7,7,'light',.85))))+
      path('M9 235H195L245 227L239 260L218 281H41L11 264Z','alloy')+
      path('M9 235H195L245 227L243 237L193 241H9Z','paper')+
      path('M11 263H232L218 281H41Z','shade')+
      path('M174 281L213 245L243 237L236 263L218 281Z','flank')+
      circle(223,246,3,'side')+line('M11 263H232','paper',1.6),
      flowers('skylineYantian')),
    place('spade-8','深圳宝安国际机场 T3','Shenzhen Airport T3','宝安','从停机坪望去，航站楼的蜂巢外壳向两侧延伸，塔台从屋顶后方探出。','Seen across the apron, the control tower rises above the long honeycomb shell of Terminal 3.',
      path('M221 197L219 148L211 140L209 129H241L239 140L231 148L229 197Z','glass')+
      rect(211,130,28,7,'alloy')+bars(213,130,24,7,6,'paper',1.3)+
      line('M209 129H241M211 139H239M225 127V111','edge',2)+rect(218,123,14,5,'side')+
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
      rect(0,259,300,22,'mist')+line('M0 262H300M0 277H300','side',1.3)+
      // Aircraft on the apron, nose to the right.
      group('translate(48 14) scale(.92 .95)',path('M54 246L37 215L47 214L74 243L186 244Q199 244 209 254Q213 260 196 261H86Q58 259 43 248Z','paper')+
      path('M37 215L47 214L74 243L54 246ZM45 248Q94 257 204 256Q196 264 84 260Z','shade')+
      repeat(21,i=>rect(77+i*5,248,2.8,2.9,'edge','rx=".8"'))+
      path('M126 252H142L94 268H79ZM185 246H195L201 251H189Z','side')+
      rect(117,256,19,9,'alloy','rx="4"')+circle(133,260,3,'edge')+
      line('M161 260V267M181 260V267M65 269H201','shade',1.7))+
      flowers('skylineAirport')),
    place('spade-6','比亚迪六角大楼','BYD Hexagon','坪山','比亚迪坪山总部大楼围出六角形内院，正门双柱托起微翘的屋檐。','BYD’s Pingshan headquarters surrounds a hexagonal courtyard, with twin columns supporting the upturned canopy at the entrance.',
      // Two concentric roofs, the inner court and the projecting canopy
      // share a centre line. Leave the six corners clear of the tree line.
      ridge('M0 172L30 157L58 161L94 145L129 160L171 135L199 142L222 130L265 150L300 144')+
      district([[0,201,19],[22,183,15,-6],[46,192,34],[228,177,26,-5],[256,166,44]],.46)+
      group('translate(0 -30.25) scale(1 1.11)',path('M11 199L78 150H222L289 199V233L224 275H76L11 233Z','side')+
      path('M11 199L78 150H222L289 199L222 238H78Z','paper')+
      path('M24 198L85 154H215L276 198L218 232H82Z','glass')+
      path('M34 197L89 156H211L266 197V204L214 232H86L34 204Z','shade')+
      path('M34 193L89 154H211L266 193L214 222H86Z','paper')+
      path('M62 193L103 166H197L238 193L200 216H100Z','alloy')+
      path('M70 198L107 184H193L230 198L200 215H100Z','mist')+
      repeat(3,i=>line('M'+(65+i*6)+' '+(193+i*3)+'L104 '+(168+i*5)+'H196L'+(235-i*6)+' '+(193+i*3),'paper',1.25))+
      bars(107,168,86,14,14,'paper',1.05)+
      path('M90 203L120 185H180L210 203L193 216H107Z','paper')+
      ellipse(150,204,28,9,'shade')+
      ellipse(150,203,27,8,'paper')+
      path('M125 205Q126 187 150 186Q173 186 175 205Q150 213 125 205Z','alloy')+
      path('M129 203Q132 190 149 188Q137 193 136 205Z','light')+
      line('M125 205Q150 213 175 205M150 209V220','edge',1.25)+
      repeat(2,i=>group(i?'translate(300 0) scale(-1 1)':'',
        line('M11 199H62M78 150L104 166M78 239L100 216','light',3)+
        path('M11 199L78 238V273L11 233Z','alloy')+
        repeat(6,j=>line(`M11 ${199+j*5.8}l67 39`,'paper',1.95))+
        repeat(7,j=>line(`M${13+j*10.5} ${201+j*6.1}v32`,'paper',1.1))+
        line('M11 198L78 237M34 193L86 222H150','light',2.2)))+
      rect(78,238,144,37,'glass')+bands(78,238,144,35,7,'light',2)+bars(80,239,140,34,16,'paper',1.55))+
      // Keep the projecting entrance, columns and wide steps legible
      // in both the street-level photograph and this elevated view.
      rect(100,246,100,27,'shade')+bars(102,248,96,23,10,'paper',1.55)+
      rect(119,259,62,16,'alloy')+bars(123,260,54,14,6,'side',1.8)+
      path('M116 244H184L192 262H108Z','paper')+
      path('M118 246H182L189 259L176 262H124L111 259Z','side')+
      path('M108 259Q116 259 124 263H176Q184 259 192 259V263Q184 263 177 267H123Q116 263 108 263Z','paper')+
      line('M108 263Q116 263 123 267H177Q184 263 192 263','edge',1.4)+
      rect(123,266,4,11,'flank')+rect(173,266,4,11,'flank')+
      flowers('byd')+
      path('M126 274H174L181 281H119Z','side')+bands(125,275,50,5,3,'light',1.3)+
      grove(0,8,1.2)+grove(223,8,1.19)+palm(57,29)+palm(239,29)),
    place('spade-5','深圳湾大桥','Shenzhen Bay Bridge','南山','从深圳湾公园日出剧场远眺，大桥的斜塔和拉索像一面扬起的帆。','From the Sunrise Theater lookout in Shenzhen Bay Park, the bridge’s leaning tower and cables resemble a sail.',
      ridge('M0 154L29 137L51 158L95 169L148 135L175 147L226 179L255 183L300 210')+
      path('M0 175L67 149L93 154L122 162L197 134L234 170L300 198V239H0Z','mist')+
      quiet(path('M0 187L53 157L82 182L109 166L140 159L163 187L231 201L300 229V239H0Z','side'),.32)+
      repeat(12,i=>line(`M${-15+i*13.3} 239L${187-i*1.95} ${99+i*9.25}`,'edge',1.42))+
      repeat(12,i=>line(`M${187-i*1.95} ${99+i*9.25}L${261-i*6.3} 239`,'shade',1.05,'opacity=".69"'))+
      path('M185 87L194 80L162 274H137Z','side')+
      path('M185 87L194 80L146 274H137Z','paper')+path('M194 80L162 274H155Z','shade')+line('M185 87L137 274','edge',1.1)+
      rect(130,273,40,8,'side')+rect(126,270,48,4,'paper')+
      repeat(4,i=>at([15,70,232,285][i],247,path('M-9 0H9L4 11V34H-4V11Z','side')+rect(-4,8,5,26,'paper')))+
      rect(0,238,300,12,'paper')+rect(0,246,300,5,'shade')+
      line('M0 237H300','edge',1.5)+line('M0 242H300','light',2)+
      repeat(8,i=>line(`M${14+i*39} 237v-9h3`,'edge',1.2)),
      flowers('skylineSunrise')),
    place('spade-3','腾讯企鹅岛','Tencent Penguin Island','宝安','在大铲湾的企鹅岛上，连廊把腾云中心三座飞碟般的建筑接在一起。','At Tencent’s Penguin Island in Dachan Bay, skybridges link the three saucer-shaped buildings of Tengyun Center.',
      // MAD, completed campus and roof plan. The front dome sits below
      // the open ring on the left and the set-back terraces on the right.
      // https://www.i-mad.com/articles/ma-yansong-tencent-a-corporate-campus-opens-to-the-all
      quiet([[0,148,36],[41,135,48],[95,131,43],[139,108,39],[183,124,50],[238,148,55]].map(([x,y,w])=>
        at(x,y,path('M0 6Q8 -2 17 2T'+w+' 4V114H0Z','mist')+bars(4,6,w-8,107,8,'side',1.5))
      ).join(''),.47)+
      path('M0 207Q146 184 300 204V281H0Z','mist')+
      path('M0 215Q106 226 122 263L68 281H0ZM164 281Q215 215 300 217V248L217 281Z','side','opacity=".55"')+
      line('M0 224Q61 231 112 263T264 270M194 281Q269 253 295 219M9 281Q43 247 114 257','light',4.5)+
      flowers('skylineTengyun')+grove(227,9,1.45)+grove(0,6,1.21)+
      path('M104 192L181 177L196 192L173 216L124 220Z','shade')+
      path('M104 188L181 173L196 188L173 212L124 216Z','paper')+
      cloud(165,163,.82,'terrace')+
      cloud(89,192,.9,'ring')+
      ellipse(132,270,66,8,'shade','opacity=".28"')+
      cloud(132,221,1.02,'cap')+
      line('M6 259C72 265 126 294 199 269Q247 253 274 224M185 281Q204 267 238 263T300 236','paper',3)),
    place('spade-4','深圳证券交易所','Shenzhen Stock Exchange','福田','在福田，深交所的裙楼悬在半空，楼下留出一整片广场。','In Futian, the stock exchange’s raised podium shelters an open plaza at the foot of the tower.',
      district([[0,224,38],[39,240,29],[60,182,18,-9],[83,228,33],[249,220,27],[278,207,22]],.46)+
      group('translate(213 143) skewY(-5)',rect(0,0,39,110,'side')+bands(0,3,39,98,20,'paper',1.1)+
        bars(2,1,35,101,7,'light',1.4)+path('M39 0L52 9V100H39Z','shade'))+
      path('M141 215L149 73L165 50L161 218Z','shade')+
      repeat(3,i=>line(`M${151+5*i} ${70-i*7}l-6 152`,'side',1.1))+
      group('translate(165 50) skewY(7)',rect(0,0,42,219,'alloy')+
        bands(0,3,42,163,32,'paper',1.5)+bars(1,0,40,165,9,'light',1.65))+
      line('M161 218L165 50L207 55V218','edge',1.4)+
      path('M44 245L103 214V249L44 270Z','shade')+
      repeat(4,i=>line(`M44 ${245+i*7}L103 ${215+i*9}`,'paper',1.7))+
      rect(103,217,152,32,'flank')+rect(103,217,152,25,'alloy')+
      quiet(repeat(8,i=>at(104+i*18.75,218,path('M0 24L9.4 0L18.8 24H15L9.4 8L4 24Z','paper'))),.48)+
      bands(103,219,152,21,4,'paper',2.4)+bars(105,219,146,22,18,'side',.85)+
      rect(101,214,156,4,'paper')+rect(102,241,154,5,'paper')+
      line('M102 247H256','shade',1.2)+
      rect(152,249,53,32,'shade')+bars(157,252,42,28,8)+rect(152,249,53,4,'flank')+
      flowers('skylineExchange')+grove(1,9,1.35)+grove(95,5,.91)+grove(239,7,1.14)),
    place('heart-10','华强北·赛格广场','SEG Plaza, Huaqiangbei','福田','华强北步行街口，赛格广场楼下的电子市场里，柜台一排紧挨着一排。','At the Shennan Road entrance to Huaqiangbei, the faceted tower of SEG Plaza rises above rows of electronics stalls.',
      district([[0,168,33,-12],[39,222,12],[56,200,36,8],[105,220,57],[201,184,24],[230,160,20,4],[254,194,46,-9]],.53)+
      // Two aerials on a short roof truss. Read the octagon and offset spine first.
      line('M179 61V33M186 61V32M171 60L179 52H186L191 58V65','lead',1.55)+
      path('M156 66L166 61L187 58L201 65V235L190 241H166L156 235Z','alloy')+
      path('M156 66L166 61V241L156 235ZM186 60L201 65V235L186 241Z','shade')+
      repeat(43,i=>line('M156 '+(75+i*3.8)+'l10 -3 20 -1 15 4','paper',1.05))+
      repeat(4,i=>line('M156 '+(75+i*43)+'l10 -3 20 -1 15 4','flank',3.6))+
      path('M155 65L166 60L187 57L202 64V73L187 66L166 69L155 74Z','flank')+
      line('M155 65L166 60L187 57L202 64M155 74L166 69L187 66L202 73','paper',1.6)+
      rect(167,59,7,180,'flank','rx="3"')+line('M167 62V238M174 62V238','paper',1)+
      rect(103,239,156,42,'glass')+rect(105,238,149,5,'side')+
      bands(105,245,151,18,5,'light',2)+
      rect(104,263,155,18,'shade')+rect(137,258,84,23,'paper')+
      rect(149,268,60,13,'side')+bars(153,269,52,12,8)+
      rect(0,232,70,49,'paper')+rect(4,238,60,11,'side')+bands(4,255,61,23,4,'side',2)+
      flowers('skylineArcade')+grove(16,6,.9)+palm(79,33)+palm(271,39)),
    place('spade-10','深圳国贸大厦','International Trade Centre','罗湖','深色长窗和浅色立柱交替向上，顶端托着圆形旋转餐厅。','Pale vertical ribs alternate with dark windows beneath the round revolving restaurant.',
      district([[0,198,34],[38,174,28,-9],[69,162,38,4],[108,224,30],[227,198,19],[247,183,23,-8],[273,146,27]],.57)+
      rect(153,127,63,141,'paper')+rect(161,127,47,140,'alloy')+
      quiet(bands(159,135,51,126,28,'paper',1),.46)+bars(161,131,47,132,10,'paper',2.7)+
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
      flowers('skylineGuomao')+palm(18,48)+palm(37,45)+grove(36,9,1.15)+grove(236,6,1.4)),
    place('spade-2','大疆天空之城','DJI Sky City','南山','在留仙洞抬头看，大疆双塔的玻璃楼体向外悬挑，吊桥横跨两塔之间。','Look up in Liuxiandong for the suspension bridge between the twin towers and their projecting glass blocks.',
      district([[0,182,19,-7],[24,211,15],[43,156,24,4],[71,213,39,-6],[112,231,24],[178,229,18],[198,215,19,-7],[284,179,17]],.53)+
      group('translate(-47 9) scale(1 .97)',
      core(141,126)+core(247,105)+
      box(155,129,32,45,true)+box(155,186,32,58,true)+
      box(218,111,32,63,false)+box(218,186,32,58,false)+
      path('M157 182H243V186H157Z','shade')+line('M158 182H242','light',1.4)+
      line('M157 172Q200 187 243 172','lead',1.25)+
      line('M167 175V182M177 177V182M188 179V182M200 179V182M212 179V182M223 177V182M233 175V182','edge',.86)+
      box(112,146,31,47,true)+box(112,202,31,59,true)+
      box(262,121,30,65,false)+box(262,195,30,62,false)+
      rect(107,275,178,6,'side')+line('M106 274H285','paper',2))+
      district([[0,235,43,-4],[51,251,22,-3],[249,229,22,-4]],.48)+
      grove(-3,10,1.35)+grove(131,5,.81)+grove(188,5,1.19)+grove(259,7,.96)+flowers('skylineDJI')),
    place('spade-J','地王大厦','Shun Hing Square','罗湖','两侧的白色长柱穿过弧形塔冠，向上延伸为一对尖针。','Two pale shafts rise past a curved crown into the paired spires of Diwang.',
      district([[0,238,22],[22,210,21],[44,226,13],[59,247,34],[95,225,23],[119,246,21],[213,238,25],[240,213,17],[258,245,21],[280,222,20]],.27)+
      // Rounded centre bay, flanking shafts and two fine aerials.
      path('M152 269V97Q176 67 202 97V269Z','glass')+
      path('M157 257V99Q176 71 197 99V257Z','alloy')+
      bands(156,102,42,153,36,'paper',1.3)+
      rect(174,91,6,164,'glass')+
      repeat(2,i=>at(150+44*i,0,line('M5 35V104','lead',1.9)+
        rect(3,67,4,29,'side')+path('M0 254V93L5 75L10 93V254Z','paper')+
        rect(7,96,3,158,'side')+line('M3 99V253','light',1.7)))+
      repeat(3,i=>rect(151,137+38*i,52,3.6,'paper'))+
      rect(107,254,138,27,'side')+bands(107,256,138,19,4,'light',2.6)+
      rect(156,258,40,23,'glass')+bars(159,259,34,22,6,'paper',1.8)+
      flowers('skylineShunHing')+quiet(grove(-4,10,.91)+grove(78,6,1.06)+grove(232,8,1.2)+palm(71,32),.78)),
    place('spade-Q','京基100','KK100','罗湖','京基 100 的玻璃幕墙沿塔身向上弯曲，在楼顶收成一道圆弧。','The glass facade of KK100 curves inward at the top to form a smooth arch above Luohu.',
      district([[0,239,24],[26,229,27],[54,215,18],[74,247,26],[102,235,34],[210,242,27],[238,228,16],[258,220,19],[279,236,21]],.28)+
      // A single rounded crown seen over the curved podium of KK Mall.
      group('translate(-40 -13) scale(1.12 1.05)',
      path('M164 260V101Q165 60 175 53Q183 48 196 50Q207 62 208 103V260Z','alloy')+
      path('M196 50Q208 63 208 103V260H191V116Q193 66 196 50Z','shade')+
      bands(165,100,42,145,32,'paper',1.02)+bars(168,93,19,140,4,'paper',.96)+
      repeat(5,i=>line(`M${165+i*6} 98Q${166+i*6} 55 ${176+i*4.8} 51`,'paper',1.1))+
      line('M165 93L207 88M165 153L207 151M165 205H207','light',2.3)+
      line('M164 244V101Q165 60 175 53Q183 48 196 50Q207 62 208 103V244','edge',1.4))+
      flowers('skylineKK')+
      path('M38 281V257Q98 246 147 253Q210 259 269 245V281Z','paper')+
      path('M38 263Q109 253 162 261T269 253V264Q203 276 149 269T38 273Z','side')+
      quiet(grove(0,6,1.25)+grove(85,6,.94)+grove(253,5,1.17),.7))
  ];
};
