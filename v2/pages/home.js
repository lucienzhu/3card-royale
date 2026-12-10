(function () {
  'use strict';
  const O = window.OPUS, $ = s => document.querySelector(s);
  document.body.classList.add('is-home');
  O.dict({
    'h.title': ['深圳花牌 · 一副牌，两个人，三张牌，打出花 · v2', '3Card Royale · One deck, two players, three cards · v2'],
    'h.eyebrow': ['来自深圳的双人扑克', 'A two-player card game from Shenzhen'],
    'h.lead': ['组合三张牌，进攻打伤害，防守换好牌，从 2 一路升到 A。一副普通扑克就能玩，也可以现在就在浏览器里挑战 AI。', 'Build three-card hands, attack for wounds, defend for better cards, climb from 2 to A. Any 52-card deck works — or challenge the AI in your browser now.'],
    'h.play': ['开始对局', 'Start a game'], 'h.learn': ['30 秒学会', 'Learn in 30 s'], 'h.meta': ['免费 · 无需注册 · 手机与电脑都能玩', 'Free · no sign-up · phone and desktop'],
    'h.how.eyebrow': ['怎么玩', 'How to play'], 'h.how.h': ['三步，就能上桌', 'Three steps to the table'], 'h.how.d': ['下面三张卡片都可以直接操作，用的是和正式对局相同的规则引擎。', 'All three cards are interactive and run on the same engine as real games.'],
    'h.s1.t': ['出三张，凑花样', 'Play three, make a hand'], 'h.s1.d': ['从 8 张手牌里点选 3 张，分数实时显示。♥2 是花牌，可以当任何牌。', 'Pick 3 of your 8 cards and watch the score. ♥2 is the flower card — it can be anything.'],
    'h.s1.pick': ['再选 {n} 张', 'Pick {n} more'], 'h.s1.invalid': ['不成合法出牌', 'Not a legal play'],
    'h.s2.t': ['进攻掉血，防守换牌', 'Attack wounds, defence swaps'], 'h.s2.d': ['对手出三炸 5 分。换一手防守看看结果：分高得换牌，分低按差值受伤。', 'The opponent attacks with trips (5). Try a defence: score higher to earn swaps, lower and take the gap.'],
    'h.s2.att': ['对手进攻', 'Attack'], 'h.s2.def': ['你防守', 'You defend'],
    'h.s2.o1': ['同花', 'Flush'], 'h.s2.o2': ['同花顺', 'Str. flush'], 'h.s2.o3': ['三炸 K', 'Trips K'], 'h.s2.o4': ['四炸', 'Four bomb'],
    'h.s2.r.damage': ['你受到 {n} 伤', 'You take {n} wounds'], 'h.s2.r.swap': ['你获得 {n} 次换牌', 'You earn {n} swaps'], 'h.s2.r.none': ['完全同点 · 无事发生', 'Exact tie · nothing'],
    'h.s3.t': ['五伤输局，从 2 升到 A', 'Five wounds lose, climb 2 → A'], 'h.s3.d': ['谁先吃满 5 张伤牌谁输。赢家按伤势差升级，打赢自己的 A 局就开花。', 'Whoever takes five wounds loses. The winner climbs by the gap; win your own Ace game to bloom.'],
    'h.s3.btn': ['模拟一局', 'Simulate a game'], 'h.s3.you': ['你', 'You'], 'h.s3.opp': ['对手', 'Opp.'],
    'h.k.eyebrow': ['花样', 'Hands'], 'h.k.h': ['八种花样，从强到弱', 'Eight hands, strongest first'], 'h.k.d': ['分数差就是伤害或换牌次数。同花样比点数，A 最大。', 'The score gap is the damage or swaps. Same type compares ranks; A is high.'],
    'h.k.n7': ['四张同点 + 花牌', 'Four of a kind + flower'], 'h.k.n6': ['四张同点', 'Four of a kind'], 'h.k.n5': ['三张同点', 'Three of a kind'], 'h.k.n4': ['同花色三连', 'Suited run of three'],
    'h.k.n3': ['同花色不连', 'Same suit'], 'h.k.n2': ['三连不同花', 'Run of three'], 'h.k.n1': ['两张同点', 'Two of a kind'], 'h.k.n0': ['以上都不是', 'None of the above'],
    'h.w.eyebrow': ['为什么好玩', 'Why it works'], 'h.w.h': ['每一手，都在为下一手留余地', 'Every hand leaves room for the next'],
    'h.w1.t': ['伤牌也是牌', 'Wounds are cards too'], 'h.w1.d': ['挨打时，牌库翻出的牌公开摆在你面前，这就是伤牌。它能和手牌一起凑花样；打出后原位补一张，伤势不变。满 5 张输掉这局。', 'Each hit puts a face-up card from the deck in front of you — a wound. It can join your hand to make a play; the slot refills and the count stays. Five wounds lose the game.'],
    'h.w2.t': ['一张共用花牌', 'One shared flower card'], 'h.w2.d': ['每局一张红桃百搭，双方共用。赢家的新等级决定下一局的花牌。', 'One heart wildcard per game, shared. The winner’s new level picks the next one.'],
    'h.w3.t': ['防守不是挨打', 'Defence fights back'], 'h.w3.d': ['防守赢几分，就换几张：交出自己一张牌，换回对手的伤牌、对手手牌（盲换），或从牌库摸一张新的。', 'Win a defence by n points and swap n times: give one of your cards, take an opposing wound, a blind card from their hand, or a fresh one from the deck.'],
    'h.w4.t': ['今晚就能开一局', 'Play tonight'], 'h.w4.d': ['内置 AI 对手，节奏可调，提示随叫随到。想更硬核？去 AI 竞技场看模型天梯。', 'Built-in AI with adjustable pace and on-demand hints. Want more? Visit the AI arena leaderboard.'],
    'h.w4.cta': ['开始对局', 'Start a game'], 'h.w4.arena': ['AI 竞技场', 'AI arena'],
    'h.a.wound': ['伤牌', 'Wound'], 'h.a.hand': ['手牌', 'Hand'], 'h.a.wounds2': ['你的伤牌 · 2/5', 'Your wounds · 2/5'], 'h.a.refill': ['打出的伤牌原位补回，伤势仍是 2', 'The played wound slot refills; still 2 wounds'],
    'h.a.def': ['防守 5 分 vs 进攻 3 分 → 换 2 张', 'Defence 5 vs attack 3 → 2 swaps'], 'h.a.give': ['你交出', 'You give'], 'h.a.take': ['换回对手伤牌', 'Take their wound'],
    'h.a.src': ['也可以换：', 'Or take from:'], 'h.a.s1': ['对手手牌（盲换）', 'Their hand (blind)'], 'h.a.s2': ['牌库', 'The deck'], 'h.a.s3': ['自己另一区', 'Your other zone'],
    'h.v.eyebrow': ['两个版本', 'Two versions'], 'h.v.h': ['同一套规则，两种设计', 'One ruleset, two designs'], 'h.v.d': ['经典版由 Codex 打磨，v2 从设计系统开始重做。两者共用同一个规则引擎与 AI，可以随时切换比较。', 'Classic was refined by Codex; v2 rebuilds from the design system up. Both share the same rules engine and AI.'],
    'h.v.classic': ['打开经典版', 'Open Classic'], 'h.v.ds': ['看 Bloom 设计系统', 'Bloom design system'],
  });

  const fan = [[12, -14], [38, 0], [13, 14]]; // A♠ A♣ + ♥2 (the flower card) — three cards, the core play
  function renderFan() {
    $('#fan').innerHTML = '<div class="h-fan__glow"></div><div class="h-fan__inner">' + fan.map(([id, r], i) =>
      O.card(id, { size: 'lg', wild: id === 13, attrs: ' style="--r:' + r + 'deg;--i:' + i + ';--z:' + i * 6 + 'px;z-index:' + i + '"' })).join('') + '</div>';
  }
  // Pointer parallax on the fan
  const fanEl = $('#fan');
  fanEl.addEventListener('pointermove', e => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = fanEl.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    const inner = fanEl.querySelector('.h-fan__inner'); if (inner) inner.style.transform = 'rotateY(' + x * 16 + 'deg) rotateX(' + -y * 12 + 'deg)';
  });
  fanEl.addEventListener('pointerleave', () => { const inner = fanEl.querySelector('.h-fan__inner'); if (inner) inner.style.transform = ''; });

  /* Step 1 — pick three */
  const S1 = [13, 12, 25, 44, 45, 46, 36, 3];
  const p1 = new Set([44, 45]);
  function renderS1() {
    $('#s1-hand').innerHTML = S1.map(id => O.card(id, { size: 'md', tag: 'button', wild: id === 13, cls: p1.has(id) ? 'is-selected' : '', attrs: ' aria-pressed="' + p1.has(id) + '"' })).join('');
    const e = O.evalPlay([...p1], 2);
    $('#s1-eval').innerHTML = e ? '<span class="o-eval"><span class="o-eval__score">' + e.score + '</span>' + e.label + '</span>'
      : '<span class="o-eval" data-tone="muted"><span class="o-eval__score">' + p1.size + '</span>' + (p1.size < 3 ? O.t('h.s1.pick', { n: 3 - p1.size }) : O.t('h.s1.invalid')) + '</span>';
  }

  /* Step 2 — duel */
  const ATT = [10, 23, 36]; // Q Q Q trips
  const DEF = [[[40, 45, 50], 'h.s2.o1'], [[30, 31, 32], 'h.s2.o2'], [[11, 24, 37], 'h.s2.o3'], [[5, 18, 31, 44], 'h.s2.o4']];
  let d2 = 2;
  function renderS2() {
    const a = O.evalPlay(ATT, 2), d = O.evalPlay(DEF[d2][0], 2), p = O.predict(a, d);
    const tone = p.kind === 'damage' ? 'bad' : p.kind === 'swap' ? 'good' : 'neutral';
    $('#s2-duel').innerHTML =
      '<div class="h-duel__row"><span>' + O.t('h.s2.att') + '</span><div class="h-duel__cards">' + ATT.map(id => O.card(id, { size: 'sm' })).join('') + '<span class="o-eval" data-tone="opp" style="margin-left:6px"><span class="o-eval__score">' + a.score + '</span>' + a.label + '</span></div></div>' +
      '<div class="h-duel__row"><span>' + O.t('h.s2.def') + '</span><div class="h-duel__cards">' + DEF[d2][0].map(id => O.card(id, { size: 'sm', cls: 'is-new' })).join('') + '<span class="o-eval" style="margin-left:6px"><span class="o-eval__score">' + d.score + '</span>' + d.label + '</span></div></div>' +
      '<div class="h-duel__res"><span class="o-outcome" data-tone="' + tone + '" style="animation:pl-pop .5s var(--ease-spring)">' + O.t('h.s2.r.' + p.kind, { n: p.n }) + '</span></div>';
    $('#s2-seg').innerHTML = DEF.map(([, k], i) => '<button aria-pressed="' + (i === d2) + '" data-d="' + i + '">' + O.t(k) + '</button>').join('');
  }

  /* Step 3 — climb */
  let lv = [2, 2], w = [0, 0], sim = null;
  function renderS3() {
    $('#s3-climb').innerHTML = '<div class="o-track">' + Array.from({ length: 13 }, (_, i) => { const l = i + 2; return '<span class="' + (l === lv[0] ? 'is-me ' : '') + (l === lv[1] ? 'is-opp' : '') + '"><em>' + O.rankLabel(l) + '</em></span>'; }).join('') + '</div>' +
      '<div class="h-climb__wounds"><span>' + O.t('h.s3.you') + '</span>' + petals(w[0]) + '<span style="margin-left:10px">' + O.t('h.s3.opp') + '</span>' + petals(w[1], true) + '</div>';
  }
  function petals(n, opp) { return '<span class="o-petals' + (opp ? ' o-petals--opp' : '') + '">' + Array.from({ length: 5 }, (_, i) => '<i class="' + (i < n ? 'is-on' : '') + '"></i>').join('') + '</span>'; }
  function simulate() {
    clearInterval(sim); w = [0, 0];
    const seq = [[0, 1], [1, 2], [0, 2], [1, 3], [0, 1], [1, 5]]; let i = 0;
    sim = setInterval(() => {
      if (i < seq.length) { const [who, total] = seq[i]; w[who] = total; i++; renderS3(); }
      else { clearInterval(sim); const gain = w[1] - w[0]; lv[0] = Math.min(14, lv[0] + gain); renderS3(); }
    }, 520);
  }

  /* Kinds */
  const KINDS = [[7, [12, 25, 38, 51, 13]], [6, [5, 18, 31, 44]], [4, [10, 23, 36]], [5, [30, 31, 32]], [3, [40, 45, 50]], [2, [2, 16, 30]], [1, [7, 20, 37]], [0, [1, 19, 37]]];
  const SCORE = [0, 1, 2, 3, 5, 4, 6, 7];
  function renderKinds() {
    $('#kinds').innerHTML = KINDS.map(([k, cards]) => '<li class="h-kind"><div><b>' + O.kindName(k) + '</b><small>' + O.t('h.k.n' + (k === 4 ? 5 : k === 5 ? 4 : k)) + '</small></div><span class="h-kind__score">' + SCORE[k] + '</span><div class="h-kind__cards">' + cards.map(id => O.card(id, { size: 'xs', wild: id === 13 })).join('') + '</div></li>').join('');
  }

  function renderArt() {
    const fig = (cards, cap, cls) => '<figure class="h-eq__group' + (cls ? ' ' + cls : '') + '"><div class="h-eq__cards">' + cards + '</div><figcaption>' + cap + '</figcaption></figure>';
    const c = (id, o = {}) => O.card(id, { size: 'sm', ...o });
    // Wounds: one wound + two hand cards = a real play.
    $('#art-wound').innerHTML = '<div class="h-demo">' +
      '<div class="h-demo__top">' + O.t('h.a.wounds2') + ' <span class="o-petals"><i class="is-on is-old"></i><i class="is-on is-old"></i><i></i><i></i><i></i></span></div>' +
      '<div class="h-eq">' + fig(c(48, { cls: 'is-selected' }) + c(33), O.t('h.a.wound'), 'is-wound') + '<span class="h-eq__op">+</span>' +
      fig(c(9, { cls: 'is-selected' }) + c(22, { cls: 'is-selected' }), O.t('h.a.hand')) + '<span class="h-eq__op">=</span>' +
      '<span class="o-eval"><span class="o-eval__score">5</span>' + O.kindName(4) + '</span></div>' +
      '<p class="h-demo__note">' + O.t('h.a.refill') + '</p></div>';
    // Swaps: give one of yours, take one of theirs.
    $('#art-swap').innerHTML = '<div class="h-demo">' +
      '<div class="h-demo__top"><span class="o-outcome" data-tone="good">' + O.t('h.a.def') + '</span></div>' +
      '<div class="h-eq">' + fig(c(28), O.t('h.a.give')) + '<span class="h-eq__op h-eq__op--swap">' + O.ICON.swap + '</span>' + fig(c(25), O.t('h.a.take'), 'is-wound') + '</div>' +
      '<p class="h-demo__note">' + O.t('h.a.src') + ' <span class="o-chip">' + O.t('h.a.s1') + '</span> <span class="o-chip">' + O.t('h.a.s2') + '</span> <span class="o-chip">' + O.t('h.a.s3') + '</span></p></div>';
    $('#art-flower').innerHTML = O.card(13, { size: 'lg', wild: true, attrs: ' style="--pc-w:96px;transform:rotate(-6deg)"' });
    $('#art-ai').innerHTML = '<div class="h-ai">view = game.<em>view</em>(1)<br>play = GK.<em>choosePlay</em>(view)<br>// ' + (O.lang === 'zh' ? '只看公开信息，不偷看手牌' : 'public information only') + '<br>→ <em>' + O.kindName(5) + ' · 4</em></div>';
  }

  function render() {
    document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = O.ICON[el.dataset.icon]; });
    renderFan(); renderS1(); renderS2(); renderS3(); renderKinds(); renderArt();
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('#s1-hand .o-pc'); if (c) { const id = +c.dataset.cid; p1.has(id) ? p1.delete(id) : p1.size < 5 && p1.add(id); renderS1(); }
    const b = e.target.closest('#s2-seg button'); if (b) { d2 = +b.dataset.d; renderS2(); }
    if (e.target.closest('#s3-play')) simulate();
  });
  document.addEventListener('o:ready', () => {
    render();
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { simulate(); io.disconnect(); } }, { threshold: 0.6 });
    io.observe($('#s3-climb'));
  });
  document.addEventListener('o:lang', render);
})();
