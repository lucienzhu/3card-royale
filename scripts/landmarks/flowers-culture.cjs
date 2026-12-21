'use strict';

// These plantings share the miniature bracts of the original thirteen scenes.
// Each is drawn in its own site's coordinates and layered by club.cjs.
module.exports=({path,g,mist,half,cold,bloom,tip})=>{
  // A pair of stone pots flanks the Poly Theater entrance. Only the right
  // plant has flowered; a second shoot bends back towards the steps.
  const pot=(x,spray)=>g('translate('+x+' 275)',
    path('M-1 -5L-2 -13L-7 -18L-1 -15L1 -20V-13L7 -17L1 -11L1 -5Z',cold)+
    path('M-8 -13Q-12 -19 -7 -20Q-7 -24 -3 -23Q0 -27 3 -23Q8 -23 8 -19Q13 -16 9 -12Q5 -10 3 -13L-1 -10Q-4 -14 -8 -13Z',half)+
    path('M-10 -17Q-4 -20 -3 -17Q0 -20 5 -19Q1 -16 1 -13Q-3 -16 -6 -14Z',mist)+
    spray+
    path('M-5 -17Q-1 -18 1 -15Q-4 -14 -5 -17ZM2 -16Q5 -20 8 -17Q4 -15 2 -16Z',cold)+
    path('M-7 -8H7L5 0H-5Z',cold)+path('M-7 -8H2L1 0H-5Z',half)+
    path('M-8 -9H8V-7H-8Z','#f8f7f5'));

  return {
    // A low crescent along the embankment between the stadium and the water.
    cultureCocoon:
      path('M188 279Q194 273 202 275Q207 269 212 271Q216 267 221 270Q227 266 231 270Q240 268 248 273L252 278Z',half)+
      path('M202 275Q206 270 214 272Q218 268 223 271Q231 268 235 272L226 275Z',mist)+
      bloom(216,272.1,.85,-6,0)+bloom(225.7,271,.55,5,1,.76)+
      path('M190 279Q199 274 209 276Q212 272 218 274Q224 271 230 273Q242 269 254 279Z',cold)+
      path('M181 279Q207 275 252 276L255 278L181 280Z',mist),

    // The triangular end of a bed at the foot of the Universiade facade.
    culturePrisms:
      path('M0 277L21 269H78L92 277Z',cold)+
      path('M13 274Q19 265 30 269Q34 265 42 268Q48 264 54 267Q58 262 64 265Q72 262 75 268Q82 266 86 274Z',half)+
      path('M36 271Q40 267 47 269Q54 265 58 268Q66 262 75 269L69 271Z',mist)+
      bloom(64,266.9,.94,-5,2)+tip(71.5,267.5,.8,24,1)+
      path('M41 274Q47 269 53 271Q56 267 63 269Q67 267 70 270Q75 268 80 273Z',cold)+
      path('M0 272L75 271L92 277H0Z',mist)+path('M75 271L92 277H75Z',half),

    // Low planters on the landing beside the smaller doorway at MOCAUP.
    culturePlaza:
      path('M99 270Q97 266 102 265Q103 260 107 262Q109 258 114 261Q119 259 120 264Q124 264 125 269Z',half)+
      path('M102 266Q106 261 109 264Q111 260 118 263L114 267Z',mist)+
      bloom(111,263,.96,-10,3)+tip(118,264.4,.77,41,1)+
      path('M99 268Q101 265 107 266Q111 263 115 266Q121 264 125 268Z',cold)+
      path('M98 268H125L124 273H99ZM128 268H140L139 273H129Z',half)+
      path('M98 268H120V273H99ZM128 268H136V273H129Z',mist)+
      path('M128 268Q128 265 131 265Q135 261 137 265Q140 264 140 268Z',cold),

    // A narrow ribbon follows the receding edge of the concert hall ramp.
    cultureConcert:
      path('M201 270Q204 265 213 266Q217 261 223 264Q227 260 232 261Q236 256 243 259Q248 256 253 260Q259 256 264 260Q270 257 278 264L202 273Z',half)+
      path('M219 267Q230 260 235 263Q238 258 246 260Q251 258 258 261L240 268Z',mist)+
      bloom(230,262,.58,-7,1)+bloom(240.4,260.6,.94,-5,3)+
      path('M208 269Q217 263 227 266Q229 262 234 264Q238 260 244 263Q252 259 265 263L264 266Z',cold)+
      path('M201 268L274 263V268L201 273Z',mist),

    // The near bank hides the roots of a branching vine by the drum tower.
    cultureDrum:
      path('M35 261Q30 255 37 249Q39 243 46 246Q48 240 55 244Q62 242 62 249Q70 247 72 257L72 266Z',half)+
      path('M35 251Q38 245 44 248Q48 242 53 246Q58 244 61 248Q53 247 48 252Z',mist)+
      path('M47 261L50 253L43 247L50 251L54 244L52 252L64 250L51 255L50 261Z',cold)+
      bloom(52,246.6,.95,-12,2)+bloom(63.2,251,.69,17,3)+tip(43,249,.8,-30,1)+
      path('M28 260Q29 253 38 254Q39 247 46 251Q53 247 57 253Q64 250 70 256L72 264Z',cold)+
      path('M40 260Q41 254 48 255Q49 252 55 254Q60 253 65 261Z',half),

    culturePoly:pot(49,'')+pot(251,bloom(-1,-21.7,1.03,-8,3)+
      tip(-7,-19,.83,-37)+bloom(7.2,-16.3,.57,37,1)),

    // Sunlit scrub on the slope immediately below the observatory rail.
    cultureRidge:
      path('M50 247Q56 242 62 244Q65 238 71 241Q75 237 81 240Q88 239 90 244Q94 242 102 250L99 255L57 251Z',half)+
      path('M60 246Q63 240 70 243Q75 239 79 241Q85 239 90 246L72 246Z',mist)+
      bloom(69,242.9,.57,-15,1)+bloom(79.1,241.9,1.08,9,2)+tip(87,244,.78,45,1)+
      path('M53 247Q58 243 68 245Q71 242 76 245Q81 242 87 246Q93 245 99 253Z',cold),

    // This trough is set behind the curved white parapet of the lower terrace.
    cultureTerrace:
      path('M124 229Q128 222 134 222Q136 217 143 218Q146 213 151 215Q155 211 160 214Q166 210 170 212L175 217L134 229Z',half)+
      path('M135 224Q139 218 146 220Q149 214 154 216Q160 212 165 215L158 219Z',mist)+
      bloom(142,219.3,.57,-16,1)+bloom(151.7,216.6,.98,-14,3)+tip(159,215,.68,24,1)+
      path('M130 226Q137 222 142 223Q147 217 151 219Q156 215 162 216Q166 213 172 216L135 227Z',cold)
  };
};
