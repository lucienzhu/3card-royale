'use strict';

// Photographs and building descriptions consulted for each elevation.
// A  https://cargocollective.com/ZCSTUDIO/KPF-1
//    https://www.kpf.com/project/china-resources-tower
// 2  https://www.axscom.jp/ch/project/no03341/
//    https://www.sz.gov.cn/szzt2010/szwtt/wtcg/tycg/content/post_11128543.html
// 3  https://www.gmp.de/en/projects/531/universiade-2011-sports-center
//    https://www.sz.gov.cn/szzt2010/szwtt/wtcg/tycg/content/post_11129078.html
// 4  https://www.kubar.cn/photo/14791
//    https://www.szns.gov.cn/mlns/whns/whcg/content/post_12588362.html
// 5  https://divisare.com/projects/327337-coop-himmelb-l-au-wolf-d-prix-partner-duccio-malagamba-mocape
//    https://new.coop-himmelblau.cn/projects/museum-of-contemporary-art-planning-exhibition-mocape/
// 6  https://www.szyyt.com/art/choir_100000208436732.html
//    https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=12
//    https://huacheng.gz-cmc.com/pages/2024/01/22/SF114245654ea9fbfe4f1745ceaeeb17.html
// 7  https://www.ourchinastory.com/en/10913/Shenzhen-Travel%EF%BD%9CThree-must-see-features-of-Shenzhen-Library-North-Hall
//    https://www.szlhq.gov.cn/english/news/content/post_11076981.html
//    https://www.ksp-engel.com/media/pages/projekte/shenzhen-art-museum/f848e177d2-1726668263/kspengel_focus_szam.pdf#page=1
//    https://www.sznews.com/news/content/mb/2023-12/28/content_30672628.htm
//    https://www.jzda001.com/index/index/details?id=13628&type=1
// 7  https://www.szlhq.gov.cn/english/explore_longhua/facilities/content/post_11019366.html
//    https://sz.people.com.cn/n2/2023/1107/c202846-40631141.html
// 8  https://www.szjxzh.com.cn/minsufengqing/minsucunzhai/index.html?type=268
// 9  https://www.shenzhenmuseum.com/exhibition
//    https://commons.wikimedia.org/wiki/File:Shenzhen_Museum1.JPG
// 10 https://www.szns.gov.cn/english/living/recreation/culturalvenues/content/post_12936591.html
//    https://commons.wikimedia.org/wiki/File:Poly_Theatre,_Shenzhen.jpg
// J  https://www.cenbaike.com/changshi/aL8VYagjdy.html
//    https://weather.sz.gov.cn/qixiangfuwu/kepufuwu/kepujidi/shenzhenshitianwentai/content/post_3562614.html
// Q  https://hypebeast.com/zh/2025/5/zaha-hadid-architects-shenzhen-science-and-technology-museum-opening-announcement
//    https://www.zha.com/projects/architecture/shenzhen-science-technology-museum?disclaimer=true
//    https://www.zaha-hadid.com/architecture/shenzhen-science-technology-museum/
// K  https://sz.bendibao.com/tour/2019920/ly821992.html
//    https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=199
//    https://www.sznews.com/photo/content/2018-05/28/content_19206231.htm

module.exports = ({path, rect, group, repeat, line}) => {
  // Where the approach is oblique, match the perspective in v3/photos/club-*
  // while retaining the same baseline and safe area as the frontal views.
  const band = (x,y,w,h,n,ink='side',bar='light',width=1.5) =>
    rect(x,y,w,h,ink) + line(repeat(n-1,i=>'M'+(x+w*(i+1)/n)+' '+y+'v'+(y+h===281?h-width/2:h)),bar,width);
  const courses = (x,y,w,pitch,n,ink='paper',width=1.4) =>
    line(repeat(n,i=>'M'+x+' '+(y+i*pitch)+'h'+w),ink,width);
  const treads = (x,y,w,n) => rect(x,y,w,281-y,'side') +
    courses(x,y,w,(281-y)/n,n,'light',1.4);
  const bough = (x,y,r) => {
    const canopy=group(`translate(${x} ${y}) scale(${r/10})`,
      path('M-10 0Q-12 -6 -5 -7Q-2 -13 4 -9Q10 -9 10 -3Q14 2 8 6Q5 9 0 7Q-7 10 -8 5Q-13 4 -10 0Z','mist')+
      path('M-9 5Q7 6 8 -8Q11 -6 10 -3Q14 2 8 6Q4 9 0 7Q-6 9 -9 5Z','side'));
    return canopy+line('M'+x+' '+(y+3)+'V280','edge',1.5);
  };
  const trees = (...coords) => coords.map(p=>bough(...p)).join('');
  const inside = (id,outer,content) =>
    '<defs><clipPath id="'+id+'">'+path(outer,'light')+'</clipPath></defs>'+
    group('',content,'clip-path="url(#'+id+')"');
  const block=(x,y,w)=>rect(x,y,w,281-y,'mist')+rect(x+w-3,y,3,281-y,'side');
  const cocoon='M16 256C17 207 72 188 150 188S283 207 284 256L272 270H28Z';
  const foyer='M0 228C60 129 240 129 300 228V275H0Z';
  const drumRoof=(y,w,rise)=>group(`translate(0 ${y}) scale(${w/50} 1)`,
    rect(-29,-rise,58,rise+14,'shade')+
    path(`M-29 -${rise}H0V15H-29Z`,'side')+
    line('M-20 4V12M0 5V12M20 4V12','paper',2)+
    path(`M-50 -4Q-38 1 -24 -${rise}H24Q38 1 50 -4L40 3L0 6L-40 3Z`,'alloy')+
    path(`M0 -${rise}L0 4L-43 1L-50 -4Q-31 1 -24 -${rise}Z`,'mist')+
    line('M-50 -4L-44 1L0 4L44 1L50 -4','light',1.8));
  const dome=(x,y,r)=>group(`translate(${x} ${y}) scale(${r/24})`,
    rect(-22,0,44,22,'glass')+
    path('M-24 0A24 24 0 0 1 24 0Z','paper')+
    path('M0 -24A24 24 0 0 1 24 0H8Q19 -14 0 -24Z','side')+
    path('M-9 -22Q-21 -14 -17 0H-12Q-16 -15 -5 -23Z','shade')+
    line('M-24 0A24 24 0 0 1 24 0M0 -24Q9 -14 5 0','side',1.45)+
    rect(-25,0,50,3,'shade')+rect(-23,3,46,2,'light')+
    rect(-5,10,9,12,'side')+rect(16,8,3,9,'edge')+rect(-20,8,3,9,'edge'));

  const sphere='M34 228C53 193 140 110 183 136Q197 141 203 180Q212 182 214 195Q221 198 226 208Q240 211 246 218Q230 248 231 273H42Q33 266 34 256Q28 250 33 242Q30 237 34 228Z';
  const wing='M9 216C60 278 111 216 150 216S240 278 291 216';
  return [
    {
      rank:'A', zh:'华润大厦', en:'China Resources Tower', area:'南山', district:'Nanshan',
      note:'春笋的银色立柱沿弧面向上，在塔冠交织成网。',
      detail:'Silver ribs trace the curves of the Bamboo Shoot and cross at its crown.',
      art:
        // The crown and base both have paired diagonal structural ribs.
        path('M8 281V259H19V249H35V263H54V241H74V260H127V230H147V265H196V248H214V236H228V261H269V254H292V281Z','mist')+
        block(35,225,18)+block(122,252,19)+block(159,218,17)+block(181,208,16)+
        block(238,211,13)+block(255,211,13)+rect(247,211,12,6,'mist')+
        // The tower sits in the middle of the skyline, with a lower rectangular neighbour.
        block(83,199,23)+band(85,206,21,60,5)+block(64,215,13)+
        rect(190,185,19,87,'shade')+courses(190,192,19,7,10,'paper',1)+
        group('translate(62 -45) scale(1 1.16)',
          path('M92 132C111 155 116 228 109 281H75C68 228 73 155 92 132Z','alloy')+
          path('M92 132C111 155 116 228 109 281H94C104 232 104 169 92 132Z','flank')+
          path('M92 132C74 160 73 243 82 281H76C68 226 74 154 92 132Z','side')+
          inside('ribs','M92 132C111 155 116 228 109 281H75C68 228 73 155 92 132Z',
            repeat(8,i=>{
              const d=i-3.5,x=92+d*4.25;
              const foot=92+(Math.floor(i/2)-1.5)*8.6;
              return line(`M${x} 178Q${92+d*5.95} 213 ${92+d*5.1} 249L${foot} 281`,'light',1.65)+
                line(`M${x} 178l${i%2?30:-30} -45`,'paper',1.4);
            })+
            line('M78 178L108 133M106 178L76 133M77 164L98 133M107 164L86 133','paper',1.4))+
          line('M75 280C68 228 73 155 92 133C111 155 116 228 109 280','lead',1.7))+
        // Separate the low waterfront from the shadows at the foot of the tower.
        rect(114,240,12,41,'side')+rect(116,237,7,3,'mist')+
        rect(100,250,28,5,'paper')+band(199,250,16,31,3)+
        courses(183,212,11,7,5,'paper',1.9)+courses(37,230,11,7,4,'paper',1.7)+
        path('M12 281V270H26V264H52V268H69V275H73V281H112V271H141V263H149V256H168V275H206V269H226V276H291V281Z','side')+
        rect(115,269,32,4,'light')+band(171,258,32,23,5,'shade')+
        path('M168 260Q179 248 200 253L217 260Z','paper')+
        trees([30,274,4],[59,274,5],[130,276,4],[218,274,5],[280,276,4])
    },
    {
      rank:'2', zh:'深圳湾体育中心', en:'Shenzhen Bay Sports Center', area:'南山', district:'Nanshan',
      note:'从海湾看春茧，菱形网壳在临海看台前留出一道弧形开口。',
      detail:'Seen from the bay, the diamond lattice opens in a wide arch in front of the stands.',
      art:
        // Keep clear air above the roof, including the two shoulders.
        block(22,259,18)+block(258,259,18)+
        inside('bay',cocoon,
          path(cocoon,'glass')+
          path('M5 176H291V248Q277 204 150 203Q23 204 5 248Z','mist')+
          path('M150 187Q261 193 261 285H295V187Z','side')+
          repeat(24,i=>{
            const x=-76+i*19;
            return line(`M${x} 282q17 -47 82 -101M${300-x} 282q-17 -47 -82 -101`,'light',2.05);
          })+
          path('M6 253Q40 280 71 248Q102 219 150 219Q198 219 229 248Q260 280 294 253V290H6Z','shade')+
          line('M6 248Q40 275 71 243Q102 214 150 214Q198 214 229 243Q260 275 294 248','paper',3)
        )+
        line('M16 256C17 207 72 188 150 188S283 207 284 256','side',1.3)+
        path('M32 265Q58 265 86 243Q113 224 150 224Q189 224 214 243Q242 265 268 265V281H32Z','mist')+
        path('M78 254Q114 226 150 226Q186 226 222 254Z','shade')+
        path('M78 254Q101 236 113 236Q150 250 187 236Q199 236 222 254Z','side')+
        repeat(3,i=>line(`M${89+i*7} 251l17 -10 14 9M${211-i*7} 251l-17 -10 -14 9`,'light',1.3))+
        rect(46,252,208,3,'paper')+
        band(35,258,230,23,22,'shade','paper',2.4)+
        line('M30 268H270','paper',2.5)+
        trees([19,270,8],[27,274,5],[280,272,6])
    },
    {
      rank:'3', zh:'深圳大运中心', en:'Shenzhen Universiade Center', area:'龙岗', district:'Longgang',
      note:'大运体育场的屋顶像一排晶体。每个尖顶下，几块深浅不同的三角玻璃汇到同一个折角。',
      detail:'The stadium roof forms a row of crystals. Beneath each peak, glass triangles of different shades meet at a single fold.',
      art:
        band(24,244,252,34,21,'glass','paper',1.5)+
        path('M0 170L72 200L152 157L221 204L300 174V252H0Z','side')+
        // Three successive prisms, each sharing a seam with its neighbour.
        path('M0 211L35 139L110 184L180 139L230 195L273 161L300 201V239L240 226L166 264L101 232L22 255L0 245Z','shade')+
        path('M0 211L35 139L110 184ZM110 184L180 139L153 217ZM230 195L273 161L285 224Z','paper')+
        path('M180 139L230 195L153 217ZM273 161L300 201V212L285 224Z','glass')+
        path('M0 211L110 184L101 232L22 255L0 245ZM153 217L230 195L240 226L166 264Z','side')+
        path('M101 232L153 217L166 264ZM240 226L285 224L300 239Z','flank')+
        path('M110 184L153 217L101 232ZM230 195L285 224L240 226Z','alloy')+
        inside('stadiumGlass','M0 211L35 139L110 184L180 139L230 195L273 161L300 201V239L240 226L166 264L101 232L22 255L0 245Z',
          group('',repeat(22,i=>line(`M${i*21-126} 135l91 130M${i*21} 130l-73 124`,'edge',.9)),'opacity=".24"'))+
        line('M0 211L110 184L153 217L230 195L285 224L300 212M35 139L0 211M110 184L101 232L153 217L180 139M153 217L166 264M230 195L240 226L285 224L273 161','light',2.2)+
        line('M0 211L35 139L110 184L180 139L230 195L273 161L300 201','edge',1.3)+
        line('M22 255L101 232L166 264L240 226L300 239','edge',3)+
        line('M68 260L100 239L161 270M20 266L101 237L166 270L248 229','light',1.9)+
        rect(0,275,300,6,'mist')+trees([7,239,17],[25,243,15],[51,259,12],[252,254,14],[281,241,20],[299,246,10])
    },
    {
      rank:'4', zh:'何香凝美术馆', en:'He Xiangning Art Museum', area:'南山', district:'Nanshan',
      note:'美术馆的石墙沿着水池往远处延伸。凸出的玻璃方窗下，一枚银色卵石映着天光。',
      detail:'The stone wall recedes along the pool. A polished silver pebble catches the sky below the projecting bay window.',
      art:
        trees([169,210,25],[204,199,22],[226,203,19],[266,192,24],[290,198,30])+
        path('M0 153L296 211V239L0 281Z','paper')+
        path('M0 264L252 235V242L0 281Z','side')+
        line('M0 153L296 211M0 176L270 217M0 199L246 222M0 221L234 226M0 243L226 231M0 264L252 235','side',1.35)+
        line('M9 155V263M119 177V248M143 181V245M164 186V241M181 189V241M197 193V241M211 196V240M224 199V240','side',1.1)+
        path('M0 253L132 243V236L0 243Z','shade')+
        line('M24 241V253M48 240V251M72 239V249M95 238V247M115 237V246','light',2)+
        path('M11 176L30 158L106 175V229L25 232L11 227Z','shade')+
        path('M11 157L30 143V228L11 224Z','side')+
        path('M30 143L107 162V224L30 228Z','paper')+
        path('M35 151L102 166V218L35 220Z','glass')+
        path('M35 220V197L61 186L80 191L102 205V218Z','side')+
        line('M52 155V220M77 160V219M88 164V218M35 174L102 185M35 196L102 202','light',2)+
        line('M30 143L107 162V224L30 228M30 143L11 157','edge',1.15)+
        path('M149 204L158 199V248L149 250Z','shade')+
        path('M158 199L197 205V243L158 248Z','mist')+
        line('M162 208L192 212','edge',2.3)+
        path('M0 276L245 243L300 245V281H0Z','mist')+
        path('M0 281L259 246V251L55 281Z','shade')+
        path('M111 267Q119 241 133 252Q161 271 112 268Z','glass')+
        path('M111 265Q132 266 133 252L142 262Q148 271 112 268Z','shade')+
        line('M114 262Q120 247 130 252','light',1.75)+
        trees([217,227,26],[245,223,19],[254,210,23],[286,217,28],[193,246,12])+
        path('M118 281L220 251L300 235V281Z','side')+
        trees([194,268,12],[222,260,17],[251,256,15],[277,250,16],[297,247,18])
    },
    {
      rank:'5', zh:'深圳市当代艺术与城市规划馆', en:'Museum of Contemporary Art and Urban Planning', area:'福田', district:'Futian',
      note:'一道宽阔的斜面从高处落到广场。沿着它的右缘，可以看到弧形屋顶下的玻璃入口。',
      detail:'A broad metal plane slopes down to the plaza. Along its right edge, a curved roof shelters the glazed entrance.',
      art:
        block(7,182,15)+block(26,158,19)+block(222,157,27)+block(260,170,21)+
        path('M51 139L112 151L109 259H38Z','mist')+
        line('M51 139L112 151V196M53 139L45 206M59 141L50 218M65 142L62 173M73 143L71 168M82 145L79 174M93 147L89 174M103 149L100 171M50 150L111 161M49 157L111 168','side',1.25)+
        band(48,222,234,48,20,'glass','paper',1.4)+
        path('M147 185L273 191Q290 194 300 201V227Q268 202 199 235L172 232Z','side')+
        path('M186 248Q224 203 300 201V219Q251 210 210 248Z','shade')+
        line('M181 250Q220 205 300 201M292 218Q259 213 220 244','light',1.7)+
        path('M61 170L51 181L50 208L144 273H160L62 198Z','shade')+
        path('M61 170L51 181L50 208L61 198Z','side')+
        path('M61 170L176 174L262 273H160L61 198Z','paper')+
        path('M174 174L262 273H221Z','mist')+
        line('M61 198V170L176 174L262 273M61 198L160 273','edge',1.4)+
        line('M69 174L194 272M110 173L205 271M148 173L233 272M89 217L212 218M125 246L237 247','side',1.15,'opacity=".65"')+
        path('M124 173L141 174L142 244L125 243Z','side')+
        line('M129 178V219M136 178V198M129 231H138','paper',2.3)+
        line('M142 245H191','edge',1.6)+
        treads(245,262,55,6)+rect(29,273,246,8,'side')+rect(27,273,251,3,'light')+
        trees([6,252,11],[19,260,8],[34,267,6])
    },
    {
      rank:'6', zh:'深圳音乐厅', en:'Shenzhen Concert Hall', area:'福田', district:'Futian',
      note:'三座玻璃尖顶连在一起。透过门厅的格窗，可以看见金树大厅里向上分叉的钢柱。',
      detail:'Three glass peaks rise over the lobby. Branching steel columns are visible through the grid of the Golden Tree Hall.',
      art:
        path('M0 156L39 182V281H0ZM252 173L299 187V281H252Z','mist')+
        path('M26 176L198 170L265 180L278 266L120 279H26Z','glass')+
        path('M199 199L265 175L278 266L204 271Z','side')+
        path('M29 165L66 143L97 157L73 201Z','side')+
        path('M29 165L66 143L54 190Z','glass')+
        path('M49 192L111 145L202 203L88 213Z','paper')+
        path('M111 145L202 203L125 210Z','glass')+
        path('M150 170L210 133L268 167L202 203Z','paper')+
        path('M210 133L268 167L202 203Z','alloy')+
        line('M66 143L56 186M210 133L202 203M111 145L125 210M111 145L89 212M111 145L165 206M210 133L242 183M210 133L178 187M66 143L75 173','edge',1.6)+
        repeat(6,i=>{
          const t=(i+1)/7;
          return line(`M${111-62*t} ${145+47*t}L${111-23*t} ${145+68*t}L${111+91*t} ${145+58*t}M${210-60*t} ${133+37*t}L${210-8*t} ${133+70*t}L${210+58*t} ${133+34*t}`,'light',1.3);
        })+
        line('M41 167L55 176L84 157M33 172L54 182L76 167M66 143L35 173M111 145L100 209M111 145L139 206M111 145L75 205M210 133L190 194M210 133L226 190','edge',1.1,'opacity=".66"')+
        line('M25 170L66 143L97 157M49 192L111 145L202 203L268 167L210 133L150 170M89 213L202 203','edge',1.6)+
        path('M91 277V248L63 201L95 241L130 209L100 251V277ZM163 273V237L140 208L166 230L192 204L172 240V273Z','shade')+
        band(103,250,82,25,5,'shade')+
        line(repeat(13,i=>`M${43+i*13} ${217-i}V${280-i*.65}`),'light',1.45)+
        line(repeat(6,i=>`M${210+i*10} ${201-i*5.4}l${i*1.8+2} ${69+i*4.8}`),'paper',1.45)+
        repeat(5,i=>line(`M36 ${222+i*12.5}L202 ${214+i*12}L${266+i*2.5} ${192+i*16}`,'paper',1.45))+
        path('M0 168L115 225L37 234L30 281H0Z','side')+
        path('M0 168L115 225L0 207Z','paper')+
        line('M0 168L115 225L37 234','edge',1.65)+
        path('M37 281L274 264H300V281Z','paper')+
        line('M37 281L274 264H300M110 281L274 270H300','edge',1.25)
    },
    {
      rank:'7', zh:'深圳文化新两馆', en:'Shenzhen Library & Art Museum', area:'龙华', district:'Longhua',
      note:'从广场一侧看去，图书馆北馆的梭形石片层层错开。右边是深圳美术馆新馆伸向广场的屋檐。',
      detail:'Staggered stone fins wrap the corner of Shenzhen Library North. On the right, the roof of Shenzhen Art Museum reaches over the square.',
      art:
        // The library corner fills the left of the photograph, with the
        // museum's low projecting canopy beyond it across the plaza.
        block(0,165,18)+block(279,204,21)+
        band(34,218,234,57,20,'glass','paper',1.6)+
        path('M2 200L40 138L193 182V253L32 274L2 262Z','side')+
        inside('west','M2 200L40 138L32 274L2 262Z',
          repeat(11,i=>line(`M1 ${200+i*5.7}L${40-i*.77} ${138+i*12.4}`,'paper',2.5)))+
        inside('libraryWall','M40 138L193 182V239L32 274Z',
          // Each screen row approaches the same remote vanishing point.
          repeat(11,j=>group(`matrix(1 ${.29-j*.05} -.062 1 ${40-j*.76} ${138+j*12.4})`,
            path('M0 0L155 0V5L0 13Z',j%2?'mist':'paper')+
            repeat(12,i=>{
              const x=13*i,h=12.4-i*.59;
              return path(`M${x} 0l6 ${h*.51} 7 -1L${x} ${h}Z`,'side')+
                path(`M${x} ${h}l13 ${-h*.55}v${h*.55}Z`,'shade');
            }))))+
        line('M2 200L40 138L193 182M40 138L32 274M32 274L193 239','edge',1.35)+
        path('M39 140L70 149L64 266L32 273Z','shade','opacity=".46"')+
        line('M50 161L46 237M58 175L54 208','light',1.4)+
        path('M178 205L263 194L298 220L182 238Z','shade')+
        path('M178 210L241 197L297 217V245L244 231L178 249Z','glass')+
        path('M178 201L238 188L298 211L244 220Z','flank')+
        path('M178 193L238 179L298 205V211L238 188L178 201Z','paper')+
        line('M178 193L238 179L298 205M178 201L238 188L298 211','edge',1.25)+
        path('M211 211L219 212V241L211 242Z','paper')+
        line('M175 251L285 237M171 255L287 241M163 260L293 246M158 266L298 250','side',2.4)+
        line('M186 218V252M197 216V248M228 218V239M241 221V240M250 220V237M259 219V237M267 221V239M275 221V239','edge',1.5)+
        path('M246 220L298 212V238L246 231Z','side')+
        line('M246 220V240M255 219V234M265 218V235M275 217V236','paper',1.4)+
        trees([9,234,16],[126,214,23],[145,209,26],[164,230,14],[280,240,10],[296,236,9])+
        path('M0 281L0 270L46 269L176 254L113 281Z','side')+
        line('M48 281L188 253M98 281L246 254M176 281L298 252','mist',3)
    },
    {
      rank:'8', zh:'锦绣中华民俗村', en:'Splendid China Folk Village', area:'南山', district:'Nanshan',
      note:'在华侨城看完微缩景观，可以接着逛民俗村。侗寨鼓楼的重檐从树梢升起，越往上，檐角翘得越高。',
      detail:'After the miniature landmarks, walk over to the folk village in OCT. The flared roofs of the Dong drum tower rise above the trees.',
      art:
        path('M0 209Q48 172 92 189T175 189Q234 153 300 141V281H0Z','mist')+
        trees([5,226,22],[32,203,27],[58,193,23],[88,196,17],[109,208,22],
          [211,202,23],[234,187,26],[267,177,31],[297,196,24])+
        treads(111,270,135,5)+rect(119,238,119,32,'shade')+
        band(121,240,114,27,6,'flank','paper',3.6)+
        rect(162,252,32,18,'side')+treads(159,258,38,5)+
        // Two raised lanterns above a close stack of spreading timber eaves.
        line('M179 81V117','shade',1.9)+rect(177,95,4,9,'side')+
        group('translate(179 0)',drumRoof(114,22,13)+drumRoof(139,32,13)+
          repeat(9,i=>drumRoof(158+i*9+i*i*.22,33+i*4.5,7)))+
        trees([12,257,26],[45,240,32],[78,229,23],[100,234,12],[110,266,12],
          [245,247,16],[275,228,29],[297,260,17])+
        path('M0 281V267Q36 248 64 266T143 271L138 281ZM226 281Q261 251 300 269V281Z','side')
    },
    {
      rank:'9', zh:'深圳博物馆同心路馆', en:'Shenzhen Museum, Tongxin Road', area:'福田', district:'Futian',
      note:'荔枝公园旁，同心路 6 号的老馆展出古代艺术。两道竖窗把正面分成三段。',
      detail:'Two tall strips of glass divide the façade of the ancient art galleries at 6 Tongxin Road, beside Lizhi Park.',
      art:
        // The old museum's three broad brick faces are separated by recessed
        // corner windows, each with a central mullion and four cross rails.
        rect(24,157,252,111,'mist')+rect(22,151,256,10,'paper')+
        band(40,161,220,94,10,'side','paper',4)+
        rect(59,151,182,112,'shade')+
        repeat(3,i=>rect(65+i*61,151,48,94,'paper'))+
        repeat(2,i=>group('translate('+(113+i*61)+' 154)',
          rect(0,0,6.5,92,'flank')+rect(6.5,0,6.5,92,'shade')+
          repeat(4,j=>line('M0 '+(17+18*j)+'l6.5 1.5 6.5 -1.5','side',1.1))+
          line('M6.5 0V92','glass',1)))+
        rect(58,141,184,12,'mist')+rect(58,141,184,2,'light')+
        rect(58,153,184,2,'side')+line('M61 155H239','edge',1.2)+
        // Low stone plinth and inset doors at the head of the garden steps.
        rect(53,246,194,21,'side')+rect(122,245,56,22,'flank')+
        band(128,249,44,18,6,'shade','paper',1.45)+
        rect(118,242,64,3,'light')+rect(120,245,60,2,'shade')+
        treads(90,267,120,6)+
        trees([8,205,29],[32,227,22],[61,244,17],[239,249,13],[272,212,27],[298,236,18])+
        rect(0,264,88,17,'side')+rect(212,264,88,17,'side')+
        rect(0,263,88,3,'mist')+rect(212,263,88,3,'mist')
    },
    {
      rank:'10', zh:'深圳保利剧院', en:'Shenzhen Poly Theater', area:'南山', district:'Nanshan',
      note:'弧形金属屋檐环抱玻璃幕墙，正门上方的雨棚从弧线下平伸出来。',
      detail:'A broad metal arch frames the glass facade. A flat canopy projects over the main entrance.',
      art:
        path('M0 165Q150 103 300 165V275H0Z','mist')+
        path('M0 178Q150 104 300 178V235H0Z','side')+
        path('M0 195C76 121 224 121 300 195V239H0Z','shade')+
        line('M0 178Q150 104 300 178M0 195C76 121 224 121 300 195','paper',1.4)+
        inside('polyGlass',foyer,
          path(foyer,'glass')+
          path('M0 265L88 139H116L48 276H0ZM219 147L300 239V275H274Z','side')+
          path('M79 266L125 143H159L141 266ZM181 145L221 260H240L191 145Z','mist')+
          line('M0 254L85 148M0 206L48 273M27 186L82 266M300 254L215 148M300 206L252 273M273 186L218 266','edge',2)+
          courses(0,158,300,10,12,'paper',1.2)+
          line(repeat(19,i=>'M'+(15+i*15)+' 142V275'),'paper',1.4))+
        line('M0 228C60 129 240 129 300 228','light',2.5)+
        rect(73,225,154,50,'shade')+
        band(78,232,144,17,8,'glass','paper',1.6)+
        band(78,250,144,25,6,'flank','paper',2)+
        line(repeat(6,i=>'M'+(90+i*24)+' 251v24'),'side',1)+
        line('M77 250H223M77 259H223','mist',1.5)+
        rect(67,225,7,50,'paper')+rect(74,225,3,50,'edge')+
        rect(223,225,3,50,'edge')+rect(226,225,7,50,'paper')+
        path('M59 219H241L228 231H72Z','shade')+
        rect(59,215,182,6,'paper')+
        line(repeat(10,i=>'M'+(76+i*16)+' 226h4'),'light',1.6)+
        treads(0,275,300,2)
    },
    {
      rank:'J', zh:'深圳市天文台', en:'Shenzhen Observatory', area:'大鹏新区', district:'Dapeng',
      note:'沿山脊俯瞰，左远右近的两座白色圆顶由观测平台相连。远处是西涌起伏的海岸线。',
      detail:'Seen from above, a terrace links the two white domes on the ridge. The Xichong coastline winds away in the distance.',
      art:
        path('M0 138L38 150L63 144L104 151L142 147L204 166L266 179L229 182L289 198L252 202L260 207L202 218L0 210Z','mist')+
        path('M0 159L47 164L95 162L167 178L245 196L224 202L246 208L193 224L122 234L0 225Z','side')+
        path('M0 176L82 192L134 189L212 208L268 241L300 239V281H0Z','mist')+
        path('M0 221L64 208L121 231L150 232L217 260L256 249L300 253V281H0Z','shade')+
        path('M29 210L72 200L236 237L192 258L29 224Z','paper')+
        path('M29 214L193 250L231 262L230 277L193 263L29 226Z','glass')+
        line('M29 214L193 250L231 262M42 225L190 257M113 210L176 225','side',1.45)+
        dome(71,187,17)+
        path('M160 221V248C167 269 219 270 229 250V217Z','paper')+
        path('M206 225L229 217V250Q224 260 206 261Z','side')+
        path('M153 214C153 234 233 236 235 215V221C234 244 151 241 153 214Z','shade')+
        dome(194,212,34)+
        path('M183 177L199 178Q210 187 210 220L195 224Q197 195 183 177Z','flank')+
        path('M195 215L206 210L211 220L195 224Z','shade')+
        line('M183 177Q197 195 195 224M199 178Q210 188 210 220','light',1.8)+
        path('M153 214C154 235 234 235 235 215V222C231 244 150 242 153 214Z','paper')+
        line('M153 214C154 235 234 235 235 215M153 222C155 244 230 244 235 222','edge',1.4)+
        rect(192,245,9,12,'shade')+rect(212,239,6,5,'edge')+
        path('M0 281V240L35 234L85 244L123 241L198 272L227 277L262 248L300 250V281Z','side')+
        line('M0 251L54 239L133 252L187 279M0 258L54 246L133 259L175 280M233 272L262 244L300 250','light',2)+
        line('M0 247L54 235L133 248L187 275M233 267L262 240L300 246M21 243V252M54 235V245M89 241V251M126 247V257M167 265V275','edge',1.35)
    },
    {
      rank:'Q', zh:'深圳科学技术馆', en:'Shenzhen Science and Technology Museum', area:'光明', district:'Guangming',
      note:'从近处仰望，科技馆的银色外壳向右卷起，层层挑出的露台在转角处收拢。',
      detail:'Seen from below, the museum’s silver skin curls up to the right. Overhanging terraces wrap tightly around the corner.',
      art:
        path('M160 157C211 190 236 187 300 184V273H160Z','flank')+
        path('M165 162C218 190 246 202 300 188V215L211 246Z','shade')+
        line('M176 167Q213 191 300 185','side',2)+
        inside('globe',sphere,
          path(sphere,'side')+
          path('M29 231Q86 150 157 130L204 130L238 238L125 259L36 264Z','glass')+
          path('M29 226C55 191 141 132 195 160Q164 129 140 136L29 176Z','mist')+
          path('M24 248C46 221 191 175 221 193L222 205C177 188 53 234 24 259Z','alloy')+
          path('M25 258C85 235 219 199 245 221L221 275H25Z','alloy')+
          path('M18 274C63 244 160 234 245 220L223 281H10Z','shade')+
          path('M34 232Q48 211 87 199L80 211Q56 220 34 240ZM32 245L52 236L49 247L30 256Z','flank')+
          path('M40 272Q73 244 113 249L104 277H40Z','flank')+
          band(51,253,51,25,7,'glass','edge',1.5)+
          repeat(13,i=>line(`M34 ${224+i*5}Q118 ${153+i*8} 241 ${147+i*10}`,'paper',1,'opacity=".46"'))+
          path('M29 238C67 215 187 162 212 189C178 174 66 223 29 243ZM28 248C74 224 195 181 221 205C193 190 74 230 28 254ZM26 259C86 234 222 191 246 221C214 204 92 240 27 267Z','paper')+
          line('M41 216Q147 126 193 155M35 245C66 228 185 173 211 191M33 257C70 237 190 194 223 207M34 268C97 246 221 209 244 222','light',1.65))+
        line(sphere,'side',1.2)+
        path('M0 281V275L45 271H300V281Z','mist')+
        line('M53 274H281M107 279H256','light',1.5)
    },
    {
      rank:'K', zh:'深圳市民中心', en:'Shenzhen Civic Center', area:'福田', district:'Futian',
      note:'从南广场望去，大屋顶自中间向两翼舒展，一圆一方两座塔楼托住弧线。',
      detail:'Above the south plaza, a cylindrical tower and a square tower support the sweeping roof.',
      art:
        path('M0 281V230Q18 216 38 219Q67 218 95 201Q114 189 132 196Q148 191 166 192Q180 186 208 201T249 219Q267 218 300 238V281Z','mist')+
        path('M0 281V247Q26 219 61 230Q80 218 109 219L177 222Q253 203 300 242V281Z','side','opacity=".46"')+
        band(18,250,264,31,34,'glass','light',1.6)+
        courses(18,251,264,6,5,'light',1.4)+
        band(84,236,132,45,18,'shade','paper',1.4)+
        courses(84,243,132,6,4,'side',1.3)+
        rect(109,207,26,59,'glass')+rect(129,207,6,59,'side')+
        rect(165,207,26,59,'shade')+
        line('M109 207H135M165 207H191','light',2)+
        path(wing+'L288 227C240 282 190 228 150 228S60 282 12 227Z','shade')+
        line(wing,'paper',2.5)+line(wing,'edge',1.4)+
        repeat(2,i=>{
          const x=i?215:17;
          return rect(x,249,68,4,'paper')+rect(x,271,68,3,'paper')+
            repeat(6,j=>rect(x+4+11*j,253,3,28,'light'));
        })+
        rect(99,262,102,6,'paper')+band(100,264,100,7,12,'shade')+
        treads(96,271,108,4)+
        trees([9,271,7],[23,270,9],[39,273,5],[57,273,6],[74,270,8],[88,274,5],
          [212,274,5],[226,270,8],[243,273,6],[261,273,5],[277,270,9],[291,271,7])
    }
  ];
};
