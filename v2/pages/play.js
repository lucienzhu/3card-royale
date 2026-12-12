/* 深圳花牌 v2 · 牌桌
 * Uses ../gamecore.js (window.GK) for every rule, score and AI decision — identical to Classic.
 * This file only owns presentation, input and pacing. */
(function () {
  'use strict';
  const O = window.OPUS, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  O.dict({
    'pl.title': ['对局 · 深圳花牌 v2', 'Play · 3Card Royale v2'],
    'pl.home': ['返回首页', 'Back to home'],
    'pl.hint': ['提示', 'Hint'], 'pl.hintKey': ['提示（H）', 'Hint (H)'], 'pl.sort': ['排序', 'Sort'], 'pl.sortKey': ['排序（S）', 'Sort (S)'],
    'pl.log': ['对局记录', 'Game log'], 'pl.logKey': ['对局记录（L）', 'Game log (L)'], 'pl.rules': ['速查规则', 'Quick rules'], 'pl.settings': ['设置', 'Settings'],
    'pl.you': ['你', 'You'], 'pl.opp': ['对手', 'Opponent'], 'pl.aiEasy': ['轻松 AI', 'Easy AI'], 'pl.aiStd': ['标准 AI', 'Standard AI'],
    'pl.gameRound': ['第 {g} 局 · 第 {r} 轮', 'Game {g} · Round {r}'], 'pl.flower': ['花牌', 'Flower'],
    'pl.ph.youAttack': ['你进攻', 'Attack'], 'pl.ph.youDefend': ['你防守', 'Defend'], 'pl.ph.oppAttack': ['对手进攻', 'Opp. attacks'], 'pl.ph.oppDefend': ['对手防守', 'Opp. defends'],
    'pl.ph.youSwap': ['你换牌', 'Swap'], 'pl.ph.oppSwap': ['对手换牌', 'Opp. swaps'], 'pl.ph.result': ['结算', 'Result'], 'pl.ph.over': ['本局结束', 'Game over'],
    'pl.slot.attack': ['进攻', 'Attack'], 'pl.slot.defend': ['防守', 'Defence'],
    'pl.slot.waitYou': ['选牌后在这里亮出', 'Your play appears here'], 'pl.slot.waitOpp': ['等待对手出牌', 'Waiting for opponent'],
    'pl.deck': ['牌库', 'Deck'], 'pl.discard': ['弃牌', 'Discard'], 'pl.noWounds': ['无伤牌', 'No wounds'],
    'pl.p.attack': ['轮到你进攻', 'Your attack'], 'pl.p.attackS': ['选 3 张组成花样；四炸、五炸可出 4–5 张', 'Pick 3 cards; bombs may use 4–5'],
    'pl.p.defend': ['对手 {k} {s} 分 · 轮到你防守', 'Opponent: {k} {s} · your defence'], 'pl.p.defendS': ['防守赢了得换牌，输了按分差受伤', 'Win to earn swaps; lose and take the difference'],
    'pl.p.swap': ['你获得换牌机会', 'You earned swaps'], 'pl.p.swap1': ['第一步：选一张要交出的牌（手牌或伤牌）', 'Step 1: choose a card to give (hand or wound)'],
    'pl.p.swap2': ['第二步：选换回来源——亮起的牌、对手手牌或牌库', 'Step 2: pick what to take — a glowing card, opponent hand or deck'],
    'pl.p.think': ['对手思考中', 'Opponent is thinking'], 'pl.p.thinkS': ['你可以先看看桌面', 'Take a look at the table'],
    'pl.p.over': ['本局结束', 'Game over'],
    'pl.a.attack': ['进攻', 'Attack'], 'pl.a.defend': ['防守', 'Defend'], 'pl.a.pick': ['再选 {n} 张', 'Pick {n} more'], 'pl.a.invalid': ['不是合法出牌', 'Not a legal play'],
    'pl.a.clear': ['清空', 'Clear'], 'pl.a.skip': ['跳过这次', 'Skip this one'], 'pl.a.deck': ['换牌库', 'From deck'], 'pl.a.blind': ['盲换对手手牌', 'Blind-swap opponent hand'], 'pl.a.continue': ['继续', 'Continue'], 'pl.a.result': ['查看结果', 'See result'],
    'pl.a.score': ['{k} {s} 分', '{k} · {s}'],
    'pl.o.damageYou': ['你 +{n} 伤', 'You +{n} damage'], 'pl.o.damageOpp': ['对手 +{n} 伤', 'Opponent +{n} damage'],
    'pl.o.swapYou': ['你获得 {n} 次换牌', 'You earn {n} swaps'], 'pl.o.swapOpp': ['对手获得 {n} 次换牌', 'Opponent earns {n} swaps'], 'pl.o.none': ['完全同点 · 无事发生', 'Exact tie · nothing happens'],
    'pl.o.predDamage': ['将受到 {n} 伤', 'You will take {n}'], 'pl.o.predSwap': ['将获得 {n} 次换牌', 'You will earn {n} swaps'],
    'pl.r.type': ['{a} 分对 {d} 分', '{a} vs {d}'], 'pl.r.rank_attack': ['同花样 · 进攻点数大', 'Same type · attack ranks higher'], 'pl.r.rank_defend': ['同花样 · 防守点数大', 'Same type · defence ranks higher'], 'pl.r.exact_tie': ['花样与点数都相同', 'Same type and ranks'],
    'pl.t.sortRank': ['按点数排序', 'Sorted by rank'], 'pl.t.sortSuit': ['按花色排序', 'Sorted by suit'], 'pl.t.hint': ['建议：{k} {s} 分 · 再按一次直接选中', 'Suggested: {k} {s} · press again to select'],
    'pl.t.noHint': ['现在不是你出牌', 'Not your play right now'], 'pl.t.got': ['换入 {c}', 'Took {c}'], 'pl.t.gotBlind': ['盲换得到 {c}', 'Blind swap: got {c}'], 'pl.t.restored': ['已恢复上次对局', 'Previous game restored'],
    'pl.t.illegal': ['这手牌不合法：{m}', 'Illegal play: {m}'],
    'pl.c.attack': ['点选 3 张组成花样', 'Pick 3 cards to make a hand'], 'pl.c.attackD': ['选 3 张牌，分数实时显示；进攻赢了，对手按分差受伤。', 'Pick 3 cards; win the attack and they take the gap.'],
    'pl.c.defend': ['看清分数再防守', 'Read the score, then defend'], 'pl.c.defendD': ['选牌会预告结果：赢了得换牌，输了按分差受伤。', 'Your pick previews it: win for swaps, lose and take the gap.'],
    'pl.c.swap': ['交出一张，换回一张', 'Give one, take one'], 'pl.c.swapD': ['先点要交出的牌，再点发光的目标；也可以跳过。', 'Tap a card to give, then a glowing target — or skip.'],
    'pl.c.wound': ['伤牌也是你的牌', 'Wounds are cards too'], 'pl.c.woundD': ['伤牌在手牌上方，可以一起出；满 5 张输掉本局。', 'Wounds sit above your hand and can be played; five lose.'],
    'pl.c.ok': ['知道了', 'Got it'],
    'pl.s.ai': ['AI 对手', 'AI opponent'], 'pl.s.aiHelp': ['只看公开信息，不偷看你的手牌', 'Public information only — never peeks at your hand'], 'pl.s.easy': ['轻松', 'Easy'], 'pl.s.std': ['标准', 'Standard'],
    'pl.s.speed': ['节奏', 'Pace'], 'pl.s.sort': ['手牌排序', 'Hand order'], 'pl.s.byRank': ['按点数', 'By rank'], 'pl.s.bySuit': ['按花色', 'By suit'], 'pl.s.slow': ['从容', 'Relaxed'], 'pl.s.std2': ['标准', 'Normal'], 'pl.s.fast': ['快速', 'Fast'],
    'pl.s.auto': ['自动继续', 'Auto-continue'], 'pl.s.autoHelp': ['结算后自动进入下一步', 'Move on automatically after each result'],
    'pl.s.coach': ['新手提示', 'Coach tips'], 'pl.s.coachHelp': ['在第一局按情境给出提示', 'Contextual tips during your first game'],
    'pl.s.keys': ['键盘快捷键', 'Keyboard shortcuts'], 'pl.k.pick': ['按顺序选牌（手牌在前，伤牌在后）', 'Toggle cards in order (hand, then wounds)'], 'pl.k.play': ['出牌 / 继续', 'Play / continue'], 'pl.k.clear': ['清空选择', 'Clear selection'],
    'pl.k.hint': ['提示，再按一次选中', 'Hint; press again to select'], 'pl.k.sort': ['切换排序', 'Toggle sort'], 'pl.k.log': ['对局记录', 'Game log'],
    'pl.s.classic': ['打开经典版', 'Open Classic'], 'pl.s.new': ['重新开始整场', 'Restart match'],
    'pl.r.full': ['完整规则', 'Full rules'], 'pl.r.three': ['先记住三句', 'Three lines to remember'],
    'pl.r.l1': ['8 张手牌，一攻一守；', 'Eight cards, one attack, one defence;'], 'pl.r.l2': ['进攻掉血，防守换牌；', 'attack deals wounds, defence earns swaps;'], 'pl.r.l3': ['从 2 到 A，过关开花。', 'climb from 2 to A, then bloom.'],
    'pl.r.kinds': ['花样与分数', 'Hands and scores'], 'pl.r.result': ['结算', 'Resolving'],
    'pl.r.res1': ['进攻分高：防守方受到分差数量的伤。', 'Attack higher: the defender takes the difference in wounds.'], 'pl.r.res2': ['防守分高：防守方获得分差数量的换牌机会。', 'Defence higher: the defender earns that many swaps.'],
    'pl.r.res3': ['同花样比点数，胜者按 1 结算；完全相同无事发生。', 'Same type compares ranks for 1; an exact tie does nothing.'], 'pl.r.res4': ['5 张伤牌输掉小局，赢家按伤势差升级。', 'Five wounds lose the game; the winner climbs by the wound gap.'],
    'pl.g.win': ['你赢下第 {g} 局', 'You won game {g}'], 'pl.g.lose': ['对手赢下第 {g} 局', 'Opponent won game {g}'], 'pl.g.match': ['闯关成功 · 整场胜利！', 'Ace cleared · match won!'], 'pl.g.matchLose': ['对手闯关成功', 'Opponent cleared the Ace'],
    'pl.g.myW': ['你的伤', 'Your wounds'], 'pl.g.oppW': ['对手的伤', 'Opp. wounds'], 'pl.g.gain': ['升级', 'Levels'], 'pl.g.next': ['下一局花牌 ♥{f} · {who}先攻', 'Next flower card ♥{f} · {who} starts'],
    'pl.g.nextBtn': ['下一局', 'Next game'], 'pl.g.again': ['再来一场', 'New match'], 'pl.g.home': ['回到首页', 'Home'], 'pl.g.reset': ['{who}冲 A 三次未果，回到 2 级', '{who} failed the Ace three times and drops to 2'],
    'pl.l.game': ['第 {g} 局', 'Game {g}'], 'pl.l.deal': ['发牌 · {who}先攻 · 花牌 ♥{f}', 'Deal · {who} starts · flower ♥{f}'],
    'pl.l.attack': ['{who}进攻 · {k} {s} 分', '{who} attacks · {k} {s}'], 'pl.l.defend': ['{who}防守 · {k} {s} 分', '{who} defends · {k} {s}'],
    'pl.l.damage': ['{who} +{n} 伤（共 {t}）', '{who} +{n} damage ({t} total)'], 'pl.l.choice': ['{who}获得 {n} 次换牌', '{who} earns {n} swaps'],
    'pl.l.ex.deck': ['{who}弃旧摸新', '{who} redraws from the deck'], 'pl.l.ex.opponent': ['{who}盲换对方一张手牌', '{who} blind-swaps with the other hand'], 'pl.l.ex.wound': ['{who}换走对方一张伤牌', '{who} takes an opposing wound'], 'pl.l.ex.own': ['{who}在手牌与伤牌间互换', '{who} swaps between hand and wounds'],
    'pl.l.skip': ['{who}跳过一次换牌', '{who} skips a swap'], 'pl.l.none': ['完全同点 · 无事发生', 'Exact tie · nothing happens'],
    'pl.l.swapRole': ['交换攻防', 'Roles switch'], 'pl.l.refill': ['轮末补牌 · 你补 {a} 张，对手补 {b} 张', 'Round end · you draw {a}, opponent draws {b}'], 'pl.l.round': ['第 {r} 轮 · {who}先攻', 'Round {r} · {who} leads'],
    'pl.l.end': ['{who}赢下本局 · {from} → {to}', '{who} wins · {from} → {to}'],
  });

  /* ---------------- Settings & state ---------------- */
  const store = O.store;
  const S = {
    ai: store.get('opus-ai', 'std'), speed: store.get('opus-speed', 'std'),
    auto: store.get('opus-auto', '1') === '1', coach: store.get('opus-coach', '1') === '1'
  };
  const PACE = { slow: { think: 1200, auto: 2600 }, std: { think: 750, auto: 1700 }, fast: { think: 320, auto: 950 } };
  const pace = () => PACE[S.speed] || PACE.std;

  let game = null, LOG = [];
  const sel = new Set();
  const ui = { sort: store.get('opus-sort', 'rank'), hint: null, src: null, timer: null, fresh: new Set(), coachSeen: new Set(JSON.parse(store.get('opus-coach-seen', '[]'))) };

  const who = i => O.t(i === 0 ? 'pl.you' : 'pl.opp');
  const lvl = n => O.rankLabel(n);
  const flower = () => game.flowerLevel;
  const wildId = () => 13 + (flower() - 2);
  const isWild = id => id === wildId();

  /* ---------------- Match lifecycle ---------------- */
  function newMatch() {
    clearTimeout(ui.timer);
    const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
    game = new GK.Game(seed, { names: ['你', '对手'] });
    ui.matchFirst = game.levelOwner ?? game.first; ui.shownFor = 0;
    LOG = []; sel.clear(); ui.hint = null; ui.src = null; ui.fresh.clear();
    step();
  }
  function restore() {
    try {
      const raw = store.get('opus-save', null); if (!raw) return false;
      const d = JSON.parse(raw); if (!d || d.v !== 1) return false;
      game = GK.Game.restore(d.game); LOG = d.log || []; ui.matchFirst = d.mf ?? 0;
      if (game.phase === 'match_over') return false;
      return true;
    } catch (e) { console.warn('restore failed', e); return false; }
  }
  function save() {
    try { const data = game.save(); data.events = []; store.set('opus-save', JSON.stringify({ v: 1, game: data, log: LOG.slice(-160), mf: ui.matchFirst ?? 0 })); } catch (e) {}
  }

  /* ---------------- Event → log ---------------- */
  function sync() {
    for (const e of game.events) {
      const st = e.state || {};
      switch (e.kind) {
        case 'deal': LOG.push({ k: 'game', g: e.game }); LOG.push({ k: 'deal', who: st.first, f: game.flowerLevel }); break;
        case 'attack': case 'defend': { const m = st.active[e.actor]; LOG.push({ k: e.kind, who: e.actor, kind: m.kind, s: m.score, cards: m.cards }); break; }
        case 'damage': { const d = 1 - st.attacker; LOG.push({ k: 'damage', who: d, n: st.lastCombat.amount, t: st.players[d].table.length }); break; }
        case 'choice': LOG.push({ k: 'choice', who: st.pendingRefresh.actor, n: st.pendingRefresh.total }); break;
        case 'refresh': { const tg = e.target || {}; const ex = tg.exchange === 'deck' ? 'deck' : tg.exchange === 'opponent' ? 'opponent' : tg.who === e.actor ? 'own' : 'wound'; LOG.push({ k: 'refresh', who: e.actor, ex }); break; }
        case 'refresh_skip': LOG.push({ k: 'skip', who: e.actor }); break;
        case 'no_effect': LOG.push({ k: 'none' }); break;
        case 'swap': LOG.push({ k: 'swapRole' }); break;
        case 'refill': { const dr = st.lastRefill?.drawn || [0, 0]; LOG.push({ k: 'refill', a: dr[0], b: dr[1] }); break; }
        case 'round': LOG.push({ k: 'round', r: e.round, who: st.first }); break;
        case 'end': LOG.push({ k: 'end', who: e.result.winner, from: e.result.from, to: e.result.to }); break;
      }
    }
    game.events.length = 0; // keep memory flat; our own LOG is the record
  }

  /* ---------------- Pacing ---------------- */
  function step() {
    clearTimeout(ui.timer);
    sync(); render({ motion: true }); save(); schedule();
  }
  function anyDialogOpen() { return $$('dialog[open]').some(d => d.id !== 'sheet-result'); }
  function later(fn, ms) {
    clearTimeout(ui.timer);
    ui.timer = setTimeout(function run() { if (anyDialogOpen()) { ui.timer = setTimeout(run, 400); return; } fn(); }, ms);
  }
  function schedule() {
    const ph = game.phase, actor = game.currentActor();
    if ((ph === 'attack' || ph === 'defend' || ph === 'refresh') && actor === 1) later(() => { aiAct(); step(); }, pace().think + (ph === 'refresh' ? 200 : 0));
    else if (ph === 'resolved' && S.auto) {
      const ms = pace().auto; const bar = $('.pl-progress');
      if (bar) { bar.style.setProperty('--auto-ms', ms + 'ms'); bar.classList.add('is-run'); }
      later(() => { advance(); }, ms);
    } else if ((ph === 'game_over' || ph === 'match_over') && ui.shownFor !== game.results.length) later(showResult, 1100);
  }
  function advance() { if (game.phase !== 'resolved') return; game.advance(); sel.clear(); ui.hint = null; step(); }

  /* ---------------- AI ---------------- */
  function aiAct() {
    const v = game.view(1), ph = game.phase;
    try {
      if (ph === 'attack' || ph === 'defend') game.play(1, S.ai === 'easy' ? easyPlay(v) : GK.choosePlay(v));
      else if (ph === 'refresh') {
        if (S.ai === 'easy' && Math.random() < 0.45) game.skipRefresh();
        else game.refresh(GK.chooseRefresh(v));
      }
    } catch (e) { console.error(e); game.aiStep(); }
  }
  function easyPlay(v) {
    const avail = [...v.hand, ...v.table.filter(x => x.up && x.card !== null).map(x => x.card)];
    const plays = GK.legalPlays(avail, flower(), GK.VERSION).map(c => ({ c, s: GK.evaluate(c, flower(), GK.VERSION).score })).sort((a, b) => b.s - a.s);
    if (Math.random() < 0.35) return GK.choosePlay(v);
    const pool = plays.slice(Math.floor(plays.length * 0.15), Math.max(2, Math.floor(plays.length * 0.6)));
    return (pool[Math.floor(Math.random() * pool.length)] || plays[0]).c;
  }

  /* ---------------- Derived state ---------------- */
  function mode() {
    const ph = game.phase, a = game.currentActor();
    if ((ph === 'attack' || ph === 'defend') && a === 0) return 'play';
    if (ph === 'refresh' && a === 0) return 'swap';
    if (ph === 'resolved') return 'result';
    if (ph === 'game_over' || ph === 'match_over') return 'over';
    return 'wait';
  }
  function myCards() { // [{id, zone, index}]
    const p = game.players[0];
    const hand = p.hand.map((id, index) => ({ id, zone: 'hand', index }));
    const order = ui.sort === 'suit'
      ? (a, b) => O.suitOf(a.id) - O.suitOf(b.id) || O.rankOf(b.id) - O.rankOf(a.id)
      : (a, b) => O.rankOf(b.id) - O.rankOf(a.id) || O.suitOf(a.id) - O.suitOf(b.id);
    hand.sort((a, b) => (isWild(b.id) - isWild(a.id)) || order(a, b));
    const wounds = p.table.map((x, index) => ({ id: x.card, zone: 'table', index, up: x.up })).filter(x => x.id !== null && x.up);
    return { hand, wounds };
  }
  function selection() { return [...sel]; }
  function evalSel() { return O.evalPlay(selection(), flower()); }
  function attackMove() { return game.active[game.attacker]; }
  function swapOptions() { return game.phase === 'refresh' && game.pendingRefresh?.actor === 0 ? game.refreshOptions() : []; }
  function targetsFor(src) {
    if (!src) return [];
    return swapOptions().filter(o => o.source.zone === src.zone && o.source.index === src.index);
  }

  /* ---------------- Render ---------------- */
  // motion: animate cards that changed zone / arrived / left. UI-only renders (selection, hints) never move cards.
  function render(opts = {}) {
    const rects = opts.motion ? capture() : null;
    renderStatus(); renderSeats(); renderArena(); renderLog(); renderDock();
    layoutHand();
    if (rects) flip(rects, opts);
    ui.fresh.clear();
  }

  function renderStatus() {
    const m = mode(), ph = game.phase, a = game.currentActor();
    let key = 'pl.ph.result', tone = '';
    if (ph === 'attack') { key = a === 0 ? 'pl.ph.youAttack' : 'pl.ph.oppAttack'; tone = a === 0 ? 'accent' : 'gold'; }
    else if (ph === 'defend') { key = a === 0 ? 'pl.ph.youDefend' : 'pl.ph.oppDefend'; tone = a === 0 ? 'accent' : 'gold'; }
    else if (ph === 'refresh') { key = a === 0 ? 'pl.ph.youSwap' : 'pl.ph.oppSwap'; tone = a === 0 ? 'accent' : 'gold'; }
    else if (ph === 'game_over' || ph === 'match_over') key = 'pl.ph.over';
    $('#status').innerHTML =
      '<span class="o-chip pl-hide-sm">' + O.t('pl.gameRound', { g: game.game, r: game.round }) + '</span>' +
      '<span class="o-flower-chip" title="' + O.t('pl.flower') + '"><small>' + O.t('pl.flower') + '</small>' + lvl(flower()) + O.suitSvg(1) + '</span>' +
      '<span class="o-chip pl-phase' + (tone ? ' o-chip--' + tone : '') + (m === 'wait' ? ' is-thinking' : '') + '"><span class="o-dot"></span>' + O.t(key) + '</span>';
    const me = game.players[0].level, op = game.players[1].level;
    $('#track').innerHTML = Array.from({ length: 13 }, (_, i) => { const l = i + 2; return '<span class="' + (l === me ? 'is-me ' : '') + (l === op ? 'is-opp' : '') + '"><em>' + lvl(l) + '</em></span>'; }).join('');
  }

  function petals(n, opp) {
    const prev = ui.prevWounds?.[opp ? 1 : 0] ?? n;
    return '<span class="o-petals pl-petals-sm' + (opp ? ' o-petals--opp' : '') + '" role="img" aria-label="' + n + '/5">' +
      Array.from({ length: 5 }, (_, i) => '<i class="' + (i < n ? 'is-on' + (i < prev ? ' is-old' : '') : '') + '"></i>').join('') + (n > 5 ? '<b>+' + (n - 5) + '</b>' : '') + '</span>';
  }

  function whoRow(i) {
    const p = game.players[i], n = p.table.length;
    const name = i === 0 ? O.t('pl.you') : O.t('pl.opp') + ' <small>' + O.t(S.ai === 'easy' ? 'pl.aiEasy' : 'pl.aiStd') + '</small>';
    return '<span class="pl-who__mark">' + (i === 0 ? O.flowerSvg('#C5416B') : O.flowerSvg('#D6A41C', '#fff3c4')) + '</span>' +
      '<span class="pl-who__name">' + name + '</span><span class="pl-who__lv">Lv ' + lvl(p.level) + '</span>' + petals(n, i === 1);
  }

  function renderSeats() {
    const m = mode(), a = game.currentActor();
    const src = ui.src, tg = targetsFor(src);
    $('#who-opp').innerHTML = whoRow(1); $('#who-me').innerHTML = whoRow(0);
    $('#who-opp').classList.toggle('is-active', a === 1); $('#who-me').classList.toggle('is-active', a === 0);

    // Opponent hand (backs). Blind-swap target when allowed.
    const blind = tg.find(o => o.exchange === 'opponent');
    const oh = game.players[1].hand.length;
    $('#opp-hand').classList.toggle('is-target', !!blind);
    $('#opp-hand').innerHTML = Array.from({ length: oh }, () => O.back({ size: 'sm', tag: blind ? 'button' : 'div', attrs: blind ? ' data-target="opponent" aria-label="' + O.t('pl.a.blind') + '"' : '' })).join('');

    // Opponent wounds (public)
    $('#opp-wounds').innerHTML = game.players[1].table.map((x, index) => {
      if (x.card === null) return '';
      const t = tg.find(o => o.exchange === 'card' && o.who === 1 && o.zone === 'table' && o.index === index);
      return O.card(x.card, { size: 'sm', tag: t ? 'button' : 'div', wild: isWild(x.card), cls: (t ? 'is-target' : '') + (ui.fresh.has(x.card) ? ' is-fresh' : ''), attrs: t ? ' data-target="wound" data-index="' + index + '"' : '' });
    }).join('');

    // My cards
    const { hand, wounds } = myCards();
    const playing = m === 'play', swapping = m === 'swap';
    let k = 0;
    const keyFor = () => { k++; return k <= 9 ? k : (k === 10 ? 0 : null); };
    const mk = (c, size) => {
      let cls = '', attrs = ' data-zone="' + c.zone + '" data-index="' + c.index + '"', interactive = false;
      if (playing) { interactive = true; if (sel.has(c.id)) cls += ' is-selected'; else if (ui.hint?.has(c.id)) cls += ' is-hint'; }
      if (swapping) {
        interactive = true;
        if (src && src.zone === c.zone && src.index === c.index) cls += ' is-source';
        else if (src && tg.some(o => o.exchange === 'card' && o.who === 0 && o.zone === c.zone && o.index === c.index)) { cls += ' is-target'; attrs += ' data-target="own"'; }
      }
      if (ui.fresh.has(c.id)) cls += ' is-fresh';
      const key = interactive ? keyFor() : null;
      if (interactive) attrs += ' aria-pressed="' + (sel.has(c.id) || !!(src && src.zone === c.zone && src.index === c.index)) + '"';
      let html = O.card(c.id, { size, tag: interactive ? 'button' : 'div', wild: isWild(c.id), cls: cls.trim(), attrs });
      if (key !== null && interactive) html = html.replace(/<\/button>$/, '<span class="pl-key">' + key + '</span></button>');
      return html;
    };
    $('#my-hand').innerHTML = hand.map(c => mk(c, 'lg')).join('');
    $('#my-wounds').innerHTML = wounds.map(c => mk(c, 'sm')).join('');
    ui.prevWounds = [game.players[0].table.length, game.players[1].table.length];
  }

  /* A slot always shows: label · kind/score line · a row of cards (or same-size ghosts), so nothing jumps when cards land. */
  function slotHTML(role, owner, move, preview) {
    const label = O.t(role === 'a' ? 'pl.slot.attack' : 'pl.slot.defend') + ' · ' + who(owner);
    let kind = '&nbsp;', kcls = '', cards;
    if (move) {
      kind = O.t('pl.a.score', { k: O.kindName(move.kind), s: move.score }); kcls = owner === 0 ? ' is-me' : ' is-opp';
      cards = '<div class="pl-slot__cards is-' + move.cards.length + '">' + move.cards.map(id => O.card(id, { size: 'sm', wild: isWild(id) })).join('') + '</div>';
    } else if (preview && preview.cards.length) {
      // Faded copies of your current pick (no data-cid: they are not the real cards).
      kind = preview.e ? O.t('pl.a.score', { k: preview.e.label, s: preview.e.score }) : O.t('pl.a.pick', { n: Math.max(0, 3 - preview.cards.length) });
      kcls = ' is-preview';
      const n = preview.cards.length;
      cards = '<div class="pl-slot__cards is-' + Math.max(3, n) + '">' + preview.cards.map(id => O.card(id, { size: 'sm', wild: isWild(id), cls: 'is-preview' }).replace(/ data-cid="\d+"/, '')).join('') +
        Array.from({ length: Math.max(0, 3 - n) }, () => '<span class="pl-ghost"></span>').join('') + '</div>';
    } else {
      cards = '<div class="pl-slot__cards">' + '<span class="pl-ghost"></span>'.repeat(3) + '</div>';
    }
    return '<div class="pl-slot__head"><div class="pl-slot__label">' + label + '</div><div class="pl-slot__kind' + kcls + '">' + kind + '</div></div>' + cards;
  }

  function renderArena() {
    const lc = game.lastCombat, m = mode();
    const atk = lc ? lc.attacker : game.attacker, def = 1 - atk;
    let aMove = null, dMove = null, result = null;
    if (lc && lc.moves) { aMove = lc.moves[atk]; dMove = lc.moves[def]; result = lc; }
    else { aMove = game.active[atk]; dMove = game.active[def]; }
    const pick = selection(), e = m === 'play' ? evalSel() : null;
    const liveA = !aMove && m === 'play' && atk === 0, liveD = !dMove && m === 'play' && def === 0;
    const preview = { cards: [...myCards().hand, ...myCards().wounds].filter(c => sel.has(c.id)).map(c => c.id), e };
    $('#slot-a').innerHTML = slotHTML('a', atk, aMove, liveA ? preview : null);
    $('#slot-d').innerHTML = slotHTML('d', def, dMove, liveD ? preview : null);
    $('#slot-a').classList.toggle('is-winner', !!result && result.action === 'damage');
    $('#slot-d').classList.toggle('is-winner', !!result && result.action === 'refresh');

    // Center: score, then one outcome line.
    const sa = aMove ? aMove.score : (liveA && e ? e.score : null), sd = dMove ? dMove.score : (liveD && e ? e.score : null);
    const col = i => i === 0 ? 'var(--accent-text)' : 'var(--opponent-text)';
    let html = '<div class="pl-vs__score" style="--vs-a:' + col(atk) + ';--vs-d:' + col(def) + '"><span class="is-a' + (aMove ? '' : ' is-pending') + '">' + (sa ?? '–') + '</span><i>VS</i><span class="is-d' + (dMove ? '' : ' is-pending') + '">' + (sd ?? '–') + '</span></div>';
    if (result) {
      const o = outcomeOf(result), key = result.moves.map(x => x.cards.join(',')).join('|');
      const pop = ui.resultKey !== key; ui.resultKey = key;
      html += '<span class="o-outcome' + (pop ? ' is-pop' : '') + '" data-tone="' + o.tone + '">' + o.text + '</span><span class="pl-vs__reason">' + o.reason + '</span>';
    } else if (liveD && e && aMove) {
      const p = O.predict(aMove, e);
      html += '<span class="o-outcome" data-tone="' + (p.kind === 'damage' ? 'bad' : p.kind === 'swap' ? 'good' : 'neutral') + '">' + (p.kind === 'damage' ? O.t('pl.o.predDamage', { n: p.n }) : p.kind === 'swap' ? O.t('pl.o.predSwap', { n: p.n }) : O.t('pl.o.none')) + '</span>';
    }
    $('#vs').innerHTML = html;

    // Deck
    const deckTarget = targetsFor(ui.src).find(o => o.exchange === 'deck');
    $('#deck').classList.toggle('is-target', !!deckTarget);
    $('#deck').innerHTML = O.back({ size: 'sm', tag: deckTarget ? 'button' : 'div', attrs: deckTarget ? ' data-target="deck" aria-label="' + O.t('pl.a.deck') + '"' : '' }) +
      '<span class="pl-deck__nums"><span>' + O.t('pl.deck') + ' <b>' + game.stock.length + '</b></span><span>' + O.t('pl.discard') + ' <b>' + game.discard.length + '</b></span></span>';
    void pick;
  }

  function outcomeOf(lc) {
    const def = 1 - lc.attacker;
    let tone = 'neutral', text = O.t('pl.o.none');
    if (lc.action === 'damage') { tone = def === 0 ? 'bad' : 'good'; text = O.t(def === 0 ? 'pl.o.damageYou' : 'pl.o.damageOpp', { n: lc.amount }); }
    else if (lc.action === 'refresh') { tone = lc.actor === 0 ? 'good' : 'bad'; text = O.t(lc.actor === 0 ? 'pl.o.swapYou' : 'pl.o.swapOpp', { n: lc.amount }); }
    const reason = lc.reason === 'type' ? O.t('pl.r.type', { a: lc.moves[lc.attacker].score, d: lc.moves[def].score }) : O.t('pl.r.' + lc.reason);
    return { tone, text, reason };
  }

  /* First-game tip key for the current moment, or null. Shown inside the dock's second line (no extra row, no layout shift). */
  function coachKey() {
    if (!S.coach || game.game > 1) return null;
    const m = mode();
    let key = null;
    if (m === 'play') key = game.phase === 'defend' ? 'defend' : 'attack';
    if (m === 'swap') key = 'swap';
    if (m === 'play' && game.players[0].table.some(x => x.card !== null) && !ui.coachSeen.has('wound')) key = 'wound';
    return key && !ui.coachSeen.has(key) ? key : null;
  }

  function renderDock() {
    const m = mode(), info = $('#prompt'), act = $('#actions');
    let iHTML = '', aHTML = '';
    const ck = coachKey();
    const sub = s => ck ? '<small class="is-coach">' + O.t('pl.c.' + ck + 'D') + '<button data-act="coach-ok">' + O.t('pl.c.ok') + '</button></small>' : '<small>' + (s || '&nbsp;') + '</small>';
    const prompt = (t, s) => '<div class="pl-prompt">' + t + sub(s) + '</div>';
    if (m === 'play') {
      const e = evalSel(), n = sel.size, defending = game.phase === 'defend';
      const am = attackMove();
      iHTML = defending ? prompt(O.t('pl.p.defend', { k: O.kindName(am.kind), s: am.score }), O.t('pl.p.defendS')) : prompt(O.t('pl.p.attack'), O.t('pl.p.attackS'));
      if (n) aHTML += '<button class="o-btn o-btn--ghost" data-act="clear">' + O.t('pl.a.clear') + '</button>';
      const verb = O.t(defending ? 'pl.a.defend' : 'pl.a.attack');
      const label = e ? verb + ' <span class="o-btn__meta">· ' + O.t('pl.a.score', { k: e.label, s: e.score }) + '</span>' : n < 3 ? verb + ' <span class="o-btn__meta">· ' + O.t('pl.a.pick', { n: 3 - n }) + '</span>' : O.t('pl.a.invalid');
      aHTML += '<button class="o-btn o-btn--primary o-btn--lg" data-act="play"' + (e ? '' : ' disabled') + '>' + label + '</button>';
    } else if (m === 'swap') {
      const pr = game.pendingRefresh, used = pr.total - pr.remaining;
      const pips = '<span class="pl-remain">' + Array.from({ length: pr.total }, (_, i) => '<i class="' + (i < used ? 'is-used' : '') + '"></i>').join('') + '</span>';
      iHTML = prompt(O.t('pl.p.swap') + ' ' + pips, O.t(ui.src ? 'pl.p.swap2' : 'pl.p.swap1'));
      const deck = targetsFor(ui.src).find(o => o.exchange === 'deck');
      if (deck) aHTML += '<button class="o-btn o-btn--gold" data-act="deck">' + O.ICON.deck + O.t('pl.a.deck') + '</button>';
      aHTML += '<button class="o-btn o-btn--secondary o-btn--lg" data-act="skip">' + O.t('pl.a.skip') + '</button>';
    } else if (m === 'result') {
      const o = outcomeOf(game.lastCombat);
      iHTML = '<div class="pl-prompt">' + o.text + '<small>' + o.reason + '</small></div>';
      aHTML = '<button class="o-btn o-btn--primary o-btn--lg" data-act="continue">' + O.t('pl.a.continue') + ' <span class="o-kbd" style="background:transparent;color:inherit;border-color:rgb(255 255 255 / .4)">Enter</span></button>';
    } else if (m === 'over') {
      iHTML = prompt(O.t('pl.p.over'));
      aHTML = '<button class="o-btn o-btn--primary o-btn--lg" data-act="result">' + O.t('pl.a.result') + '</button>';
    } else {
      iHTML = '<div class="pl-prompt">' + O.t('pl.p.think') + '<span class="pl-dots"><i></i><i></i><i></i></span><small>' + O.t('pl.p.thinkS') + '</small></div>';
    }
    info.innerHTML = iHTML; act.innerHTML = aHTML;
    let bar = $('.pl-progress'); if (!bar) { bar = document.createElement('div'); bar.className = 'pl-progress'; $('#dock').prepend(bar); }
    bar.classList.remove('is-run'); void bar.offsetWidth;
  }

  function logText(x) {
    switch (x.k) {
      case 'game': return O.t('pl.l.game', { g: x.g });
      case 'deal': return O.t('pl.l.deal', { who: who(x.who), f: lvl(x.f) });
      case 'attack': case 'defend': return O.t('pl.l.' + x.k, { who: who(x.who), k: O.kindName(x.kind), s: x.s });
      case 'damage': return O.t('pl.l.damage', { who: who(x.who), n: x.n, t: x.t });
      case 'choice': return O.t('pl.l.choice', { who: who(x.who), n: x.n });
      case 'refresh': return O.t('pl.l.ex.' + x.ex, { who: who(x.who) });
      case 'skip': return O.t('pl.l.skip', { who: who(x.who) });
      case 'none': return O.t('pl.l.none');
      case 'swapRole': return O.t('pl.l.swapRole');
      case 'refill': return O.t('pl.l.refill', { a: x.a, b: x.b });
      case 'round': return O.t('pl.l.round', { r: x.r, who: who(x.who) });
      case 'end': return O.t('pl.l.end', { who: who(x.who), from: lvl(x.from), to: lvl(x.to) });
    }
    return '';
  }
  // Rebuild only when the log actually grew (or language changed); only new rows animate.
  function renderLog(force) {
    const sig = LOG.length + ':' + O.lang;
    if (!force && ui.logSig === sig) return;
    const fresh = ui.logLen === undefined ? 0 : Math.max(0, LOG.length - ui.logLen);
    ui.logSig = sig; ui.logLen = LOG.length;
    const groups = [], start = Math.max(0, LOG.length - 160);
    LOG.slice(start).forEach((x, i) => { const idx = start + i; if (x.k === 'game' || !groups.length) groups.push({ head: x.k === 'game' ? x : null, items: [] }); if (x.k !== 'game') groups.at(-1).items.push([x, idx]); });
    const items = groups.reverse().map(g => (g.head ? '<li class="is-sep">' + logText(g.head) + '</li>' : '') + g.items.slice().reverse().map(([x, idx]) => {
      const side = x.who === 0 ? 'is-me' : x.who === 1 ? 'is-opp' : '';
      const icon = x.k === 'damage' ? '<i></i>' : x.k === 'refresh' || x.k === 'choice' ? O.ICON.swap : x.k === 'end' ? O.ICON.sparkle : x.k === 'round' || x.k === 'deal' ? O.ICON.deck : O.ICON.arrow;
      const cards = x.cards ? '<div class="pl-log__cards">' + x.cards.map(id => O.card(id, { size: 'xs' })).join('') + '</div>' : '';
      return '<li' + (idx >= LOG.length - fresh ? ' class="is-new"' : '') + '><span class="pl-log__dot ' + side + '">' + icon + '</span><div>' + logText(x) + cards + '</div></li>';
    }).join('')).join('');
    $('#log').innerHTML = items; $('#log-sheet').innerHTML = items;
  }

  /* ---------------- Hand layout: fit 8 cards without scrolling ---------------- */
  /* Opponent and you use the same card size; it is derived from the height the two mirrored bands get,
   * so the table stays symmetric and nothing ever overflows (bands are equal 1fr rows: no feedback loop). */
  function layoutHand() {
    const h = $('#my-hand'), me = $('#seat-me'), opp = $('#seat-opp');
    document.body.style.removeProperty('--hand-w');
    const base = (h.querySelector('.o-pc') || opp.querySelector('.o-pc'))?.offsetWidth || 60;
    const inner = el => { const cs = getComputedStyle(el); return el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2 * (parseFloat(cs.rowGap) || 0); };
    const meFree = inner(me) - $('#my-wounds').offsetHeight - $('#who-me').offsetHeight;
    const oppFree = inner(opp) - $('#opp-wounds').offsetHeight - opp.querySelector('.pl-band__head').offsetHeight;
    const phone = innerWidth <= 640;
    const fit = Math.floor(Math.min(meFree / 1.6, oppFree / 1.42));
    const max = phone ? Math.min(92, Math.floor(innerWidth / 4.4)) : 104;
    const w = Math.max(40, Math.min(fit, max));
    if (Math.abs(w - base) > 1) document.body.style.setProperty('--hand-w', w + 'px');
    const cards = h.querySelectorAll('.o-pc'); if (!cards.length) return;
    const cw = cards[0].offsetWidth, n = cards.length, W = h.clientWidth - 8;
    // Held cards always overlap like a real hand: ~55% of each card shows, tighter only when space runs out.
    const gap = n > 1 ? Math.min(-0.45 * cw, (W - n * cw) / (n - 1)) : 0;
    document.body.style.setProperty('--hand-gap', gap + 'px'); // the opponent's hand uses the same overlap
  }
  addEventListener('resize', () => game && layoutHand());

  /* ---------------- Motion ----------------
   * One rule set, so the table reads as cause → effect:
   *  - a card that changes zone flies from where it was (hand → battle slot, wound ↔ hand, opponent wound → yours);
   *  - a card that appears comes from the deck (or the opponent's hand when the opponent plays it);
   *  - a card that leaves the table drifts to the deck/discard and fades;
   *  - inside a zone, cards only glide when that zone gained or lost cards (or you re-sorted).
   *    Pure layout shifts (e.g. the dock text wrapping) never animate. */
  const zoneOf = el => el.closest('[data-zone-id]')?.dataset.zoneId || '';
  function capture() {
    const m = new Map(), members = {};
    $$('#table [data-cid]').forEach(el => {
      const z = zoneOf(el);
      m.set(el.dataset.cid, { r: el.getBoundingClientRect(), z, html: el.outerHTML });
      (members[z] = members[z] || []).push(el.dataset.cid);
    });
    const box = s => { const el = $(s); return el ? el.getBoundingClientRect() : null; };
    return { m, members, deck: box('#deck .o-pc'), opp: box('#opp-hand') };
  }
  function flip(prev, opts) {
    if (reduceMotion.matches) return;
    const now = new Map(), members = {};
    $$('#table [data-cid]').forEach(el => { const z = zoneOf(el); now.set(el.dataset.cid, el); (members[z] = members[z] || []).push(el.dataset.cid); });
    const changed = z => (prev.members[z] || []).join() !== (members[z] || []).join();
    const EASE = 'cubic-bezier(.2,.75,.25,1)';
    let stagger = 0;
    now.forEach((el, cid) => {
      const r = el.getBoundingClientRect(); if (!r.width) return;
      const p = prev.m.get(cid), z = zoneOf(el);
      let from = null, enter = false;
      if (!p) { from = (z === 'slot-a' || z === 'slot-d') && isOppCard(el) ? prev.opp : prev.deck; enter = true; }
      else if (p.z !== z || opts.reorder || changed(z)) from = p.r;
      if (!from) return;
      const dx = (from.left + from.width / 2) - (r.left + r.width / 2), dy = (from.top + from.height / 2) - (r.top + r.height / 2);
      const sc = from.width / r.width;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sc - 1) < 0.02) return;
      const moving = enter || (p && p.z !== z);
      const delay = moving ? Math.min(stagger++, 6) * 40 : 0;
      el.animate([
        { translate: dx + 'px ' + dy + 'px', scale: String(enter ? Math.min(sc, 1) : sc), opacity: enter ? 0 : 1 },
        { translate: '0 0', scale: '1', opacity: 1 }
      ], { duration: moving ? 420 : 260, delay, easing: EASE, fill: 'backwards' });
    });
    // Cards that left the table: a ghost drifts to the deck and fades out.
    const to = $('#deck .o-pc')?.getBoundingClientRect();
    if (!to) return;
    prev.m.forEach((p, cid) => {
      if (now.has(cid)) return;
      const g = document.createElement('div'); g.className = 'pl-fly'; g.innerHTML = p.html;
      const card = g.firstElementChild; card.style.setProperty('--pc-w', p.r.width + 'px'); card.style.boxShadow = 'none';
      Object.assign(g.style, { left: p.r.left + 'px', top: p.r.top + 'px' });
      document.body.appendChild(g);
      const dx = (to.left + to.width / 2) - (p.r.left + p.r.width / 2), dy = (to.top + to.height / 2) - (p.r.top + p.r.height / 2);
      g.animate([{ translate: '0 0', scale: '1', opacity: 1 }, { translate: dx + 'px ' + dy + 'px', scale: String(to.width / p.r.width), opacity: 0 }],
        { duration: 360, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = () => g.remove();
    });
  }
  function isOppCard(el) {
    const slot = el.closest('#slot-a, #slot-d'); if (!slot) return false;
    const lc = game.lastCombat; const atk = lc ? lc.attacker : game.attacker;
    const owner = slot.id === 'slot-a' ? atk : 1 - atk;
    return owner === 1;
  }

  /* ---------------- Input ---------------- */
  function toggle(id) {
    if (sel.has(id)) sel.delete(id);
    else { if (sel.size >= 5) return; sel.add(id); }
    if (navigator.vibrate && matchMedia('(pointer: coarse)').matches) navigator.vibrate(6);
    render();
  }
  function commitPlay() {
    if (mode() !== 'play') return;
    const cards = selection(); if (!O.evalPlay(cards, flower())) return;
    try { game.play(0, cards); } catch (e) { O.toast(O.t('pl.t.illegal', { m: e.message })); return; }
    sel.clear(); ui.hint = null; step();
  }
  function doSwap(opt) {
    if (!opt) return;
    const before = new Set([...game.players[0].hand, ...game.players[0].table.map(x => x.card)]);
    try { game.refresh(opt); } catch (e) { O.toast(e.message); return; }
    const after = [...game.players[0].hand, ...game.players[0].table.map(x => x.card)].filter(c => c !== null && !before.has(c));
    after.forEach(c => ui.fresh.add(c));
    if (after.length) O.toast(O.t(opt.exchange === 'opponent' ? 'pl.t.gotBlind' : 'pl.t.got', { c: '<b>' + O.cardLabel(after[0]) + '</b>' }));
    ui.src = null; step();
  }
  function skipSwap() { if (mode() !== 'swap') return; game.skipRefresh(); ui.src = null; step(); }
  function hint() {
    if (mode() !== 'play') { O.toast(O.t('pl.t.noHint')); return; }
    const best = GK.choosePlay(game.view(0));
    const same = ui.hint && best.every(c => ui.hint.has(c));
    if (same) { sel.clear(); best.forEach(c => sel.add(c)); ui.hint = null; render(); return; }
    ui.hint = new Set(best);
    const e = O.evalPlay(best, flower());
    O.toast(O.ICON.bulb.replace('<svg', '<svg width="16" height="16"') + O.t('pl.t.hint', { k: e.label, s: e.score }));
    render();
  }
  function sortToggle() { ui.sort = ui.sort === 'rank' ? 'suit' : 'rank'; store.set('opus-sort', ui.sort); O.toast(O.t(ui.sort === 'rank' ? 'pl.t.sortRank' : 'pl.t.sortSuit')); render({ motion: true, reorder: true }); }
  function primary() {
    const m = mode();
    if (m === 'play') commitPlay();
    else if (m === 'result') advance();
    else if (m === 'over') showResult();
  }

  document.addEventListener('click', e => {
    if (!game) return;
    const t = e.target;
    const act = t.closest('[data-act]')?.dataset.act;
    if (act === 'play') return commitPlay();
    if (act === 'clear') { sel.clear(); ui.hint = null; return render(); }
    if (act === 'skip') return skipSwap();
    if (act === 'continue') return advance();
    if (act === 'result') return showResult();
    if (act === 'deck') return doSwap(targetsFor(ui.src).find(o => o.exchange === 'deck'));
    if (act === 'coach-ok') { const k = coachKey(); if (k) ui.coachSeen.add(k); store.set('opus-coach-seen', JSON.stringify([...ui.coachSeen])); return renderDock(); }
    if (act === 'next') { $('#sheet-result').close(); game.nextGame(); sel.clear(); ui.hint = null; return step(); }
    if (act === 'again') { $('#sheet-result').close(); if ($('#result-modal').open) { window.SZBloom?.hideResult($('#bloom-result')); $('#result-modal').close(); } return newMatch(); }
    if (act === 'finale-close') { window.SZBloom?.stop?.(); return $('#result-modal').close(); }

    const target = t.closest('[data-target]');
    if (target && mode() === 'swap') {
      const tg = targetsFor(ui.src), kind = target.dataset.target;
      if (kind === 'deck') return doSwap(tg.find(o => o.exchange === 'deck'));
      if (kind === 'opponent') return doSwap(tg.find(o => o.exchange === 'opponent'));
      if (kind === 'wound') return doSwap(tg.find(o => o.exchange === 'card' && o.who === 1 && o.index === +target.dataset.index));
      if (kind === 'own') return doSwap(tg.find(o => o.exchange === 'card' && o.who === 0 && o.zone === target.dataset.zone && o.index === +target.dataset.index));
    }
    const c = t.closest('#seat-me button.o-pc');
    if (c) {
      const id = +c.dataset.cid;
      if (mode() === 'play') return toggle(id);
      if (mode() === 'swap') {
        const z = c.dataset.zone, i = +c.dataset.index;
        ui.src = ui.src && ui.src.zone === z && ui.src.index === i ? null : { zone: z, index: i };
        return render();
      }
    }
    if (t.closest('#btn-hint')) return hint();
    if (t.closest('#btn-sort')) return sortToggle();
    if (t.closest('#btn-log')) { renderLog(); return O.openSheet('#sheet-log'); }
    if (t.closest('#btn-rules')) return O.openSheet('#sheet-rules');
    if (t.closest('#btn-settings')) { syncSettingsUI(); return O.openSheet('#sheet-settings'); }
    if (t.closest('#btn-new')) { $('#sheet-settings').close(); return newMatch(); }
    const segAi = t.closest('#set-ai button'); if (segAi) { S.ai = segAi.value; store.set('opus-ai', S.ai); syncSettingsUI(); render(); }
    const segSo = t.closest('#set-sort button'); if (segSo) { if (segSo.value !== ui.sort) sortToggle(); syncSettingsUI(); }
    const segSp = t.closest('#set-speed button'); if (segSp) { S.speed = segSp.value; store.set('opus-speed', S.speed); syncSettingsUI(); }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'set-auto') { S.auto = e.target.checked; store.set('opus-auto', S.auto ? '1' : '0'); if (game?.phase === 'resolved') schedule(); }
    if (e.target.id === 'set-coach') { S.coach = e.target.checked; store.set('opus-coach', S.coach ? '1' : '0'); if (S.coach) { ui.coachSeen.clear(); store.set('opus-coach-seen', '[]'); } renderDock(); }
  });
  document.addEventListener('keydown', e => {
    if (!game || e.metaKey || e.ctrlKey || e.altKey) return;
    if ($$('dialog[open]').length) return;
    if (e.target.matches('input, select, textarea')) return;
    const k = e.key;
    if (k === 'Enter') { if (e.target.closest('button') && !e.target.closest('.o-pc')) return; e.preventDefault(); return primary(); }
    if (k === 'Escape') { sel.clear(); ui.hint = null; ui.src = null; return render(); }
    if (k === 'h' || k === 'H') return hint();
    if (k === 's' || k === 'S') return sortToggle();
    if (k === 'l' || k === 'L') { if (innerWidth <= 1100) { renderLog(); O.openSheet('#sheet-log'); } else $('#log').scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (/^[0-9]$/.test(k)) {
      const n = k === '0' ? 10 : +k; const btn = $$('#seat-me button.o-pc')[n - 1];
      if (btn) { e.preventDefault(); btn.click(); document.body.classList.add('show-keys'); }
    }
  });

  /* ---------------- Settings UI ---------------- */
  function syncSettingsUI() {
    $$('#set-ai button').forEach(b => b.setAttribute('aria-pressed', String(b.value === S.ai)));
    $$('#set-speed button').forEach(b => b.setAttribute('aria-pressed', String(b.value === S.speed)));
    $$('#set-sort button').forEach(b => b.setAttribute('aria-pressed', String(b.value === ui.sort)));
    $('#set-auto').checked = S.auto; $('#set-coach').checked = S.coach;
  }

  /* ---------------- Rules sheet ---------------- */
  function renderRules() {
    const ex = [[[12, 25, 38, 51, 13], 7], [[5, 18, 31, 44], 6], [[10, 23, 36], 4], [[30, 31, 32], 5], [[40, 45, 50], 3], [[2, 16, 30], 2], [[7, 20, 37], 1], [[1, 19, 37], 0]];
    $('#rules-body').innerHTML = '<h3>' + O.t('pl.r.three') + '</h3><ol><li>' + O.t('pl.r.l1') + '</li><li>' + O.t('pl.r.l2') + '</li><li>' + O.t('pl.r.l3') + '</li></ol>' +
      '<h3>' + O.t('pl.r.kinds') + '</h3><div class="pl-kinds">' + ex.map(([cards, k]) => '<div><b>' + [0, 1, 2, 3, 5, 4, 6, 7][k] + '</b><span>' + O.kindName(k) + '</span><span>' + cards.map(id => O.card(id, { size: 'xs', wild: id === 13 })).join('') + '</span></div>').join('') + '</div>' +
      '<h3>' + O.t('pl.r.result') + '</h3><ol><li>' + O.t('pl.r.res1') + '</li><li>' + O.t('pl.r.res2') + '</li><li>' + O.t('pl.r.res3') + '</li><li>' + O.t('pl.r.res4') + '</li></ol>';
  }

  /* ---------------- Result ---------------- */
  function showResult() {
    const r = game.results.at(-1); if (!r) return;
    ui.shownFor = game.results.length;
    const won = r.winner === 0, match = game.phase === 'match_over';
    // The match ends in Classic's full-screen bloom over the Shenzhen skyline.
    if (match && window.SZBloom) {
      const host = $('#bloom-result'), modal = $('#result-modal');
      if (!modal.open) modal.showModal();
      window.SZBloom.renderResult(host, game.results, game.snapshot(), ui.matchFirst ?? 0, true);
      return;
    }
    const title = match ? O.t(won ? 'pl.g.match' : 'pl.g.matchLose') : O.t(won ? 'pl.g.win' : 'pl.g.lose', { g: r.game });
    const me = game.players[0].level, op = game.players[1].level;
    const track = Array.from({ length: 13 }, (_, i) => { const l = i + 2; return '<span class="' + (l === me ? 'is-me ' : '') + (l === op ? 'is-opp' : '') + '"><em>' + lvl(l) + '</em></span>'; }).join('');
    const nextFlower = game.players[r.winner].level;
    let note = match ? '' : O.t('pl.g.next', { f: lvl(nextFlower), who: who(r.winner) });
    if (r.a_reset) note += '<br>' + O.t('pl.g.reset', { who: who(r.a_reset.who) });
    $('#result-body').innerHTML =
      '<div class="pl-result__hero' + (won ? '' : ' is-lose') + '"><span class="pl-result__flower">' + O.flowerSvg(won ? '#C5416B' : '#D6A41C', won ? '#F2CD5D' : '#fff3c4') + '</span><h2>' + title + '</h2></div>' +
      '<div class="pl-result__stats"><div><b>' + r.damage[0] + '</b><span>' + O.t('pl.g.myW') + '</span></div><div><b>' + r.damage[1] + '</b><span>' + O.t('pl.g.oppW') + '</span></div><div><b style="color:' + (won ? 'var(--accent-text)' : 'var(--opponent-text)') + '">+' + r.gain + '</b><span>' + O.t('pl.g.gain') + ' ' + lvl(r.from) + '→' + lvl(r.to) + '</span></div></div>' +
      '<div class="o-track">' + track + '</div>' + (note ? '<p class="pl-result__note">' + note + '</p>' : '') +
      '<div class="o-sheet__foot">' + (match ? '<a class="o-btn o-btn--ghost" href="index.html">' + O.t('pl.g.home') + '</a><button class="o-btn o-btn--primary" data-act="again">' + O.t('pl.g.again') + '</button>'
        : '<button class="o-btn o-btn--primary o-btn--lg o-btn--block" data-act="next" autofocus>' + O.t('pl.g.nextBtn') + '</button>') + '</div>';
    const d = $('#sheet-result'); if (!d.open) d.showModal();
  }

  /* Preview the match finale: you start game 1 at your own Ace, and the built-in AI plays both seats until you clear it. */
  function finaleDemo() {
    for (let seed = 1; seed < 400; seed++) {
      const g = new GK.Game(seed, { names: ['你', '对手'], first: 0 });
      g.players[0].level = 14; g.players[1].level = 11; g.results = []; g.game = 0; g.startGame(0);
      let guard = 0; while (g.phase !== 'game_over' && g.phase !== 'match_over' && guard++ < 400) g.aiStep();
      if (g.phase === 'match_over') return g;
    }
    return new GK.Game(1, { names: ['你', '对手'] });
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    $$('[data-icon]').forEach(b => { b.innerHTML = O.ICON[b.dataset.icon]; });
    $('#btn-hint').innerHTML = O.ICON.bulb; $('#btn-sort').innerHTML = O.ICON.sort; $('#btn-log').innerHTML = O.ICON.log; $('#btn-rules').innerHTML = O.ICON.book; $('#btn-settings').innerHTML = O.ICON.gear;
    ['#sheet-settings', '#sheet-rules', '#sheet-log'].forEach(s => O.sheet(s));
    new ResizeObserver(() => document.body.style.setProperty('--dock-h', $('#dock').offsetHeight + 'px')).observe($('#dock'));
    $('#sheet-result').addEventListener('cancel', e => e.preventDefault());
    $$('dialog').forEach(d => d.addEventListener('close', () => game && schedule()));
    $('#set-version').innerHTML = O.vswitchHTML(); O.applyI18n($('#set-version'));
    renderRules();
    const qs = new URLSearchParams(location.search);
    if (qs.get('demo') === 'finale') { game = finaleDemo(); ui.matchFirst = 0; LOG = []; step(); return; }
    if (qs.has('seed')) { game = new GK.Game(+qs.get('seed') >>> 0, { names: ['你', '对手'], first: qs.has('first') ? +qs.get('first') : undefined }); LOG = []; step(); }
    else if (!qs.has('new') && restore()) { step(); O.toast(O.t('pl.t.restored')); }
    else newMatch();
  }
  document.addEventListener('o:ready', boot);
  document.addEventListener('o:lang', () => { if (game) { render(); renderLog(true); renderRules(); } });
  window.__opus = { get game() { return game; }, step, sel };
})();
