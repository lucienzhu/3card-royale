'use strict';

// Ground-level studies, all finishing at the same bank (y=281). The scenes
// are original elevations; the links document the landmarks, not SVG assets.
// A https://www.hkcd.com.hk/content_app/2023-08/06/content_8593482.html
//   https://k.sina.cn/article_7022392893_p1a291363d00100nctu.html
//   https://www.eyeshenzhen.com/content/2023-12/01/content_30626594.htm
// 2 https://www.sz.gov.cn/en_szgov/news/infocus/park/mtbd/content/post_11323823.html
// 3 https://id.trip.com/moments/detail/shenzhen-26-142592164
//   https://www.chinadiscovery.com/shenzhen-tours/shenzhen-attractions.html
// 4 https://cgj.sz.gov.cn/zwgk/ztzl/ztzl1/mlsz/index_5.html
//   https://cgj.sz.gov.cn/ydmh/mtxc/content/post_10651865.html
// 5 https://www.travelofchina.com/shenzhen-talent-park/
//   https://j.people.com.cn/n3/2020/0416/c94638-9680492-3.html
//   https://swj.sz.gov.cn/ztzl/swhjs/bdfc/content/post_11740850.html
// 6 https://www.szbg.ac.cn/cn/yqds/zlyhjd/content/post_974098.html
// 7 https://sz.people.com.cn/GB/203418/414537/index.html
//   https://www.mepai.me/tags/ODk1NDY%3D
// 8 https://www.eyeshenzhen.com/content/2023-02/08/content_30066184.htm
//   https://www.eyeshenzhen.com/content/2018-11/19/content_21224167.htm
// 9 https://arquitecturaviva.com/works/parque-forestal-de-guangming-shenzhen
//   https://landandcc.com/obj-guangming
// 10 https://www.eyeshenzhen.com/content/2020-08/03/content_18721732.htm
//   https://www.synotrip.com/china-guangdong-province-shenzhen/yukiheart/dameisha-seaside-park
//    https://www.klook.com/id/activity/161307-enjoy-a-two-day-tour-of-shenzhen/
// J https://www.sohu.com/a/479750372_121124403
//   https://www.klook.com/activity/86654-yangmeikeng-luzuishanzhuang-hotel-shenzhen/
// Q https://www.3sema.com/team-building/tuanjian/633.html
//   https://www.klook.com/zh-HK/activity/188590-1-day-coastal-tour-at-xiyong-beach-shenzhen/
//   https://sz.oeeee.com/html/202305/02/1366029.html
// K https://cgj.sz.gov.cn/xsmh/gysz/twf/dgwy/content/post_10841223.html
//   https://www.dpxq.gov.cn/zjdp/xqmxp/dpfg/content/post_3299418.html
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
  return [
    {
      rank:'A', zh:'深圳湾公园', en:'Shenzhen Bay Park', area:'南山', district:'Nanshan',
      note:"白鹭坡书吧的长檐下，落地窗面向海湾。草坡上站着两只白鹭。",
      detail:"At Bailupo Book Bar, full-height windows face the bay. Two white egret sculptures stand on the lawns.",
      art:
        beach('M0 222Q30 211 58 219T95 218Q126 189 156 199T204 196Q252 171 300 199','mist')+
        blocks([[11,14,68],[28,22,90],[51,9,63],[215,12,58],[229,19,104],[250,14,89],[264,17,98]],247)+
        trees([3,248,.85],[43,235,.78],[250,236,.68],[291,243,1.12])+
        rect(76,198,155,54,'glass')+rect(76,198,155,11,'shade')+
        repeat(12,i=>rect(77+i*13.6,203,2,47,'side'))+
        repeat(4,i=>rect(75+i*51,200,5,52,'paper'))+
        path('M52 188Q164 183 251 167L234 204H71Z','side')+
        path('M52 178Q171 178 251 160V171Q166 189 52 189Z')+
        line('M57 190 Q148 192 245 174','light',2)+rect(65,247,177,5)+
        grove(14,260,1)+grove(260,261,.9)+
        beach('M0 255C86 249 218 252 300 264')+
        path('M0 273Q127 259 300 268V281H0Z','mist')+
        [0,1].map(i=>at(65+i*37,269+i*5,1-i*.28,
        line('M-4 0V-13M2 0V-13','edge',1.7)+
        path('M-21-7Q-13-20 2-17C12-19-2-34 9-36L23-33 8-32Q6-27 10-21Q15-5-21-7Z','shade')+
        path('M-24-9Q-12-22 1-19C10-21-4-36 8-38L22-35 6-34Q4-29 8-23Q13-7-24-9Z'))).join('')+
        flight(184,120,.72)+flight(220,101,.45)
    },
    {
      rank:'2', zh:'莲花山公园', en:'Lianhua Hill Park', area:'福田', district:'Futian',
      note:"从风筝广场的草坪望去，风筝越过树冠，飞上福田的天际线。",
      detail:"Above Kite Square, kites rise over the treetops and the towers of Futian.",
      art:
        blocks([[53,14,53],[82,15,60],[102,28,49],[141,13,71],[155,19,61],[179,29,88],[212,22,62],[258,42,69]],243)+
        tower(114,240,.65)+
        path('M-4 224Q42 186 64 201T104 211Q115 225 146 224T218 216Q266 191 305 182V250H-4Z','mist')+
        trees([10,253,1.28],[44,254,.86],[69,250,.65],[231,247,.45],[263,251,.74],[301,251,1.09])+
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
      note:"水岸的树冠在桥两头合拢，中间留出一孔高高的白石拱。",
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
      note:"从荷塘望向主景亭，荷叶之上露出两层翘起的檐角。",
      detail:"Above the broad lotus leaves, two tiers of upturned eaves mark the pavilion across the pond.",
      art:
        blocks([[19,12,71],[34,26,59],[62,15,67],[86,26,38],[221,15,86],[237,27,75],[267,13,48]],243)+
        trees([-8,246,.86],[29,239,.74],[65,242,.81],[242,246,.59],[267,236,1],[300,243,.8])+
        grove(86,241,.67)+grove(200,241,.86)+
        rect(0,242,300,39,'mist')+
        repeat(4,i=>rect(127+i*19,162,5,73,'shade'))+
        line('M158 119V134','edge',2.5)+circle(158,120,3,'side')+
        path('M115 152Q140 154 158 128Q176 154 201 152L194 165H122Z','shade')+
        path('M113 148Q139 151 158 126Q177 151 203 148L194 157Q158 161 122 157Z')+
        path('M158 126Q177 151 203 148L194 157H174Z','side')+
        rail(123,171,70,10,10)+rect(120,180,76,4,'shade')+
        path('M93 190Q108 198 123 182H193Q208 198 223 190L210 205H106Z','shade')+
        path('M89 186Q113 193 123 180H193Q203 193 227 186L215 196H101Z')+
        path('M191 180Q207 194 227 186L215 196H203Z','side')+
        rect(106,232,105,9,'side')+rect(106,231,105,3)+rail(107,219,101,12,12)+
        [116,195].map(x=>rect(x,201,6,31,'side')+rect(x,201,2,31,'light')).join('')+
        rail(0,235,107,11,12)+rail(209,235,91,11,10)+rect(0,245,300,4,'side')+
        repeat(6,i=>lotusBed(i*53,269,.6+i%3*.12))+
        [37,98,139,245,274].map((x,i)=>line('M'+x+' 272v-22','edge',1.5)+lotus(x,250-(i%2)*6,[.85,.57,.46,.61,.4][i])).join('')+
        repeat(6,i=>lotusBed(i*58,281,.9+i%2*.26))
    },
    {
      rank:'5', zh:'深圳人才公园', en:'Shenzhen Talent Park', area:'南山', district:'Nanshan',
      note:"人才星光桥上，星光柱沿桥面排开。隔湖望去，春笋从后海的楼群中升起。",
      detail:"Posts trace the curve of Starlight Bridge, with the tapered Bamboo Shoot rising behind the Houhai skyline.",
      art:
        blocks([[0,21,53],[22,37,110],[65,16,70],[89,31,85],[126,22,67],[201,28,107],[234,19,84],[272,13,96],[290,14,77]],249)+
        path('M150 246Q128 146 176 78Q224 146 202 246Z','paper')+
        path('M176 78Q224 146 202 246H175Q202 158 176 78Z','shade')+
        path('M176 78Q137 143 161 246H151Q128 146 176 78Z','side')+
        repeat(7,i=>line('M176 80Q'+(114+21*i)+' 158 '+(148+9*i)+' 244','mist',1.5))+
        line('M148 137Q180 207 206 226M203 137Q167 207 145 226','light',1.6)+
        rect(8,212,75,39,'paper')+repeat(8,i=>rect(14+i*8,218,4,27,'side'))+
        repeat(8,i=>grove(i*46,261,.62+i%3*.06))+
        rect(0,261,300,20,'mist')+
        repeat(5,i=>rect(16+i*65,233,7,48,'side')+rect(16+i*65,233,3,48))+
        repeat(15,i=>at(8+20*i,209+33*((i-7)/7)**2,1,
          rect(0,-25,4,25,'shade')+rect(0,-25,1.6,25,'light')+
          rect(-.6,-25,5.2,4,'side')+rect(8,-9,1.6,9,'side')))+
        line('M0 238Q150 163 300 238','side',2)+
        path('M0 250Q150 175 300 250V264Q150 193 0 264Z','shade')+
        path('M0 247Q150 172 300 247V258Q150 183 0 258Z')+
        line('M0 254Q150 179 300 254','mist',2)
    },
    {
      rank:'6', zh:'仙湖植物园', en:'Fairy Lake Botanical Garden', area:'罗湖', district:'Luohu',
      note:"仙湖西岸的吟红瞰碧榭半悬水上，单檐歇山顶与山脊相映。",
      detail:"On the western shore, the hip-and-gable roof of Yinhong Kanbi Pavilion sits below the ridgeline. Stone piers lift it above the water.",
      art:
        beach('M0 204L18 191 30 192 58 168 75 163 97 171 112 168 126 184 145 174 174 154 188 158 208 142 236 133 274 145 300 176','mist')+
        beach('M0 231Q24 212 52 219L83 209 110 202 156 218Q185 201 201 189L222 177 234 174 255 156 281 167 300 165','side')+
        path('M224 177Q274 206 300 205V238H113Q165 230 224 177Z')+
        trees([19,262,.85],[52,267,1.24],[15,272,1.5],[290,260,.8])+
        grove(45,275,1.56)+grove(293,268,.92)+
        rect(69,265,231,16,'mist')+
        repeat(5,i=>rect(105+i*29,250,9,31,'side')+rect(105+i*29,250,3,31))+
        rect(65,248,172,9,'shade')+rect(65,246,174,6)+
        rect(122,197,87,48,'glass')+
        repeat(4,i=>rect(125+i*26,196,6,49,'shade')+rect(125+i*26,198,2,47))+
        rect(115,196,100,11,'side')+rect(126,200,77,3,'light')+
        path('M95 185Q122 191 134 161H194Q206 191 233 185L221 199H107Z','shade')+
        path('M94 182Q119 193 133 157H195Q210 192 234 182L220 193H108Z')+
        path('M179 157H195Q209 192 234 182L220 193H199Z','side')+
        repeat(8,i=>line('M'+(135+8*i)+' 162l'+(i*3-11)+' 27','mist',1.5))+
        line('M127 151Q129 158 139 158H189Q199 158 201 151','edge',2.5)+
        rail(65,232,171,15,16)+grove(7,281,.76)+rock(37,281,.92)+rock(276,281,.57)
    },
    {
      rank:'7', zh:'梧桐山', en:'Wutong Mountain', area:'罗湖', district:'Luohu',
      note:"小梧桐的电视塔立在山脊上，远处还能看到大梧桐浑圆的峰顶。",
      detail:"The television tower stands on Little Wutong, with the rounded summit of Great Wutong beyond.",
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
      rank:'8', zh:'福田红树林生态公园', en:'Futian Mangrove Ecological Park', area:'福田', district:'Futian',
      note:"潮沟边的红树林伸出支柱根，白鹭在观鸟栈道前的浅水里觅食。",
      detail:"Mangrove roots straddle a tidal channel. Egrets feed in the shallows in front of the birdwatching boardwalk.",
      art:
        beach('M0 226Q21 212 49 219Q81 223 99 206L120 202Q160 197 177 217Q239 209 255 198Q277 186 300 188','mist')+
        repeat(10,i=>grove(i*32,248,.44+.1*(i%3)))+
        rect(0,245,300,36,'mist')+
        [84,113,198,227,256,285].map(x=>rect(x,218,4,47,'side')+rect(x,218,1.3,47,'paper')).join('')+
        rect(80,214,220,8,'paper')+rect(80,220,220,4,'side')+
        rail(76,197,206,18,19)+
        [0,1,2].map(i=>at([55,4,278][i],[266,269,273][i],[1,.7,1.15][i],
        path('M-9-53L-3-44 13-52 7-41 8-26C10-18 27-28 28 0H25Q23-16 7-21L3-9 6 0H3Q-3-10-2-22Q-15-19-17-7L-20 0H-23Q-19-20-5-26L-6-35Q-36-26-36-5H-38Q-42-25-8-40Z','shade')+
        line('M-10 0Q-10-18 0-24M-31 0Q-34-15-18-20L-17-28M17 0Q18-15 10-20M33 0Q30-19 24-19Q14-27 16-32L5-39','edge',1.75)+
        path('M-44-65Q-49-74-31-78Q-22-95-10-89Q-3-100 9-94Q17-95 27-83Q53-85 52-69Q60-42 25-45L3-40-13-45Q-57-42-44-65Z','side')+
        path('M-44-58Q-51-75-31-78Q-22-96-10-89Q-1-101 14-94Q26-89 27-83Q11-88 10-76Q-3-81-13-68Q-33-73-44-58Z')+
        path('M-24-47Q-16-60 2-54Q10-67 21-60Q27-74 51-69Q60-42 25-45L5-41Z','shade')+
        path('M-8-17L-3-34-20-56-3-51 9-59 3-45 5-25 0-21 0-38Z','shade'))).join('')+
        [0,1].map(i=>at(135+54*i,277+i,1-i*.25,
        group(i?'translate(-7 0) scale(-1 1)':'',line('M-4 0L-2-15M5 0L3-18','edge',2)+
        path('M-20-23Q-7-27 4-24Q10-28 7-34Q5-43 12-44L29-39 13-40Q10-37 13-32Q18-8-2-12Z','side')+
        path('M-23-25Q-5-31 3-25Q8-27 6-34Q3-46 11-46L27-41 11-43Q7-42 10-35Q15-20 1-16L-10-17Z')+
        path('M13-45L29-40L13-42Z','shade')+circle(10,-43,1.45,'edge')))).join('')+
        line('M0 271H55M11 278H81M253 278H300M267 264H296M83 270H108M20 266H90M243 273H300','side',1.5)+flight(183,161,.8)+flight(210,138,.47)
    },
    {
      rank:'9', zh:'光明虹桥公园', en:'Hongqiao Park', area:'光明', district:'Guangming',
      note:"虹桥从林梢穿过，接上观光塔，塔内的楼梯折向一层层露台。",
      detail:"The elevated Red Bridge meets a lookout tower among the trees. Follow the flights of stairs to its open terraces.",
      art:
        beach('M0 223L35 204Q59 195 78 193T133 205Q151 201 182 183Q242 151 300 184','mist')+
        trees([12,265,.94],[58,271,1.12],[94,269,1.03],[130,267,1.1],[265,263,.97],[300,241,.72])+
        rect(157,132,64,127,'side')+
        repeat(4,i=>at(155,239-i*29,1,
        rect(0,-25,68,24,'shade')+
        path(i%2?'M8-24H26L61-4H44Z':'M8-4L44-24H59L25-4Z')+
        rect(-4,-5,76,6)+rail(-3,-14,74,9,15)))+
        repeat(3,i=>rect(157+i*30,118,4,129,'paper'))+
        rect(150,116,78,5,'shade')+rect(150,114,78,3)+rail(151,102,76,13,16)+
        repeat(5,i=>rect(3+i*37,207,5,70,'shade')+rect(3+i*37,207,2,70,'light'))+
        path('M0 182Q62 193 142 195H171V216Q61 215 0 202Z','shade')+
        path('M0 181Q62 194 142 194H171V207Q67 205 0 193Z','paper')+
        repeat(34,i=>rect(i*5,181+13*(1-(1-i/34)**2),2,12,'side'))+
        line('M0 181Q68 195 171 194M0 196Q70 207 171 208','edge',2)+
        grove(91,281,1.17)+grove(20,281,1.11)+grove(63,281,.9)+grove(146,281,1.06)+grove(203,281,1.38)+grove(243,281,1.09)+grove(279,281,1.96)
    },
    {
      rank:'10', zh:'大梅沙海滨公园', en:'Dameisha Beach Park', area:'盐田', district:'Yantian',
      note:"大梅沙的山脚下，七座带翅膀的人形雕塑沿沙滩排开。",
      detail:"Seven winged figures stand on Dameisha Beach beneath the hills.",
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
      note:"鹿嘴山庄下，岩壁底部被海浪掏出一道深洞，潮水直抵洞口。",
      detail:"At Luzui, waves reach into a sea cave at the foot of the cliffs.",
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
        path('M153 281L168 253 178 251 188 231 205 219 221 222 237 239 242 239 253 281Z','shade')+
        path('M176 281L183 256 192 254 196 237 211 228 226 235 233 258 244 281Z','edge')+
        path('M214 281L224 259 225 252 228 245 233 258 244 281Z','side')+
        path('M141 272L154 245 173 233 180 211 211 202 236 210 213 211 194 222 179 243Z','paper')+
        path('M174 281L184 256 192 254 196 237 208 229 196 249 196 261 189 272 190 281Z','shade')+
        line('M118 232L138 225 154 210M249 187L260 166 289 150M245 233L249 222 269 197M287 208L275 216 284 227 300 213M211 177L197 201 187 203','edge',1.7)+
        rock(51,281,.44)+rock(91,281,1.01)+rock(120,281,1.6)+rock(153,281,.76)+rock(272,281,.84)+rock(296,281,1.11)
    },
    {
      rank:'Q', zh:'东西涌海岸线', en:'Dongchong–Xichong Coast', area:'大鹏新区', district:'Dapeng',
      note:"东西涌之间，海角一层层伸入大海。栈道贴着山坡，通向岸边的礁石。",
      detail:"Between Dongchong and Xichong, headlands recede into the distance. A boardwalk hugs the hillside above the rocks.",
      art:
        beach('M0 178Q16 185 38 204L52 202Q77 216 88 217T122 232L165 254 300 257','mist')+
        path('M0 203L32 214 45 223 55 223 76 235 102 239 126 251H0Z','side')+
        rect(0,251,270,30,'mist')+
        path('M0 251H168L119 255H75L56 258H0ZM30 271H120L82 273H30Z','light')+
        path('M11 261L20 258 29 258 43 250 50 250 61 255 70 256 76 261Z','shade')+
        flight(65,160,.94)+flight(112,181,.6)+
        grove(238,181,.72)+grove(274,175,.93)+grove(297,160,.87)+
        path('M83 281L117 241 154 220 174 191 190 185 214 163 237 158 261 156 300 133V281Z','side')+
        path('M83 281L117 241 154 220 174 191 190 185 214 163 237 158 215 170 198 196 187 201 164 226 136 234 117 267Z','paper')+
        path('M135 281L171 235 193 225 224 189 243 178 257 159 268 152 249 186 229 198 211 227 179 242 161 278Z','mist')+
        path('M193 281Q219 242 241 235L254 204 282 196 300 176V281Z','shade')+
        path('M186 281L201 258 223 250 235 233 251 227 265 204 278 200 257 233 240 238 224 266Z','mist')+
        repeat(6,i=>rect(108+i*25,[252,248,230,206,204,191][i],3,24,'shade'))+
        path('M94 252H120Q132 252 145 240L185 208H202Q217 208 227 196L256 167H268Q284 167 300 149V155Q284 173 268 173H257L228 202Q218 214 202 214H186L148 246Q134 258 120 258H94Z','shade')+
        path('M94 247H120Q132 247 145 235L185 203H202Q217 203 227 191L256 162H268Q284 162 300 144V149Q284 167 268 167H257L228 196Q218 208 202 208H186L148 240Q134 253 120 253H94Z','paper')+
        line('M94 237H120Q132 237 145 225L185 193H202Q217 193 227 181L256 152H268Q284 152 300 134','edge',2.4)+
        line('M94 236H120Q132 236 145 224L185 192H202Q217 192 227 180L256 151H268Q284 151 300 133','light',1.45)+
        [237,237,237,237,236,234,229,224,218,212,207,201,195,193,193,193,191,187,182,175,168,161,154,152,152,151,149,145,140,134].map((y,i)=>rect(94+i*7.05,y,1.8,11,'paper')).join('')+
        grove(277,255,1.19)+grove(235,267,.87)+grove(201,270,.58)+grove(157,277,.8)+
        rock(53,281,.43)+rock(87,281,1.46)+rock(110,281,.86)+rock(146,281,1.32)+rock(175,281,.5)+rock(203,281,.85)+rock(236,281,1.7)+rock(259,281,.7)+rock(300,281,2.81)
    },
    {
      rank:'K', zh:'七娘山', en:'Qiniang Mountain', area:'大鹏新区', district:'Dapeng',
      note:"七娘山的山脊连绵起伏，山脚下，地质博物馆的屋面像岩层一样错落。",
      detail:"The broken roofline of the Geopark Museum echoes the long ridges of Qiniang Mountain.",
      art:
        beach('M0 193Q15 177 31 168L51 163 66 169 80 167Q97 168 107 163L128 154 145 153 177 131 190 135 209 149 219 148 242 166 258 172 271 186 300 190','mist')+
        path('M177 131L190 135 209 149 219 148 242 166 258 172 271 186 300 190V235L241 222 191 161 182 157Z','side')+
        path('M0 221L25 196 42 193 68 177 81 182 105 178 124 160 145 153 129 161 116 182 71 212 33 229 0 247Z','side')+
        path('M177 131L168 157 152 166 131 188 92 215 136 191 162 167 175 161Z','paper')+
        beach('M0 242L22 221 49 214 68 204 92 210 115 197 129 198 151 189 165 170 185 162 194 177 217 182 248 206 300 211','side')+
        path('M186 162L194 177 217 182 248 206 300 211V243L193 219 176 201 160 201Z','shade')+
        beach('M0 238L22 227 33 225 63 235 79 230 91 222 112 230 134 223 167 229 183 220 194 227 243 211 263 212 300 197','mist')+
        trees([13,261,.55],[55,271,.62],[260,265,.69],[299,262,.76])+
        rect(44,234,225,45,'glass')+
        repeat(24,i=>rect(47+9.4*i,235,1.6,44,'side'))+rect(44,254,225,2,'side')+
        path('M29 239L51 223 127 229 145 239H66L55 279H33Z','shade')+
        path('M22 235L49 216 126 227 151 239 54 234 46 279H25Z')+
        path('M122 219L193 207 212 227 189 278H165L177 236 119 242 105 279H84Z','shade')+
        path('M87 219L193 207 168 228 104 235 97 279H74Z')+
        path('M217 218L281 228 278 278H240L247 237 209 233 196 278H178Z','side')+
        path('M212 214L278 225 253 236 210 229 188 278H177Z')+
        rect(0,278,300,3,'side')+grove(1,281,.96)+grove(296,281,.69)
    }
  ];
};
