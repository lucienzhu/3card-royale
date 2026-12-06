(function () {
  'use strict';
  const O = window.OPUS, $ = s => document.querySelector(s);
  O.dict({
    'r.title': ['规则 · 深圳花牌 Opus', 'Rules · 3Card Royale Opus'],
    'r.eyebrow': ['标准规则 1.0', 'Standard rules 1.0'], 'r.h1': ['规则', 'Rules'], 'r.pdf': ['A4 规则卡 · PDF', 'A4 rules card · PDF'],
    'r.lead': ['五分钟读完。所有示例都由真实规则引擎计算，和牌桌上的结果完全一致。', 'A five-minute read. Every example is computed by the real rules engine, exactly as at the table.'],
    'r.t1': ['8 张手牌，一攻一守', 'Eight cards, attack then defend'], 'r.t2': ['进攻掉血，防守换牌', 'Attack wounds, defence swaps'], 'r.t3': ['从 2 到 A，过关开花', 'Climb 2 → A, then bloom'],
    'r.s1': ['目标与准备', 'Goal & setup'], 'r.s2': ['花牌', 'The flower card'], 'r.s3': ['出牌与花样', 'Plays & hands'], 'r.s4': ['比较与收益', 'Comparing & payoff'],
    'r.s5': ['防守换牌', 'Defensive swaps'], 'r.s6': ['一轮与补牌', 'Rounds & refills'], 'r.s7': ['升级与整场', 'Levels & the match'], 'r.s8': ['常见问题', 'FAQ'],
    'r.goal1': ['两人共用一副去掉大小王的 52 张扑克。双方从 2 级开始，各摸 8 张手牌；公开的伤牌区起始为空。首局随机决定先攻。', 'Two players share a 52-card deck without jokers. Both start at level 2 with eight secret cards and an empty, public wound row. The first attacker is random.'],
    'r.f1': ['张牌，不加任何道具', 'cards, nothing else'], 'r.f2': ['张手牌起步', 'cards in hand'], 'r.f3': ['伤输掉这一小局', 'wounds lose the game'], 'r.f4': ['升到 A，再赢下自己的 A 局', 'climb, then win your own Ace'],
    'r.goal2': ['一次进攻与一次应对称为一次攻防；双方各进攻一次为一轮；一方达到 5 伤结束小局；升级与冲 A 组成整场。', 'One attack and its answer is a battle; both attacking once is a round; five wounds end a game; levelling up and clearing the Ace make the match.'],
    'r.fl1': ['花牌就是百搭牌：一张红桃，不额外加牌。首局双方共用 ♥2。', 'The flower card is the wildcard: one heart from the deck. Game one uses ♥2 for both players.'],
    'r.fl2': ['之后每局，由上一局赢家升级后的等级决定共用花牌。赢家升到 7，下一局双方都用 ♥7。', 'After that, the previous winner’s new level sets the shared card. Winner reaches 7 → both use ♥7 next game.'],
    'r.fl3': ['花牌在手牌或伤牌区都有效，局内固定不变，被换走后仍保有百搭能力。', 'It works from hand or wound row, stays fixed for the game, and keeps its power after being swapped.'],
    'r.flDemo1': ['首局', 'Game 1'], 'r.flDemo2': ['赢家升到 7', 'Winner reaches 7'],
    'r.h1p': ['从自己的手牌和公开伤牌中选牌，可以混用。通常出 3 张；4 张只能是四炸，5 张只能是五炸。攻守张数可以不同，也可以用较弱的花样应对。', 'Choose from your hand and your public wounds, mixed freely. Usually three cards; four only as a four bomb, five only as a five bomb. Attack and defence sizes may differ, and you may answer with a weaker hand.'],
    'r.h2p': ['五炸必须是四张自然同点牌加本局花牌。A23 是最小的顺子，QKA 最大，KA2 不成顺。花色不分大小。', 'A five bomb needs four natural matching cards plus the flower card. A-2-3 is the lowest straight, Q-K-A the highest; K-A-2 is not a straight. Suits never break ties.'],
    'r.k7': ['四张同点 + 花牌', 'Four of a kind + flower'], 'r.k6': ['四张同点，可含花牌', 'Four of a kind, flower allowed'], 'r.k4': ['三张同点，可含花牌', 'Three of a kind, flower allowed'], 'r.k5': ['同花色的三张连续点数', 'Three suited consecutive ranks'],
    'r.k3': ['同花色、不成顺', 'Same suit, not a run'], 'r.k2': ['连续点数、不全同花', 'Consecutive ranks, mixed suits'], 'r.k1': ['两张同点 + 一张', 'Two of a kind + one'], 'r.k0': ['不构成以上花样', 'None of the above'],
    'r.c1': ['进攻者先亮牌，防守者看过后出牌。先比花样分数；同花样再比点数。进攻赢，防守者按分差受伤；防守赢，防守者获得分差数量的换牌机会。', 'The attacker shows first; the defender answers. Compare scores first, then ranks within a type. Attack wins: the defender takes the gap as wounds. Defence wins: the defender earns that many swaps.'],
    'r.calc': ['攻防计算器', 'Battle calculator'], 'r.calcD': ['选两种花样，立即看到结算。', 'Pick two hands and see the result.'], 'r.calcA': ['进攻', 'Attack'], 'r.calcD2': ['防守', 'Defence'],
    'r.calcTie': ['同花样时，谁的点数更大？', 'Same type — whose ranks are higher?'], 'r.tieA': ['进攻', 'Attack'], 'r.tieD': ['防守', 'Defence'], 'r.tieE': ['完全相同', 'Identical'],
    'r.out.damage': ['防守方受到 {n} 伤', 'Defender takes {n} wounds'], 'r.out.swap': ['防守方获得 {n} 次换牌', 'Defender earns {n} swaps'], 'r.out.none': ['无伤害、无机会', 'No wounds, no swaps'],
    'r.c2': ['双方出过的牌进弃牌堆；用掉的伤牌位置补回公开新牌，再执行伤害或换牌。伤害不在 5 截断，全部计入终局伤势。', 'Played cards go to the discard; used wound slots refill face-up, then damage or swaps apply. Damage is not capped at five — all of it counts.'],
    'r.sw1': ['每次机会都可以换或跳过。换牌时先交出自己的一张牌，再取得目标牌；双方各区张数与伤势都不变。', 'Each chance can be used or skipped. Give one of your cards, then take the target; zone sizes and wounds never change.'],
    'r.swGiveHand': ['交出手牌，可以换回', 'Give a hand card, take'], 'r.swGiveWound': ['交出伤牌，可以换回', 'Give a wound card, take'],
    'r.sw.oppHand': ['对手随机一张手牌（盲换）', 'A random opponent hand card (blind)'], 'r.sw.oppWound': ['指定一张对手公开伤牌', 'A chosen opponent wound'], 'r.sw.ownWound': ['自己的一张伤牌', 'One of your wounds'], 'r.sw.ownHand': ['自己的一张手牌', 'One of your hand cards'], 'r.sw.deck': ['牌库：弃旧摸新', 'The deck: discard and redraw'],
    'r.sw2': ['换入手牌保密，换入伤牌区公开。换牌不会回血，也不额外造成伤害。', 'Cards entering a hand stay secret; cards entering the wound row are public. Swaps never heal or hurt.'],
    'r.fl.a': ['甲进攻', 'A attacks'], 'r.fl.b': ['乙进攻', 'B attacks'], 'r.fl.def': ['对方防守', 'other defends'], 'r.fl.refill': ['补到 8 张', 'Refill to 8'], 'r.fl.keep': ['保留余牌', 'keep leftovers'],
    'r.rd1': ['第一次攻防后交换攻防、手牌不补；第二次攻防后一轮结束，双方只把手牌补到 8 张，伤牌区不清空。下一轮交换先攻，所以顺序是 甲→乙→乙→甲。', 'After the first battle roles switch without refilling; after the second, the round ends and both refill to eight. Wounds stay. Next round the leader switches: A→B→B→A.'],
    'r.rd2': ['牌库用尽时重洗弃牌堆继续抽。', 'When the deck runs out, shuffle the discard and continue.'],
    'r.cl1': ['小局赢家按双方终局伤势差升级，最高到 A。对手 7 伤、你 2 伤，你升 5 级。', 'The winner climbs by the final wound gap, up to A. Opponent 7, you 2 → you climb five.'],
    'r.clEx': ['示例：你从 4 升到 9（红点），对手停在 6（金点）。', 'Example: you climb 4 → 9 (red); the opponent stays at 6 (gold).'],
    'r.cl2': ['升到 A 还不算赢：必须作为本局打级方打自己的 A 并获胜，才闯关成功。打自己的 A 失败三次，回到 2 级。', 'Reaching A isn’t enough: you must win a game played at your own Ace. Fail your own Ace three times and drop back to 2.'],
    'r.q1': ['花牌可以和另一张同点牌组成“对子”吗？', 'Can the flower card pair with a matching rank?'], 'r.a1': ['可以，花牌按组成最强花样的需要代牌；但三张组合与四炸里不能复制组合内另一张完全相同的牌面。', 'Yes — it becomes whatever makes the strongest hand, but it cannot duplicate an identical card already in the play.'],
    'r.q2': ['用伤牌出牌能回血吗？', 'Does playing a wound heal me?'], 'r.a2': ['不能。伤牌打出后，原位置补回一张新的公开牌，伤势数不变。', 'No. The slot refills face-up, so the count stays the same.'],
    'r.q3': ['防守一定要比进攻强吗？', 'Must the defence be stronger?'], 'r.a3': ['不必。可以用较弱的花样保留好牌，代价是按分差受伤。', 'No. You may answer weakly to keep good cards, at the cost of the gap in wounds.'],
    'r.q4': ['双方都是 A 级时谁能闯关？', 'Both at A — who can clear?'], 'r.a4': ['只有本局打级方（小局开局时确定）拥有闯关资格。', 'Only this game’s level owner, fixed when the game starts.'],
    'r.ctaT': ['规则记住了？上桌试试。', 'Got it? Take a seat.'], 'r.ctaD': ['第一局有情境提示，随时可以按 H 看建议。', 'Your first game has contextual tips; press H for a suggestion anytime.'],
  });

  const KINDS = [[7, [12, 25, 38, 51, 13]], [6, [5, 18, 31, 44]], [4, [10, 23, 36]], [5, [30, 31, 32]], [3, [40, 45, 50]], [2, [2, 16, 30]], [1, [7, 20, 37]], [0, [1, 19, 37]]];
  const SCORE = [0, 1, 2, 3, 5, 4, 6, 7];
  // Representative plays per kind (hearts 2 is flower); two rank variants for tie comparisons.
  const SAMPLE = { 7: [[11, 24, 37, 50, 13], [12, 25, 38, 51, 13]], 6: [[5, 18, 31, 44], [6, 19, 32, 45]], 4: [[9, 22, 35], [10, 23, 36]], 5: [[29, 30, 31], [30, 31, 32]], 3: [[40, 45, 49], [40, 45, 50]], 2: [[2, 16, 30], [3, 17, 31]], 1: [[7, 20, 36], [7, 20, 37]], 0: [[1, 19, 36], [1, 19, 37]] };
  let ca = 4, cd = 3, tie = 'a';

  function render() {
    const L = O.lang === 'zh' ? 0 : 1;
    $('#pdf-link').href = '../docs/shenzhen-flower-rules-a4.' + (L ? 'en' : 'zh-CN') + '.pdf';
    $('#flower-demo').innerHTML = '<div class="o-row"><div style="display:grid;gap:8px;justify-items:center">' + O.card(13, { size: 'md', wild: true }) + '<small>' + O.t('r.flDemo1') + '</small></div><span class="r-arrow">→</span><div style="display:grid;gap:8px;justify-items:center">' + O.card(18, { size: 'md', wild: true }) + '<small>' + O.t('r.flDemo2') + '</small></div></div>' +
      '<div class="o-row">' + [5, 31, 13].map(id => O.card(id, { size: 'sm', wild: id === 13 })).join('') + '<span class="o-eval" style="margin-left:6px"><span class="o-eval__score">5</span>' + O.kindName(4) + '</span></div>';
    $('#hands-table').innerHTML = KINDS.map(([k, cards]) => '<div class="r-hand"><b class="o-num">' + SCORE[k] + '</b><strong>' + O.kindName(k) + '</strong><span>' + O.t('r.k' + k) + '</span><div class="r-hand__cards">' + cards.map(id => O.card(id, { size: 'xs', wild: id === 13 })).join('') + '</div></div>').join('');
    const opts = KINDS.map(([k]) => '<option value="' + k + '">' + O.kindName(k) + ' · ' + SCORE[k] + '</option>').join('');
    $('#calc-a').innerHTML = opts; $('#calc-d').innerHTML = opts; $('#calc-a').value = ca; $('#calc-d').value = cd;
    renderCalc();
    const ok = O.ICON.check;
    $('#sw-hand').innerHTML = ['r.sw.oppHand', 'r.sw.oppWound', 'r.sw.ownWound', 'r.sw.deck'].map(k => '<li>' + ok + O.t(k) + '</li>').join('');
    $('#sw-wound').innerHTML = ['r.sw.oppHand', 'r.sw.oppWound', 'r.sw.ownHand', 'r.sw.deck'].map(k => '<li>' + ok + O.t(k) + '</li>').join('');
    const arrow = '<li class="is-arrow" aria-hidden="true">→</li>';
    $('#flow').innerHTML = '<li><b class="r-who-a">' + O.t('r.fl.a') + '</b><span>' + O.t('r.fl.def') + '</span></li>' + arrow + '<li><b class="r-who-b">' + O.t('r.fl.b') + '</b><span>' + O.t('r.fl.def') + '</span></li>' + arrow + '<li class="is-refill"><b>' + O.t('r.fl.refill') + '</b><span>' + O.t('r.fl.keep') + '</span></li>';
    $('#climb-track').innerHTML = Array.from({ length: 13 }, (_, i) => { const l = i + 2; return '<span class="' + (l === 9 ? 'is-me ' : '') + (l === 6 ? 'is-opp' : '') + '"><em>' + O.rankLabel(l) + '</em></span>'; }).join('');
    $('#faq-list').innerHTML = [1, 2, 3, 4].map(i => '<details class="o-acc"' + (i === 1 ? ' open' : '') + '><summary>' + O.t('r.q' + i) + '</summary><div class="o-acc__body">' + O.t('r.a' + i) + '</div></details>').join('');
  }
  function renderCalc() {
    const same = ca === cd;
    $('#calc-tie').hidden = !same;
    $('#calc-tie-seg').innerHTML = [['a', 'r.tieA'], ['d', 'r.tieD'], ['e', 'r.tieE']].map(([v, k]) => '<button aria-pressed="' + (tie === v) + '" data-tie="' + v + '">' + O.t(k) + '</button>').join('');
    let A = SAMPLE[ca][1], D = SAMPLE[cd][1];
    if (same) { if (tie === 'a') { A = SAMPLE[ca][1]; D = SAMPLE[cd][0]; } else if (tie === 'd') { A = SAMPLE[ca][0]; D = SAMPLE[cd][1]; } else { A = SAMPLE[ca][1]; D = SAMPLE[cd][1]; } }
    const ea = O.evalPlay(A, 2), ed = O.evalPlay(D, 2), p = O.predict(ea, ed);
    const tone = p.kind === 'damage' ? 'bad' : p.kind === 'swap' ? 'good' : 'neutral';
    $('#calc-out').innerHTML = '<div class="r-calc__score"><span class="a">' + ea.score + '</span><i>VS</i><span class="d">' + ed.score + '</span></div><span class="o-outcome" data-tone="' + tone + '">' + O.t('r.out.' + p.kind, { n: p.n }) + '</span>';
  }
  document.addEventListener('change', e => {
    if (e.target.id === 'calc-a') { ca = +e.target.value; renderCalc(); }
    if (e.target.id === 'calc-d') { cd = +e.target.value; renderCalc(); }
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-tie]'); if (b) { tie = b.dataset.tie; renderCalc(); } });

  // Scroll-spy TOC
  function spy() {
    const links = [...document.querySelectorAll('#toc a')];
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) links.forEach(a => { const on = a.getAttribute('href') === '#' + en.target.id; a.classList.toggle('is-active', on); if (on) { const toc = a.parentElement; if (toc.scrollWidth > toc.clientWidth) toc.scrollTo({ left: a.offsetLeft - toc.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); } }); });
    }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.r-sec').forEach(s => io.observe(s));
  }
  document.addEventListener('o:ready', () => { render(); spy(); });
  document.addEventListener('o:lang', render);
})();
