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
  // All scenes are frontal elevations. Only the actual geometry of a roof,
  // brise-soleil or curved glazing may bend an otherwise horizontal line.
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
  const crystal='M16 235L37 206L48 214L79 180L98 192L123 168L150 187L177 168L202 192L221 180L252 214L263 206L284 235L267 267H33Z';
  const shell='M22 210L112 159Q151 171 189 176L246 167L286 210L252 267H61Z';
  const foyer='M0 228C60 129 240 129 300 228V275H0Z';
  const strings='M43 189L76 170L108 182L144 160L170 183L211 157L251 198V267H43Z';
  const screen=(name,x,y,w,h,rows,cols,closed=false)=>{
    // Longhua's two cultural buildings share a woven spindle-shaped stone screen.
    const a=w/cols,b=h/rows;
    const tile=name+'Unit';
    const cell=path('M0 -10Q7 -7 10 0L0 10L-10 0Z',closed?'paper':'glass')+
      path('M-10 0L0 -10Q-2 -4 10 0Q-2 4 -10 0Z','light')+
      path('M-10 0Q-2 4 10 0L0 10Q2 5 -10 0Z',closed?'side':'shade');
    return '<defs>'+group(`scale(${a/20} ${b/20})`,cell,`id="${tile}"`)+'</defs>'+
      inside(name,`M${x} ${y}h${w}v${h}h-${w}Z`,
        rect(x,y,w,h,closed?'mist':'side')+
        repeat(rows*2+1,j=>repeat(cols+1,i=>{
          const dx=x+(i+(j%2)*.5)*a,dy=y+j*b*.5;
          return `<use href="#${tile}" x="${dx}" y="${dy}"/>`;
        })));
  };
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

  const sphere='M28 240Q31 229 53 221Q46 205 83 194Q81 175 150 170C233 163 271 182 277 220Q282 253 253 271H57Q31 264 28 240Z';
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
        // The crown lattice sits on dark glazing. Rib pairs merge at the foot.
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
        line('M75 280C68 228 73 155 92 133C111 155 116 228 109 280','lead',1.7)+
        // Separate the low waterfront from the shadows at the foot of the tower.
        rect(143,240,12,41,'side')+rect(145,237,7,3,'mist')+
        rect(125,250,28,5,'paper')+band(199,250,16,31,3)+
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
      note:'沿湖看大运体育场，折起的三角玻璃将山峰的轮廓留在屋顶上。',
      detail:'By the lake, folds of triangular glazing echo the hills above the stadium.',
      art:
        path('M6 281V235L42 204L65 211L120 183L208 220L253 186L294 217V281Z','mist')+
        band(42,252,216,29,24,'shade','paper',2.3)+
        path(crystal,'paper')+
        repeat(2,i=>group(i?'translate(300 0) scale(-1 1)':'',
          path('M16 235L37 206L48 214L33 267ZM48 214L79 180L73 253ZM98 192L123 168L136 252Z',i?'side':'glass')+
          path('M33 267L48 214L73 253ZM73 253L98 192L136 252ZM123 168L150 187V228L136 252Z',i?'shade':'side')+
          path('M79 180L98 192L73 253ZM48 214L79 180L60 208ZM107 213L123 168L98 192Z',i?'glass':'mist')+
          path('M33 267L73 253L98 267L136 252L150 267Z','shade')+
          line('M16 235L48 214L33 267L73 253L48 214L79 180L73 253L98 192L136 252L123 168M73 253L98 267L136 252L150 267M136 252L150 226','light',2.15)+
          line('M28 256L40 236L61 235L63 199M76 215L95 201L92 241L120 227L112 180M130 203L150 185','light',1.2)
        ))+
        line(crystal,'side',1.3)+
        rect(32,267,236,4,'paper')+rect(40,271,220,2,'edge')+
        trees([12,269,9],[29,272,6],[267,274,5],[284,269,9])
    },
    {
      rank:'4', zh:'何香凝美术馆', en:'He Xiangning Art Museum', area:'南山', district:'Nanshan',
      note:'镜池上方，一块方形玻璃窗嵌在浅色石墙里，窗下立着一枚金属卵石。',
      detail:'A square bay window and a polished metal stone interrupt the pale grid above the pool.',
      art:
        trees([25,235,21],[12,251,12],[58,221,21],[224,204,22],[270,220,21],[285,246,11])+
        rect(72,167,75,40,'mist')+rect(190,182,48,21,'glass')+
        rect(44,186,214,87,'paper')+
        line('M44 272V186H258V272','side',1.3)+
        group('',courses(44,198,214,12,6,'side',1.25)+
          repeat(13,i=>line('M'+(59+15*i)+' 186v86','side',1.2)),'opacity=".63"')+
        rect(56,198,68,61,'side')+rect(55,195,64,58,'paper')+
        band(58,198,58,52,4,'glass','light',1.8)+
        courses(58,212,58,13,3,'paper',1.6)+
        path('M58 250V222L88 206L107 210L116 224V250Z','side','opacity=".6"')+
        rect(169,229,74,44,'side')+band(175,234,62,39,7,'shade')+
        rect(165,229,80,5,'paper')+rect(176,246,61,2,'light')+
        treads(163,272,87,3)+
        rect(41,272,117,9,'side')+rect(38,271,123,3,'light')+
        path('M76 271Q59 269 66 260Q72 252 88 253Q100 253 107 264Q109 270 99 271Z','glass')+
        path('M66 265Q84 270 104 261Q114 272 94 272Q67 274 66 265Z','shade')+
        line('M67 263Q75 254 88 255','light',1.6)+
        line('M160 260H253M160 261V276M253 261V276','edge',2)+
        trees([20,268,10],[35,271,7],[269,266,10],[285,272,6])
    },
    {
      rank:'5', zh:'深圳市当代艺术与城市规划馆', en:'Museum of Contemporary Art and Urban Planning', area:'福田', district:'Futian',
      note:'沿着斜切的金属外墙看，两个展馆在通透的入口上方连成一体。',
      detail:'Sloping metal folds join the two museums above the glazed entrance.',
      art:
        block(54,193,14)+block(248,207,31)+
        band(59,225,190,56,21,'shade','paper',1.4)+
        inside('mocape',shell,
          path(shell,'glass')+
          path('M22 210L112 159L76 207L121 267H61Z','paper')+
          path('M22 210L76 207L121 267H61Z','side')+
          path('M112 159L189 176Q130 218 121 267L76 207Z','mist')+
          path('M76 207Q147 198 189 176Q126 230 121 267Z','glass')+
          path('M122 269Q138 215 246 167L201 224L246 269Z','shade')+
          path('M201 224L246 167L286 210Z','paper')+
          path('M201 224L286 210L252 267L231 259Z','side')+
          path('M148 269L201 224L224 269Z','glass')+
          group('',repeat(15,i=>line(`M${i*25-51} 167l87 107M${i*25} 160l-62 118`,'light',1.3)),'opacity=".56"')+
          line('M61 267L22 210L76 207L112 159Q151 171 189 176L246 167L201 224L286 210M76 207L121 267Q141 207 246 167','light',2.2))+
        line(shell,'side',1.3)+
        path('M94 272Q144 232 181 225L212 272Z','shade')+
        inside('foldedEntry','M112 272Q144 240 178 232L202 272Z',
          band(112,231,90,41,9,'glass','paper',1.4)+courses(116,246,78,10,3))+
        treads(99,271,122,3)+
        trees([24,261,14],[43,268,8],[258,269,8],[281,261,14])
    },
    {
      rank:'6', zh:'深圳音乐厅', en:'Shenzhen Concert Hall', area:'福田', district:'Futian',
      note:'隔着琴弦般的玻璃幕墙，五根树状钢柱向上分叉，托住金树大厅的屋顶。',
      detail:'Through the harp-like glass curtain, five branching columns support the Golden Tree Hall.',
      art:
        rect(27,184,81,96,'side')+rect(221,174,46,107,'mist')+
        rect(46,176,21,104,'shade')+rect(215,171,28,110,'side')+
        inside('hallGlass',strings,
          path(strings,'glass')+
          path('M40 189L76 170L78 265L119 266L108 182L144 160L162 266L209 266L211 157L252 198V271H40Z','side')+
          path('M40 189L76 170L108 182L144 160L170 183L211 157L251 198L191 190L116 206Z','paper')+
          repeat(5,i=>group('translate('+(66+41*i)+' 264) scale(.85 1)',
            path('M-6 0V-37L-24 -81L-10 -59L-3 -39L0 -82L3 -39L10 -59L24 -81L6 -37V0Z','shade')+
            line('M-2 0V-37L-21 -80M1 -37L20 -80M0 -37V-82','paper',2.3)))+
          repeat(21,i=>line('M'+(47+10*i)+' 155V267','light',1.4))+
          courses(42,202,210,17,4,'paper',1.3))+
        line('M43 189L76 170L108 182L144 160L170 183L211 157L251 198','edge',1.8)+
        rect(31,253,235,4,'paper')+rect(42,257,210,4,'shade')+
        band(46,261,202,13,18,'side','light',2.4)+treads(41,273,216,3)+
        trees([21,261,13],[275,260,14])
    },
    {
      rank:'7', zh:'深圳文化新两馆', en:'Shenzhen Library & Art Museum', area:'龙华', district:'Longhua',
      note:'从红山站出来，深圳图书馆北馆和深圳美术馆新馆隔着广场相望。两座馆的石材外墙，一疏一密。',
      detail:'Near Hongshan Station, compare the open stone lattice of Shenzhen Library North with the denser screen of Shenzhen Art Museum.',
      art:
        // Viewed from the south. The library is west of the plaza.
        block(0,194,24)+block(38,171,19)+block(99,159,15)+block(118,171,12)+
        block(151,168,13)+block(183,144,30)+block(242,165,17)+block(265,181,35)+
        band(20,232,262,49,26,'glass','paper',2.1)+
        band(96,221,110,36,11,'side','paper',2)+rect(94,249,110,7,'paper')+
        rect(21,236,112,7,'shade')+rect(22,256,108,3,'paper')+
        path('M30 256L61 240H69L38 256ZM79 256L110 240H118L87 256Z','side')+
        screen('library',12,183,127,53,4,8)+
        rect(12,182,127,3,'paper')+rect(12,236,127,3,'side')+
        band(41,262,67,19,8,'shade','paper',1.5)+rect(38,260,73,3,'light')+
        screen('museum',160,198,130,36,3,10,true)+
        rect(160,196,130,3,'paper')+rect(160,234,130,4,'side')+
        rect(172,238,105,10,'shade')+rect(172,238,15,33,'paper')+rect(260,238,16,36,'paper')+
        band(201,253,48,14,7,'shade','paper',1.4)+treads(155,265,136,5)+
        trees([7,267,9],[122,269,7],[142,263,9],[288,264,10])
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
      note:'两座白色圆顶并立在西涌海边的山脊上，栈道从观测台下方绕过山坡。',
      detail:'Two white domes rise on the Xichong headland. The coastal walk winds around the slope below.',
      art:
        path('M0 281V263Q16 253 33 258Q60 244 84 259L118 249L181 259L235 233L264 242L300 224V281Z','mist')+
        path('M21 281Q43 241 81 231L108 211H206L246 228Q263 250 298 266V281Z','side')+
        dome(109,204,21)+dome(182,178,33)+
        rect(82,222,57,10,'paper')+rect(136,207,91,20,'paper')+
        band(147,210,70,11,8,'shade')+rect(134,223,96,5,'light')+
        path('M22 281L32 267L61 257L69 240L118 229L133 236L165 224L215 232L238 218L286 265L300 266V281Z','mist')+
        path('M44 281L84 250L120 240L74 273L130 263L167 233L216 238L232 224L300 271V281Z','side')+
        path('M75 281L150 259L167 244L205 255L239 237L280 276L298 281Z','shade')+
        path('M64 277L85 268L102 246L155 233L210 249L253 257L289 276V280L251 261L209 253L155 237L105 250L88 272L64 281Z','paper')+
        line('M65 271L85 262L102 240L155 227L210 243L253 251L289 270','edge',1.6)+
        line('M65 271v6M85 262v6M102 240v6M119 236v6M137 231v6M155 227v6M173 232v6M191 237v6M210 243v6M231 247v6M253 251v6M271 260v6M289 270v6','edge',1.35)
    },
    {
      rank:'Q', zh:'深圳科学技术馆', en:'Shenzhen Science and Technology Museum', area:'光明', district:'Guangming',
      note:'面向城市的一侧浑圆光洁，朝湖的一侧逐层退开，露出长窗和露台。',
      detail:'The rounded steel shell opens toward the lake in a series of terraces lined with long windows.',
      art:
        path('M2 281V241Q13 220 46 223Q72 224 112 212L204 225Q241 214 254 209Q272 202 298 197V281Z','mist')+
        band(62,256,182,25,17,'shade','paper',2)+
        inside('globe',sphere,
          path(sphere,'paper')+
          path('M126 170C264 164 297 259 196 265L231 280H292V158H126Z','side')+
          path('M246 176Q311 225 234 273L271 275L292 194Z','shade')+
          repeat(11,i=>{
            const x=149+i*11;
            return line(`M${x-26} 165Q${x+46} 210 ${x+7} 276`,'side',1.3,'opacity=".57"');
          })+
          path('M6 200Q38 166 151 180Q231 191 213 196C168 200 123 207 113 211C177 205 241 218 220 222Q133 231 106 238Q210 226 250 244Q248 247 219 250Q113 261 74 283H0Z','shade')+
          repeat(19,i=>line('M'+(39+10*i)+' 171v112','paper',1.3,'opacity=".52"'))+
          path('M55 200C88 174 198 173 230 198C186 176 107 183 80 200Q112 190 208 197Q122 198 63 222Z','paper')+
          path('M28 239Q66 197 220 222Q101 214 34 256ZM32 259Q94 228 244 245Q118 245 77 274H45Z','mist')+
          line('M51 222Q109 188 221 197M29 242Q65 201 225 222M33 260Q95 230 243 245','light',2.5)+
          path('M60 278C148 248 245 277 277 230Q261 269 241 276Z','side')
        )+
        line('M84 194Q83 175 150 170C207 166 258 172 272 204','side',1.4)+
        trees([11,258,9],[28,264,12],[45,272,7],[257,273,7],[272,264,12],[290,250,8])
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
