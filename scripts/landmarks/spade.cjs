'use strict';

// Shenzhen's changing skyline and gateways. Drawn for the lower register of each card.
// https://www.sz.gov.cn/cn/xxgk/zfxxgj/zwdt/content/post_12162544.html
// https://3bur.cscec.com/xwzx11/zdgc/201307/2701045.html
// https://jtys.sz.gov.cn/ydmh/jtcx/sjcx/jcgk/content/post_11996807.html
// https://www.szmc.net/shentiezhiye/zhiyegaikuang/shentiezhiyedongtai/xiangmudongtai/202011/85319.html
// https://static.scms.sztv.com.cn/ysz/zx/sz/27350619.shtml
// https://www.sz.gov.cn/cn/xxgk/zfxxgj/gqdt/content/post_11229008.html
// https://www.hyd.gov.hk/sc/information_corner/hyd_factsheets/doc/C_Shenzhen_Bay_Bridge.pdf#page=1
// https://chtf.com/canzhanzhiyin/zhnaguanjieshao/
// https://www.archdaily.cn/cn/899812/shen-zhen-neng-yuan-da-sha-big
// https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=170
// https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=172
module.exports=({path,rect,circle,ellipse,group,repeat,line})=>{
  const areas={南山:'Nanshan',福田:'Futian',龙华:'Longhua',罗湖:'Luohu',盐田:'Yantian',宝安:"Bao'an"};
  const place=(rank,zh,en,area,note,detail,art)=>({rank,zh,en,area,district:areas[area],note,detail,art});
  const skyline=(blocks)=>blocks.map(([x,y,w])=>
    path(`M${x} 340V${y}l${w*.7} -6  ${w*.3} 5V340`,'mist')+
    path(`M${x+w*.7} ${y-6}l${w*.3} 5V340h-${w*.3}Z`,'side')).join('');
  const water=(y=285)=>repeat(6,i=>path(`M${10+i*28} ${y+i*8}l${215-i*25} -2 -20 3Z`,i%2?'mist':'side'));
  const crane=(x,y,scale)=>group(`translate(${x} ${y}) scale(${scale})`,
    path('M0 175 41 2H46L79 175H69L43 27 11 175Z','side')+
    path('M25 175 44 6 54 175H50L43 47 33 175Z','paper')+
    line('M-22 63 43 3 97 58M43 3 174 55M12 123H68M26 103H62','edge',2)+
    path('M-25 60 178 52V58L-25 68Z','glass')+
    path('M-25 68 178 58V61L-25 71Z','shade')+
    rect(-23,69,31,11,'side')+rect(106,61,18,10)+line('M109 71V104M120 71V104','edge',1.5)+rect(101,104,27,13,'side'));
  const folded=(x,y,w,h,bend)=>group(`translate(${x} ${y}) scale(${w/90} ${h/260})`,
    path('M0 260V9L63 0 90 7V260','paper')+path('M63 0 90 7V260H63Z','side')+
    repeat(7,i=>{
      const dx=i*9;
      return path(`M${dx} ${9-i*1.27}V${bend-40}q0 14 7 32t-1 38L${dx} ${bend+60}V260h5V${bend+60}q15 -42 7 -66t-7 -34V${9-i*1.27}Z`,'glass');
    })+repeat(4,i=>line(`M${67+i*6} ${2+i*1.55}V260`,'edge',1)));
  return [
    place('A','平安金融中心','Ping An Finance Center','福田','八道棱线向上收束，最后合成一个尖顶。','Eight ribs taper into a single point above Futian.',
      skyline([[118,243,41],[161,275,23],[185,216,34],[220,265,60],[270,252,34]])+
      path('M91 131 186 340H80Z','shadow')+
      path('M91 131 112 169 135 313 145 340H37L47 313 70 169Z','paper')+
      path('M91 131 112 169 135 313 145 340H91Z','side')+
      path('M91 131 77 180 65 340H46L72 172Z','mist')+
      path('M91 131 104 180 119 340H135L111 170Z','light')+
      path('M91 131 84 181 79 340H65L78 179Z','glass')+
      line('M91 144V340M95 164 104 340','light',2)+
      skyline([[-2,292,43],[25,314,27],[128,303,30],[159,326,47],[236,300,60]])),
    place('2','蛇口邮轮母港','Shekou Cruise Homeport','南山','沿着候船楼的屋顶看，波浪从岸上一直涌向船头。','The roof rolls toward the bow of a ship in the harbour.',
      path('M134 229 182 197 202 205 227 184 300 214V260H134Z','mist')+
      group('translate(129 120)',path('M49 33 47 10 69 4 66 35','side')+rect(102,18,3,19,'edge')+
        path('M0 96 11 57 30 54 35 33 111 30 135 46 129 60 147 69 157 93Z','paper')+
        repeat(4,i=>line(`M${34-i*4} ${41+i*11}l${92+5*i} -2`,'side',3,'stroke-dasharray="4 2"'))+
        path('M5 95Q85 96 167 74L140 135H13Z','glass')+path('M167 74 140 135H118Q143 89 167 74','side'))+
      path('M-4 177Q45 199 109 201T222 251V269L-4 282','glass')+
      repeat(21,i=>line(`M${i*10} 196l-8 73`,'light',2))+
      path('M-8 155C55 217 143 139 227 251Q125 201 83 237T-8 241','paper')+
      path('M-8 155C55 217 143 139 227 251C139 175 90 239 -8 175Z','side')+
      path('M-6 219Q47 176 103 222T228 246C173 293 93 223 69 222Q24 209 -6 242Z','paper')+
      path('M-4 271 238 257 231 269 -4 284Z','shade')+water(291)),
    place('3','盐田港','Yantian Port','盐田','顺着岸桥伸出的长臂，找一找半空中的集装箱。','Trace a crane boom to the container hanging above the quay.',
      group('translate(0 21)',
      path('M0 234 83 194 119 206 159 154 197 170 250 109 300 140V256H0Z','mist')+
      crane(33,161,.55)+crane(81,133,.72)+crane(143,65,1.16)+
      repeat(15,i=>group(`translate(${i%6*31} ${260-18*Math.floor(i/6)})`,
        rect(0,0,30,17,i%4?'glass':'side')+repeat(6,j=>line(`M${3+j*4} 2v13`,'light',1))))+
      path('M-1 274 249 261 239 272 0 290Z','shade')+water(298))),
    place('4','深圳宝安国际机场 T3','Shenzhen Airport T3','宝安','航站楼的双层表皮把天光筛成一片片六边形。','Daylight filters through the honeycomb skin of Terminal 3.',
      path('M0 213 300 155V290L0 274Z','glass')+
      repeat(17,i=>line(`M${i*19} 183v104`,'light',2))+
      path('M5 234C71 183 141 230 170 128S260 53 307 86V178C249 139 207 218 159 220L12 247Z','side')+
      path('M0 228Q32 200 89 192C200 181 128 39 266 64L304 74V146C208 100 229 232 102 216Q43 210 0 237Z','paper')+
      repeat(6,i=>repeat(7,j=>{
        const x=182+i*21+(j%2)*10,y=76+j*16;
        if(y<72+(239-x)*.62||y>151+(222-x)*.85)return '';
        return path(`M${x} ${y}l6 -4 6 3 0 7 -6 4 -6 -3Z`,i%2?'side':'mist');
      }))+
      repeat(8,i=>path(`M${11+i*39} 285l-7 -53 13 57 11 -72 -4 69Z`,'side'))+
      path('M-1 272 300 286V301L0 278Z','paper')+
      path('M-2 278 300 301V306L0 282Z','side')+
      path('M144 304 275 340H238Z','mist')),
    place('5','深圳北站','Shenzhen North Station','龙华','站房宽阔的屋檐下，列车头勾出另一道长弧。','A train nose draws a long curve below the broad roof of the station.',
      group('translate(0 27)',
      path('M0 188 190 131 300 153V260H0Z','glass')+
      repeat(14,i=>line(`M${i*23} 158v94`,'light',3))+
      path('M-5 171 194 86 304 123 241 170 0 218Z','paper')+
      path('M-3 197 227 126 307 138 296 153 224 178 0 219Z','side')+
      path('M-4 196 222 125 300 136 301 143 222 139 -2 203','light')+
      repeat(6,i=>path(`M${i*54} ${207-i*7}l10 -2 -4 48h-8Z`,'paper'))+
      path('M0 284 300 264V290L0 290Z','side')+
      path('M-5 220 152 224Q194 226 231 252L269 271Q285 281 266 285L-3 297Z','paper')+
      path('M137 232 176 233Q196 233 221 252L181 250Z','shade')+
      repeat(6,i=>rect(i*20,238,15,12,'side','rx="3"'))+
      path('M0 261 191 265Q246 274 261 281Q218 272 183 272L0 273Z','glass')+
      path('M0 292 269 283 241 293 0 308Z','shade')+path('M0 317 300 293 0 328Z','mist'))),
    place('6','深圳湾大桥','Shenzhen Bay Bridge','南山','倾斜的桥塔像一根桅杆，把扇形的钢索拉向海面。','A leaning pylon fans out its cables like a sail above the bay.',
      group('translate(0 28)',
      path('M0 242 42 231 67 238 135 202 174 223 235 203 300 220V257H0Z','mist')+
      water(264)+
      repeat(7,i=>line(`M${192-i*4} ${51+i*16}L${15+i*17} ${232-i*2}M${192-i*4} ${51+i*16}L${331-i*21} ${185+i*4}`,'edge',1.5))+
      path('M195 40 157 254 125 256 188 43Z','paper')+
      path('M195 40 162 256H148Z','shade')+
      path('M188 43 133 256H125Z','side')+
      repeat(4,i=>path(`M${i*76+6} ${237-i*9}l${9+i*4} -3v${17+i*13}h-${7+i*3}Z`,'side'))+
      path('M-1 237Q177 210 300 159V191Q183 222 -2 245Z','paper')+
      path('M0 241Q170 216 300 180V193Q162 222 0 246Z','shade')+
      line('M0 234Q141 214 300 155','side',2)+
      path('M127 252h36l13 9 -63 -2Z','shade')+
      path('M140 271 107 339H117L150 271Z','mist'))),
    place('7','深圳国际会展中心','Shenzhen World Exhibition & Convention Center','宝安','从高处看，一座座展厅沿中央长廊排成鱼骨。','From above, the halls form a fishbone along a central concourse.',
      group('translate(0 19)',
      path('M0 242 182 98 300 119V203L145 332 0 286Z','mist')+
      path('M20 259 196 108 296 124 137 319Z','shadow')+
      repeat(7,i=>group(`translate(${210-i*23} ${114+i*24}) scale(${.75+i*.077})`,
        path('M-74 -13 0 -2 -15 15 -99 6Z','paper')+
        path('M-99 6 -15 15 -15 25 -99 15Z','side')+
        path('M10 -3 118 14 100 36 -9 15Z','paper')+
        path('M100 36 -9 15 -9 26 100 47 118 24 118 14Z','side')+
        path('M100 36 100 47 118 24 118 14Z','shade')+
        repeat(4,j=>line(`M${20+j*20} ${2+j*3}l-13 14M${-25-j*15} ${-4-j*2}l-14 11`,'mist',3))+
        line('M-94 9 -20 18M4 21 97 39','light',1.5)))+
      path('M11 289 213 87 233 89 55 300Z','paper')+
      path('M55 300 233 89 233 102 55 314Z','shade')+
      path('M29 284 218 91 225 92 43 287Z','glass')+
      repeat(6,i=>line(`M${58+i*25} ${254-i*25}l24 5`,'light',2))+
      path('M11 289 55 300 55 314 11 302Z','side')+
      path('M139 227 185 233 194 259 164 288 128 282 112 257Z','glass')+
      path('M100 252 138 213 195 225 158 264Z','paper')+
      path('M100 252 158 264 195 225 196 231 160 276 100 261Z','side')+
      path('M131 253 154 226 178 231 154 257Z','glass')+
      line('M116 260 155 269 187 235','light',2))),
    place('8','深圳证券交易所','Shenzhen Stock Exchange','福田','留意塔楼下方悬起的方台和它投下的阴影。','Find the square podium suspended above the plaza and its long shadow.',
      skyline([[0,266,48],[54,233,52],[216,179,37],[256,216,49]])+
      path('M153 73 222 55 263 64V310L153 331Z','paper')+
      path('M222 55 263 64V310L222 324Z','side')+
      repeat(7,i=>line(`M${155+i*9} ${73-i*2.3}V322`,'mist',2))+
      repeat(19,i=>line(`M153 ${80+i*8}l69 ${-18+i*.38} 41 10`,'light',1))+
      path('M46 274 245 244 300 254 223 285 142 295Z','shade')+
      path('M46 224 247 194 300 209V254L247 244 46 274Z','paper')+
      path('M247 194 300 209V254L247 244Z','side')+
      repeat(8,i=>path(`M${47+i*25} ${270-i*3.75}l12 -44 11 40 -11 -29Z`,'side'))+
      path('M0 325 222 305 300 318V340H0Z','mist')+
      path('M60 330 209 317 278 324Z','side')),
    place('9','赛格广场','SEG Plaza','福田','从华强北的街面向上看，塔身一层层收进八角形的顶部。','The stepped tower above Huaqiangbei narrows into an octagonal crown.',
      skyline([[-10,251,74],[65,199,48],[256,185,61]])+
      repeat(4,i=>group(`translate(${163-i*9} ${68+i*47}) scale(${.64+i*.24} 1)`,
        path('M0 73V12L24 4 68 0 91 5 105 12V80','paper')+
        path('M68 0 91 5 105 12V80H68Z','side')+
        path('M91 5 105 12V80H91Z','shade')+
        path('M0 12 24 4V74H0Z','glass')+
        repeat(7,j=>line(`M0 ${17+j*6}l24 -8 44 -4 23 5 14 7`,'light',1.3))))+
      skyline([[0,297,70],[74,275,52],[131,288,75],[213,305,80]])+
      repeat(4,i=>line(`M16 ${326-i*7}l100 -9 120 16`,'light',2))),
    place('10','深圳国贸大厦','International Trade Centre','罗湖','方正的楼身托起圆形的旋转餐厅，留下早期深圳的天际线。','A round revolving restaurant crowns one of the earliest towers in Luohu.',
      skyline([[0,236,44],[50,207,54],[107,255,41],[218,191,82]])+
      path('M126 302V156L197 132 243 149V309Z','paper')+
      path('M197 132 243 149V309H197Z','side')+
      repeat(21,i=>line(`M126 ${160+i*7}l71 ${-23+i*.7} 46 ${17-i*.5}`,'side',2.5))+
      repeat(6,i=>line(`M${131+i*12} ${159-i*4}V302`,'light',2))+
      rect(172,71,27,32,'glass')+line('M187 39V74','edge',2)+
      repeat(3,i=>group(`translate(0 ${i*14})`,
        path('M140 98V111Q186 129 236 111V98Z','glass')+
        ellipse(188,98,48,11)+path('M140 98Q186 117 236 98V103Q185 120 140 103Z','shade')))+
      skyline([[0,297,88],[89,287,107],[194,315,56],[243,259,64]])),
    place('J','深圳能源大厦','Shenzhen Energy Mansion','福田','两座塔楼的幕墙像折纸，光沿着起伏的折痕走。','The folded façades of the two towers catch slivers of light.',
      skyline([[0,284,45],[123,213,31],[267,239,33]])+
      folded(157,49,104,270,90)+folded(34,152,86,163,138)+
      path('M0 307 222 290 300 301V340H0','paper')+
      path('M222 290 300 301V340H222Z','side')+
      repeat(4,i=>line(`M0 ${315+i*7}l222 -17 78 11`,'side',1.3))),
    place('Q','地王大厦','Shun Hing Square','罗湖','两根细长的尖针之间，藏着一道弧形屋顶。','A curved crown sits between two slender spires.',
      skyline([[-1,236,52],[55,268,34],[88,202,54],[236,188,74]])+
      path('M148 340V126L166 115Q197 83 219 116L235 124V340Z','glass')+
      path('M198 101 220 117 234 124 234 340H201Z','side')+
      repeat(21,i=>line(`M147 ${135+i*9}l51 -9 36 7`,'light',2))+
      path('M153 340 155 137 163 130 166 57 169 125 178 128 178 340Z','paper')+
      path('M205 340 206 126 213 119 215 42 219 125 226 130V340Z','paper')+
      path('M215 42 219 125 226 130V340H215ZM166 57 169 125 178 128V340H166Z','side')+
      line('M166 46V112M215 31V102','edge',1.4)+
      path('M38 285 62 240Q90 224 115 243L135 264V340H38Z','paper')+
      path('M86 235Q115 236 135 264V340H86Z','side')+
      skyline([[0,311,66],[80,299,70],[130,320,115],[252,298,66]])),
    place('K','京基100','KK100','罗湖','视线沿塔楼的弧面上移，直到两侧在楼顶合拢。','Follow the curved edges until they meet at the top of the tower.',
      skyline([[0,252,53],[48,196,54],[102,258,45],[220,243,37],[257,226,47]])+
      path('M139 317V153Q139 69 187 37Q241 61 241 152L228 317Z','paper')+
      path('M187 37Q241 61 241 152L228 317H188Z','side')+
      path('M187 37Q166 66 162 148L173 317H140V162Q135 84 187 37','glass')+
      path('M187 37Q223 80 220 164L209 317H188Z','glass')+
      repeat(4,i=>line(`M187 39Q${226+i*4} ${77-i*3} ${223+i*5} 148L${212+i*4} 316`,'light',1.4))+
      path('M-1 288Q143 260 305 293V340H-1Z','paper')+
      repeat(5,i=>line(`M0 ${297+i*9}Q143 ${269+i*10} 300 ${302+i*9}`,'side',2)))
  ];
};
