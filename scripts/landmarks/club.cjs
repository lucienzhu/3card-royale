'use strict';

// Photographs and building descriptions consulted for each elevation.
// spade-A https://cargocollective.com/ZCSTUDIO/KPF-1
//    https://www.kpf.com/project/china-resources-tower
// club-9 https://www.axscom.jp/ch/project/no03341/
//    https://www.sz.gov.cn/szzt2010/szwtt/wtcg/tycg/content/post_11128543.html
// club-K https://www.gmp.de/en/projects/531/universiade-2011-sports-center
//    https://www.sz.gov.cn/szzt2010/szwtt/wtcg/tycg/content/post_11129078.html
// club-4 https://www.kubar.cn/photo/14791
//    https://www.szns.gov.cn/mlns/whns/whcg/content/post_12588362.html
// club-5 https://divisare.com/projects/327337-coop-himmelb-l-au-wolf-d-prix-partner-duccio-malagamba-mocape
//    https://new.coop-himmelblau.cn/projects/museum-of-contemporary-art-planning-exhibition-mocape/
// club-3 https://www.szyyt.com/art/choir_100000208436732.html
//    https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=12
//    https://huacheng.gz-cmc.com/pages/2024/01/22/SF114245654ea9fbfe4f1745ceaeeb17.html
// club-2 https://www.ourchinastory.com/en/10913/Shenzhen-Travel%EF%BD%9CThree-must-see-features-of-Shenzhen-Library-North-Hall
//    https://www.szlhq.gov.cn/english/news/content/post_11076981.html
//    https://www.ksp-engel.com/media/pages/projekte/shenzhen-art-museum/f848e177d2-1726668263/kspengel_focus_szam.pdf#page=1
//    https://www.sznews.com/news/content/mb/2023-12/28/content_30672628.htm
//    https://www.jzda001.com/index/index/details?id=13628&type=1
// club-2 https://www.szlhq.gov.cn/english/explore_longhua/facilities/content/post_11019366.html
//    https://sz.people.com.cn/n2/2023/1107/c202846-40631141.html
// club-J https://www.szjxzh.com.cn/minsufengqing/minsucunzhai/index.html?type=268
// club-10 https://www.shenzhenmuseum.com/exhibition
//    https://commons.wikimedia.org/wiki/File:Shenzhen_Museum1.JPG
// club-Q https://www.szns.gov.cn/english/living/recreation/culturalvenues/content/post_12936591.html
//    https://commons.wikimedia.org/wiki/File:Poly_Theatre,_Shenzhen.jpg
// club-7 https://www.cenbaike.com/changshi/aL8VYagjdy.html
//    https://weather.sz.gov.cn/qixiangfuwu/kepufuwu/kepujidi/shenzhenshitianwentai/content/post_3562614.html
// club-8 https://hypebeast.com/zh/2025/5/zaha-hadid-architects-shenzhen-science-and-technology-museum-opening-announcement
//    https://www.zha.com/projects/architecture/shenzhen-science-technology-museum?disclaimer=true
//    https://www.zaha-hadid.com/architecture/shenzhen-science-technology-museum/
// club-A https://sz.bendibao.com/tour/2019920/ly821992.html
//    https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=199
//    https://www.sznews.com/photo/content/2018-05/28/content_19206231.htm

module.exports = ({flowers, path, rect, group, repeat, line, circle}) => {
  // Where the approach is oblique, match the perspective in the corresponding photo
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
  const cocoon='M18 268C-1 228 56 207 150 207S301 228 282 268H242C237 237 195 220 150 220S63 237 58 268Z';
  const foyer='M0 228C60 129 240 129 300 228V275H0Z';
  // The bell of an upturned roof meets a narrower wall on the next storey.
  const drumRoof=(y,w,rise)=>group(`translate(0 ${y}) scale(${w/50} 1)`,
    path(`M-50 -5Q-46 1 -23 -${rise}H23Q46 1 50 -5L43 5L14 8H-14L-43 5Z`,'alloy')+
    path(`M-50 -5Q-46 1 -23 -${rise}H-14L-14 1L-45 0Z`,'paper')+
    path('M-47 0L-14 2H14L47 0L40 6L14 9H-14L-40 6Z','shade')+
    line('M-50 -5L-46 0L-14 2H14L46 0L50 -5','light',1.55));
  // The observatory sits below the viewer. The balcony is an ellipse, and
  // the shutter opening follows the shell back over the crown.
  const dome=(x,y,r,open=false)=>group(`translate(${x} ${y}) scale(${r/30})`,
    path('M-22 6V38C-21 49 21 49 22 38V6Z','paper')+
    path('M11 11L22 7V38Q21 44 8 45Z','mist')+
    path('M-22 7H22V17Q3 25 -22 17Z','side')+
    (open ? rect(0,23,6,4,'shade')+rect(0,35,6,4,'shade')
      : rect(-3,28,8,17,'shade')+rect(-13,27,6,3,'side')+rect(10,27,6,3,'side'))+
    path('M-38 4C-38 -15 38 -15 38 4V11C38 31 -38 31 -38 11Z','side')+
    path('M-30 2C-31 -15 -18 -34 0 -34S31 -15 30 2Q29 14 0 14T-30 2Z','paper')+
    path('M-30 2Q-29 14 0 14T30 2Q30 -22 10 -32Q26 -11 21 6Q15 15 -30 2Z','mist')+
    line('M-30 2C-31 -15 -18 -34 0 -34S31 -15 30 2Q29 14 0 14T-30 2Z','side',1.1)+
    line('M-23 7Q-24 -22 -8 -32M-17 10Q-18 -21 -6 -33M22 9Q26 -13 8 -33','side',.8)+
    (open ?
      path('M-10 -33Q-2 -35 5 -33Q20 -22 13 9L-3 10Q1 -19 -10 -33Z','flank')+
      path('M-2 -8L14 -5L13 9L-3 10Z','lead')+
      path('M1 10L2 3L7 -1L11 2L8 5L7 9Z','side')+
      line('M-10 -33Q1 -19 -3 10L13 9Q20 -22 5 -33','light',1.65)
      : line('M-9 -33Q4 -25 6 10M-6 -33Q5 -32 11 -31Q24 -20 23 7M6 -2L23 -4','edge',1.2))+
    path('M-38 4C-38 22 38 22 38 4V11C38 31 -38 31 -38 11Z','paper')+
    line('M-38 4C-38 22 38 22 38 4M-38 11C-38 31 38 31 38 11','edge',1.25)+
    line('M-38 -2C-38 16 38 16 38 -2M-38 -2V6M-31 6V12M-20 10V15M-8 11V17M4 11V17M16 10V16M28 7V13M36 2V8M38 -2V5','side',1));

  const sphere='M34 228C53 193 140 110 183 136Q197 141 203 180Q212 182 214 195Q221 198 226 208Q240 211 246 218Q230 248 231 273H42Q33 266 34 256Q28 250 33 242Q30 237 34 228Z';
  const wing='M6 223C78 247 103 207 150 207S222 247 294 223';
  return [
    {
      face:'spade-A', zh:'华润大厦', en:'China Resources Tower', area:'南山', district:'Nanshan',
      note:'从深圳湾望去，「春笋」的银色立柱越往上越密，在塔尖交织成网。',
      detail:'Seen from Shenzhen Bay, the silver ribs of the Bamboo Shoot form a lattice at its tip.',
      art:
        // The crown and base both have paired diagonal structural ribs.
        path('M0 281V219H15V238H30V224H50V236H66V260H127V230H147V265H196V248H214V256H228V261H246V278H300V281Z','mist')+
        block(35,225,18)+block(122,252,19)+block(159,218,17)+block(181,208,16)+
        block(213,242,10)+block(233,250,9)+block(243,248,11)+
        // The tower sits in the middle of the skyline, with a lower rectangular neighbour.
        block(77,194,20)+band(79,196,16,70,4)+block(53,210,17)+courses(54,215,15,5,10,'side',1)+
        rect(186,172,19,100,'side')+courses(186,177,19,7,12,'paper',1)+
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
        band(92,210,23,60,4,'side')+courses(92,214,23,7,8,'paper',1.2)+
        rect(100,250,28,5,'paper')+band(199,250,16,31,3)+
        courses(37,230,11,7,4,'paper',1.7)+
        path('M12 281V270H26V264H52V268H69V275H73V281H112V271H141V263H149V256H168V275H206V269H226V276H291V281Z','side')+
        rect(115,269,32,4,'light')+band(171,258,32,23,5,'shade')+
        // The far right of the photograph opens onto the Spring Cocoon.
        inside('cocoon','M235 271Q242 255 273 256Q301 256 307 271Z',
          rect(234,254,70,17,'side')+
          line(repeat(14,i=>'M'+(225+i*6)+' 272l14 -15M'+(234+i*6)+' 257l14 15'),'paper',1.2))+
        path('M0 281V278Q70 270 149 274Q224 267 300 271V281Z','side')+
        flowers('tower')+
        trees([30,274,4],[59,274,5],[130,276,4],[218,274,5],[280,276,4])
    },
    {
      face:'club-9', zh:'深圳湾体育中心', en:'Shenzhen Bay Sports Center', area:'南山', district:'Nanshan',
      note:'隔水望向「春茧」，菱形网壳在临海的看台前留出一道弧形开口。',
      detail:'Across the water, a wide arch in the Spring Cocoon’s diamond lattice reveals the stadium seats.',
      art:
        // The Spring Cocoon's lattice is dense at the shoulders, while
        // the bright crest of the shell is narrow above a wide opening.
        block(0,219,24)+block(22,227,10)+block(220,191,12)+block(232,202,10)+
        block(258,199,23)+block(283,220,21)+
        path('M41 268Q49 215 150 215T259 268Z','shade')+
        path('M80 259V242Q150 229 220 242V259Z','flank')+
        line('M84 250Q150 243 216 250M84 255Q150 249 216 255M76 259H225','side',2)+
        path('M75 258V237L88 230V258ZM212 230L225 237V258H212Z','side')+
        line('M138 259V237L133 230M138 237L143 230M71 261V247L64 237M71 247L80 237M228 261V247L220 237M228 247L236 237M163 259V241M171 259V241','side',2.2)+
        inside('bay',cocoon,
          path(cocoon,'glass')+
          repeat(32,i=>{
            const x=-60+i*14;
            return line(`M${x} 273q7 -33 58 -67M${300-x} 273q-7 -33 -58 -67`,'light',1.85);
          })+
          path('M4 252Q19 233 51 230L110 234H189L248 230Q284 231 296 252V198H4Z','paper')+
          path('M145 205Q239 203 266 237Q217 219 158 219Z','mist'))+
        line(cocoon,'side',1.35)+
        path('M0 281V269Q15 259 53 266T100 266Q130 262 164 267T222 266Q257 259 300 268V281Z','side')+
        flowers('cultureCocoon')+
        trees([11,266,8],[30,269,7],[51,268,6],[85,268,7],[114,272,5],[157,268,6],[197,271,6],[241,267,8],[258,270,6],[292,265,9])
    },
    {
      face:'club-K', zh:'深圳大运中心', en:'Shenzhen Universiade Center', area:'龙岗', district:'Longgang',
      note:'龙岗大运体育场的三角形玻璃深浅相间，拼出一排水晶般的尖顶。',
      detail:'Triangles of light and dark glass form a row of crystal peaks along the stadium roof in Longgang.',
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
        rect(0,275,300,6,'mist')+flowers('culturePrisms')+
        trees([7,239,17],[25,243,15],[51,259,12],[252,254,14],[281,241,20],[299,246,10])
    },
    {
      face:'club-4', zh:'何香凝美术馆', en:'He Xiangning Art Museum', area:'南山', district:'Nanshan',
      note:'沿着美术馆的石墙走向玻璃方窗，窗旁一块银色的卵石映着天光。',
      detail:'Follow the museum’s stone wall to the square window, where a silver pebble reflects the sky.',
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
        flowers('museumSlope')+
        path('M118 281L220 251L300 235V281Z','side')+
        trees([194,268,12],[222,260,17],[251,256,15],[277,250,16],[297,247,18])
    },
    {
      face:'club-5', zh:'深圳市当代艺术与城市规划馆', en:'Museum of Contemporary Art and Urban Planning', area:'福田', district:'Futian',
      note:'从广场望向福田的「两馆」，斜墙右侧的弧形屋顶下就是玻璃入口。',
      detail:'From the plaza in Futian, look right of the sloping wall for the glass entrance beneath a curved roof.',
      art:
        block(7,182,15)+block(26,158,19)+block(222,157,27)+block(260,170,21)+
        path('M57 132L109 146V259H38Z','mist')+
        line('M57 132L109 146V196M57 132L45 206M63 134L50 218M70 136L62 173M78 138L71 168M86 140L79 174M95 142L89 174M102 144L100 171M56 139L109 152M55 147L109 158M54 155L109 165M52 162L109 172','side',1.25)+
        band(48,222,234,48,20,'glass','paper',1.4)+
        path('M147 185L273 191Q290 194 300 201V227Q268 202 199 235L172 232Z','side')+
        path('M186 248Q224 203 300 201V219Q251 210 210 248Z','shade')+
        line('M181 250Q220 205 300 201M292 218Q259 213 220 244','light',1.7)+
        path('M61 170L51 181L50 208L144 273H160L62 198Z','shade')+
        path('M61 170L51 181L50 208L61 198Z','side')+
        path('M61 170L176 174L262 273H160L61 198Z','paper')+
        path('M174 174L262 273H221Z','mist')+
        line('M61 198V170L176 174L262 273M61 198L160 273','edge',1.4)+
        line('M72 171L183 272M110 173L205 271M148 173L233 272M88 218L215 219M125 246L238 247','side',1.15,'opacity=".65"')+
        path('M124 173L141 174L142 244L125 243Z','side')+
        line('M129 178V219M136 178V198M129 231H138','paper',2.3)+
        line('M142 245H191','edge',1.6)+
        band(52,255,46,17,5,'shade')+rect(50,253,50,2,'paper')+
        flowers('culturePlaza')+
        treads(259,262,41,6)+rect(29,273,246,8,'side')+rect(27,273,251,3,'light')+
        trees([6,252,11],[19,260,8],[34,267,6])
    },
    {
      face:'club-3', zh:'深圳音乐厅', en:'Shenzhen Concert Hall', area:'福田', district:'Futian',
      note:'夜里，音乐厅的三座玻璃尖顶亮起，金树大厅的钢柱像树枝一样舒展。',
      detail:'At night, steel columns branch out beneath three illuminated glass peaks in the Golden Tree Hall.',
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
        flowers('cultureConcert')+
        path('M37 281L274 264H300V281Z','paper')+
        line('M37 281L274 264H300M110 281L274 270H300','edge',1.25)
    },
    {
      face:'club-2', zh:'深圳文化新两馆', en:'Shenzhen Library & Art Museum', area:'龙华', district:'Longhua',
      note:'龙华的两馆相邻而立，左边是图书馆北馆的层叠石墙，右边是美术馆的宽檐。',
      detail:'In Longhua, look for the layered stone walls of Shenzhen Library North beside the wide eaves of Shenzhen Art Museum.',
      art:
        // The library corner fills the left of the photograph, with the
        // museum's low projecting canopy beyond it across the plaza.
        block(0,165,18)+block(279,204,21)+
        band(34,218,234,57,20,'glass','paper',1.6)+
        path('M2 200L40 138L193 182V253L32 274L2 262Z','side')+
        // Thin folded stone sunshades. Both planes share a decreasing
        // pitch from the leading corner of the reading room.
        inside('west','M2 200L40 138L32 274L2 262Z',
          repeat(22,i=>line(`M1 ${200+i*2.85}L${40-i*.385} ${138+i*6.2}`,'paper',1.45)))+
        inside('libraryWall','M40 138L193 182V239L32 274Z',
          rect(32,138,162,136,'glass')+
          repeat(22,j=>{
            const x=40-j*.365,y=138+j*6.2,w=194-x;
            const edge=182+j*2.6;
            return line(`M${x} ${y}`+repeat(12,i=>{
              const x0=x+w*i/12,y0=y+(edge-y)*i/12;
              return `L${x0+w/24} ${y0+(edge-y)/24+1.6-i*.06}L${x0+w/12} ${y0+(edge-y)/12}`;
            }),'paper',1.65);
          }))+
        line('M2 200L40 138L193 182M40 138L32 274M32 274L193 239','edge',1.35)+
        path('M39 140L70 149L64 266L32 273Z','shade','opacity=".46"')+
        line('M50 161L46 237M58 175L54 208','light',1.4)+
        path('M178 205L263 194L298 220L182 238Z','shade')+
        path('M178 210L241 197L297 217V245L244 231L178 249Z','glass')+
        path('M178 201L238 188L298 211L244 220Z','flank')+
        path('M178 193L238 179L298 205V211L238 188L178 201Z','paper')+
        line('M178 193L238 179L298 205M178 201L238 188L298 211','edge',1.25)+
        path('M211 202L221 201L224 241L215 242Z','shade')+line('M215 207L217 232','light',1.65)+
        line('M175 251L285 237M171 255L287 241M163 260L293 246M158 266L298 250','side',2.4)+
        line('M186 218V252M197 216V248M228 218V239M241 221V240M250 220V237M259 219V237M267 221V239M275 221V239','edge',1.5)+
        path('M246 220L298 212V238L246 231Z','side')+
        line('M246 220V240M255 219V234M265 218V235M275 217V236','paper',1.4)+
        trees([9,234,16],[126,214,23],[145,209,26],[164,230,14],[280,240,10],[296,236,9])+
        flowers('library')+
        path('M0 281L0 270L46 269L176 254L113 281Z','side')+
        line('M48 281L188 253M98 281L246 254M176 281L298 252','mist',3)
    },
    {
      face:'club-J', zh:'锦绣中华民俗村', en:'Splendid China Folk Village', area:'南山', district:'Nanshan',
      note:'逛到民俗村的侗寨，隔水能看见鼓楼层层上翘的屋檐高过树梢。',
      detail:'In the Dong village, look across the water for the drum tower’s tiered roofs rising above the trees.',
      art:
        // One high canopy on the left, and a gap above the smaller roof
        // at the far right. The timber drum tower sits just left of centre.
        path('M0 183Q50 155 85 172T162 199Q215 167 300 208V281H0Z','mist')+
        trees([1,191,22],[31,177,23],[57,181,22],[82,182,18],[94,216,22],
          [193,199,18],[217,197,20],[243,195,23],[271,207,18],[298,211,18])+
        group('translate(291 0)',rect(-28,226,56,44,'side')+repeat(4,i=>drumRoof(221+i*9,19+i*6,8)))+
        rect(101,255,86,26,'side')+courses(101,262,86,4,4,'paper',1)+
        band(102,229,84,31,3,'flank','side',3)+
        line('M103 230V259M185 230V259M101 253H187M101 258H187','paper',1.7)+
        // The finial clears the right edge of the index, the top eave sits below it.
        group('translate(144 48) scale(.91 .8)',
          line('M0 87V110','lead',1.8)+
          repeat(3,i=>circle(0,97+i*5,1.4+i*.6,'shade'))+
          rect(-14,111,28,48,'flank')+
          drumRoof(114,21,8)+drumRoof(136,29,10)+
          repeat(13,i=>drumRoof(154+i*5.35+i*i*.082,30+i*1.13+i*i*.138,4)))+
        trees([12,245,25],[40,225,28],[67,228,17],[75,267,14],[95,275,6],
          [194,263,12],[211,239,18],[230,229,27],[256,237,22],[285,266,15])+
        flowers('cultureDrum')+
        path('M0 281V261Q30 253 58 261T103 281ZM160 281Q193 261 230 267T300 263V281Z','side')
    },
    {
      face:'club-10', zh:'深圳博物馆同心路馆', en:'Shenzhen Museum, Tongxin Road', area:'福田', district:'Futian',
      note:'在荔枝公园旁的同心路 6 号，两道竖窗把古代艺术馆的正面分成三段。',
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
        // The temporary exhibition banner on the left and the museum's
        // vertical lettering on the right frame the central flagpoles.
        rect(65,155,47,89,'mist')+rect(77,158,11,39,'side')+rect(88,171,13,23,'shade')+
        line('M72 224H102M72 229H89M72 233H95','side',1.5)+
        rect(192,165,10,8,'shade')+rect(194,167,6,3,'paper')+
        repeat(5,i=>rect(194,178+i*10,6,5,'side'))+
        // Low stone plinth and inset doors at the head of the garden steps.
        rect(53,246,194,21,'side')+rect(122,245,56,22,'flank')+
        band(128,249,44,18,6,'shade','paper',1.45)+
        rect(118,242,64,3,'light')+rect(120,245,60,2,'shade')+
        line('M135 257V171M142 257V168M149 257V171','edge',1.1)+
        path('M142 169Q137 171 132 181L142 177Z','shade')+
        treads(24,266,151,6)+
        trees([5,175,30],[20,212,20],[41,233,17],[257,218,16],[273,204,23],[299,185,26])+
        // The silver wings rise above the hedge to the right of the steps.
        path('M245 266Q244 250 230 246Q217 239 223 215Q229 234 246 237Q261 231 264 214Q274 242 252 248L251 266Z','alloy')+
        line('M223 216Q218 237 244 244M264 215Q265 237 249 243','paper',1.5)+
        flowers('tongxin')+
        path('M0 281V253H42V267H30V281ZM171 281V256H187V266L300 256V281Z','side')+
        line('M174 269L300 266M174 276L300 274','paper',1.45)
    },
    {
      face:'club-Q', zh:'深圳保利剧院', en:'Shenzhen Poly Theater', area:'南山', district:'Nanshan',
      note:'弧形金属屋檐环抱玻璃幕墙，正门上方的雨棚从弧线下平伸出来。',
      detail:'A metal arch frames the theater’s glass front, with a flat canopy over the main entrance.',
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
        flowers('culturePoly')+
        treads(0,275,300,2)
    },
    {
      face:'club-7', zh:'深圳市天文台', en:'Shenzhen Observatory', area:'大鹏新区', district:'Dapeng',
      note:'山脊上的观测平台连起两座白色圆顶，往山下望就是西涌海岸。',
      detail:'On the ridge above the Xichong coast, a viewing platform links the observatory’s two white domes.',
      art:
        // Three headlands recede along the Xichong coast. The white
        // coves cut into the shadowed slope and separate it from the sea.
        path('M138 146Q204 138 300 138V236H138Z','mist')+
        line('M245 147H270M268 155H300M255 166H269M282 182H292M271 198H296M253 207H271','light',1.3)+
        path('M0 140L27 132L55 136L75 134L97 139L114 137L140 140L162 144L182 141L203 147L224 149L216 152L193 154L180 159H0Z','side','opacity=".55"')+
        path('M0 151L36 148L62 149L88 145L111 151L126 148L168 154L191 157L203 150L225 154L239 155L248 158Q213 163 221 166L207 172L181 183H0Z','side')+
        line('M204 151L220 150L228 150M248 158Q213 163 221 166L207 172','light',1.5)+
        path('M0 157L27 160L61 159L83 166L108 156L125 154L145 161L167 159L193 165L209 164L222 170L229 176L248 177L254 181L260 179L269 183L277 184Q242 185 241 192Q240 196 225 202L245 217L299 226L300 281H0Z','shade')+
        path('M0 157L27 160L61 159L83 166L108 156L125 154L145 161L167 159L193 165L209 164L222 170L229 176L248 177L254 181L261 183L231 180L209 173L207 178L185 171L172 177L142 170L117 176L75 173L40 169L0 179Z','side')+
        path('M260 179L268 183L258 183ZM227 201Q240 196 241 192L245 188L227 193L230 195ZM229 207L254 213L267 220L250 219Z','paper')+
        line('M277 184Q242 185 241 192Q240 196 225 202L243 210L251 210L265 218L259 220L290 227M281 185H287M264 221H272','light',1.45)+
        path('M0 170L56 180L100 194L131 187L158 191L186 190L214 203L232 207L251 214L260 222L297 226L300 225V281H0Z','alloy')+
        path('M0 196L39 202L65 201L130 221L171 208L218 217L234 228L254 225L280 234L300 235V281H0Z','shade')+
        // The ridge runs diagonally beneath a flat, white viewing platform.
        path('M33 209L72 198L221 232L187 259Z','mist')+
        path('M36 209L72 198L122 211L88 215L71 210L48 213Z','side')+
        line('M85 199L168 219M88 199V203M103 203V207M118 207V211M133 211V215M148 214V218M163 218V222','edge',1.25)+
        dome(68,181,17)+
        path('M34 206L151 233V253L34 222Z','paper')+
        path('M34 207L48 210V225L34 222Z','side')+
        line('M35 208L149 235M61 213V228M95 222V236M127 229V245','side',1.2)+
        dome(192,214,31,true)+
        path('M158 245L188 255V269L158 258Z','mist')+
        line('M158 245L188 255V269M170 249L182 241V251','edge',1.3)+
        path('M0 240L43 232L80 238L121 241L150 255L169 263L188 276L195 271L206 270L221 260L237 242L259 244L300 261V281H0Z','side')+
        flowers('cultureRidge')+
        path('M0 253L32 244L83 247L132 262L149 281H0ZM219 281L245 251L259 259L300 268V281Z','mist')+
        path('M0 265L28 255L43 254L29 261L49 258L79 268L106 272L113 281H0ZM222 281L245 271L253 273L275 267L300 268V281Z','side')+
        line('M0 243L19 249L46 235L77 232L120 244L148 251L149 259L131 264M217 229L264 233L300 249','paper',2.2)+
        line('M0 236L19 242L46 228L77 225L120 237L148 244L149 252L131 257M217 223L264 227L300 243M12 240V247M30 237V244M46 228V235M64 226V233M77 225V232M93 229V236M106 233V240M120 237V244M135 241V248M148 244V251M230 224V230M248 226V232M264 227V233M282 235V241','edge',1.2)
    },
    {
      face:'club-8', zh:'深圳科学技术馆', en:'Shenzhen Science and Technology Museum', area:'光明', district:'Guangming',
      note:'走到科技馆临湖的一侧，层层露台沿银色外墙转过弯，在高处收拢。',
      detail:'On the lakeside of the museum, terraces sweep around the silver facade and taper towards the roof.',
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
          flowers('cultureTerrace')+
          path('M29 238C67 215 187 162 212 189C178 174 66 223 29 243ZM28 248C74 224 195 181 221 205C193 190 74 230 28 254ZM26 259C86 234 222 191 246 221C214 204 92 240 27 267Z','paper')+
          line('M41 216Q147 126 193 155M35 245C66 228 185 173 211 191M33 257C70 237 190 194 223 207M34 268C97 246 221 209 244 222','light',1.65))+
        line(sphere,'side',1.2)+
        path('M0 281V275L45 271H300V281Z','mist')+
        line('M53 274H281M107 279H256','light',1.5)
    },
    {
      face:'club-A', zh:'深圳市民中心', en:'Shenzhen Civic Center', area:'福田', district:'Futian',
      note:'从南广场望去，大屋顶自中间向两翼舒展，一圆一方两座塔楼托住弧线。',
      detail:'Above the south plaza, a cylindrical tower and a square tower support the sweeping roof.',
      art:
        // Seen from the south: the roof floats over an open central axis.
        // The two towers have opposite slants above the ridge.
        path('M0 176L24 180L43 184L71 189L93 196L124 205L169 203L194 194L230 191L264 185L300 191V259H0Z','mist')+
        path('M0 201L33 218L68 209L96 211L139 204L162 203L199 212L234 211L261 216L300 205V256H0Z','side','opacity=".6"')+
        path('M130 278L146 243H154L170 278Z','paper')+
        path('M105 199L131 205V243H105Z','alloy')+
        path('M169 205L195 199V243H169Z','flank')+
        line('M105 199L131 205M169 205L195 199','edge',1.4)+
        repeat(2,i=>group(i?'translate(300 0) scale(-1 1)':'',
          band(10,244,81,20,11,'glass','paper',1.4)+
          line('M10 244H91M10 251H91','light',2)+
          line(repeat(8,j=>'M'+(13+j*9)+' 232l5 12 5 -12'),'edge',1.65)+
          path('M91 243H132L140 254H91Z','shade')+
          line('M91 243H132L140 254M100 244V254M110 244V254M120 244V254M130 244V254','paper',1.5)+
          rect(83,243,11,17,'side')+
          path('M0 281V260Q19 256 43 260T96 259Q117 256 135 260L129 281Z','mist')+
          trees([4,264,9],[32,266,8],[52,269,9],[71,267,13])+
          (i?flowers('civicCenter'):'')+
          trees([94,264,8],[116,270,12],[131,274,6])))+
        path(wing+'L290 233C222 255 197 220 150 220S78 255 10 233Z','shade')+
        line('M10 233C78 255 103 220 150 220S222 255 290 233','paper',1.3)+
        line(wing,'paper',2.5)+line(wing,'edge',1.35)+
        line('M150 208V219','light',2)+
        treads(136,261,28,4)+
        line('M116 270H184M107 277H193','light',2)
    }
  ];
};
