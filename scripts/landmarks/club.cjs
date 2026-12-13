'use strict';

// Location and architectural references, in deck order. All relief paths are original.
// A, 4–6, K  https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf
// 2  https://www.sz.gov.cn/szzt2010/szwtt/wtcg/tycg/content/post_11128543.html
// 3  https://www.sz.gov.cn/szzt2010/szwtt/wtcg/tycg/content/post_11129078.html
// 5  https://www.sz.gov.cn/szzt2010/szwtt/wthd/content/post_13019571.html
// 7  https://wtl.sz.gov.cn/ztzl_78228/zdly/sstsg/gzdt_81822/content/post_11202989.html
// 8  https://wtl.sz.gov.cn/ztzl_78228/zdly/ssmsg/gzdt_81831/content/post_10986220.html
// 9  https://www.sz.gov.cn/szzt2010/szwtt/wtcg/whcg/content/mpost_11131232.html
// 10 https://www.sz.gov.cn/cn/xxgk/zfxxgj/gqdt/content/post_12231977.html
//    https://www.archina.com/index.php?a=show&g=works&id=6691&m=index
// J  https://weather.sz.gov.cn/qixiangfuwu/kepufuwu/kepujidi/shenzhenshitianwentai/mindex.html
// Q  https://zjj.sz.gov.cn/szszfhjsjwzgkml/szszfhjsjwzgkml/qt/gzdt/content/post_12746367.html

module.exports = ({path, rect, circle, ellipse, group, repeat, line}) => {
  // Ribs on a ruled surface. The two edges can have different vanishing points.
  const ribs = (count, a, b, c, d, ink = 'light', weight = 1.25) => {
    const point = (from, to, t) => from.map((x, i) => +(x + t * (to[i] - x)).toFixed(1)).join(' ');
    return line(repeat(count, i => {
      const t = (i + 1) / (count + 1);
      return 'M' + point(a, b, t) + 'L' + point(c, d, t);
    }), ink, weight);
  };

  return [
    {
      rank:'A', zh:'华润大厦', en:'China Resources Tower', area:'南山', district:'Nanshan',
      note:'从深圳湾畔望向「春笋」，沿着外墙的银色竖线一直看到塔尖。',
      detail:'From the waterfront at Shenzhen Bay, follow the silver ribs of the Bamboo Shoot up to its tip.',
      art:
        path('M135 307V278H159V263L182 260V306H201V247L208 244H226V296H244V275H254V266H275V300H300V340H120Z','mist') +
        path('M95 133C132 178 149 246 156 340H75Z','shadow') +
        path('M95 133C61 171 50 260 66 323H124C140 260 129 171 95 133Z') +
        path('M95 133C126 194 104 275 79 323H124C140 260 129 171 95 133Z','shade') +
        path('M95 133C60 183 71 278 104 323H89C64 273 54 194 95 133Z','side') +
        line('M95 133C67 183 65 269 76 316M95 133C79 187 80 265 86 315M95 133C89 190 91 267 96 312M95 133C114 187 111 263 105 312M95 133C125 187 123 262 116 308','light',2) +
        line('M95 133Q67 197 111 222M95 133Q123 197 80 222M62 275Q63 304 120 320M129 275Q127 303 71 320','light',1.45) +
        path('M0 340Q38 284 179 291Q128 296 112 340Z') +
        path('M6 340Q59 290 179 291Q130 297 108 340Z','side') +
        path('M23 340Q80 294 179 291Q97 297 55 340Z','light') +
        path('M122 340C172 299 232 303 300 282V340Z','mist') +
        path('M133 340C188 305 254 319 300 286V300C245 330 184 311 133 340Z','light')
    },
    {
      rank:'2', zh:'深圳湾体育中心', en:'Shenzhen Bay Sports Center', area:'南山', district:'Nanshan',
      note:'从高处俯看「春茧」，屋顶的菱形网格绕着椭圆形开口逐渐收紧。',
      detail:'Seen from above, the diamond lattice of the Spring Cocoon tightens around an oval opening.',
      art:
        path('M0 302L300 256V340H0Z','mist') +
        path('M0 318Q177 296 300 270Q185 312 0 332Z','light') +
        path('M20 295C231 325 295 257 294 218Q256 289 20 279Z','shadow') +
        path('M14 285C54 246 208 186 290 199C284 270 181 293 14 285Z','shade') +
        ribs(17,[65,262],[268,209],[65,282],[268,244],'side',2.4) +
        path('M8 287C60 246 85 155 207 132C255 123 293 158 291 211C241 257 178 229 8 287Z') +
        path('M8 287Q95 251 154 201Q211 176 269 171Q289 184 291 211C241 257 178 229 8 287Z','side') +
        path('M8 287Q133 233 192 221Q254 212 284 175L291 211C238 264 155 234 8 287Z','glass') +
        line('M26 274Q115 211 163 145M57 269Q143 210 188 137M93 258Q175 193 214 132M125 251Q196 200 238 134M157 245Q227 192 260 144M187 240Q243 200 276 159M222 236Q259 209 286 179M251 232Q277 216 291 199','light',1.8) +
        line('M53 239Q69 260 81 262M73 214Q85 249 109 254M90 194Q107 236 137 249M106 179Q131 226 167 243M124 165Q142 207 195 239M141 155Q157 201 225 236M169 142Q193 196 253 230M194 136Q222 193 273 223M219 131Q251 183 290 210M248 137Q265 164 288 183','light',1.5) +
        path('M117 207C142 160 224 131 261 157C226 187 179 200 117 207Z','light') +
        path('M127 201C155 164 218 142 254 158Q216 196 127 201Z','shade') +
        path('M134 198Q204 178 249 160Q214 193 134 198Z','side') +
        line('M8 287C178 229 241 257 291 211','light',3.5) +
        path('M64 340Q226 318 300 274V287Q227 329 119 340Z')
    },
    {
      rank:'3', zh:'深圳大运中心', en:'Shenzhen Universiade Center', area:'龙岗', district:'Longgang',
      note:'隔着湖看大运中心，水晶般的尖角在水里又拼出一排倒影。',
      detail:'Look across the lake for a second row of crystal peaks reflected in the water.',
      art:
        path('M0 250Q56 190 94 208L171 179Q259 132 300 192V280H0Z','mist') +
        path('M0 257L300 242V340H0Z','glass') +
        path('M2 256L24 224L42 229L77 189L89 222L109 214L123 255Z') +
        path('M2 256L42 229L28 255M42 229L77 189L70 254M70 254L109 214L89 254Z','side') +
        path('M89 256L102 170L128 179L176 84L198 145L251 112L244 168L291 160L272 253Z') +
        path('M89 256L128 179L111 247L176 84L174 251L198 145L244 168L251 112L216 248L291 160L272 253Z','side') +
        path('M89 256L111 247L102 170M174 251L176 84L198 145M216 248L244 168L291 160Z','shade') +
        path('M111 247L154 199L176 84M174 251L216 248L244 168M244 168L256 236L291 160Z','glass') +
        line('M102 170L111 247L176 84L174 251L198 145L244 168L216 248L291 160M128 179L154 199L174 251L208 192L244 168M154 199L198 145L216 248','light',2.3) +
        path('M0 257L228 244L300 248V252L0 264Z') +
        path('M46 263L77 288L90 265L108 279L112 258L131 284L175 332L190 301L197 309L220 267L252 289L247 265L292 279L270 254Z','side','opacity=".55"') +
        line('M16 272H113M218 270H286M113 282H183M155 301H212M48 314H193M120 322H260','light',2.5)
    },
    {
      rank:'4', zh:'何香凝美术馆', en:'He Xiangning Art Museum', area:'南山', district:'Nanshan',
      note:'沿着水池边的白色栏杆走向入口，看看树影怎样落在白墙上。',
      detail:'Follow the white railings beside the pool and watch the shadows of the trees cross the gallery walls.',
      art:
        path('M0 256V159Q13 127 50 148Q69 126 92 164Q138 137 150 205Q172 181 188 207V256Z','mist') +
        path('M206 254Q223 201 220 159Q191 175 177 152Q160 117 184 105Q171 73 222 67Q244 36 270 67Q293 59 300 73V233Z','mist') +
        path('M21 256L39 218L35 194L12 168L38 189L43 146L47 194L75 168L45 207L44 254ZM258 225L274 133L250 97L277 123L288 87L283 145L300 131V142L282 162L280 226Z','side') +
        path('M0 260L300 232V340H0Z','glass') +
        path('M25 254V208L93 183L210 191L269 185V245Z','side') +
        path('M45 245V201L172 189V238Z','shade') +
        ribs(11,[45,201],[172,189],[45,245],[172,238],'light',1.9) +
        path('M32 207V188L154 171V191Z') +
        path('M140 244V143L202 129L261 143V244Z') +
        path('M202 129L261 143V244L202 242Z','side') +
        path('M152 242V159L191 152V242Z','glass') +
        path('M152 242V159L191 152V157L157 164V242Z','shade') +
        line('M168 161V242M180 158V241M156 184L191 179M156 205L191 201','light',1.7) +
        path('M117 245V203L183 195L219 199V205L129 211V245Z') +
        path('M129 211L183 204V242L129 245Z','shade') +
        path('M138 216L176 213V242L138 245Z','side') +
        path('M0 340L128 242L201 238L270 340Z') +
        path('M0 340L128 242L150 242L71 340ZM201 238L270 340H238Z','side') +
        ribs(10,[128,242],[5,340],[201,238],[258,340],'mist',1.6) +
        line('M0 302L128 231H143M264 340L203 225H190','shade',4) +
        line('M0 300L128 229H143M262 340L202 224H190','light',4) +
        ribs(6,[0,301],[128,230],[0,340],[128,244],'light',3) +
        ribs(5,[202,225],[262,340],[202,241],[234,340],'light',3)
    },
    {
      rank:'5', zh:'深圳市当代艺术与城市规划馆', en:'Museum of Contemporary Art and Urban Planning', area:'福田', district:'Futian',
      note:'站在「两馆」的玻璃幕墙前，顺着金属折面的棱线找入口。',
      detail:'Stand by the glass facade and follow the folds of the metal skin to the entrance.',
      art: group('translate(0 34) scale(1 0.9)',
        path('M0 279L300 252V340H0Z','mist') +
        path('M18 287L119 238L300 255V287L130 321Z','shadow') +
        path('M24 272V176L180 105L275 146V258L152 290Z','glass') +
        path('M24 272V176L152 210V290Z','shade') +
        ribs(10,[24,176],[152,210],[24,272],[152,290],'side',1.5) +
        ribs(11,[152,210],[275,146],[152,290],[275,258],'light',1.6) +
        ribs(5,[152,210],[152,290],[275,146],[275,258],'light',1.25) +
        path('M24 272L66 202L117 185L187 229L151 290L131 255L80 249Z','side') +
        path('M24 272L66 202L80 249Z') +
        path('M131 255L117 185L187 229L151 290Z') +
        path('M151 290L187 229L233 199L192 258Z','shade') +
        path('M15 162L175 96L284 132L235 209L151 241L78 197L31 203Z') +
        path('M15 162L175 96L150 151Z','mist') +
        path('M31 203L15 162L78 197L152 187L151 241L235 209L284 132L210 156L175 96L152 187L78 197Z','side') +
        path('M151 241L210 156L284 132L235 209Z','glass') +
        path('M151 241L78 197L152 187ZM235 209L284 132L271 202L218 235Z','shade') +
        line('M15 162L150 151L175 96M78 197L150 151L152 187L151 241L210 156L284 132M150 151L210 156','light',1.75) +
        path('M0 286L152 307L300 273V277L152 314L0 292Z') +
        line('M12 340L103 307M184 306L262 340','side',1))
    },
    {
      rank:'6', zh:'深圳音乐厅', en:'Shenzhen Concert Hall', area:'福田', district:'Futian',
      note:'走进音乐厅的大厅，仰头看一簇簇钢柱怎样分枝，托起整片屋顶。',
      detail:'Look up in the foyer to see the steel columns branch out beneath the roof.',
      art:
        path('M0 169L136 134L300 52V340H0Z','glass') +
        ribs(15,[0,192],[300,109],[0,306],[300,290],'light',2) +
        ribs(8,[0,169],[0,323],[300,52],[300,290],'light',1.5) +
        path('M0 302L300 277V340H0Z') +
        path('M0 169L136 134L300 52V106L141 194L0 189Z','side') +
        ribs(10,[142,135],[300,52],[142,194],[300,106],'light',1.25) +
        path('M0 170L136 137L152 143L0 181Z') +
        path('M0 271Q47 253 60 219Q85 168 126 205Q141 216 146 258L111 295L0 309Z','side') +
        path('M0 271Q82 258 146 221V258Q73 290 0 296Z') +
        line('M0 294Q83 282 145 256M0 282Q76 269 144 242','side',2) +
        path('M105 340Q180 317 187 267Q192 219 177 191Q162 162 86 154L110 147Q161 150 181 171Q172 142 153 123L173 112L197 159L207 94L219 88L213 159L254 75L271 66Q252 119 226 157L300 88V104Q216 173 212 215Q205 286 260 328Z','shade') +
        path('M114 340Q199 302 189 206Q183 169 84 156L98 151Q168 157 182 184Q177 150 150 125L160 119Q187 149 192 179L206 96L213 90L201 184Q214 164 231 130L252 75L261 70Q243 137 210 179L300 94V100Q211 176 207 211Q192 292 233 340Z') +
        path('M140 340Q205 300 192 191Q214 294 191 340Z','glass') +
        path('M300 181Q255 198 254 233Q248 265 300 279V290Q202 275 218 227Q233 186 300 171Z','light')
    },
    {
      rank:'7', zh:'深圳图书馆北馆', en:'Shenzhen Library North Branch', area:'龙华', district:'Longhua',
      note:'顺着外墙的菱形石片望上去，留意每一排石片下缘的细小阴影。',
      detail:'Look up the diamond-patterned facade for the fine shadow beneath each row of stone panels.',
      art: group('translate(0 31) scale(1 0.909)',
        path('M0 270L300 247V340H0Z','mist') +
        path('M29 274L163 239L300 252V278L217 311Z','shadow') +
        path('M34 266V167L197 103L268 135V270L194 295Z','glass') +
        path('M194 295V190L268 165V270Z','shade') +
        ribs(19,[34,217],[194,241],[34,266],[194,295],'light',1.4) +
        ribs(9,[194,241],[268,216],[194,295],[268,270],'side',1.25) +
        path('M23 165L193 100L278 130V229L193 261L23 227Z') +
        path('M193 100L278 130V229L193 261Z','side') +
        group('matrix(1 .087 0 1 23 164)',repeat(8, i => {
          const h = 8 + i * 1.35;
          const x = 10.5 + 21 * i;
          return repeat(4, j => {
            const y = +(64 + i * 2.25 - (j + .95) * 2 * h).toFixed(1);
            return group('translate('+x+' '+y+') scale(1 '+(h/10).toFixed(2)+')',
              path('M0 -10L10.5 0L0 10L-10.5 0Z','glass') +
              path('M-10.5 0L0 -10L10.5 0L0 6Z') +
              path('M-10.5 0L0 6L0 10Z','side'));
          });
        })) +
        ribs(8,[193,100],[278,130],[193,261],[278,229],'paper',2.3) +
        path('M23 163L193 98L278 129L193 104L23 168ZM23 222L193 254L278 224V230L193 263L23 228Z') +
        path('M0 296L193 322L300 286V290L193 329L0 303Z','light'))
    },
    {
      rank:'8', zh:'深圳美术馆（新馆）', en:'Shenzhen Art Museum (New Building)', area:'龙华', district:'Longhua',
      note:'站在雕塑广场中央，抬头看悬挑的展厅怎样把天空框成一幅画。',
      detail:'From the sculpture plaza, look up at the patch of sky framed by the overhanging galleries.',
      art: group('translate(0 15) scale(1 0.956)',
        path('M0 291L300 257V340H0Z','mist') +
        path('M26 278L165 249L300 267V288L148 304Z','shadow') +
        path('M32 278V192L153 165L274 183V260L159 283Z','glass') +
        ribs(17,[32,192],[274,183],[32,278],[274,260],'light',1.7) +
        path('M20 278V154L185 117L287 141V207L243 218V278L174 293V215L68 201V285Z') +
        path('M174 293V215L184 174L287 141V207L243 218V278Z','side') +
        path('M68 201L174 215L243 218L287 207L159 191Z','shade') +
        path('M69 201L113 197V269L68 285Z','side') +
        path('M186 223L232 216V272L186 281Z','glass') +
        ribs(5,[186,223],[232,216],[186,281],[232,272],'light',2) +
        repeat(8,i => {
          const x = 20 + 20 * i, y = 154 - 4.5 * i, h = 40 + i * 7.6;
          return path('M'+x+' '+y+'l20 -4.5 -20 '+h+'Z','mist');
        }) +
        path('M20 154L185 117L287 141L174 215L185 125Z','paper') +
        line('M20 154L185 117L287 141','mist',1.75) +
        ribs(7,[184,119],[287,141],[174,211],[287,207],'mist',2.2) +
        path('M0 287L154 304L300 266V277L154 320L0 296Z') +
        path('M0 296L154 320L300 277V281L154 327L0 300Z','side') +
        ellipse(116,281,33,4,'shadow') +
        path('M117 281C74 261 123 243 102 219C158 243 103 263 123 281Z','shade') +
        path('M115 281Q76 264 101 242Q90 267 115 264Q143 260 129 233Q171 266 115 281Z','glass'))
    },
    {
      rank:'9', zh:'海上世界文化艺术中心', en:'Sea World Culture and Arts Center', area:'南山', district:'Nanshan',
      note:'沿室外大阶梯走上屋顶，看看三个白色展亭各自朝向哪一片风景。',
      detail:'Take the outdoor stairs to the roof and see which view each of the three white pavilions faces.',
      art:
        path('M0 222Q68 176 119 191L169 151L224 180Q269 164 300 201V340H0Z','mist') +
        path('M0 264L300 234V340H0Z','glass') +
        path('M14 264V206L173 162L285 203V268L123 294Z') +
        path('M123 294V235L285 203V268Z','shade') +
        ribs(18,[123,235],[285,203],[123,294],[285,268],'paper',2.5) +
        path('M14 206L173 162L285 203L123 235Z','mist') +
        path('M94 194V149L163 131L213 144V187L137 204Z') +
        path('M163 131L213 144V187L163 181Z','side') +
        path('M30 207V173L91 158L169 177V207L110 226Z') +
        path('M110 226V192L169 177V207Z','side') +
        path('M36 178L104 195V220L36 204Z','glass') +
        path('M180 217V171L244 155L282 169V205L220 222Z') +
        line('M94 149L163 131L213 144M30 173L91 158L169 177M180 171L244 155L282 169','mist',1.75) +
        path('M220 222V184L282 169V205Z','side') +
        path('M225 188L277 175V201L225 216Z','glass') +
        path('M0 303L103 228L146 235L64 316Z','side') +
        path('M0 307L103 228L134 234L48 314Z') +
        ribs(14,[0,307],[103,228],[48,314],[134,234],'edge',1.55) +
        path('M0 302L105 223L105 230L0 312ZM50 311L135 229V237L51 319Z') +
        path('M0 314L61 320L300 275V282L61 329L0 324Z') +
        line('M170 323H258M92 333H189M233 306H300','light',2.4)
    },
    {
      rank:'10', zh:'坪山大剧院', en:'Pingshan Theater', area:'坪山', district:'Pingshan',
      note:'沿着外墙上的斜线往上看，透过玻璃能望见通向空中花园的步道。',
      detail:'Trace the diagonal across the facade to spot the walkway to the elevated garden behind the glass.',
      art: group('translate(0 21) scale(1 0.938)',
        path('M0 276L300 254V340H0Z','mist') +
        path('M36 277L138 251L300 270V289L199 313Z','shadow') +
        path('M33 271V159L192 116L270 139V272L192 297Z','glass') +
        path('M192 116L270 139V272L192 297Z','shade') +
        ribs(17,[33,183],[192,137],[33,271],[192,297],'light',1.6) +
        ribs(8,[192,148],[270,162],[192,297],[270,272],'side',1.9) +
        path('M23 154L192 110L280 134V162L192 144L170 146L23 243Z') +
        path('M192 110L280 134V162L192 144Z','side') +
        repeat(12,i => repeat(10-Math.floor(i*.75),j =>
          circle(32+i*13,160-i*3.3+j*7.4,1.25,'edge'))) +
        path('M25 246L170 151H191V155L172 157L25 252Z','shade') +
        path('M24 255L169 166L191 164V177L172 178L24 263Z') +
        path('M63 265L184 196L279 211V263L192 288Z') +
        path('M192 198L279 211V263L192 288Z','side') +
        path('M178 194Q176 175 194 180Q202 148 226 174Q251 166 251 190Q267 185 271 209Z','mist') +
        line('M201 199L206 172M206 189L217 178M239 203L235 181M238 197L245 187','edge',1.5) +
        ribs(6,[192,200],[279,212],[192,288],[279,263],'paper',1.3) +
        path('M0 295Q166 338 300 288V307Q176 353 0 304Z'))
    },
    {
      rank:'J', zh:'深圳市天文台', en:'Shenzhen Observatory', area:'大鹏新区', district:'Dapeng',
      note:'从西涌海边往山上望，白色观测圆顶就立在海岸线的转弯处。',
      detail:'Look up from Xichong Beach for the white observatory dome above the bend in the coast.',
      art:
        circle(251,66,29,'mist') +
        path('M0 240H300V340H0Z','glass') +
        path('M0 241Q18 209 45 229Q71 207 116 240Z','mist') +
        line('M0 247H116M22 255H70M0 269H65M33 291H96M4 319H48','light',2) +
        path('M61 340L83 284L112 262L116 231L159 208L218 192L262 213L300 202V340Z','side') +
        path('M61 340L83 284L112 262L104 301L124 277L161 233L145 278L92 340ZM142 340L231 221L202 284L177 302L175 340Z','mist') +
        path('M145 212V143H243V212Q195 233 145 212Z') +
        path('M201 222Q232 219 243 212V143H201Z','side') +
        ellipse(194,147,49,13,'shade') +
        path('M145 144A49 49 0 0 1 243 144Q194 164 145 144Z') +
        path('M194 95Q237 103 243 144Q230 152 203 154Q224 103 194 95Z','side') +
        path('M179 97Q146 111 149 146L165 150Q162 108 190 95Z','shade') +
        line('M189 95Q159 109 165 150M176 98Q146 112 148 145','light',3) +
        path('M145 168Q192 185 243 168V180Q194 199 145 179Z','shade') +
        ribs(9,[145,166],[243,166],[145,190],[243,190],'paper',2.2) +
        path('M129 206Q193 232 259 206V218Q192 245 129 217Z') +
        path('M107 340L226 270L151 250L262 215L300 221V233L205 250L283 266L180 340Z','shade') +
        path('M80 340L220 269L142 249L260 213L300 217V223L184 249L262 266L144 340Z') +
        ribs(13,[80,340],[220,269],[144,340],[262,266],'side',2) +
        line('M87 330L220 262L142 241L259 205M201 249L270 264L157 336','light',2.1)
    },
    {
      rank:'Q', zh:'深圳科学技术馆', en:'Shenzhen Science and Technology Museum', area:'光明', district:'Guangming',
      note:'从公园一侧望去，银色外墙在中庭前卷起，露出一整面玻璃。',
      detail:'From the park, look for the silver facade curling up to reveal the glass atrium.',
      art: group('translate(0 10) scale(1 0.971)',
        path('M0 271Q168 253 300 264V340H0Z','mist') +
        ellipse(154,274,138,23,'shadow') +
        path('M33 210C45 124 272 111 274 201L258 258Q151 295 55 264Z','glass') +
        path('M46 244Q212 195 273 180L267 225Q174 246 107 276L54 265Z','shade') +
        ribs(17,[51,196],[274,149],[68,266],[257,257],'light',1.6) +
        path('M58 268C38 242 7 209 14 193C28 163 160 102 237 117Q299 130 286 188C276 218 262 254 244 265C173 294 144 266 189 240C228 217 261 182 236 170C201 155 22 230 58 268Z') +
        path('M58 268Q30 230 15 202Q59 166 152 153C224 141 267 142 285 164C275 212 236 227 189 240C229 217 261 182 236 170C201 155 22 230 58 268Z','side') +
        path('M189 240Q278 211 286 171Q275 248 244 265Q174 291 170 266Q240 252 255 225Z','glass') +
        repeat(7,i => line('M'+(15+i*3.8)+' '+(195+i*6.5)+'C'+(77-i*6)+' '+(147+i*7)+' 236 '+(93+i*7)+' '+(285-i*5.5)+' '+(152+i*5),'light',1.75)) +
        line('M58 268C22 230 201 155 236 170C261 182 228 217 189 240Q131 279 218 274M169 260Q253 234 280 198M173 268Q247 249 272 224','light',2.8) +
        path('M0 289Q106 324 300 272V285Q97 326 0 303Z','light') +
        path('M16 340Q195 317 300 294Q236 320 134 340Z'))
    },
    {
      rank:'K', zh:'深圳市民中心', en:'Shenzhen Civic Center', area:'福田', district:'Futian',
      note:'从莲花山顶向南看，方塔和圆塔从市民中心起伏的屋顶上探出头来。',
      detail:'Look south from Lianhua Hill for the square and round towers rising above the undulating roof.',
      art:
        path('M0 255V202H17V181H34V203H56V189H84V231H123V193H154V146H170V212H223V171H246V195H259V159H275V204H300V272Z','mist') +
        path('M0 264L300 256V340H0Z') +
        path('M0 280L71 247L259 246L300 284L159 281Z','shadow') +
        path('M13 242V195L151 221L289 188V247L151 272Z','glass') +
        path('M13 206Q64 248 151 225Q213 204 289 201V227Q242 214 153 246Q52 264 13 222Z','shade') +
        ribs(33,[13,207],[289,199],[13,244],[289,248],'light',1.85) +
        path('M14 224L151 251L289 221V245L151 272L14 244Z') +
        path('M90 259V149L125 142L148 147V263Z') +
        path('M125 142L148 147V263L125 264Z','shade') +
        ribs(10,[90,149],[90,259],[125,142],[125,264],'side',1.6) +
        path('M164 149H219V258Q191 271 164 258Z','side') +
        path('M164 149H193V264Q174 262 164 258Z','paper') +
        ellipse(191.5,149,27.5,8,'light') +
        ellipse(191.5,149,23,5,'mist') +
        repeat(9,i=>line('M164 '+(155+i*11)+'q27 14 55 0','side',1.3)) +
        path('M0 182C106 264 214 136 300 190L286 211C210 198 93 274 22 215Z','shade') +
        path('M0 182C106 248 209 140 300 190Q286 195 273 204C171 183 105 272 19 206Z') +
        path('M0 182C100 257 208 138 300 190C188 158 118 269 15 201Z','side') +
        line('M0 182C106 248 209 140 300 190','light',3.1) +
        path('M0 324L126 270L173 270L300 320V340L174 275H126L0 340Z','side') +
        path('M40 340L130 270H168L260 340Z','mist') +
        ribs(8,[130,270],[40,340],[168,270],[260,340],'light',2.5)
    }
  ];
};
