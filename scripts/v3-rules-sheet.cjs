// Copy for the one-page reference. Conditions run from seven points to zero.
// {wild} and {ace} use the same rank and suit artwork as the table.
'use strict';
module.exports={
  'zh-CN':{
    title:'玩法速查',standard:'标准规则 1.0',
    opening:'第一手，三张 A',
    example:['首局的 {wild} 可以当作 {ace}，与两张黑 A 组成三炸。','用三炸进攻，遇上同花，防守方受 2 伤（5 − 3）。'],
    columns:['分数','牌型','条件','例牌'],
    conditions:[
      '四张自然同点牌加花牌','四张同点，可以用花牌','三张同点，可以用花牌','同花色，点数连续',
      '同花色，点数不连续','点数连续，花色不全相同','两张同点，另一张不同点','其余三张组合'
    ],
    topics:[
      ['开局与花牌','两人共用 52 张牌，去掉大小王。双方从 2 级开始，各发 8 张手牌，牌面保密。首局随机决定先攻方。双方共用红桃 2 作花牌，整局固定。花牌按最强合法组合代牌。'],
      ['一轮怎么打','进攻先亮牌，防守再出。可混用手牌和自己的公开伤牌。通常出 3 张，四炸出 4 张，五炸出 5 张。无需跟花色、牌型或张数。接着交换攻守，手牌暂不补。'],
      ['比较大小','先比分数。同分看点数，A 最大，2 最小。对子先比对子，再比单张。同花和高牌从大到小逐张比。A23 最小，QKA 最大，KA2 不成顺。花色不分大小。'],
      ['受伤与换牌','弃掉打过的牌，先补回用过的伤牌。进攻胜，对手按分差增加公开伤牌。防守胜，按分差获得换牌次数。同分比点胜算 1，平手无伤也不换牌。'],
      ['换牌与补牌','拿一张牌换对手随机手牌、你指定的对手伤牌、自己另一区的牌或牌库新牌。可跳过。换牌不减伤。双方各攻一次后补到 8 张手牌，下轮换人先攻。'],
      ['升级与闯关','满 5 伤输掉小局，赢家按完整伤差升级，最高到 A。清伤重发，赢家先攻，新等级的红桃为花牌。赢下自己的 A 局即获胜，冲 A 失败三次回到 2 级。']
    ]
  },
  en:{
    title:'Quick reference',standard:'Standard rules 1.0',
    opening:'Open with three aces',
    example:['In game one, {wild} can join the two black aces as {ace}.','Beat a flush on attack to inflict two wounds (5 − 3).'],
    columns:['Pts','Hand','Requirement','Example'],
    conditions:[
      'Four natural cards of one rank plus the wild','Four cards of one rank','Three cards of one rank','Three in sequence, same suit',
      'Same suit, out of sequence','Three in sequence, mixed suits','Two equal ranks and a kicker','Any other three cards'
    ],
    topics:[
      ['Deal and wild card','Deal eight cards each from a 52-card deck. Both players start at level 2. Pick the first attacker at random. The 2 of hearts is wild throughout game one. Play it for its best legal hand.'],
      ['Play a round','Attack face up. Defend with any legal play. Choose from your hand and face-up wounds. Play three cards unless making four or five of a kind. Switch roles without refilling.'],
      ['Compare hands','Higher score wins, then higher rank (A high, 2 low). Compare pairs before kickers. For a flush or high card, compare from highest down. Straights run from A23 to QKA. KA2 is not a straight. Suits never break ties.'],
      ['Wounds and swaps','Discard played cards. Replace spent wounds face up. Win on attack to inflict wounds, on defense to earn swaps. Count the point gap, one for a rank win or zero for a tie.'],
      ['Swap and refill','Swap for a random card in the rival’s hand or a chosen rival wound, exchange hand and wound cards or draw a replacement. You may skip. Swaps never heal. After both attacks, refill to eight and change who opens.'],
      ['Win the match','You lose at five wounds. The winner goes up by the full wound gap, capped at ace. Clear wounds and redeal. The winner leads and their level sets the wild heart. Win your own ace game to win the match. Three failures reset you to level 2.']
    ]
  },
  ja:{
    title:'ルール早見表',standard:'標準ルール 1.0',
    opening:'A 3 枚で攻撃',
    example:['初戦は {wild} を {ace} として、黒い 2 枚の A に加えます。','相手のフラッシュに勝つと、2 ダメージを与えます（5 − 3）。'],
    columns:['得点','役','条件','例'],
    conditions:[
      '同じランクの実札 4 枚とワイルド','同じランクの 4 枚','同じランクの 3 枚','同じスートでランクが連続する 3 枚',
      '同じスートでランクが連続しない 3 枚','スートが混在し、ランクが連続する 3 枚','同じランクの 2 枚と別のランクの 1 枚','上記以外の 3 枚'
    ],
    topics:[
      ['準備とワイルド','ジョーカーを除く 52 枚を使い、2 人に 8 枚ずつ伏せて配ります。両者ともレベル 2 から始め、初戦の先攻はランダムに決めます。初戦のワイルドはハートの 2。最強の役になるように使います。'],
      ['ラウンドの進め方','攻撃側が先に札を見せ、防御側が応じます。自分の手札と公開ダメージ札を組み合わせて 3 枚出します。フォーカードは 4 枚、ファイブカードは 5 枚。相手の役や枚数に合わせる必要はありません。補充せずに攻守を交代します。'],
      ['役の強さ','得点が高い方が勝ち。同点ならランクで比べます。A が最高、2 が最低です。ペアはペアのランク、次に残りの札を比較。フラッシュとハイカードは高い順に比べます。ストレートは A23 から QKA までで、KA2 は無効。スートに優劣はありません。'],
      ['ダメージと交換','出した札を捨て、使ったダメージ札を表向きで補充します。攻撃側が勝つと得点差分のダメージを相手に与え、防御側が勝つと得点差の回数だけ交換できます。ランクで勝てば 1、引き分けなら 0 です。'],
      ['交換と補充','自分の札 1 枚を、相手の無作為な手札、指定した相手のダメージ札、自分の別のエリアの札、山札の 1 枚のいずれかと交換できます。交換は任意で、ダメージは減りません。両者が 1 回ずつ攻撃したら手札を 8 枚に戻し、先攻を交代します。'],
      ['昇級と勝利','ダメージが 5 以上で敗北。勝者はダメージ差だけ昇級し、上限は A です。ダメージを消して配り直し、勝者が先攻。新レベルと同じランクのハートがワイルドです。自分の A 戦に勝てばマッチ勝利。自分の A 戦で通算 3 敗するとレベル 2 に戻ります。']
    ]
  },
  ko:{
    title:'규칙 요약',standard:'표준 규칙 1.0',
    opening:'에이스 세 장으로 첫 공격',
    example:['첫 게임에서는 {wild}를 {ace}로 써서 검은색 에이스 두 장과 트리플을 만듭니다.','상대의 플러시를 이기면 피해 2점(5 − 3)을 줍니다.'],
    columns:['점수','족보','조건','예시'],
    conditions:[
      '같은 숫자 네 장에 와일드카드 한 장','같은 숫자 네 장','같은 숫자 세 장','같은 무늬에 숫자가 연속인 세 장',
      '같은 무늬에 숫자가 연속이 아닌 세 장','두 무늬 이상으로 숫자가 연속인 세 장','같은 숫자 두 장과 다른 숫자 한 장','그 밖의 세 장 조합'
    ],
    topics:[
      ['시작과 와일드카드','조커를 뺀 52장 중 두 사람에게 여덟 장씩 뒷면으로 나눠 줍니다. 둘 다 레벨 2에서 시작하며 첫 선공은 무작위로 정합니다. 첫 게임 내내 하트 2가 공용 와일드카드이며 가장 강한 조합으로 판정합니다.'],
      ['라운드 진행','공격자가 카드를 공개하면 방어자가 응수합니다. 내 손패와 공개된 피해 카드를 섞어 세 장을 냅니다. 포카드는 네 장, 파이브 카드는 다섯 장을 냅니다. 상대의 무늬나 족보, 장수에 맞출 필요는 없습니다. 손패를 보충하지 않고 공수를 바꿉니다.'],
      ['승부 판정','점수가 높은 쪽이 이깁니다. 동점이면 숫자를 비교하며 A가 가장 높고 2가 가장 낮습니다. 원페어는 쌍부터, 플러시와 하이 카드는 높은 숫자부터 비교합니다. 스트레이트는 A23부터 QKA까지이고 KA2는 무효입니다. 무늬에는 서열이 없습니다.'],
      ['피해와 교환','낸 카드를 버리고 사용한 피해 카드를 앞면으로 보충합니다. 공격에서 이기면 점수 차만큼 상대에게 피해를 주고, 방어에서 이기면 그만큼 교환 기회를 얻습니다. 숫자로만 이기면 1회 또는 1점, 완전히 비기면 0입니다.'],
      ['교환과 보충','내 카드 한 장을 상대의 무작위 손패, 내가 고른 상대 피해 카드, 내 다른 영역의 카드 또는 덱에서 뽑은 카드와 교환할 수 있습니다. 교환은 선택이며 피해는 줄지 않습니다. 둘 다 한 번씩 공격한 뒤 손패를 여덟 장으로 채우고 선공을 바꿉니다.'],
      ['승급과 매치 승리','피해가 5점 이상이면 집니다. 승자는 전체 피해 차만큼 최대 A까지 올라갑니다. 피해를 지우고 다시 나눠 줍니다. 승자가 선공하며 새 레벨과 같은 하트가 와일드카드입니다. 자신의 A 게임에서 이기면 매치에서 승리합니다. 자신의 A 게임에서 총 세 번 지면 레벨 2로 돌아갑니다.']
    ]
  },
  es:{
    title:'Guía rápida',standard:'Reglas estándar 1.0',
    opening:'Ataca con tres ases',
    example:['En la primera partida, el {wild} hace de {ace} junto a los dos ases negros.','Si ganas contra un color, infliges dos heridas (5 − 3).'],
    columns:['Puntos','Jugada','Requisito','Ejemplo'],
    conditions:[
      'Las cuatro cartas del mismo valor y el comodín','Cuatro cartas del mismo valor','Tres cartas del mismo valor','Tres consecutivas del mismo palo',
      'Tres del mismo palo sin formar escalera','Tres consecutivas de dos o más palos','Dos del mismo valor y una de otro valor','Cualquier otra combinación de tres cartas'
    ],
    topics:[
      ['Reparto y comodín','Reparte ocho cartas a cada jugador de una baraja de 52. Ambos empiezan en el nivel 2. Sortea quién ataca primero. En la primera partida, el 2 de corazones es el comodín y forma la mejor jugada posible.'],
      ['Cómo jugar una ronda','El atacante muestra sus cartas y el defensor responde. Combina tu mano y tus heridas visibles. Juega tres cartas, cuatro para un póquer o cinco para un repóquer. No hay que igualar la jugada ni la cantidad. Cambia de rol sin robar.'],
      ['Cómo comparar jugadas','Gana la puntuación más alta. En caso de empate, gana el valor más alto (del 2 al as). En las parejas, compara primero el par y luego la carta suelta. En color o carta alta, compara de mayor a menor. Las escaleras van de A23 a QKA. KA2 no vale. Los palos no desempatan.'],
      ['Heridas e intercambios','Descarta lo jugado y repón las heridas usadas boca arriba. Si ganas al atacar, causas tantas heridas como puntos de ventaja. Si ganas al defender, obtienes ese número de intercambios. Ganar por valor cuenta como uno y empatar, como cero.'],
      ['Intercambio y reposición','Cambia una carta por una al azar de la mano rival, una herida rival a tu elección, una de tu otra zona o una del mazo. Puedes pasar. Cambiar no cura. Tras un ataque por persona, cada uno repone su mano hasta ocho cartas y cambia el primer atacante.'],
      ['Cómo ganar el encuentro','Con cinco heridas pierdes la partida. El ganador sube la diferencia total de heridas, hasta el as. Borra las heridas y reparte. El ganador abre y el corazón de su nivel es el comodín. Gana tu propia partida de as para ganar el encuentro. Si pierdes tres de esas partidas, vuelves al nivel 2.']
    ]
  }
};
