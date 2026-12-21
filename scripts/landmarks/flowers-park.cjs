'use strict';

// Park plantings in the local coordinates of the bank, promenade or grove.
module.exports=({path,mist,half,cold,bloom,tip})=>({
  // Lizhi Park. A clipped hedge just behind the lakeside rail, between palms.
  parkLizhi:
    path('M213 265Q217 258 224 259Q229 253 237 255Q242 251 248 255Q259 252 263 258Q271 257 274 266L265 275H229Z',half)+
    path('M227 258Q233 254 237 257Q242 251 249 255L257 256Q252 262 245 263Z',mist)+
    bloom(241.6,256.4,.97,-9,3)+tip(248.1,256.3,.74,22,1)+
    path('M222 264Q227 258 233 260Q237 256 242 258Q249 256 253 259Q260 257 265 263L260 276H229Z',cold),

  // Honghu. Keep the flower behind the bank on the right, away from the lotus heads.
  parkHonghu:
    bloom(-17,-24.4,.94,16,2)+tip(-23,-26.3,.71,-27,1)+
    path('M-25 -24Q-21 -27 -16 -23Q-12 -24 -9 -21L-16 -16Z',half),

  // Talent Park. A distant bank of flowers below the trees. The peacocks
  // and the metal balustrade cross in front of the far shore.
  parkPeacock:
    path('M19 222Q26 209 36 210Q40 204 46 205Q55 200 60 204Q64 200 72 203Q79 200 85 205Q93 203 99 210L45 220Z',half)+
    path('M37 211Q41 204 49 206Q53 201 58 205Q65 202 72 207Z',mist)+
    bloom(53.5,205.8,.86,-5,0)+tip(52.4,205.6,.86,-18)+bloom(62.9,205,.46,-12,1,.88)+
    path('M28 222Q34 209 43 211Q48 206 56 208Q61 205 66 207Q73 205 82 210L41 223Z',cold),

  // Fairy Lake. A sprig behind the foreshore rocks, with two distinct shoots.
  parkFairyLake:
    path('M60 267L54 257L48 254L52 254L49 247L56 256L64 252L68 246L67 251L73 250L58 258L63 266Z',cold)+
    path('M55 261Q47 261 43 255Q43 249 47 249Q47 244 54 246L57 251Q60 246 64 247Q68 243 71 247Q76 246 76 251Q78 257 71 257L65 262Z',half)+
    path('M55 256Q60 250 66 253Q71 250 77 254Q72 257 70 266L58 261Z',mist)+
    bloom(66.7,248.6,1.03,-17,2)+tip(74,247.1,.9,19,1)+tip(60.9,250.4,.79,-28)+
    path('M52 263Q53 259 59 258Q59 252 64 252L65 257Q65 251 72 252Q72 255 69 256Q75 254 80 259L66 267Z',cold)+
    path('M65 252Q63 247 59 249Q60 253 65 252ZM66 252Q68 249 72 250Q71 253 66 252Z',half),

  // Wutong. A long low thicket along the base of the mountain.
  parkWutong:
    path('M173 276Q183 267 195 267Q202 262 211 265Q217 260 224 262Q230 256 237 260Q244 257 249 262L272 281H172Z',half)+
    path('M187 270Q194 264 201 267Q205 262 213 264Q224 259 232 263L211 271Z',mist)+
    bloom(218,264.4,.95,-12,3)+bloom(207,266,.59,-6,1,.83)+tip(225.8,262.2,.81,23,1)+
    path('M161 281Q178 272 194 272Q198 267 207 268Q214 264 221 266Q230 261 236 265Q242 261 249 266L261 281Z',cold)+
    path('M143 281Q174 271 197 277Q206 272 216 274Q226 269 241 273L253 281Z',mist),

  // Xiwan. A box at the boardwalk entrance, on the dry side of the handrail.
  parkBoardwalk:
    path('M0 204Q3 197 8 198Q12 193 18 196Q24 194 25 198Q29 196 33 200Q37 199 40 205L33 209H0Z',cold)+
    path('M4 201Q10 193 16 198Q22 195 26 199Q33 198 36 204L12 206Z',mist)+
    bloom(15.9,197.6,.98,6,2)+bloom(25.4,199.1,.64,18,1)+
    path('M0 205Q5 199 11 201Q15 198 21 201Q27 199 31 203Q37 201 40 206Z',half)+
    path('M0 204L37 203L34 211L0 212Z',cold)+path('M0 204L31 203V211L0 212Z',mist),

  // Dameisha. A sliver of planting behind the line separating the park and sand.
  parkDameisha:
    path('M221 250Q227 241 237 242Q243 237 248 240Q253 235 261 238Q270 234 276 239Q284 237 294 246V251Z',half)+
    bloom(252.3,239.8,.96,-9,0)+tip(253.6,239.4,.87,19)+bloom(264.5,238.2,.61,7,1,.86)+
    path('M228 249Q232 241 243 244Q251 239 260 242Q267 237 276 242Q282 240 296 248Z',cold)+
    path('M221 247L294 243V246L221 250Z',mist),

  // Luzui. A woody stem comes in from the lookout, behind the near rock ledge.
  parkLookout:
    path('M301 262L290 249L279 243L271 233L261 230L267 229L264 218L275 234L281 237L282 228L287 222L284 239L293 248L301 251Z',cold)+
    path('M264 230Q259 225 263 222Q262 218 268 217Q275 216 276 221Q280 218 281 225L275 235Z',half)+
    path('M281 244Q276 238 279 233Q285 232 285 238Q286 231 294 230Q298 234 296 238Q302 236 303 241V259L288 253Z',half)+
    path('M274 235Q269 226 273 223Q279 224 276 232Q280 227 285 229Q282 235 274 235Z',mist)+
    bloom(266,221.6,1.04,-21,3)+tip(275.1,219,.89,18)+tip(263.8,226.2,.77,-37,1)+
    path('M268 224Q273 223 273 229Q269 229 268 224ZM277 238Q273 232 265 235Q270 241 277 238Z',cold),

  // Xichong. Wind-pruned foliage entering from the viewer's side of the beach.
  parkXichong:
    path('M0 251Q9 248 13 254Q22 250 24 255Q31 253 37 260Q48 262 57 281H0Z',half)+
    path('M0 279L12 269L19 255L15 267L25 261L38 244L34 255L49 253L31 258L26 264L18 270L8 281Z',cold)+
    path('M18 266Q13 254 17 247Q25 248 23 258Q27 242 35 245Q39 241 44 245Q51 243 54 251Q44 258 35 254L25 265Z',mist)+
    path('M30 256Q33 250 36 248Q42 251 49 246Q47 250 39 250Z',half)+
    bloom(40.3,246.8,1.1,-10,2)+tip(48.6,246.7,.94,45,1)+tip(32.4,249.8,.85,-41)+
    path('M33 255Q36 249 42 250Q41 254 33 255ZM31 258Q25 255 27 250Q33 251 31 258ZM25 267Q35 257 41 263Q30 262 25 267Z',cold)+
    path('M0 281V257Q12 253 16 264Q26 262 28 267Q37 263 43 273Q58 272 70 281Z',cold)+
    path('M0 295V272Q12 269 23 274Q36 271 46 277L76 281Q42 284 31 289Z',mist)+
    path('M0 312V284Q20 279 53 282L35 291L59 288Z','#f7f6f1'),

  // Qiniang. A tapered bed echoes the oblique steps in front of the museum.
  parkGeopark:
    path('M56 254Q61 246 68 248Q76 240 82 245Q88 241 93 246Q101 244 109 254Z',half)+
    bloom(78.3,246,.96,-7,3)+tip(86.8,246.4,.77,26,1)+
    path('M59 254Q64 248 70 249Q75 245 79 248Q84 246 88 249Q96 247 100 253Z',cold)+
    path('M47 251L111 249L103 254H47Z',mist)+path('M47 253L103 252L107 250L103 255H47Z',half)
});
