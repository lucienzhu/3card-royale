'use strict';

// Ground-level studies, all finishing at the same bank (y=281). The scenes
// are original elevations; the links document the landmarks, not SVG assets.
// diamond-A https://commons.wikimedia.org/wiki/File:SHENZHEN_BAY_(DEEP_BAY)_(109).jpg
//   https://www.szns.gov.cn/mlns/stns/kh/bhgy/content/post_12595646.html
// diamond-3 https://commons.wikimedia.org/wiki/File:Lawn_of_Lianhuashan_Park5.jpg
// diamond-10 https://id.trip.com/moments/detail/shenzhen-26-142592164
//   https://www.chinadiscovery.com/shenzhen-tours/shenzhen-attractions.html
// diamond-4 https://commons.wikimedia.org/wiki/File:Lotus_pond_of_Honghu_Park26.jpg
// diamond-2 https://commons.wikimedia.org/wiki/File:Shenzhen_Talents_Park_14.jpg
//   https://www.dutenews.com/n/article/8467902
// diamond-5 https://commons.wikimedia.org/wiki/File:Lake_Xian_in_Shenzhen.jpg
// diamond-J https://sz.people.com.cn/GB/203418/414537/index.html
//   https://www.mepai.me/tags/ODk1NDY%3D
// diamond-9 https://commons.wikimedia.org/wiki/File:宝安西湾红树林公园_4.jpg
//   https://cgj.sz.gov.cn/xsmh/gysz/csgy/content/post_10774777.html
// diamond-8 https://commons.wikimedia.org/wiki/File:Hongqiao_Park,_Guangming_District,_Shenzhen_-_20251213_-_5.jpg
// diamond-6 https://www.eyeshenzhen.com/content/2020-08/03/content_18721732.htm
//   https://www.synotrip.com/china-guangdong-province-shenzhen/yukiheart/dameisha-seaside-park
//    https://www.klook.com/id/activity/161307-enjoy-a-two-day-tour-of-shenzhen/
// diamond-Q https://www.sohu.com/a/479750372_121124403
//   https://www.klook.com/activity/86654-yangmeikeng-luzuishanzhuang-hotel-shenzhen/
// diamond-7 https://commons.wikimedia.org/wiki/File:Sunset_on_Xichong.JPG
//   https://www.dpxq.gov.cn/ztzl/pyxsj/wzdp/zjd/content/post_11584514.html
// diamond-K https://commons.wikimedia.org/wiki/File:深圳大鹏半岛国家地质公园博物馆_1.jpg
module.exports=({flowers,path,rect,line,circle,ellipse,group,repeat})=>{
  const at=(x,y,k,art)=>group(`translate(${x} ${y}) scale(${k})`,art);
  const grove=(x,y,k,bed='')=>at(x,y,k,
    path('M-34 0V-13Q-34-22-24-23Q-19-36-4-31Q4-46 19-38Q27-35 26-26Q39-26 41-15L45-15V0Z','mist')+
    bed+path('M-34 0V-9Q-29-17-22-15Q-20-25-11-22Q-4-32 5-24Q15-26 17-18Q35-22 38 0Z','side')+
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
  // Seen from behind the fan. A few negative spaces stand in for the metal lace.
  const peacock=(x,y,k)=>at(x,y,k,
    line('M-8 2L-18-5M-8 1L-14-10M-6 0L-8-12','lead',1.45)+
    [[-19,-6],[-15,-11],[-8,-13]].map(([u,v])=>ellipse(u,v,1.9,2.7,'edge')).join('')+
    path('M16 5L7 3Q-2-7-10 3C-17 14-2 28-3 41C-4 58-30 58-51 79Q-72 98-82 119L-39 116C2 110 24 81 13 49C9 35-6 20 4 12L16 7Z','light','stroke="#a09f99" stroke-width="1.45"')+
    path('M-9 6C-14 19 4 30 1 45C14 36-8 20-3 8ZM4 47Q15 58 10 73L-5 60ZM-4 65Q-37 71-64 108L-46 100ZM-4 72L-38 103Q-1 95 7 78Z','side')+
    line('M-43 91L-15 86M-28 74L-24 95M-56 101L2 74','light',2.4)+
    circle(1,4.5,1.65,'lead')+line('M9 6h6','shade',1.25));
  const shorebird=(x,y,k,tilt)=>group(`translate(${x} ${y}) rotate(${tilt}) scale(${k})`,
    path('M-22-9Q-10-10-2-1Q9-17 24-15Q13-12 4 1L9 3L1 4Q-5 3-8-2Z','lead')+
    path('M-9 1L-3-1L1 0L-4 3Z','shade'));
  return [
    {
      face:'diamond-A', zh:'深圳湾公园', en:'Shenzhen Bay Park', area:'南山', district:'Nanshan',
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
        repeat(7,i=>grove(i*17,235,.26+i%3*.06,
          i===4?flowers('bayEast'):i===5?flowers('bayWest'):''))+
        path('M0 256L160 236 191 241L84 266 56 281H0Z','side')+
        path('M0 249L129 234 190 236 60 256 0 274Z','paper')+
        path('M53 281C69 257 210 250 210 237Q212 230 156 226L157 229Q201 232 201 236C201 245 49 253 22 281Z','shade')+
        line('M7 268C67 239 206 243 206 227Q207 219 129 217M10 273C68 245 207 248 208 231Q209 223 129 221','edge',1.45)+
        [[19,263],[40,257],[65,251],[91,247],[117,244],[142,241],[164,238],[182,235],[196,232],[205,228],[198,224],[180,221],[158,219],[137,218]].map(([x,y])=>line('M'+x+' '+y+'v'+(y>245?16:11),'edge',1.65)).join('')+
        [0,1,2,3,4].map(i=>circle(223+i*8,235+i%2*3+i*1.4,1.7,'side')).join('')
    },
    {
      face:'diamond-3', zh:'莲花山公园', en:'Lianhua Hill Park', area:'福田', district:'Futian',
      note:"风筝广场的草坪边，一只长尾风筝刚越过棕榈树梢，另两只还在低处飞。",
      detail:"At Kite Square, a long-tailed kite clears the palms while two others skim the lawn.",
      art:
        // Two kites just above the palm grove and one higher over the lawn.
        repeat(9,i=>grove(38*i,210,.69+i%3*.12))+
        trees([3,223,.72],[66,222,.67],[123,217,.67],[189,217,.66],[262,221,.63],[303,226,.84])+
        flowers('lotusHill')+
        path('M0 215Q144 201 300 213V281H0Z','mist')+
        path('M0 242Q92 231 171 239L300 222V281H0Z','paper')+
        path('M0 250L101 242 0 256ZM29 278Q155 270 300 258V279Z','mist')+
        [[9,.77],[48,.58],[86,.55],[123,.65],[163,.54],[201,.72],[246,.49],[292,.62]]
          .map(([x,k],i)=>palm(x,229+5*(i%3),k)).join('')+
        line('M78 159Q97 187 144 233M184 94Q183 177 163 248M250 144Q239 186 216 244','edge',1.45)+
        line('M178 103Q185 120 167 133T157 144M187 107Q189 125 177 141','side',2.4)+
        kite(184,84,.74,16)+
        at(78,152,1,
          path('M-35 4L-1-20 33-2 1 7Z','shade')+path('M-35 4L-1-20 1 7Z','paper')+
          line('M-1-20L-24 2M-1-20L14 2M-24 4l-4 10M-15 4l-3 8M-8 7Q-9 22-22 18T-41 29M2 6l-2 10M16 2l-2 8','edge',2.5))+
        at(250,137,.92,
          path('M-24-14L-6-14 18 9 2 5Z','shade')+path('M-24-14L0-2-12 0Z','paper')+
          line('M11 4Q29 17 42 2M18 10Q30 17 35 13','edge',2.7))
    },
    {
      face:'diamond-10', zh:'荔枝公园', en:'Lizhi Park', area:'福田', district:'Futian',
      note:"隔湖望去，绿树遮住了白石桥的两头，只露出一道高高的圆拱。",
      detail:"Trees frame the ends of the white stone bridge, leaving a single high arch above the lake.",
      art:
        blocks([[0,24,74],[36,21,62],[59,33,51],[116,32,87],[147,22,72],[285,15,66]],226)+
        repeat(3,i=>at(178+i*33,133+i*2,1,
          rect(0,4,31,92,'mist')+rect(11,0,11,8,'side')+
          rect(24,5,7,83,'side')+repeat(7,j=>line('M1 '+(11+j*7)+'h27','light',1.6))))+
        rect(0,218,300,63,'mist')+
        repeat(10,i=>grove(31*i,230,.84+.17*(i%3)))+
        trees([6,261,1.14],[44,255,.87],[97,258,.72],[173,262,.78],[259,251,.9],[291,247,.94])+
        flowers('parkLizhi')+
        [40,58,192,215,233,252,268].map((x,i)=>palm(x,264,.73+.08*(i%3))).join('')+
        rail(167,262,133,15,19)+rect(164,276,136,5,'side')+
        rect(89,243,88,38,'mist')+grove(131,276,.87)+rect(97,275,75,6,'side')+
        // Bring the arch a little closer than in the long view across the lake.
        at(34,90,.68,
          path('M0 250C70 249 69 201 150 201S230 249 300 250V281H201A51 51 0 0 0 99 281H0Z','shade')+
          path('M0 246C70 246 69 197 150 197S230 246 300 246V281H210A60 60 0 0 0 90 281H0Z')+
          path('M0 268C54 264 74 249 94 227L80 281H0ZM300 268C244 263 228 248 206 228L221 281H300Z','mist')+
          repeat(17,i=>group('translate(150 281) rotate('+(-84+10.5*i)+')',line('M0-60V-67','side',1.5)))+
          line('M87 281A63 63 0 0 1 213 281','side',1.7)+
          repeat(21,i=>rect(i*14-1+10,182+49*(1+Math.cos(i*Math.PI/10))/2,3.8,21,'side','rx="1"'))+
          line('M11 234C73 234 85 186 150 186S227 234 289 234','edge',2.5)+
          line('M11 232C73 232 85 184 150 184S227 232 289 232','light',2)+
          line('M10 250C73 250 83 202 150 202S226 250 289 250','side',2))+
        trees([49,276,.88],[205,273,.85],[186,276,.62])+
        grove(18,281,1.18)+grove(75,281,.65)+grove(192,281,.78)+grove(283,281,.74)+rock(63,281,1.05)
    },
    {
      face:'diamond-4', zh:'洪湖公园', en:'Honghu Park', area:'罗湖', district:'Luohu',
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
        grove(16,250,1.46)+grove(64,244,.97)+grove(295,245,1.08,flowers('parkHonghu'))+
        // Distinct folded leaves, with a little space between the flower heads.
        repeat(10,i=>lotusBed(i*32,245+(i%3)*5,.46))+
        repeat(8,i=>lotusBed(i*43,261+(i%3)*3,.62))+
        [[49,249,.86],[133,248,.56],[235,252,.73]].map(([x,y,k])=>
          line('M'+x+' '+y+'v23','edge',1.5)+lotus(x,y,k)).join('')+
        repeat(6,i=>lotusBed(i*57,281,.94+i%2*.23))
    },
    {
      face:'diamond-2', zh:'深圳人才公园', en:'Shenzhen Talent Park', area:'南山', district:'Nanshan',
      note:"冬日站在孔雀亭，越过一对白孔雀的剪影，能看见候鸟掠过湖面。",
      detail:"Look past the two white peacocks at Peacock Pavilion to watch migratory birds skim the lake in winter.",
      art:
        // The opposite bank stays below the sightline from the viewing deck.
        [[54,133,19],[87,154,14],[106,162,18],[172,158,21],[196,144,15],[215,166,16],[274,157,22]].map(([x,y,w])=>
          rect(x,y,w,197-y,'mist')+rect(x+w*.75,y,w*.25,197-y,'#deddd8')+
          rect(x+1,y-2,w*.58,2,'mist')+repeat(3,i=>rect(x+2,y+i*4+4,w*.74,1,'light'))).join('')+
        repeat(10,i=>grove(i*34,199,.48+.1*(i%3)))+
        rect(0,198,300,83,'mist')+path('M0 197H229Q279 197 238 207L138 229H0Z','side')+
        path('M157 201Q311 197 210 215L218 211Q281 199 157 203Z','shade')+
        line('M229 211v6M239 209v6M247 206v7M265 213h22M253 232h27M228 256h33M270 266h34','side',1.5)+
        trees([35,224,.83],[68,210,.66],[94,207,.47])+
        flowers('parkPeacock')+
        // A pair in flight, in the clear sky above the binoculars.
        shorebird(244,119,.89,-7)+shorebird(273,100,.58,10)+
        // Figure with binoculars, standing just behind the rail.
        group('translate(204 194) scale(1.15)',
          path('M-5 43L-4 20L-6 12Q-6 4-2 3L2 3Q5 5 5 11L4 23L8 43H4L-1 25L-2 43Z','flank')+
          circle(0,-1.8,4.7,'lead')+
          line('M-3 9L6 12L10-6M3 5L11 7L11-5','lead',3.2,'stroke-linejoin="round"')+
          path('M3-5L13-12L16-6L5-2Z','lead'))+
        [[95,1],[184,.85]].map(([x,k])=>at(x,281,k,
          path('M-5 0V-13L-24-33H-17L0-18 20-33H26L5-13V0Z','shade')+rect(-4,-31,6,31,'paper'))).join('')+
        path('M0 242L184 236L226 245L50 253H0Z','side')+
        path('M0 251L227 244V250L0 258Z','shade')+
        line('M0 252L229 245','light',3)+
        line('M0 222L183 217L223 224V245M184 217V236M0 230L183 225L223 232M0 238L183 233L223 240','edge',1.55)+
        repeat(6,i=>line('M'+(10+31*i)+' '+(222-i)+'v25','edge',1.5))+
        // The ribs of the tails enter from the far left.
        path('M0 135C13 204 34 230 86 281H0Z','shade')+
        repeat(6,i=>line('M'+(10-i*6)+' '+(134+i*11)+'Q'+(16-i*8)+' 228 '+(85-i*12)+' 281','paper',3.1))+
        peacock(113,153,.8)+peacock(163,125,1.06)+
        path('M58 254L130 249L125 281H84Z','side')+
        repeat(7,i=>line('M'+(59+i*12)+' '+(254-i*.8)+'L'+(85+7*i)+' 281','paper',2.6))+
        line('M58 253L135 249','light',3)
    },
    {
      face:'diamond-5', zh:'仙湖植物园', en:'Fairy Lake Botanical Garden', area:'罗湖', district:'Luohu',
      note:"站在仙湖岸边，左侧是临水的小亭，右侧的白桥从树影间露出几道小拱。",
      detail:"Across Fairy Lake, look just right of the pavilion for the low arches of a white bridge among the trees.",
      art:
        beach('M0 172L24 165 43 170 58 162 77 164Q97 144 124 151L164 160Q195 130 215 139L253 136Q279 138 300 162','mist')+
        beach('M0 187L34 177 69 189 91 178Q108 158 134 169L172 174Q195 150 219 158L256 149 300 180','side')+
        repeat(11,i=>grove(31*i,216,.7+.12*(i%4)))+
        rect(0,216,300,65,'mist')+
        rect(131,206,70,11,'paper')+
        repeat(5,i=>path('M'+(133+13*i)+' 217a6 7 0 0 1 12 0Z','shade'))+rail(130,203,73,5,11)+
        trees([226,222,.93],[253,221,1.02],[282,218,.83],[299,221,1.3],[2,228,1.12],[35,226,.89])+
        grove(248,222,1.16)+grove(291,224,1.18)+
        at(32,74,.66,
          rect(53,187,59,41,'glass')+
          repeat(4,i=>rect(50+i*20,189,4,39,'shade')+rect(50+i*20,189,1.6,39,'paper'))+
          path('M37 183Q69 188 82 155Q95 188 128 183L117 195H47Z','shade')+
          path('M36 180Q69 186 82 150Q95 186 129 180L117 189H47Z','paper')+
          path('M82 152Q98 186 129 180L117 189H100Z','side')+line('M82 148v6M36 180Q69 186 82 150Q95 186 129 180','edge',2.3)+
          rect(38,225,92,6,'side')+rect(38,224,92,3))+
        line('M142 236h51M204 238h27M89 254h35M157 267h31M23 239h53M150 251h25M96 261h31','light',2)+
        path('M0 233Q19 239 33 253L115 281H0ZM300 231Q266 244 210 281H300Z','side')+
        repeat(14,i=>circle(147+i*9,266-i*i*.17,1.8,'edge'))+
        flowers('parkFairyLake')+
        rock(32,262,1.34)+rock(67,271,.64)+rock(99,281,.84)+grove(4,281,1.08)+
        rock(280,259,.72)+rock(255,270,.84)+rock(228,281,1.18)
    },
    {
      face:'diamond-J', zh:'梧桐山', en:'Wutong Mountain', area:'罗湖', district:'Luohu',
      note:"远望梧桐山，山脊上立着蓝色电视塔的那座山峰就是小梧桐。",
      detail:"Look for the blue TV tower on the ridge to pick out the summit of Little Wutong.",
      art:
        // A long stepped aerial, a flared gallery and a short foot above the ridge.
        line('M163 56V119','edge',1.9)+
        path('M161 91H165L167 133H159Z','glass')+
        path('M159 130H167L173 148H153Z','glass')+
        repeat(5,i=>rect(158-i*1.3,129+i*4.3,10+i*2.6,1.6,'shade'))+
        rect(156,182,14,13,'glass')+
        path('M147 154L150 148H176L179 154L173 186H153Z','shade')+
        path('M147 154L150 148H159L160 186H153Z','glass')+
        path('M169 149H175L179 154L173 185H166Z','side')+
        repeat(5,i=>line('M'+(151+6*i)+' 153L'+(155+4*i)+' 185','paper',1.12))+
        repeat(4,i=>line('M'+(148+i*1.5)+' '+(154+i*8)+'h'+(30-3*i),'edge',1.45))+
        line('M152 184H174M153 188H173','shade',2)+
        line('M251 224V206M248 220L251 210 254 224','edge',1.4)+
        beach('M0 251L24 243 49 239 63 231 84 225 117 211 132 207 146 198 161 193 170 194 199 207 216 219 230 217 246 222 254 222 277 237 300 245','side')+
        path('M0 251L24 243 49 239 63 231 84 225 117 211 132 207 146 198 161 193L148 213 130 219 101 238 87 243 53 267H0Z')+
        path('M170 194L199 207 216 219 230 217 246 222 254 222 277 237 300 245V261L263 254 233 237 208 239 195 222Z','shade')+
        path('M165 200L160 218 148 229 137 252 119 259 100 281H65L95 251 134 230 146 218Z','mist')+
        path('M181 214L200 235 213 251 231 263 205 257 189 236Z','mist')+
        beach('M0 258Q51 250 96 270Q142 272 194 258L220 255 253 258 300 249','mist')+
        flowers('parkWutong')+
        grove(16,281,.68)+grove(258,281,.62)+grove(298,281,.5)
    },
    {
      face:'diamond-9', zh:'西湾红树林公园', en:'Xiwan Mangrove Park', area:'宝安', district:'Bao’an',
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
        flowers('parkBoardwalk')+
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
      face:'diamond-8', zh:'光明虹桥公园', en:'Hongqiao Park', area:'光明', district:'Guangming',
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
        grove(301,263,1.39)+grove(261,279,1.02)+grove(292,281,1.23)+
        grove(225,281,.91,flowers('bridgeNear'))+grove(188,281,.48,flowers('bridgeFar'))
    },
    {
      face:'diamond-6', zh:'大梅沙海滨公园', en:'Dameisha Beach Park', area:'盐田', district:'Yantian',
      note:"沿大梅沙的沙滩走，山脚下几座色彩鲜艳的飞人雕塑正迎风展翅。",
      detail:"On Dameisha Beach, brightly colored sculptures spread their wings against a backdrop of hills.",
      art:
        beach('M0 232L22 230 39 218 76 205 110 207 130 202 150 193 174 190 193 183 213 184 238 171 253 154 276 143 300 142','mist')+
        beach('M0 246L28 242 50 230 92 219 157 214Q211 198 241 185L261 173 288 167 300 169','side')+
        blocks([[136,19,22],[156,18,27],[196,26,21],[233,21,17],[280,21,26]],248)+
        grove(104,252,.57)+grove(151,252,.66)+grove(209,252,.47)+grove(243,250,.72)+grove(284,249,.84)+
        path('M0 244L86 249V275H0Z','glass')+
        flowers('parkDameisha')+
        beach('M0 267Q64 252 128 252T300 246')+
        // From the west, three poses are visible against the headland.
        // The left figure leans back between two long feathered wings.
        at(88,259,.87,
          path('M-7-66C-24-68-27-92-19-111L-17-91-19-94-13-80-18-83-4-71Z','shade')+
          path('M3-68C18-66 24-76 28-98L19-90 20-85 16-88 8-76 4-75Z','side')+
          path('M-5-71L6-74 5-48 13-21 12-8 18-1H10L7-19 0-35-5-22 7-2 1 0-13-23-10-45Z','shade')+
          ellipse(6,-78,4.8,6,'shade')+line('M-20-99Q-19-80-7-69M8-70Q19-75 23-88','paper',1.5))+
        // The middle figure crosses its legs and raises both wings.
        at(143,265,1,
          path('M-5-92L-12-90-17-94-14-97-20-95-23-99-19-103-24-101-28-106-24-109Q-33-112-33-121Q-20-119-14-105L-4-102Z','shade')+
          path('M5-99L13-103 18-113Q27-119 31-111L24-110 28-105 24-100 19-102 23-97 18-92 12-95 11-90 5-91Z','side')+
          ellipse(0,-106,5.2,7.1,'shade')+
          path('M-8-98L-3-102 9-98Q4-87 9-74Q14-55-1-35L-16-5-14 0H-23L-22-7-4-43-7-59-7-70Z','shade')+
          path('M-7-71Q-6-84-9-98L-2-100-2-72-4-45-8-2H-16L-11-9-11-40Z','glass')+
          line('M-21-5Q-4-43 3-65M-27-116L-11-97M24-112L14-97','paper',1.7))+
        // The third figure is in profile, reaching out over the sand.
        at(201,257,.88,
          path('M-25-2L-5-35Q-6-53 3-70L14-85 35-90 17-81 10-68Q-2-46 0-36L-15-3Z','shade')+
          path('M-23-2L-6-35Q-4-65 10-76L15-72 8-60 8-43Q4-32-16-9L-15 0Z','lead')+
          ellipse(16,-70,6,4.5,'shade'))+
        line('M10 273H45M72 264H107M113 271H161M172 262H209M238 272H289','side',1.5)
    },
    {
      face:'diamond-Q', zh:'杨梅坑', en:'Yangmeikeng', area:'大鹏新区', district:'Dapeng',
      note:"鹿嘴山庄下的美人鱼洞藏在崖壁间，海浪绕过洞前的礁石，涌入洞口。",
      detail:"Below Luzui Resort, waves curl around the rocks at the mouth of Mermaid Cave.",
      art:
        // Overlook at Luzui. The seaward spur crosses the left of the inlet.
        flight(41,152,.43)+flight(76,138,.56)+
        path('M0 177L120 150 300 160V281H0Z','mist')+
        path('M0 198L61 174 128 182 105 214 71 228 32 222 0 243Z','paper')+
        path('M0 233L85 199 217 185 268 195 279 260 230 281 164 275 104 259 51 262 0 256Z','glass','opacity=".55"')+
        path('M0 201L16 181 39 175 54 166 72 163 82 148 104 145 112 137 139 132 159 100 177 105 189 98 212 110 240 101 256 93 300 78V281H246L256 207 203 199 159 214 124 207 101 210 87 196 54 201 39 208Z','side')+
        path('M0 201L16 181 39 175 54 166 72 163 82 148 104 145 112 137 139 132 159 100 177 105 133 139 123 157 96 161 63 177 47 179Z','paper')+
        path('M38 206L65 179 103 165 84 181 61 188 54 197Z','shade')+
        path('M77 197L95 172 114 165 132 150 156 153 145 168 121 172 111 187 97 186 101 209Z','mist')+
        path('M159 100L177 105 189 98 212 110 199 127 160 138 142 162 129 148 150 129Z','glass')+
        path('M114 198L151 176 161 151 189 135 207 139 188 149 188 171 164 189 152 207Z','shade')+
        // The two unequal sides of the arch meet above a shaded pool.
        path('M145 213L163 199 178 179 182 151L194 139Q211 121 225 135L230 144L238 167 244 181 266 191 261 224 233 212 208 209 186 216Z','shade')+
        path('M164 212L181 187 189 163L197 152Q205 134 217 139L224 149 231 162L237 182 259 195 251 211 221 203 210 202Z','lead')+
        path('M225 166L235 178 234 186 248 197 242 209 221 202 192 211 216 195Z','edge')+
        path('M183 140L212 110 240 101 256 93 300 78 300 108 275 117 251 138 242 153 225 135 217 117Z','paper')+
        path('M231 158L250 144 257 132 300 113V184L277 209 264 204 270 179 249 179Z','shade')+
        path('M244 164L266 149 284 124 300 117V142L277 171 252 174Z','mist')+
        path('M254 190L300 155V281H211L233 266 255 254 251 232 261 208Z','side')+
        path('M270 196L300 172V200L283 227 287 233 258 261 266 227Z','paper')+
        flowers('parkLookout')+
        path('M243 281L266 252 274 252 300 223V281Z','shade')+
        path('M0 269L23 265 40 270 65 266 83 271 101 270 144 281H0Z','side')+
        line('M4 210Q32 222 57 207Q75 200 102 217Q122 211 160 222Q193 212 209 215M37 221Q73 196 102 223M112 222Q143 235 171 226M155 263Q192 276 218 267M13 252Q73 233 77 243T111 248Q116 257 138 262M151 233Q178 224 191 228M238 253Q248 241 240 231','light',2.1)+
        path('M9 251L28 231 52 226 72 214 82 224 69 233 53 246 21 253Z','shade')+
        path('M13 248L28 231 52 226 72 214 46 235Z','paper')+rock(91,227,.66)
    },
    {
      face:'diamond-7', zh:'西涌沙滩', en:'Xichong Beach', area:'大鹏新区', district:'Dapeng',
      foreground:flowers('parkXichong'),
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
      face:'diamond-K', zh:'七娘山', en:'Qiniang Mountain', area:'大鹏新区', district:'Dapeng',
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
        flowers('parkGeopark')+
        palm(38,255,.25)+palm(65,255,.29)+grove(0,256,.53)+grove(91,255,.25)
    }
  ];
};
