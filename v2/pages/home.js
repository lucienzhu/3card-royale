(function () {
  'use strict';
  const O = window.OPUS, $ = s => document.querySelector(s);
  document.body.classList.add('is-home');
  O.dict({
    'h.title': ['深圳花牌 · 一副牌，两个人，三张牌，打出花 · v2', '3Card Royale · One deck, two players, three cards · v2'],
    'h.eyebrow': ['来自深圳的双人扑克', 'Two-player cards from Shenzhen'],
    'h.lead': ['三张牌比大小。进攻打伤，防守换牌，从 2 打到 A。一副普通扑克就能玩。', 'Three cards against three. Attack for wounds, defend for swaps, climb from 2 to A. Any 52-card deck works.'],
    'h.play': ['开始对局', 'Start a game'], 'h.learn': ['30 秒学会', 'Learn in 30 s'], 'h.meta': ['免费 · 无需注册 · 手机与电脑都能玩', 'Free · no sign-up · phone and desktop'],
    'h.how.eyebrow': ['怎么玩', 'How to play'], 'h.how.h': ['三步，就能上桌', 'Three steps to the table'], 'h.how.d': ['下面三张卡片都可以直接操作，用的是和正式对局相同的规则引擎。', 'All three cards are interactive and run on the same engine as real games.'],
    'h.s1.t': ['出三张，凑花样', 'Play three, make a hand'], 'h.s1.d': ['从 8 张手牌里点选 3 张，分数实时显示。♥2 是花牌，可以当任何牌。', 'Pick 3 of your 8 cards and watch the score. ♥2 is the flower card — it can be anything.'],
    'h.s1.pick': ['再选 {n} 张', 'Pick {n} more'], 'h.s1.invalid': ['不成合法出牌', 'Not a legal play'],
    'h.s2.t': ['进攻掉血，防守换牌', 'Attack wounds, defence swaps'], 'h.s2.d': ['对手出三炸 5 分。换一手防守看看结果：分高得换牌，分低按差值受伤。', 'The opponent attacks with trips (5). Try a defence: score higher to earn swaps, lower and take the gap.'],
    'h.s2.att': ['对手进攻', 'Attack'], 'h.s2.def': ['你防守', 'Your defence'],
    'h.s2.o1': ['同花', 'Flush'], 'h.s2.o2': ['同花顺', 'Str. flush'], 'h.s2.o3': ['三炸 K', 'Trips K'], 'h.s2.o4': ['四炸', 'Four bomb'],
    'h.s2.r.damage': ['你受到 {n} 伤', 'You take {n} wounds'], 'h.s2.r.swap': ['你获得 {n} 次换牌', 'You earn {n} swaps'], 'h.s2.r.none': ['完全同点 · 无事发生', 'Exact tie · nothing'],
    'h.s3.t': ['五伤输局，从 2 升到 A', 'Five wounds lose, climb 2 → A'], 'h.s3.d': ['谁先吃满 5 张伤牌谁输。赢家按伤势差升级，打赢自己的 A 局就开花。', 'Whoever takes five wounds loses. The winner climbs by the gap; win your own Ace game to bloom.'],
    'h.s3.btn': ['模拟一局', 'Simulate a game'], 'h.s3.you': ['你', 'You'], 'h.s3.opp': ['对手', 'Opp.'],
    'h.k.eyebrow': ['花样', 'Hands'], 'h.k.h': ['八种花样，从强到弱', 'Eight hands, strongest first'], 'h.k.d': ['分数差就是伤害或换牌次数。同花样比点数，A 最大。', 'The score gap is the damage or swaps. Same type compares ranks; A is high.'],
    'h.k.n7': ['四张同点 + 花牌', 'Four of a kind + flower'], 'h.k.n6': ['四张同点', 'Four of a kind'], 'h.k.n5': ['三张同点', 'Three of a kind'], 'h.k.n4': ['同花色三连', 'Suited run of three'],
    'h.k.n3': ['同花色不连', 'Same suit'], 'h.k.n2': ['三连不同花', 'Run of three'], 'h.k.n1': ['两张同点', 'Two of a kind'], 'h.k.n0': ['以上都不是', 'None of the above'],
    'h.w.eyebrow': ['为什么好玩', 'Why it works'], 'h.w.h': ['每一手，都在为下一手留余地', 'Every hand leaves room for the next'],
    'h.w1.t': ['伤牌也能出', 'Wounds can be played'], 'h.w1.d': ['挨的打会摆在你面前，可以当手牌用。满 5 张就输。', 'Each hit lands face-up in front of you, and you can play it like a hand card. Five of them and you lose.'],
    'h.w2.t': ['一张花牌，百搭', 'One flower card, any card'], 'h.w2.d': ['每局一张红桃百搭，双方共用。', 'One heart wildcard per game, shared by both players.'],
    'h.w3.t': ['防守赢了，换牌', 'Win the defence, swap cards'], 'h.w3.d': ['赢几分换几张。拿走对手的好伤牌，但你交出的那张会留在他的伤牌区，他也能出。', 'Win by n, swap n. Take a strong wound from them — but the card you give lands in their wound row, and they can play it.'],
    'h.w4.t': ['今晚就能开一局', 'Play tonight'], 'h.w4.d': ['内置 AI 对手，节奏可调，提示随叫随到。想更硬核？去 AI 竞技场看模型天梯。', 'Built-in AI with adjustable pace and on-demand hints. Want more? Visit the AI arena leaderboard.'],
    'h.w4.cta': ['开始对局', 'Start a game'], 'h.w4.arena': ['AI 竞技场', 'AI arena'],
    'h.a.wound': ['伤牌', 'Wounds'], 'h.a.hand': ['手牌', 'Hand'], 'h.a.play': ['出牌', 'Play'], 'h.a.trips': ['三炸 · 5 分', 'Trips · 5'], 'h.a.refill': ['伤牌位补一张新的', 'The wound slot refills'],
    'h.a.oppW': ['对手伤牌', 'Their wounds'], 'h.a.mine': ['你的手牌', 'Your hand'],
    'h.a.gain': ['拿走他的 A♥', 'You take their A♥'], 'h.a.cost': ['代价：4♣ 归他，他也能出', 'Cost: your 4♣ is now theirs to play'],
    'h.a.asA': ['♥2 当 A 用 → 三炸', '♥2 plays as A → trips'], 'h.a.asK': ['♥2 当 K♠ 用 → 同花顺', '♥2 plays as K♠ → straight flush'],
    'h.v.eyebrow': ['两个版本', 'Two versions'], 'h.v.h': ['同一套规则，两种设计', 'One ruleset, two designs'], 'h.v.d': ['经典版由 Codex 打磨，v2 从设计系统开始重做。两者共用同一个规则引擎与 AI，可以随时切换比较。', 'Classic was refined by Codex; v2 rebuilds from the design system up. Both share the same rules engine and AI.'],
    'h.v.classic': ['打开经典版', 'Open Classic'], 'h.v.ds': ['看 Bloom 设计系统', 'Bloom design system'],
  });

  // A♠ A♣ + the flower card ♥2, which turns into the A it stands for.
  const fan = [[12, -14], [38, 0]];
  function renderFan() {
    const pos = (r, i) => ' style="--r:' + r + 'deg;--i:' + i + ';--z:' + i * 6 + 'px;z-index:' + i + '"';
    $('#fan').innerHTML = '<div class="h-fan__glow"></div><div class="h-fan__inner">' +
      fan.map(([id, r], i) => O.card(id, { size: 'lg', attrs: pos(r, i) })).join('') +
      O.card(13, { size: 'lg', wild: true, cls: 'h-morph m-a', attrs: pos(14, 2) }) +
      O.card(25, { size: 'lg', wild: true, cls: 'h-morph m-b', attrs: pos(14, 2) }) +
      '</div><span class="o-chip o-chip--gold h-fan__cap m-cap">' + O.t('h.a.asA') + '</span>';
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
      '<div class="h-duel__row"><span class="h-duel__lab">' + O.t('h.s2.att') + ' · <b class="is-opp">' + a.label + ' ' + a.score + '</b></span><div class="h-duel__cards">' + ATT.map(id => O.card(id, { size: 'sm' })).join('') + '</div></div>' +
      '<div class="h-duel__row"><span class="h-duel__lab">' + O.t('h.s2.def') + ' · <b>' + d.label + ' ' + d.score + '</b></span><div class="h-duel__cards">' + DEF[d2][0].map(id => O.card(id, { size: 'sm', cls: 'is-new' })).join('') + '</div></div>' +
      '<div class="h-duel__res"><span class="o-outcome" data-tone="' + tone + '" style="animation:pl-pop .5s var(--ease-spring)">' + O.t('h.s2.r.' + p.kind, { n: p.n }) + '</span></div>';
    $('#s2-seg').innerHTML = DEF.map(([, k], i) => '<button aria-pressed="' + (i === d2) + '" data-d="' + i + '">' + O.t(k) + '</button>').join('');
  }

  /* Step 3 — climb */
  let lv = [2, 2], w = [0, 0], sim = null;
  function renderS3() {
    $('#s3-climb').innerHTML = '<div class="o-track">' + Array.from({ length: 13 }, (_, i) => { const l = i + 2; return '<span class="' + (l === lv[0] ? 'is-me ' : '') + (l === lv[1] ? 'is-opp' : '') + '"><em>' + O.rankLabel(l) + '</em></span>'; }).join('') + '</div>' +
      '<div class="h-climb__wounds"><span class="h-climb__who"><span>' + O.t('h.s3.you') + '</span>' + petals(w[0]) + '</span><span class="h-climb__who"><span>' + O.t('h.s3.opp') + '</span>' + petals(w[1], true) + '</span></div>';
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
    const c = (id, o = {}) => O.card(id, { size: 'sm', ...o });
    const lab = k => '<span class="h-s2__lab">' + O.t(k) + '</span>';
    // Wound: pick J♦ from your wounds plus J♠ J♥ from your hand, play them as trips; the wound slot refills.
    $('#art-wound').innerHTML = '<div class="h-s2" id="demo-wound"><div class="h-s2__side">' +
      '<div class="h-s2__zone">' + lab('h.a.wound') + '<div class="h-s2__row"><span class="h-s2__slot">' + c(48, { attrs: ' data-k="0"' }) + c(4, { cls: 'h-s2__refill' }) + '</span>' + c(33) + '</div></div>' +
      '<div class="h-s2__zone">' + lab('h.a.hand') + '<div class="h-s2__row">' + c(9, { attrs: ' data-k="1"' }) + c(22, { attrs: ' data-k="2"' }) + c(28) + c(44) + '</div></div></div>' +
      '<div class="h-s2__zone h-s2__zone--play">' + lab('h.a.play') + '<div class="h-s2__row"><span class="pl-ghost" data-s="0"></span><span class="pl-ghost" data-s="1"></span><span class="pl-ghost" data-s="2"></span></div>' +
      '<span class="o-chip o-chip--accent h-s2__badge">' + O.t('h.a.trips') + '</span></div></div>';
    // Swap: give 4♣, take their wound A♥. The gain and the cost light up one after the other.
    $('#art-swap').innerHTML = '<div class="h-s2" id="demo-swap"><div class="h-s2__side">' +
      '<div class="h-s2__zone">' + lab('h.a.oppW') + '<div class="h-s2__row">' + c(6) + c(25, { attrs: ' data-k="t"' }) + '</div></div>' +
      '<div class="h-s2__zone">' + lab('h.a.mine') + '<div class="h-s2__row">' + c(7) + c(28, { attrs: ' data-k="s"' }) + c(50) + '</div></div></div>' +
      '<ol class="h-s2__steps" role="list"><li data-step="1">' + O.t('h.a.gain') + '</li><li data-step="2">' + O.t('h.a.cost') + '</li></ol></div>';
    // Flower card: J♠ Q♠ + ♥2, and ♥2 becomes the K♠ that completes the straight flush.
    $('#art-flower').innerHTML = '<div class="h-flower"><div class="h-flower__row">' + O.card(9, { size: 'md' }) + O.card(10, { size: 'md' }) +
      '<span class="h-flower__morph">' + O.card(13, { size: 'md', wild: true, cls: 'm-a' }) + O.card(11, { size: 'md', wild: true, cls: 'm-b' }) + '</span></div>' +
      '<span class="o-chip o-chip--gold m-cap">' + O.t('h.a.asK') + '</span></div>';
    $('#art-ai').innerHTML = '<div class="h-ai">view = game.<em>view</em>(1)<br>play = GK.<em>choosePlay</em>(view)<br>// ' + (O.lang === 'zh' ? '只看公开信息，不偷看手牌' : 'public information only') + '<br>→ <em>' + O.kindName(5) + ' · 4</em></div>';
  }

  /* Small looping demos driven by real element positions (WAAPI), paused off-screen, static under reduced motion. */
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delta = (el, to) => { const a = el.getBoundingClientRect(), b = to.getBoundingClientRect(); return [(b.left + b.width / 2) - (a.left + a.width / 2), (b.top + b.height / 2) - (a.top + a.height / 2)]; };
  const fly = (el, to, ms = 520) => { const [x, y] = delta(el, to); return el.animate([{ translate: '0 0' }, { translate: x + 'px ' + y + 'px' }], { duration: ms, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'forwards' }); };
  function loop(root, steps, period) {
    let timers = [], anims = [], visible = false;
    const reset = () => { timers.forEach(clearTimeout); timers = []; anims.forEach(a => a.cancel()); anims = []; root.classList.remove('is-done'); root.querySelectorAll('.is-selected,.is-source,.is-target,.is-on,.is-gave').forEach(e => e.classList.remove('is-selected', 'is-source', 'is-target', 'is-on', 'is-gave')); };
    const run = () => { reset(); if (!visible) return; steps.forEach(([t, fn]) => timers.push(setTimeout(() => { const a = fn(); if (a) anims.push(...[].concat(a)); }, t))); timers.push(setTimeout(run, period)); };
    if (reduce()) { steps.forEach(([, fn]) => { const a = fn(); [].concat(a || []).forEach(x => x.finish()); }); return; }
    new IntersectionObserver(es => { const v = es.some(e => e.isIntersecting); if (v !== visible) { visible = v; v ? run() : reset(); } }, { threshold: 0.4 }).observe(root);
  }
  function startDemos() {
    const w = $('#demo-wound'), s = $('#demo-swap');
    if (w) {
      const k = i => w.querySelector('[data-k="' + i + '"]'), g = i => w.querySelector('[data-s="' + i + '"]');
      loop(w, [[500, () => k(0).classList.add('is-selected')], [900, () => k(1).classList.add('is-selected')], [1300, () => k(2).classList.add('is-selected')],
        [2000, () => [0, 1, 2].map(i => fly(k(i), g(i)))], [2600, () => { w.classList.add('is-done'); }]], 5600);
    }
    if (s) {
      const src = s.querySelector('[data-k="s"]'), tgt = s.querySelector('[data-k="t"]'), st = n => s.querySelector('[data-step="' + n + '"]');
      loop(s, [[500, () => src.classList.add('is-source')], [900, () => tgt.classList.add('is-target')],
        [1500, () => { tgt.classList.remove('is-target'); return [fly(src, tgt, 600), fly(tgt, src, 600)]; }], [2200, () => st(1).classList.add('is-on')], [3000, () => { st(2).classList.add('is-on'); src.classList.replace('is-source', 'is-gave'); }]], 6000);
    }
  }
  function mountCity() {
    const host = $('#hero-city'), city = window.SZBloomAssets?.city, css = window.SZShareAssets?.cityStyle;
    if (!host || !city || !css || host.childElementCount) return;
    const style = document.createElement('style'); style.textContent = css.replaceAll('.sz-bloom', '.h-hero__city');
    host.append(style); host.insertAdjacentHTML('beforeend', city);
  }

  // Tagline as unbreakable phrases, so lines only break between them.
  function renderTag() {
    const el = $('#hero-tag'); if (!el) return;
    el.innerHTML = O.t('foot.tag').split(/(?<=[,，—])\s*/).map(s => '<span>' + s + '</span>').join(/[a-z]/i.test(O.t('foot.tag')) ? ' ' : '');
  }
  function render() {
    document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = O.ICON[el.dataset.icon]; });
    mountCity(); renderTag(); renderFan(); renderS1(); renderS2(); renderS3(); renderKinds(); renderArt(); startDemos();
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
