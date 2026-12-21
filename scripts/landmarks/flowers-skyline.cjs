'use strict';

// Planting is drawn in the perspective of each location. The bay bridge and
// container port are framed from the near bank, separate from the horizon.
module.exports=({path,g,put,mist,half,cold,bloom,tip})=>{
  const chalk='#f7f6f2';
  const leaf=(x,y,k,r,ink)=>put(x,y,k,r,
    path('M0 0Q-4 -4 .3 -9Q4 -4 0 0Z',ink)+path('M0 0L.3 -9Q4 -4 0 0Z',half,.65));
  const spray=(x,y,k,r)=>put(x,y,k,r,
    leaf(-1,.6,.65,-66,cold)+leaf(-1,.7,.58,22,mist)+leaf(.2,.4,.55,86,cold)+
    tip(-2,-1,1,-28)+tip(1.2,-.1,.73,18,1)+leaf(-1,1,.4,-117,half));
  const hedge=(x,y,k,r)=>put(x,y,k,r,
    path('M-16 3Q-15 -1 -12 0Q-9 -5 -5 -3Q-3 -6 1 -4Q4 -5 6 -3Q12 -4 15 2L14 4H-16Z',half)+
    path('M-11 3Q-11 -2 -6 -2Q-5 -4 1 -2Q4 -4 8 -2Q13 -1 13 3Z',mist));
  return {
    // Ping An. A sunken ribbon of planting between the trees and the colonnade.
    skylinePingAn:
      path('M63 281L80 275H119L111 281Z',cold)+
      hedge(99,275,1,0)+bloom(99,273.4,.84,-4,2)+bloom(108,274.2,.49,12,1,.79)+
      path('M78 280Q85 275 91 277Q95 273 101 276Q109 274 116 277L110 281H76Z',half)+
      path('M79 278H116L112 281H71Z',mist)+path('M77 277H117L115 278.3H74Z',chalk),
    // Shekou. A roof terrace following the rising line of the low wing.
    skylineQuay:
      g('translate(248 240) rotate(-3.8)',
        path('M-28 0Q-26 -3 -21 -2Q-15 -6 -10 -3Q-6 -5 -1 -3Q1 -6 5 -4Q12 -5 13 -2Q19 -4 23 0V2H-28Z',half)+
        bloom(-4,-2.9,.84,-7,3)+bloom(6,-3.3,.53,6,0)+
        path('M-19 1Q-16 -2 -11 -1Q-6 -3 -3 -1Q3 -3 8 -1Q10 -2 17 1Z',cold)),
    // A shoot from the coastal footpath, well in front of the working quay.
    skylineYantian:
      path('M300 265Q287 275 276 293L260 309L300 296Z',mist)+
      path('M300 304L291 289L278 277L267 261L278 274L279 266L281 276L292 284L289 268L293 275L300 267L294 278Z',cold)+
      leaf(291,283,1.19,-47,half)+leaf(289,281,1.26,25,mist)+
      leaf(280,276,.96,-15,half)+leaf(275,275,.88,-100,mist)+
      leaf(272,268,.99,-75,cold)+spray(268,262,1.26,-21)+
      spray(278,267,.91,28)+leaf(296,293,1.87,-85,half)+leaf(296,293,1.45,8,cold)+
      path('M300 280Q290 280 288 290Q280 284 274 292Q285 302 300 298Z',mist),
    // T3 viewed from outside the airfield. A parapet flower box in the near
    // corner is separated from the apron by its own bright coping.
    skylineAirport:
      path('M0 273H52L46 281H0Z',half)+path('M0 270H42V273H0Z',cold)+
      path('M0 263Q6 260 10 264Q14 260 21 263Q26 258 29 264Q38 262 42 271H0Z',half)+
      bloom(26,264.1,.99,-3,3)+spray(17,263,.71,-16)+
      path('M0 267Q6 264 12 267Q14 263 20 266Q28 264 32 269Q40 267 42 272H0Z',cold)+
      path('M0 271H49L45 274H0Z',chalk)+path('M0 274H45V281H0Z',mist),
    // Sunrise Theater. A branch enters from the left, crossing in front
    // of the first bridge pier, with its two ends below the road deck.
    skylineSunrise:
      path('M0 306Q8 286 24 275L21 262L26 273Q34 264 47 264Q34 266 25 277L43 274L22 280Q9 294 4 310Z',cold)+
      path('M0 295L11 281L6 267L13 277L20 274L12 283L0 304Z',half)+
      leaf(12,284,1.48,-45,half)+leaf(17,282,1.09,21,mist)+leaf(17,283,1.49,78,cold)+
      leaf(24,276,1.42,-31,half)+leaf(25,276,1.16,83,mist)+leaf(34,267,.89,-2,cold)+
      leaf(34,268,.94,105,half)+leaf(20,290,1.34,42,mist)+leaf(8,296,1.91,78,half)+
      leaf(0,289,1.57,6,cold)+leaf(0,304,2.24,56,mist)+
      spray(43.5,264.5,1.28,31)+tip(47.3,264.5,.93,55,1)+spray(21,264,.87,-18)+
      leaf(28,275,.74,116,half),
    // Penguin Island. The planted edge is cut off by the curved path.
    skylineTengyun:
      path('M208 270Q212 264 222 262Q223 257 230 258Q232 252 239 253Q247 242 254 244L259 257L221 276Z',half)+
      path('M213 271Q223 258 234 259Q246 243 255 247L243 268Z',mist)+
      bloom(236,256.4,1,-29,2)+bloom(224.8,262.3,.65,-19,1)+
      path('M213 268Q217 263 222 264Q228 260 232 260Q234 257 239 257Q244 251 252 252L244 268Z',cold),
    // Exchange. A triangular bed on the left of the entrance plaza.
    skylineExchange:
      path('M203 281L226 270H249L244 281Z',mist)+
      hedge(231,274,.83,-8)+bloom(229.2,273.6,.84,-9,3)+tip(235,271,.81,14)+
      path('M209 281Q209 277 218 277Q221 274 226 276Q233 273 237 275Q243 272 249 278V281Z',half)+
      path('M208 280L244 275V278L213 281H206Z',cold)+path('M209 279L244 274V275L209 280Z',chalk),
    // Huaqiangbei. A trailing vine over the pedestrian arcade to the left.
    skylineArcade:
      path('M7 234Q12 228 18 230Q25 225 29 228Q33 225 42 230Q48 227 53 233V237H7Z',half)+
      path('M14 232Q24 226 35 231Q44 228 49 232H55V235H12Z',mist)+
      path('M18 231Q25 233 23 241L21 244Q23 234 16 232M25 230L33 232L38 239L32 234Z',cold)+
      bloom(26,231,.89,6,2)+tip(33.5,234,.77,45,1)+tip(23,238,.9,-54)+
      leaf(24,234,.51,158,cold)+leaf(30,233,.46,123,half)+leaf(21,237,.49,-156,half),
    // Guomao. A small street bed tucks behind the first pair of palms.
    skylineGuomao:
      hedge(22,275,1.17,0)+bloom(27.3,273,.93,9,3)+bloom(13,274,.62,-13,1,.72)+
      path('M0 281Q3 276 10 277Q17 272 23 276Q31 274 34 277Q41 275 42 281Z',cold)+
      path('M0 278H43V281H0Z',mist),
    // DJI. Two short runs of flowers in the courtyard below the skybridge.
    skylineDJI:
      path('M112 279H189V281H112Z',cold)+
      hedge(155,275.7,.89,-3)+bloom(150.5,275,.89,-6,0)+bloom(162,274.2,.7,0,2)+
      path('M133 279Q135 276 142 277Q147 275 154 277Q159 275 166 276Q175 275 183 279Z',half)+
      path('M122 279H184V280H122Z',chalk),
    // Shun Hing Square. Twin containers flanking the entry, one in bloom.
    skylineShunHing:
      [144,208].map((x,i)=>g('translate('+x+' 281)',
        path('M-7 -6Q-10 -10 -6 -13Q-4 -19 1 -15Q6 -17 8 -10Q10 -4 0 -4Z',half)+
        (i?spray(1,-14,1,14)+bloom(-3,-11,.8,-35,3):'')+
        path('M-9 -5Q-7 -10 -2 -9Q3 -14 6 -9L9 -7L4 -4Z',cold)+
        path('M-9 -7H9L7 0H-7Z',mist)+path('M4 -7H9L7 0H4Z',half)+path('M-10 -7H10V-5.7H-10Z',chalk))).join(''),
    // A short trailing section on the high garden of the curved KK Mall podium.
    skylineKK:
      path('M176 255Q181 251 187 252Q190 247 198 250Q203 245 210 248Q214 246 218 249Q225 246 230 252L218 255H176Z',half)+
      path('M189 254Q193 249 199 252Q204 247 213 250Q222 248 226 252Z',mist)+
      bloom(202,250.8,.91,-5,3)+bloom(214,250,.62,-11,1)+
      path('M172 255Q191 252 207 253L227 251V252L213 255L182 256Z',chalk)
  };
};
