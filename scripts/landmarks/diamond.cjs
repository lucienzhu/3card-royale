'use strict';

// Ground-level studies, all finishing at the same bank (y=281). The scenes
// are original elevations; the links document the landmarks, not SVG assets.
// A https://commons.wikimedia.org/wiki/File:SHENZHEN_BAY_(DEEP_BAY)_(109).jpg
//   https://www.szns.gov.cn/mlns/stns/kh/bhgy/content/post_12595646.html
// 2 https://commons.wikimedia.org/wiki/File:Lawn_of_Lianhuashan_Park4.jpg
// 3 https://id.trip.com/moments/detail/shenzhen-26-142592164
//   https://www.chinadiscovery.com/shenzhen-tours/shenzhen-attractions.html
// 4 https://commons.wikimedia.org/wiki/File:Lotus_pond_of_Honghu_Park26.jpg
// 5 https://commons.wikimedia.org/wiki/File:Shenzhen_Talents_Park_17.jpg
//   https://www.dutenews.com/n/article/8467902
// 6 https://commons.wikimedia.org/wiki/File:Lake_Xian_in_Shenzhen.jpg
// 7 https://sz.people.com.cn/GB/203418/414537/index.html
//   https://www.mepai.me/tags/ODk1NDY%3D
// 8 https://commons.wikimedia.org/wiki/File:宝安西湾红树林公园_4.jpg
//   https://cgj.sz.gov.cn/xsmh/gysz/csgy/content/post_10774777.html
// 9 https://commons.wikimedia.org/wiki/File:Hongqiao_Park,_Guangming_District,_Shenzhen_-_20251213_-_5.jpg
// 10 https://www.eyeshenzhen.com/content/2020-08/03/content_18721732.htm
//   https://www.synotrip.com/china-guangdong-province-shenzhen/yukiheart/dameisha-seaside-park
//    https://www.klook.com/id/activity/161307-enjoy-a-two-day-tour-of-shenzhen/
// J https://www.sohu.com/a/479750372_121124403
//   https://www.klook.com/activity/86654-yangmeikeng-luzuishanzhuang-hotel-shenzhen/
// Q https://commons.wikimedia.org/wiki/File:Sunset_on_Xichong.JPG
//   https://www.dpxq.gov.cn/ztzl/pyxsj/wzdp/zjd/content/post_11584514.html
// K https://commons.wikimedia.org/wiki/File:深圳大鹏半岛国家地质公园博物馆_1.jpg
module.exports=({path,rect,line,circle,ellipse,group,repeat})=>{
  const at=(x,y,k,art)=>group(`translate(${x} ${y}) scale(${k})`,art);
  const grove=(x,y,k)=>at(x,y,k,
    path('M-34 0V-13Q-34-22-24-23Q-19-36-4-31Q4-46 19-38Q27-35 26-26Q39-26 41-15L45-15V0Z','mist')+
    path('M-34 0V-9Q-29-17-22-15Q-20-25-11-22Q-4-32 5-24Q15-26 17-18Q35-22 38 0Z','side')+
    path('M-34 0Q-32-9-20-8Q-17-20-2-16Q-12-9-8 0Z','paper'));
  const tree=(x,y,k)=>at(x,y,k,
    path('M-3 0L-2-29-22-46-2-34 1-57 3-29 21-47 4-24 4 0Z','shade')+
    path('M-34-47Q-42-58-25-64Q-21-80-8-75Q2-86 12-74Q24-78 26-65Q42-61 37-50Q38-36 21-37Q15-31 4-39Q-4-34-12-39Q-31-34-34-47Z','side')+
    path('M-35-48Q-43-59-25-65Q-22-81-8-76Q1-86 12-75Q17-75 21-73Q6-71 9-64Q-1-67-8-55Q-26-62-35-48Z')+
    path('M-23-42Q-13-49-7-44Q-1-54 10-49Q22-61 36-56Q40-31 18-40L5-38Q-3-43-23-42Z','shade'));
  const trees=(...items)=>items.map(a=>tree(...a)).join('');
  const palm=(x,y,k)=>at(x,y,k,
    path('M-3 0Q-7-54 0-105L4-105Q-2-45 3 0Z','shade')+
    path('M-2 0Q-6-60 1-105Q-2-45 1 0Z')+
    group('translate(1 -100)',[-1,1].map(dx=>group('scale('+dx+' 1)',
      path('M0 1Q9-37 38-26L24-20 20-22 19-17 12-14Z','side')+
      path('M0 1Q27-15 45 12L33 7 27 1 28 7 18 5 11 1 10 5Z','shade')+
      path('M0 0Q30 5 20 32L14 21 12 14 10 18Z','side')+
      line('M0 0Q18-7 41 9','paper',2))).join('')));
  const flight=(x,y,k)=>at(x,y,k,
    path('M-26-9Q-8-12 1-2Q9-12 26-8Q10-8 0 3Q-12-8-26-9Z','shade'));
  const blocks=(items,base)=>items.map(([x,w,h])=>rect(x,base-h,w,h,'mist')+rect(x+w*.74,base-h,w*.26,h,'side')).join('');
  const rail=(x,y,w,h,n)=>rect(x,y,w,2,'side')+rect(x,y+2,w,1.5,'light')+
    repeat(n+1,i=>rect(x+(w-2)*i/n,y,2,h,i%3?'side':'shade'));
  const beach=(d,c='paper')=>path(d+' V281H0Z',c);
  const rock=(x,y,k)=>at(x,y,k,
    path('M-24 0L-18-12-3-18 14-12 24 0Z','side')+
    path('M-24 0L-18-12-3-18-11-6 2 0Z')+path('M-3-18 14-12 24 0 8-2Z','shade'));
  const tower=(x,y,k)=>at(x,y,k,
    path('M-23 0L-19-96 0-158 19-96 23 0Z','paper')+
    path('M0-158 19-96 23 0H0Z','side')+line('M0-158-10-95-12 0M0-158 10-95 12 0','mist',2));
  const kite=(x,y,k,a)=>group(`translate(${x} ${y}) rotate(${a}) scale(${k})`,
    path('M0-24 21-3 0 32-21-3Z','paper')+path('M0-24 21-3 0 32Z','side')+
    path('M-21-3H19L0 4Z','shade')+line('M0-24V32','light',1.5));
  const lotus=(x,y,k)=>at(x,y,k,
    path('M-24-9Q-13-12-10-8L-11-24-5-19 0-30 5-19 13-23 10-10 23-11Q12 5 0 1Q-15 0-24-9Z','shade')+
    path('M-19-12Q-6-11 0-1Q-9 0-19-12M0-29Q9-19 0-4Q-9-20 0-29M2-2Q6-12 21-13Q14-4 2-2Z')+
    path('M-11-23Q-2-17 0-1Q-12-11-11-23M1-1Q3-19 14-24Q12-12 1-1Z','side'));
  const lotusBed=(x,y,k)=>at(x,y,k,
    path('M-41 0Q-9-16 30-6L45 0Z','side')+
    ellipse(-18,-7,26,5,'glass')+ellipse(14,-13,22,6,'paper')+
    path('M-6-13Q19-7 35-13Q28-1 18-3Z','shade'));
  const flyer=(x,y,k,angle,pose)=>group(`translate(${x} ${y}) scale(${angle<0?-k:k} ${k})`,
    group('rotate('+angle+' 0 -73)',
      path('M-1-70Q-15-76-19-93L-35-123Q-17-117-12-100L-8-103Q1-95-1-70Z','glass')+
      path('M1-69Q25-76 28-104L35-126Q26-124 17-106L18-113Q6-106 1-86Z','side')+
      path('M3-75Q19-112 32-122L19-97 21-97 9-82Z','paper')+
      path('M-29-117L-11-94-8-80-23-112Z','paper')+
      line('M-31-119L-4-78M31-120L4-72','edge',1.5))+
    path(pose===1?'M-9-78Q-14-61-27-66L-38-69-38-65-25-60Q-11-54-4-74M6-79L20-77 26-56 29-57 24-84 6-85Z':
      pose===2?'M-5-78Q-22-71-28-101L-31-100Q-28-64-2-72M5-74Q19-68 38-90L36-93Q19-76 5-85Z':
      'M-10-79Q-25-68-31-38L-27-38Q-21-60-6-71M5-85L14-89 27-112 30-111 18-81 6-76Z','shade')+
    path(pose===1?'M-8-56L-15-34-11-3-16 0H-6L-9-31 2-44Q22-45 21-18L25-19Q29-51 11-53L4-56Z':
      'M-7-55Q-12-21-17-2L-19 0H-11L-4-30 0-43Q14-36 25-12L29-14Q15-45 9-51L7-56Z','shade')+
    path('M-6-49Q-3-62-12-78L-7-85Q4-88 10-82L6-63 10-49Z','shade')+
    path('M-14-3Q-6-37-6-51Q-3-63-12-78L-7-85H3Q-4-77 2-57Q-4-47-7-29Z','side')+
    ellipse(-4,-92,6,8,'glass'));
  // The two steel birds face the water. Keep the narrow space between their
  // necks clear at hand size and suggest the openwork with a few broad ribs.
  const peacock=(x,y,k)=>at(x,y,k,
    line('M15-68l1-8M18-68l5-10M20-67l9-7','edge',1.7)+
    path('M0-60L10-66Q19-72 23-66C32-56 11-46 23-38C38-30 55-31 63-12L68 0H15C-3-22 6-36 13-46Q21-58 10-60Z','paper','stroke="#afaea7" stroke-width="1.3"')+
    path('M16-61Q27-60 19-48C7-29 11-10 23 0H16C-5-28 27-51 16-61Z','side')+
    path('M19-29Q44-31 59-8Q28-4 19-29Z','side')+
    line('M24-25Q30-10 55-9M25-25L47-14','light',2)+circle(16,-65,1.2,'lead'));
  return [
    {
      rank:'A', zh:'深圳湾公园', en:'Shenzhen Bay Park', area:'南山', district:'Nanshan',
      note:"沿灯塔纪念台地的弧形栏杆走到白塔旁，隔海能望见连绵的山脊。",
      detail:"Follow the curved railing to the white tower at Lighthouse Terrace for a view of the hills across the bay.",
      art:
        beach('M0 217L34 214 67 218 84 211 106 213 123 208 139 204 151 209 161 205 180 211 202 207 220 201 230 204 241 198 252 204 269 205 288 210 300 208','side')+
        path('M0 217L69 218 110 213 142 211 175 216 196 212 219 214 248 207 275 212 300 210V281H0Z','mist')+
        path('M0 218H300V281H0Z','paper')+
        line('M141 224h36M214 229h46M227 249h49M190 262h35M246 273h52','side',1.25)+
        trees([0,227,.72],[30,224,.49])+
        path('M41 222L48 157H72L79 222Z','shade')+
        path('M42 222L49 157H71L77 222Z','glass')+
        path('M42 222L49 157H65L67 222Z','paper')+
        rect(57,214,6,8,'shade')+
        ellipse(60,158,20,3.5,'shade')+rect(40,154,40,4,'side')+ellipse(60,154,20,2,'paper')+
        rect(48,141,24,13,'glass')+rect(54,141,12,13,'shade')+
        repeat(5,i=>rect(48+i*5.5,142,1.5,12,'light'))+
        line('M40 155V149Q60 146 80 149V155M60 134v5','edge',1.35)+
        repeat(7,i=>rect(42+i*5.8,148,1,7,'side'))+
        ellipse(60,141,15,2.5,'shade')+ellipse(60,140,15,1.6,'paper')+
        rect(0,222,130,7,'shade')+rect(0,221,130,2)+
        path('M0 228H122L187 239 122 244 0 265Z','mist')+
        path('M0 229H109L136 236 0 249Z','side')+
        repeat(7,i=>grove(i*17,235,.26+i%3*.06))+
        path('M0 256L160 236 191 241L84 266 56 281H0Z','side')+
        path('M0 249L129 234 190 236 60 256 0 274Z','paper')+
        path('M53 281C69 257 210 250 210 237Q212 230 156 226L157 229Q201 232 201 236C201 245 49 253 22 281Z','shade')+
        line('M7 268C67 239 206 243 206 227Q207 219 129 217M10 273C68 245 207 248 208 231Q209 223 129 221','edge',1.45)+
        [[19,263],[40,257],[65,251],[91,247],[117,244],[142,241],[164,238],[182,235],[196,232],[205,228],[198,224],[180,221],[158,219],[137,218]].map(([x,y])=>line('M'+x+' '+y+'v'+(y>245?16:11),'edge',1.65)).join('')+
        [0,1,2,3,4].map(i=>circle(223+i*8,235+i%2*3+i*1.4,1.7,'side')).join('')
    },
    {
      rank:'2', zh:'莲花山公园', en:'Lianhua Hill Park', area:'福田', district:'Futian',
      note:"长尾风筝从风筝广场的草坪上升起，越过棕榈树梢，背后是福田的楼群。",
      detail:"Long-tailed kites rise over the lawn at Kite Square, framed by palms and the towers of Futian.",
      art:
        blocks([[53,14,53],[82,15,60],[102,28,49],[141,13,71],[155,19,61],[179,29,88],[212,22,62],[258,42,69]],243)+
        tower(114,240,.65)+
        path('M-4 224Q42 186 64 201T104 211Q115 225 146 224T218 216Q266 191 305 182V250H-4Z','mist')+
        trees([10,253,1.28],[44,254,.86],[69,250,.65],[231,247,.45],[263,251,.74],[301,251,1.09])+
        palm(245,245,.48)+palm(270,245,.63)+palm(294,245,.54)+
        grove(117,248,.64)+grove(166,248,.58)+grove(205,248,.54)+
        beach('M0 246Q159 239 300 246')+
        path('M0 250Q104 256 300 247Q127 261 0 260Z','mist')+
        path('M32 278Q215 270 294 254L300 279Z','mist')+
        line('M153 254Q197 193 210 111M98 247Q139 212 159 149','edge',1.4)+
        line('M207 242Q245 197 264 140M202 124Q207 138 190 147T182 171M210 123Q218 139 202 157','side',2)+
        kite(163,145,.39,18)+kite(210,107,.94,16)+kite(264,140,.34,-15)
    },
    {
      rank:'3', zh:'荔枝公园', en:'Lizhi Park', area:'福田', district:'Futian',
      note:"隔湖望去，绿树遮住了白石桥的两头，只露出一道高高的圆拱。",
      detail:"Trees frame the ends of the white stone bridge, leaving a single high arch above the lake.",
      art:
        blocks([[47,31,52],[88,16,79],[133,24,57],[176,17,102],[200,27,78],[248,18,69]],239)+
        trees([12,257,1.25],[49,252,.86],[91,249,.45],[252,250,.95],[287,262,1.1])+
        palm(236,239,.72)+palm(65,249,.85)+
        grove(114,259,.56)+grove(162,259,.45)+grove(198,259,.48)+
        rect(0,259,300,22,'mist')+
        path('M0 250C70 249 69 201 150 201S230 249 300 250V281H201A51 51 0 0 0 99 281H0Z','shade')+
        path('M0 246C70 246 69 197 150 197S230 246 300 246V281H210A60 60 0 0 0 90 281H0Z')+
        path('M0 268C54 264 74 249 94 227L80 281H0ZM300 268C244 263 228 248 206 228L221 281H300Z','mist')+
        repeat(17,i=>group('translate(150 281) rotate('+(-84+10.5*i)+')',line('M0-60V-67','side',1.5)))+
        line('M87 281A63 63 0 0 1 213 281','side',1.7)+
        repeat(21,i=>rect(i*14-1+10,182+49*(1+Math.cos(i*Math.PI/10))/2,3.8,21,'side','rx="1"'))+
        line('M11 234C73 234 85 186 150 186S227 234 289 234','edge',2.5)+
        line('M11 232C73 232 85 184 150 184S227 232 289 232','light',2)+
        line('M10 250C73 250 83 202 150 202S226 250 289 250','side',2)+
        grove(21,281,.96)+grove(281,281,.85)+rock(49,281,1.2)
    },
    {
      rank:'4', zh:'洪湖公园', en:'Honghu Park', area:'罗湖', district:'Luohu',
      note:"洪湖的荷叶一直铺到廊桥脚下，两根桥柱恰好框住远处的小亭。",
      detail:"Across the lotus pond, the columns of Honghu’s covered bridge frame a small pavilion in the distance.",
      art:
        // Compress the distant apartments to leave room for the suit mark.
        blocks([[118,40,45],[160,23,71],[180,57,89],[239,12,62],[255,21,74]],194)+
        repeat(4,i=>rect(183+13*i,108,4,66,'paper'))+
        repeat(6,i=>line('M181 '+(116+9*i)+'h52','light',1.1))+
        repeat(5,i=>grove(90+35*i,211,.83+i%2*.21))+
        // Through the middle bay, a second roof is visible beyond the pond.
        rect(74,211,176,70,'mist')+
        repeat(3,i=>rect(139+i*13,197,2.5,17,'shade'))+
        path('M131 197Q145 193 153 188Q163 194 173 197Z','paper')+path('M152 188L173 197H158Z','shade')+
        line('M131 198H173M153 186v3','edge',1.6)+
        grove(197,219,.37)+grove(132,220,.31)+
        trees([290,218,1.28],[267,224,.76])+
        grove(286,241,1.3)+grove(253,233,.74)+
        // The horizontal beams and roof overhang anchor the span.
        rect(121,228,14,25,'shade')+rect(194,228,14,25,'shade')+
        path('M52 255L98 217H222L273 242V252L221 230H98L55 263Z','side')+
        line('M63 250L98 226H222L267 248M99 231H220','edge',1.6)+
        rect(99,176,124,10,'shade')+
        repeat(4,i=>group('translate('+(102+i*38)+' 0)',
          rect(0,182,6,38,'glass')+rect(0,179,7,5,'side')+
          rect(-1,217,8,4,'mist')+line('M6 184V216','edge',1.3)))+
        path('M81 168Q97 173 111 155H212Q230 173 243 165Q237 181 219 181H100Q88 179 81 168Z','shade')+
        path('M83 168Q101 172 111 159V153H212V159Q231 173 243 165Q237 177 219 178H100Q90 177 83 168Z','paper')+
        path('M212 153V159Q231 173 243 165Q237 177 219 178Z','side')+
        path('M83 168Q101 172 111 159L104 178Q88 177 83 168Z','side')+
        line('M111 154H212M212 151V159Q231 173 243 165','edge',1.45)+
        repeat(19,i=>line('M'+(113+i*5.4)+' 157l'+((i-9)*.65)+' 19','edge',1.15))+
        line('M90 176Q96 179 109 179H219Q234 178 240 172','light',1.9)+
        rail(101,210,122,9,21)+line('M101 210H223M101 216H223','lead',1.8)+
        line('M101 221H222L269 244M101 219L64 241','paper',1.7)+
        line('M221 206L272 231M223 207V219M246 218V231M267 228V241','edge',2.1)+
        trees([12,246,1.43],[51,229,1.16],[89,214,.91],[76,247,.74])+
        grove(16,250,1.46)+grove(64,244,.97)+grove(295,245,1.08)+
        // Distinct folded leaves, with a little space between the flower heads.
        repeat(10,i=>lotusBed(i*32,245+(i%3)*5,.46))+
        repeat(8,i=>lotusBed(i*43,261+(i%3)*3,.62))+
        [[49,249,.86],[133,248,.56],[235,252,.73]].map(([x,y,k])=>
          line('M'+x+' '+y+'v23','edge',1.5)+lotus(x,y,k)).join('')+
        repeat(6,i=>lotusBed(i*57,281,.94+i%2*.23))
    },
    {
      rank:'5', zh:'深圳人才公园', en:'Shenzhen Talent Park', area:'南山', district:'Nanshan',
      note:"人才公园的中心湖东南岸，孔雀亭的一对白孔雀临水开屏。",
      detail:"At Peacock Pavilion on the lake’s southeast shore, two white peacock sculptures spread their tails over the water.",
      art:
        // Far bank, then the water and the curved edge of the lawn.
        repeat(8,i=>grove(i*44,214,.84+.12*(i%4)))+
        trees([3,224,.83],[58,222,.67],[107,218,.86],[159,220,.71],[220,217,.68],[276,220,.9])+
        palm(37,227,.58)+palm(80,223,.39)+
        path('M0 220Q98 214 187 226L300 218V281H0Z','mist')+
        path('M0 224Q98 221 174 237L300 221V281H0Z','side')+
        path('M0 229Q123 227 221 257L300 267V281H0Z','paper')+
        line('M4 240h34M64 247h58M18 255h54M104 266h34M50 275h31','mist',2)+
        grove(287,249,1.15)+path('M300 239Q255 249 247 281H300Z','side')+
        // White deck with two branching piers.
        [116,175].map(x=>at(x,281,1,
          path('M-5 0V-19L-19-39H-12L-2-26 10-39H17L5-20V0Z','shade')+
          rect(-4,-37,6,37,'paper'))).join('')+
        path('M85 238H286V244L101 247Z','shade')+rect(85,235,199,5,'paper')+
        // The rear fan stands upright, the near one opens out over the lake.
        path('M191 231L178 174L187 150L198 126L209 105L215 233Z','side')+
        [[178,174],[187,150],[198,126],[209,105]].map(([x,y],i)=>
          line('M'+x+' '+y+'L'+(193+i*7)+' 234','light',3.1)+circle(x,y,2.4,'edge')).join('')+
        peacock(110,234,.89)+peacock(143,234,1.05)+
        path('M193 225Q231 195 227 103L247 117L265 135L278 155L285 178L288 201L285 225L273 248L250 265Z','shade')+
        [[227,103,231,195],[247,117,243,193],[265,135,255,193],[278,155,257,199],[285,178,257,208],[288,201,257,219],[285,225,254,227],[273,248,245,240],[250,265,233,249]].map(([x,y,a,b])=>
          line('M193 225Q'+a+' '+b+' '+x+' '+y,'paper',4)+circle(x,y,2.4,'edge')).join('')+
        rail(86,213,108,23,9)+line('M84 236H198','light',2)
    },
    {
      rank:'6', zh:'仙湖植物园', en:'Fairy Lake Botanical Garden', area:'罗湖', district:'Luohu',
      note:"站在仙湖岸边，左侧是临水的小亭，右侧的白桥从树影间露出几道小拱。",
      detail:"Across Fairy Lake, look just right of the pavilion for the low arches of a white bridge among the trees.",
      art:
        beach('M0 189Q25 166 49 174L72 168 91 175 112 171 132 179Q160 159 188 164L222 138 242 143 258 139 300 154','mist')+
        beach('M0 210L34 180 54 188 77 182Q101 199 115 198Q127 176 152 187Q178 164 198 178L224 167 241 180 265 153 300 150','side')+
        repeat(10,i=>grove(32*i,224,.72-.06*(i%4)))+
        rect(0,224,300,57,'mist')+
        rect(135,215,83,10,'paper')+
        repeat(5,i=>path('M'+(139+15*i)+' 225a5.5 6 0 0 1 11 0Z','shade'))+rail(133,211,85,6,13)+
        trees([280,228,1.13],[251,222,.78],[295,231,.84],[8,229,1.15])+
        grove(245,233,1.25)+grove(290,239,1.15)+
        rect(53,187,59,41,'glass')+
        repeat(4,i=>rect(50+i*20,189,4,39,'shade')+rect(50+i*20,189,1.6,39,'paper'))+
        path('M37 183Q69 188 82 155Q95 188 128 183L117 195H47Z','shade')+
        path('M36 180Q69 186 82 150Q95 186 129 180L117 189H47Z','paper')+
        path('M82 152Q98 186 129 180L117 189H100Z','side')+line('M82 148v6','edge',2.5)+
        rect(38,225,92,6,'side')+rect(38,224,92,3)+
        line('M142 245h51M204 238h27M89 254h35M170 267h40M23 249h53M150 251h25M96 261h31','light',2)+
        beach('M0 233Q19 239 33 253L115 281H0Z','side')+
        rock(32,262,1.34)+rock(67,271,.64)+rock(139,281,.74)+rock(100,281,1.18)+grove(4,281,1.08)
    },
    {
      rank:'7', zh:'梧桐山', en:'Wutong Mountain', area:'罗湖', district:'Luohu',
      note:"远望梧桐山，山脊上立着蓝色电视塔的那座山峰就是小梧桐。",
      detail:"Look for the blue TV tower on the ridge to pick out the summit of Little Wutong.",
      art:
        beach('M0 191L27 177Q43 158 61 158L76 154 89 161 103 159 122 174 133 171 158 192 183 199 226 188 258 204 265 203 300 180','mist')+
        path('M78 155Q56 176 53 188L0 212V190Q36 173 49 161Z')+
        path('M87 161L110 170 131 198 105 188 96 188Z','side')+
        line('M188 78V137','edge',2.2)+rect(185,96,6,31,'side')+
        path('M182 120H194L198 179H178Z','glass')+
        path('M170 136H206L201 147H175Z','shade')+rect(170,130,36,9,'glass','rx="2"')+
        rect(173,128,30,4,'side')+rect(176,122,24,5,'paper')+
        line('M172 139H204M178 148H198','light',2)+
        path('M175 178V166H201V178H211V183H141V165H155V170H162V166H175Z','side')+
        rect(143,164,13,4)+rect(165,166,9,9)+line('M149 166V151','edge',1.6)+
        beach('M0 233L48 215 60 218 98 203 106 193 121 189 142 177 153 180 177 171 199 176 206 176 231 193 239 194 252 202 284 222 300 223','side')+
        path('M0 233L50 215 60 218 95 205 124 188 140 179 164 177Q136 192 123 210L92 223 83 240 52 256H0Z')+
        path('M199 176L206 176 235 194 246 197 285 222 299 222V252L269 244 258 232 234 224 218 199Z','shade')+
        path('M171 184Q141 218 134 238L117 266H86L106 231 133 213Z','mist')+
        path('M178 183Q180 196 173 198Q175 215 160 224L126 255 153 224 163 218 166 206Z','paper')+
        path('M194 187L204 205 204 218 211 222 218 236 205 229 198 215 196 197Z','mist')+
        path('M114 216Q107 229 104 246L88 261 96 248 99 236Z','side')+
        path('M67 167L58 189 33 207 44 197 50 185Z','side')+
        beach('M0 211Q56 224 98 255Q162 255 222 234L248 230 274 232 300 224')+
        beach('M0 249Q19 241 38 252Q57 242 81 258Q122 280 164 271Q232 252 245 254Q278 238 300 240','mist')+
        grove(16,281,.68)+grove(258,281,.78)+grove(298,281,.5)
    },
    {
      rank:'8', zh:'西湾红树林公园', en:'Xiwan Mangrove Park', area:'宝安', district:'Bao’an',
      note:"木栈桥在红树林前折向海面，远处沿江高速的桥墩一直排到天际。",
      detail:"Beyond the mangrove boardwalk, the piers of the coastal expressway stretch across the water to the horizon.",
      art:
        flight(179,135,.54)+flight(214,151,.37)+
        path('M0 170L287 176V281H0Z','mist')+
        path('M0 164L290 169V172L0 171Z','side')+
        repeat(23,i=>at(i*13.2-i*i*.093,170+i*.08,1-i*.021,
          path('M0 0H8L6 3 5 15H3L2 3Z','shade')+rect(3,3,1.3,12,'paper')))+
        line('M0 164L292 169M0 186L241 182','edge',1.25)+
        path('M62 195L89 194 83 199H66Z','shade')+rect(71,191,9,4,'side')+
        line('M19 194h32M80 202h24M122 193h32M173 190h26','light',2)+
        repeat(11,i=>grove(60+26*i,229-(i%3)*4-i*1.8,.66+.13*(i%3)))+
        beach('M0 232Q40 222 119 228Q209 217 300 189','side')+
        repeat(9,i=>grove(50+30*i,249-i*3,.68+.2*(i%3)))+
        beach('M98 281L300 208','mist')+
        path('M120 281L300 207V216L150 281Z','paper')+
        path('M185 281L300 217V221L197 281Z','shade')+
        path('M0 213L71 210V215L0 220Z','shade')+
        line('M0 206L72 203M0 209L72 206','edge',1.5)+
        repeat(6,i=>rect(i*12,206-i*.5,1.5,10,'shade'))+
        repeat(5,i=>at(10+30*i,225+i*5,1,
          rect(0,0,7,32,'shade')+rect(0,0,4,32,'paper')+rect(-3,0,14,5,'mist')))+
        path('M0 215L135 233 163 252 191 255V263L161 260 132 242 0 224Z','paper')+
        path('M0 222L133 240 162 258 191 261V265L160 262 132 244 0 226Z','shade')+
        path('M0 212L135 229 162 248 191 251V257L160 254 133 235 0 218Z','side')+
        line('M0 205L136 222 164 241 191 244M0 210L135 227 163 246 191 249','lead',2)+
        repeat(10,i=>rect(i*15,205+i*1.9,2.1,14,'shade'))+
        line('M149 231v14M163 241v14M177 243v13M190 244v13','edge',2)+
        grove(5,281,1.05)+grove(56,281,.78)+rock(98,281,.96)+rock(134,281,.66)+rock(155,281,.42)
    },
    {
      rank:'9', zh:'光明虹桥公园', en:'Hongqiao Park', area:'光明', district:'Guangming',
      note:"虹桥在湖面上画出一道长弯，绕过树丛，沿着对岸的山坡向上延伸。",
      detail:"The Red Bridge curves low across the lake, then winds through the trees and up the hillside.",
      art:
        beach('M0 186L13 182 37 178 66 169 91 172 109 163 122 165 143 175 162 172 185 159 201 149 214 144 233 155 242 150 272 162 300 172','mist')+
        beach('M0 199L66 186 104 189 121 175 148 186 165 182 193 185 227 165 238 171 260 168 277 181 300 175','side')+
        path('M62 181Q258 190 123 204L60 217V211Q273 183 62 185Z','shade')+
        line('M69 180Q211 189 165 199L66 214','light',1.5)+
        repeat(14,i=>grove(i*23,223-i%4*3,.46+.1*(i%3)))+
        path('M0 222H300V281H0Z','glass','opacity=".75"')+
        path('M185 207Q221 193 252 203L255 212H181Z','paper')+
        rect(199,204,42,7,'shade')+repeat(7,i=>rect(198+i*7,204,1.2,7,'paper'))+
        repeat(5,i=>grove(36+i*33,229,.56+.17*(i%3)))+
        [[45,232],[57,236],[76,239],[98,241],[123,242],[150,243],[178,245],[204,248],[231,252]].map(([x,y])=>rect(x,y,3,16,'shade')+rect(x-2,y+14,7,3,'side')).join('')+
        path('M72 211C12 234 88 223 154 229Q228 234 291 255L285 275Q224 246 148 244C65 241 0 241 72 211Z','shade')+
        path('M72 211C17 231 90 224 154 229Q230 233 292 255L288 263Q220 242 149 238C68 234 3 238 72 211Z','paper')+
        line('M73 211C21 227 85 222 152 227Q227 231 292 252','edge',1.6)+
        line('M42 255h32M85 267h58M67 273h15M111 256h43','light',2)+
        grove(301,263,1.39)+grove(261,279,1.02)+grove(292,281,1.23)+grove(225,281,.91)+grove(188,281,.48)
    },
    {
      rank:'10', zh:'大梅沙海滨公园', en:'Dameisha Beach Park', area:'盐田', district:'Yantian',
      note:"沿大梅沙的沙滩走，山脚下几座色彩鲜艳的飞人雕塑正迎风展翅。",
      detail:"On Dameisha Beach, brightly colored sculptures spread their wings against a backdrop of hills.",
      art:
        beach('M0 178L18 190 36 188 53 196 72 191Q105 204 133 198L168 181 181 181 211 157Q230 147 254 156L267 150 300 162','mist')+
        beach('M0 197L25 204 56 200 88 211 107 204 143 222Q172 221 188 204L209 198 226 188 246 191 258 178 289 177 300 168','side')+
        blocks([[0,53,30],[55,37,42],[95,39,31],[226,37,43],[265,35,63]],250)+
        grove(18,256,.94)+grove(71,256,.64)+grove(149,256,.93)+grove(218,256,.72)+grove(285,256,1)+
        palm(21,263,.98)+palm(62,258,.74)+palm(281,258,.76)+
        beach('M0 248Q78 254 162 248T300 251')+
        flyer(13,266,.5,13,2)+flyer(51,267,.59,-9,0)+flyer(102,271,.76,12,1)+
        flyer(164,275,1.11,-4,0)+flyer(220,270,.69,6,2)+flyer(261,267,.56,-9,1)+flyer(296,265,.4,10,0)+
        line('M0 274H48M78 278H127M204 277H267','side',1.5)
    },
    {
      rank:'J', zh:'杨梅坑', en:'Yangmeikeng', area:'大鹏新区', district:'Dapeng',
      note:"鹿嘴山庄下的美人鱼洞藏在崖壁间，海浪绕过洞前的礁石，涌入洞口。",
      detail:"Below Luzui Resort, waves curl around the rocks at the mouth of Mermaid Cave.",
      art:
        beach('M0 223L19 222 36 230 56 233 78 247 108 251 131 269 161 275 213 278 300 281','mist')+
        beach('M0 254L36 257 57 269 74 270 98 281H300','side')+
        flight(41,179,.62)+flight(84,164,.83)+
        rail(178,147,94,11,16)+
        grove(241,169,.88)+grove(288,170,1.37)+
        path('M70 281L82 262 105 257 115 227 135 219 147 183 160 181 167 165 200 154 225 156 238 150 276 148 300 154V281Z','side')+
        path('M70 281L82 262 105 257 115 227 135 219 147 183 160 181 167 165 200 154 225 156 180 173 174 194 155 202 148 221 128 251 115 255 107 269Z')+
        path('M147 182L160 181 167 165 200 154 178 168 173 183 156 190 135 219Z','light')+
        path('M164 224L184 170 225 156 202 173 196 197 185 202 171 232 152 253Z','mist')+
        path('M214 192L229 158 277 149 261 155 243 175 246 191 222 202Z','paper')+
        path('M300 179L269 202 260 220 277 228 263 248 267 281H300Z','shade')+
        path('M300 154L282 163 256 190 267 192 300 176Z','mist')+
        path('M300 237L272 256 276 266 257 281H300Z','mist')+
        path('M127 281L144 248 163 241 183 212 206 201 226 205 247 225 259 229 272 281Z','shade')+
        path('M145 281L166 248 185 235 196 219 215 216 243 234 261 281Z','edge')+
        path('M152 281L178 248 193 245 200 231 216 224 233 234 245 265 238 281Z','lead')+
        path('M214 281L224 259 225 252 228 245 233 258 244 281Z','side')+
        path('M141 272L154 245 173 233 180 211 211 202 236 210 213 211 194 222 179 243Z','paper')+
        path('M174 281L184 256 192 254 196 237 208 229 196 249 196 261 189 272 190 281Z','shade')+
        line('M118 232L138 225 154 210M249 187L260 166 289 150M245 233L249 222 269 197M287 208L275 216 284 227 300 213M211 177L197 201 187 203','edge',1.7)+
        rock(51,281,.44)+rock(91,281,1.01)+rock(120,281,1.6)+rock(153,281,.76)+rock(272,281,.84)+rock(296,281,1.11)
    },
    {
      rank:'Q', zh:'西涌沙滩', en:'Xichong Beach', area:'大鹏新区', district:'Dapeng',
      note:"从西涌沙滩望出去，岸边的礁石伸进浅浪里，海上小岛高出远处的山影。",
      detail:"Beyond the rocks at the water’s edge, a small island rises against the distant hills off Xichong Beach.",
      art:
        path('M0 219L24 217 44 219H147L158 215 167 217 188 215 220 217 246 215 260 219H300V281H0Z','mist')+
        path('M49 219L58 213 72 208 76 209 86 205 98 203 108 207 114 206 120 202 131 200 141 205 147 210 156 219Z','side')+
        path('M51 219L82 211 95 213 115 209 130 204 112 216 101 219Z','mist')+
        path('M162 220L171 214 179 201 189 191 204 186 213 187 227 191 239 199 247 212 249 219 261 221Z','shade')+
        path('M161 220Q184 196 189 194L203 188 191 206 183 208 177 216Z','side')+
        path('M192 211L208 194 200 212 223 204 238 217 243 221H177Z','side')+
        path('M221 190L237 199 245 213 229 202Z','mist')+
        path('M0 221H300V281H0Z','glass','opacity=".34"')+
        path('M123 219L168 219 169 222 110 221Z','edge')+
        path('M268 214H284L281 217H271Z','shade')+rect(273,211,6,3,'side')+
        line('M179 223h76M193 226h34M84 223h52M27 241h65M100 239h40M0 255h53M146 248h48M164 253h37M23 271h42M101 265h48M170 276h25','light',2)+
        path('M0 279Q34 273 74 277T145 277Q192 271 241 277L300 278V281H0Z','paper')+
        path('M230 250L246 248 253 254 272 247 283 250 300 249V281H279L264 265 244 260Z','shade')+
        path('M231 250L248 248 252 253 240 255ZM250 255L273 248 282 251 266 258Z','paper')+
        path('M264 264L280 259 288 253 300 252V278L286 269Z','side')+
        line('M235 263L248 264 262 271M205 280h55','light',2.2)+
        path('M93 177Q112 175 118 166Q127 151 140 153Q157 127 180 145Q191 144 198 154Q210 155 212 166Q223 165 233 177Z','mist')+
        path('M94 176Q116 173 122 162Q151 170 160 159Q179 167 186 161Q208 163 210 172L231 177Z','side','opacity=".48"')+
        flight(67,177,.38)+flight(87,162,.51)
    },
    {
      rank:'K', zh:'七娘山', en:'Qiniang Mountain', area:'大鹏新区', district:'Dapeng',
      note:"七娘山脚下，地质公园博物馆的小窗像晶体一样嵌在倾斜的石墙上。",
      detail:"At the foot of Qiniang Mountain, small angular windows dot the sloping stone facade of the Geopark Museum.",
      art:
        beach('M0 193Q15 177 31 168L51 163 66 169 80 167Q97 168 107 163L128 154 145 153 177 131 190 135 209 149 219 148 242 166 258 172 271 186 300 190','mist')+
        path('M177 131L190 135 209 149 219 148 242 166 258 172 271 186 300 190V235L241 222 191 161 182 157Z','side')+
        path('M0 221L25 196 42 193 68 177 81 182 105 178 124 160 145 153 129 161 116 182 71 212 33 229 0 247Z','side')+
        path('M177 131L168 157 152 166 131 188 92 215 136 191 162 167 175 161Z','paper')+
        beach('M0 242L22 221 49 214 68 204 92 210 115 197 129 198 151 189 165 170 185 162 194 177 217 182 248 206 300 211','side')+
        path('M186 162L194 177 217 182 248 206 300 211V243L193 219 176 201 160 201Z','shade')+
        beach('M0 238L22 227 33 225 63 235 79 230 91 222 112 230 134 223 167 229 183 220 194 227 243 211 263 212 300 197','mist')+
        rect(0,222,300,59,'glass')+
        repeat(24,i=>line('M'+(12*i)+' 225l-5 37','paper',2))+
        path('M14 220L223 151 300 169V236L211 253Z','side')+
        path('M14 220L223 195L300 214 279 236 208 251Z','shade')+
        path('M14 220L21 203 223 151 225 195Z')+
        path('M223 151L300 169V214L225 195Z','mist')+
        repeat(6,i=>line('M'+(20-i)+' '+(204+i*2.8)+'L224 '+(153+i*7.3)+'L300 '+(171+i*7.3),'side',1))+
        line('M14 220L225 195 300 214','paper',1.5)+
        [[80,222,4],[110,221,7],[135,223,3],[149,223,6],[173,231,4],[187,215,6],[213,216,5],[199,232,8],[231,226,5]].map(([x,y,r])=>at(x,y,r/10,
          path('M-8 4L-5-10 9-2 7 8Z','lead')+path('M-6 4L-5-6 4-1 6 6Z','side'))).join('')+
        rect(0,253,300,28,'mist')+
        repeat(7,i=>line('M0 '+(254+i*4.3)+'L103 '+(254+i*3)+'L300 '+(254+i*4.3),'shade',2.1))+
        path('M230 281L260 215 300 210V281Z','side')+
        path('M246 281L273 220 283 219 260 281Z','mist')+
        palm(38,255,.25)+palm(65,255,.29)+grove(0,256,.53)+grove(91,255,.25)
    }
  ];
};
