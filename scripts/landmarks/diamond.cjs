'use strict';

// Point of view and place names, in card order. The reliefs are original drawings.
// A  https://www.sz.gov.cn/szzt2010/gysz/szld/content/post_10775672.html
// 2  https://cgj.sz.gov.cn/xsmh/gysz/twf/tyyd/content/post_10841276.html
// 3  https://cgj.sz.gov.cn/xsmh/gysz/csgy/content/post_10775287.html
//    https://swj.sz.gov.cn/ztzl/swhjs/bdfc/content/post_11740328.html
// 4  https://cgj.sz.gov.cn/xsmh/gysz/twf/qsyq/content/post_10841330.html
// 5  https://swj.sz.gov.cn/ztzl/swhjs/bdfc/content/post_11740850.html
// 6  https://cgj.sz.gov.cn/xsmh/xhzwy/index.html
// 7  https://cgj.sz.gov.cn/xsmh/gysz/twf/dgwy/content/post_10841220.html
//    https://www.sz.gov.cn/cn/xxgk/zfxxgj/tpxw/content/post_12702344.html
// 8  https://www.sz.gov.cn/cn/xxgk/zfxxgj/gqdt/content/post_12175658.html
// 9  https://cgj.sz.gov.cn/xsmh/gysz/csgy/content/post_10775009.html
// 10 https://cgj.sz.gov.cn/xsmh/gysz/csgy/content/post_10774749.html
// J  https://www.sz.gov.cn/cn/xxgk/zfxxgj/tpxw/content/mpost_12963953.html
// Q  https://www.sz.gov.cn/cn/xxgk/zfxxgj/gqdt/content/post_12167457.html
// K  https://cgj.sz.gov.cn/xsmh/szlh/jpld/content/post_2053199.html
module.exports = ({ path, rect, circle, ellipse, group, repeat, line }) => {
  const place = (x,y,k,art,a=0) => group('translate('+x+' '+y+') rotate('+a+') scale('+k+')',art);
  const gull = (x,y,k,a) => place(x,y,k,
    path('M-47 -15Q-20 -20 0 -5Q17 -26 41 -23Q20 -18 4 3L-5 4Q-16 -10 -47 -15Z','shade')+
    path('M-47 -15Q-19 -26 0 -5Q21 -31 41 -23Q18 -21 1 1Q-17 -16 -47 -15Z'),a);
  const glints = (x,y,k) => place(x,y,k,
    path('M-49 0L4 -1L46 0L-4 2ZM-22 7L10 6L36 7Z M-6 13L29 12L43 13Z','light')+
    path('M-26 3L7 2L34 3L-6 4Z M-35 10H5L-16 11Z','side'));
  const fruit = (x,y,k) => place(x,y,k,
    circle(3,2,24,'shade')+circle(0,0,24)+
    repeat(6,r=>repeat([3,5,6,6,5,3][r],i=>{
      const dx = (i-([3,5,6,6,5,3][r]-1)/2)*7;
      return group('translate('+dx+' '+(r*7-17)+')',
        path('M-3 -1L0 -3L3 0L2 3L-2 3Z','side')+path('M-3 -1L0 -3L3 0L-1 2Z','light'));
    })));
  const petal = (angle,k) => place(0,0,k,
    path('M0 0C-43 -14 -37 -75 0 -123C27 -88 53 -24 0 0Z','shade')+
    path('M-1 -1C-49 -31 -27 -84 0 -123C16 -91 53 -41 -1 -1Z')+
    path('M-1 -2Q-10 -66 0 -123Q-3 -61 15 -31Z','mist')+
    line('M0 -123Q-8 -73 0 -4','light',1.8),angle);
  const azalea = (x,y,k,a) => place(x,y,k,
    repeat(5,i=>group('rotate('+i*72+')',
      path('M0 2C-18 -13 -28 -32 -15 -39Q-5 -44 0 -39Q11 -46 19 -36C28 -24 14 -9 0 2Z','side')+
      path('M0 0C-16 -12 -29 -34 -14 -40Q-5 -44 0 -39Q11 -46 17 -37Q24 -24 0 0Z')+
      path('M0 0L-6 -26L-1 -19L3 -34L8 -17Z','mist')))+
    circle(0,0,6,'shade')+repeat(4,i=>group('rotate('+(i*22-28)+')',
      line('M0 0Q-1 -16 7 -21','edge',1.2)+circle(7,-21,1.9,'shade'))),a);
  const frond = (a,k) => place(0,0,k,
    path('M0 0Q25 -40 68 -29L108 -9L85 -10L78 -18L79 -9L61 -11L55 -19L54 -10L41 -7L39 -15L32 -5L19 -1L15 -6Z','shade')+
    path('M0 0Q18 -35 44 -36L50 -30L49 -37Q87 -34 108 -9Q75 -24 53 -21L46 -22L26 -14Z','glass')+
    line('M0 0Q43 -45 108 -9','light',2),a);
  const wheel = x => place(x,244,1,
    repeat(12,i=>group('rotate('+30*i+')',line('M0 0L-8 -42','edge',1)))+
    circle(2,2,43,'none','stroke="#aaa8a1" stroke-width="8"')+
    circle(0,0,43,'none','stroke="#faf9f5" stroke-width="6"')+
    circle(0,0,6,'side')+circle(-1,-1,4));
  return [
    {
      rank:'A', zh:'深圳湾公园', en:'Shenzhen Bay Park', area:'南山', district:'Nanshan',
      note:'海边栈道在脚下转弯，抬头能看见掠过深圳湾的鸟群。',
      detail:'Look up from the curve of the waterfront path to watch birds glide over Shenzhen Bay.',
      art:
        circle(220,138,54,'mist')+circle(219,136,53,'paper')+
        path('M0 212Q46 204 62 203T130 209Q170 189 200 200L247 184Q267 173 300 183V224H0Z','side')+
        path('M0 214Q77 189 113 207T212 201Q263 188 300 198V229H0Z')+
        path('M0 222L300 211V340H0Z','mist')+
        glints(175,233,1.4)+glints(38,231,.9)+glints(259,304,1.8)+glints(239,263,1.15)+
        path('M300 217C69 243 30 267 222 340H56Q-79 236 300 217Z','side')+
        path('M300 217C121 235 12 264 204 340H0V254Q94 231 300 217Z')+
        path('M0 262Q48 241 223 224Q-14 241 103 340H0Z','glass')+
        repeat(8,i=>line('M'+[166,129,104,85,74,87,110,151][i]+' '+[239,247,256,267,278,291,308,325][i]+'v-'+(6+i*3),'edge',1+i*.4))+
        line('M297 217C57 222 18 265 206 315','side',3)+
        line('M297 215C57 220 18 263 206 313','light',2)+
        gull(93,174,1.15,12)+gull(178,148,.75,-10)+gull(252,95,.48,10)+
        path('M129 151Q174 109 194 111Q226 56 285 42Q241 70 226 118L246 131L215 130Q196 118 189 123Q168 124 129 151Z','shade')+
        path('M128 151Q165 107 195 109Q224 52 286 41Q236 67 220 111L241 126L214 124Q195 114 190 118Q156 122 128 151Z')+
        path('M195 109Q225 91 241 75L220 111L241 126L213 124Z','side')
    },
    {
      rank:'2', zh:'莲花山公园', en:'Lianhua Hill Park', area:'福田', district:'Futian',
      note:'在风筝广场的草坪上，沿着细线向上找福田楼群上方的风筝。',
      detail:'From the lawn at Kite Square, follow a kite string up above the towers of Futian.',
      art:
        path('M0 267H27V246H38V217H55V256H74V232H91V251H139V240H162V270H204V236H224V218H241V249H260V231H288V272H300V340H0Z','mist')+
        path('M98 275L110 200L116 175L124 200L134 275Z','side')+
        path('M98 275L110 200L116 175L115 275Z')+
        path('M0 250Q162 287 300 243V340H0Z','side')+
        path('M0 266Q133 325 300 244V340H0Z')+
        path('M0 336Q105 265 300 298V340H0Z','mist')+
        line('M213 101Q165 212 33 311','edge',1.5)+
        path('M216 33L290 91L181 185L144 77Z','side')+
        path('M215 28L285 87L178 181L143 74Z','paper','stroke="#c3c1bb" stroke-width="1.3"')+
        path('M215 28L203 81L143 74Z M285 87L203 81L178 181Z','glass')+
        line('M143 74L285 87M215 28L178 181','light',2.5)+
        path('M178 181C141 225 271 202 233 250Q260 219 204 219C178 218 141 206 178 181Z','shade')+
        path('M178 181C154 223 275 194 233 250C213 278 142 257 149 309C126 252 202 268 225 244C258 207 132 229 178 181Z')+
        path('M225 244Q210 262 173 266Q129 276 149 309Q136 277 186 269Q230 258 225 244Z','side')
    },
    {
      rank:'3', zh:'荔枝公园', en:'Lizhi Park', area:'福田', district:'Futian',
      note:'隔着荔枝树枝看湖心，石桥的拱和倒影在水面合成一个圆。',
      detail:'Look through the lychee branches to see the bridge arch and its reflection form a circle.',
      art:
        path('M0 228Q20 186 52 206Q86 173 113 208Q145 189 181 212Q225 181 300 213V340H0Z','mist')+
        path('M0 246H300V340H0Z')+
        path('M0 248L54 248A60 60 0 0 0 174 248H300L207 270Q118 357 20 273Z','mist')+
        path('M0 221C56 221 51 170 114 170S178 221 300 221V248H166A51 51 0 0 0 64 248H0Z','shade')+
        path('M0 221C56 221 51 170 114 170S178 221 300 221V245H169A58 58 0 0 0 53 245H0Z')+
        repeat(17,i=>group('rotate('+((i-8)*10)+' 111 245)',line('M111 186V176','edge',1)))+
        line('M0 207C56 207 51 156 114 156S178 207 300 207','edge',3)+
        repeat(11,i=>place([9,34,54,71,91,114,137,160,183,221,260][i],[206,199,185,171,159,156,159,170,183,197,204][i],1,
          rect(-3,-4,7,23,'side')+rect(-3,-5,4,22)+circle(0,-5,4)))+
        glints(106,260,1.45)+glints(226,287,.9)+glints(89,306,1.35)+
        path('M300 42Q252 82 213 87L173 118L204 91L158 103Q240 79 300 24Z','side')+
        path('M270 59Q191 2 151 69Q231 53 270 59ZM234 78Q246 132 298 146Q304 95 234 78Z')+
        path('M270 59Q200 31 151 69Q175 74 270 59ZM234 78Q270 93 298 146Q254 107 234 78Z','side')+
        line('M185 100L193 123L222 148M241 77L218 121','edge',3)+
        fruit(176,133,.93)+fruit(222,127,1.02)+fruit(205,165,1.14)
    },
    {
      rank:'4', zh:'洪湖公园', en:'Honghu Park', area:'罗湖', district:'Luohu',
      note:'初夏沿湖岸找一朵刚开的荷花，留意花瓣下藏着的莲蓬。',
      detail:'In early summer, look inside a newly opened lotus for the little seed head framed by petals.',
      art:
        path('M0 282Q107 291 300 276V340H0Z','mist')+
        ellipse(151,302,116,11,'side')+ellipse(146,300,114,10)+
        path('M146 306Q157 253 137 211H150Q164 251 152 306Z','shade')+
        line('M139 217Q153 258 148 303','light',3)+
        path('M156 288Q222 236 300 247V277Q239 315 156 288Z','side')+
        path('M156 284Q208 256 214 239Q272 252 300 223V263Q239 315 156 284Z')+
        path('M156 284Q216 276 237 268L207 288ZM226 287L237 268L294 253Z','mist')+
        ellipse(250,268,7,4,'glass')+circle(247,266,2,'light')+
        place(148,235,1,petal(24,1.3)+petal(-25,.91)+petal(51,1.12)+petal(-54,1.1)+
          path('M-14 -6L-22 -52H23L14 -6Z','side')+ellipse(0,-52,23,7,'glass')+
          repeat(7,i=>circle(5*i-15,-51-(i%2)*3,1.7,'shade'))+
          petal(-78,1.04)+petal(75,1.12)+petal(-39,.83)+petal(33,.8)+petal(-2,.74))+
        glints(60,318,1.45)+glints(264,304,1)
    },
    {
      rank:'5', zh:'深圳人才公园', en:'Shenzhen Talent Park', area:'南山', district:'Nanshan',
      note:'沿星光桥走向湖心，看一排排灯柱在前方逐渐靠拢。',
      detail:'Walk out over the lake on Starlight Bridge and watch the rows of light columns converge.',
      art:
        path('M0 180H14V158H29V172H51V145H73V170H100V147H122V184H176V158H215V120H229V148H254V99H276V182H300V340H0Z','mist')+
        path('M143 188Q150 113 171 67Q187 126 188 188Z','glass')+
        repeat(5,i=>line('M171 69Q'+(150+i*9)+' 129 '+(145+i*10)+' 186','light',1))+
        rect(0,184,300,156,'mist')+glints(250,201,1.3)+glints(36,217,.8)+
        path('M140 187H156L333 340H-58Z')+
        path('M140 187L-14 340H22ZM156 187L259 340H301Z','side')+
        repeat(12,i=>line('M0 '+(194+i*i)+'H300','edge',.75,'opacity=".48"'))+
        repeat(7,i=>{
          const k=[.075,.105,.15,.22,.33,.52,.85][i];
          const post=(s)=>place(148+s*126*k,182+145*k,k,
            path('M-13 0V-180L3 -188L14 -180V0Z','shade')+
            path('M-13 0V-180L3 -188V-5Z')+
            rect(-10,-163,10,127,'glass')+rect(-10,-30,9,14,'side')+
            path('M-13 -180L3 -188L14 -180L-2 -173Z','light'));
          return post(-1)+place(148+126*k,182+145*k,k,
            path('M-14 0V-254L6 -264L17 -253V0Z','shade')+
            path('M-14 0V-254L6 -264V-5Z')+rect(-10,-242,13,190,'glass')+
            rect(-10,-43,13,17,'side')+path('M-14 -254L6 -264L17 -253L-2 -246Z','light'));
        })+
        line('M0 267L141 186M155 186L300 267','edge',5)+line('M0 264L141 184M155 184L300 264','light',3)
    },
    {
      rank:'6', zh:'仙湖植物园', en:'Fairy Lake Botanical Garden', area:'罗湖', district:'Luohu',
      note:'在水生园的听雨亭边，找找水面上一片片圆盘般的王莲叶。',
      detail:'Beside Tingyu Pavilion in the aquatic garden, look for the broad, upturned rims of giant water lily leaves.',
      art:
        path('M0 179Q48 133 96 156T181 155Q247 124 300 99V340H0Z','mist')+
        path('M0 217Q65 161 124 214T300 177V240H0Z','side')+
        rect(0,232,300,108,'mist')+glints(37,245,.9)+
        rect(92,222,188,14,'shade')+rect(90,217,192,9)+
        repeat(5,i=>place(109+i*38,217,1,rect(-5,-62,13,62,'shade')+rect(-5,-62,8,62)+rect(-7,-8,15,8)))+
        repeat(18,i=>rect(104+i*9,197,4,20))+
        rect(98,193,176,6,'side')+rect(98,191,176,3,'light')+
        path('M55 135Q94 168 180 163Q275 165 297 134Q287 175 182 178Q70 176 55 135Z','shade')+
        path('M55 135Q140 167 184 86Q246 159 297 134C264 176 107 176 55 135Z')+
        path('M184 86Q223 155 297 134Q264 167 185 166Z','side')+
        repeat(8,i=>line('M184 89Q'+(155+i*8)+' 148 '+(96+i*25)+' '+(164-(i-3.5)**2*.9),'light',1.5))+
        rect(181,73,6,19,'side')+circle(184,74,6)+
        path('M141 256Q149 282 270 268L273 260Z','shade')+
        ellipse(206,254,67,12)+ellipse(206,254,61,9,'side')+
        path('M-3 285V301Q62 340 174 308L182 290Z','side')+
        ellipse(85,287,97,24)+ellipse(85,286,90,20,'side')+ellipse(89,290,82,16)+
        repeat(11,i=>group('translate(87 290) scale(1 .183) rotate('+i*33+')',line('M0 0V-78','edge',1.5)))+
        glints(234,313,1.6)
    },
    {
      rank:'7', zh:'梧桐山', en:'Wutong Mountain', area:'罗湖', district:'Luohu',
      note:'春天从万花屏望向对面山坡，毛棉杜鹃的花冠连成一片。',
      detail:'In spring, look across the slope at Wanhuaping for a canopy of flowering rhododendrons.',
      art:
        path('M0 211L76 160L107 172L189 99L211 96L247 130L300 155V340H0Z','mist')+
        path('M59 222L192 100L209 98L160 152L167 157L116 210Z')+
        path('M209 97L300 155V234L251 212L228 155L201 138Z','side')+
        path('M0 191Q92 189 169 164Q136 189 215 168Q170 195 117 195Q43 190 0 212Z','light')+
        path('M0 283Q153 258 300 155V340H0Z','shade')+
        path('M0 306Q78 241 159 288T300 218V340H0Z','side')+
        path('M43 340Q159 315 165 223Q118 298 43 340M153 316Q257 250 258 301Z M175 297Q222 211 295 229Z')+
        azalea(272,190,.57,24)+azalea(214,218,.73,41)+azalea(273,261,.95,2)+
        azalea(34,295,.84,-17)+azalea(93,259,1.18,14)+azalea(162,286,1.35,43)
    },
    {
      rank:'8', zh:'福田红树林生态公园', en:'Futian Mangrove Ecological Park', area:'福田', district:'Futian',
      note:'冬天在浅水处找黑脸琵鹭，认准那把左右摆动的长柄小勺。',
      detail:'In winter, watch for black-faced spoonbills sweeping their spoon-shaped bills from side to side in the shallows.',
      art:
        path('M0 192Q17 163 49 179Q76 149 119 173Q178 159 205 164Q262 161 300 126V340H0Z','mist')+
        path('M0 191Q68 172 151 196T300 169V218H0Z','side')+rect(0,206,300,134,'mist')+
        glints(38,219,.7)+glints(281,237,.9)+
        place(0,19,1,ellipse(167,297,91,12,'side')+ellipse(164,295,91,12)+ellipse(162,295,48,6,'mist')+
        line('M170 197L157 244L160 296L142 298M188 194L197 236L183 288L164 292','shade',6)+
        circle(157,245,5,'shade')+circle(197,236,5,'shade')+
        path('M155 92C215 89 150 168 204 158Q248 152 285 202L258 204C215 231 124 227 119 185C116 152 165 135 146 119Q141 107 155 92Z','side')+
        path('M149 87C208 81 138 166 203 155Q246 148 284 198L245 204C181 228 118 203 120 176C122 153 151 134 143 113Q138 98 149 87Z')+
        path('M151 171Q206 127 270 196L242 192L254 200L224 193L236 201Q176 196 151 171Z','glass')+
        line('M162 171Q207 145 248 188M171 177Q204 165 227 188','light',2)+
        path('M161 102Q161 116 147 122L58 190C33 217 9 192 45 179L142 112Q148 95 161 102Z','shade')+
        line('M151 109L46 184','light',1.4)+circle(152,106,4,'light')+circle(152,106,2.4,'shade'))+
        glints(62,255,.94)+glints(256,324,1.11)
    },
    {
      rank:'9', zh:'光明虹桥公园', en:'Hongqiao Park', area:'光明', district:'Guangming',
      note:'在高处沿着桥面往回看，红色步道在树冠间连续转了几道弯。',
      detail:'Look back from high on the bridge to trace the red walkway as it winds through the treetops.',
      art:
        path('M0 199Q73 136 141 166Q191 152 244 128T300 108V340H0Z','mist')+
        path('M0 200Q31 159 87 198Q140 173 163 186T226 171Q269 141 300 158V340H0Z','side')+
        [50,116,172,230,262].map((x,i)=>rect(x,[187,172,164,151,118][i],8,109,'glass')).join('')+
        path('M300 94C143 87 335 151 131 164C-60 176 43 250 177 250Q348 248 112 340H278C401 207 177 232 104 203C26 173 314 194 270 122Q255 103 300 103Z','shade')+
        path('M300 91C143 84 335 140 131 153C-60 165 43 229 177 229Q348 227 55 340H253C388 199 177 222 104 193C26 163 314 185 270 113Q255 94 300 94Z')+
        path('M300 92C157 85 335 146 131 160C-17 170 37 209 165 223C348 243 205 289 101 340H184C373 200 193 228 98 191C47 171 288 187 256 113Q247 95 300 92Z','mist')+
        line('M300 91C143 84 335 140 131 153C-60 165 43 229 177 229Q348 227 55 340','light',3)+
        line('M300 87C143 80 335 135 131 146C-60 157 43 216 177 216Q348 214 55 327','edge',1.6)+
        [[131,146,7],[78,151,7],[44,159,8],[28,169,9],[27,180,10],[40,190,11],[63,200,12],[95,208,12],[134,214,13],[177,216,13],[207,217,13],[227,220,13],[238,225,13],[240,233,13],[232,243,13],[215,255,13],[189,270,13],[154,286,13],[109,306,13]].map(([x,y,h])=>line('M'+x+' '+y+'v'+h,'edge',1.5)).join('')+
        path('M0 292Q26 255 61 271Q97 247 132 269Q158 281 159 295L46 340H0Z')+
        path('M0 308Q41 263 73 311Q122 298 115 315L55 340H0Z','mist')
    },
    {
      rank:'10', zh:'大梅沙海滨公园', en:'Dameisha Beach Park', area:'盐田', district:'Yantian',
      note:'从椰林边望向海湾，看浪尖的白线沿着弧形沙滩一层层铺开。',
      detail:'From the palms, watch ribbons of white surf unroll along the crescent of sand.',
      art:
        path('M0 196Q52 148 109 183L162 207H0Z','side')+
        rect(0,204,300,136,'mist')+glints(92,217,.81)+glints(174,235,.93)+
        path('M300 219C218 271 10 230 0 302V340H300Z')+
        path('M300 239C210 281 45 239 0 307Q-1 317 0 322C51 245 187 297 300 239Z','side')+
        path('M300 251C205 300 26 258 0 334V340H300Z','mist')+
        path('M291 340Q204 259 212 121L203 119Q177 267 252 340Z','shade')+
        path('M274 340Q192 231 209 118L199 118Q178 272 243 340Z')+
        [[196,141,9],[195,163,10],[194,184,12],[194,205,15],[196,224,18],[198,242,21],[201,259,24],[206,275,27],[211,290,29],[218,304,31],[225,317,31],[234,329,31]].map(([x,y,w])=>line('M'+x+' '+y+'l'+w+' -6','edge',2)).join('')+
        place(205,126,.953,frond(-44,.9)+frond(-13,1.2)+frond(32,.99)+frond(72,.9)+
          group('scale(-1 1)',frond(-51,.71)+frond(-3,.57)+frond(42,1.04)+frond(66,.76))+
          circle(8,4,10,'side')+circle(-5,8,8)+circle(1,-3,7,'glass'))+
        gull(72,163,.76,-7)
    },
    {
      rank:'J', zh:'杨梅坑', en:'Yangmeikeng', area:'大鹏新区', district:'Dapeng',
      note:'沿滨海绿道往鹿嘴方向看，七娘山的山脊一直延伸到海边。',
      detail:'Look toward Luzui along the coastal greenway to see the ridges of Qiniang Mountain reach the sea.',
      art:
        path('M0 197L46 161L87 175L142 148L212 105L243 111L300 63V340H0Z','mist')+
        path('M0 204L127 186L223 124L185 167L300 112V210Z','side')+
        path('M167 205L300 135V245Z')+
        rect(0,206,300,92,'mist')+glints(28,231,.78)+glints(166,228,.78)+
        path('M0 288L300 263V340H0Z')+
        path('M0 302H300L0 323Z','side')+
        ellipse(146,291,124,6,'shadow')+wheel(78)+wheel(222)+
        line('M78 244L120 184L140 244H78M140 244L190 179L120 184M190 179L222 244M190 179L178 153H209Q225 163 209 171M120 184L111 161','shade',9,'stroke-linejoin="round" stroke-linecap="round"')+
        line('M76 242L118 182L138 242H76M138 242L188 177L118 182M188 177L220 242M188 177L176 151H207Q223 161 207 169M118 182L109 159','light',6,'stroke-linejoin="round" stroke-linecap="round"')+
        path('M88 152Q100 145 134 155L131 160L97 165Q87 163 88 152Z','shade')+
        path('M87 149Q100 142 133 152L130 157L96 162Q86 160 87 149Z')+
        circle(140,244,15,'side')+circle(139,242,11)+line('M140 244L151 260H163','edge',4)
    },
    {
      rank:'Q', zh:'东西涌海岸线', en:'Dongchong–Xichong Coast', area:'大鹏新区', district:'Dapeng',
      note:'望向岬角下的礁石，白浪把海崖底部的凹口一一勾出来。',
      detail:'Watch the white surf trace each notch at the foot of the headland.',
      art:
        path('M0 187L81 159L114 166L160 140L249 148V224H0Z','mist')+
        rect(0,204,300,136,'side')+
        path('M30 219L92 205L117 184L176 178L176 234Z')+
        path('M300 37L221 65L186 123L148 137L123 192L84 222L139 245L266 292L300 290Z','shade')+
        path('M300 37L221 65L186 123L148 137L123 192L84 222L142 232L158 171L209 130L232 103Z')+
        path('M300 37L236 128L203 148L154 242L199 212L210 228L240 181L274 169L300 115Z','side')+
        path('M300 121L263 157L228 257L255 251L270 196L298 183ZM186 130L143 153L120 211L150 196Z','mist')+
        path('M0 280Q36 243 69 235Q38 259 96 240Q130 228 124 213Q145 223 126 237Q174 253 205 230Q201 247 255 278Q177 254 129 264Q110 257 78 265Z')+
        path('M0 308Q81 258 148 275Q52 272 0 340Z M83 340Q159 270 260 299L185 304Z','mist')+
        path('M246 263L300 226V340H183L167 319L208 303Z','shade')+
        path('M246 263L300 226L278 267L233 303L167 319L208 303Z')+
        path('M277 266L234 302L211 340H197L232 300Z','side')+
        gull(88,152,.58,7)+gull(159,119,.37,3)
    },
    {
      rank:'K', zh:'七娘山', en:'Qiniang Mountain', area:'大鹏新区', district:'Dapeng',
      note:'云雾掠过山腰时，顺着露出的山脊看群峰怎样前后交叠。',
      detail:'As mist rolls across the slopes, follow the ridgelines to see how the peaks overlap.',
      art:
        path('M0 211L60 151L96 168L146 135L181 152L248 91L300 131V340H0Z','mist')+
        path('M0 240L88 164L123 179L157 116L195 58L212 83L239 152L260 126L300 165V340H0Z','shade')+
        path('M0 240L88 164L65 211L155 139L195 58L185 126L163 139L143 195L91 222L48 269Z')+
        path('M195 58L212 83L221 135L205 112L205 168L184 188L189 134Z','side')+
        path('M29 263L134 203L184 149L152 229L263 121L225 193L195 208L150 254Z','mist')+
        path('M0 248Q76 252 148 214L119 239Q220 198 297 192Q234 203 179 238L300 221V340H0Z')+
        path('M0 296L104 249L94 268L201 215L221 229L300 176V340H0Z','side')+
        path('M0 322Q98 274 211 261Q99 296 85 319Q167 281 300 259V340H0Z','mist')+
        path('M0 340Q151 324 300 255L300 278Q197 296 134 340Z')+
        path('M300 245L258 262L199 318L159 340H300Z','shade')+
        path('M300 245L259 266L238 296L222 300L199 318L256 288Z')
    }
  ];
};
