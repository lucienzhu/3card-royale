(() => {
  'use strict';

  const {t, lang, en, kind, face, icon, spread, comparison, comparator, coverHand} = V3;
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const level = 2;
  document.title = t('玩法规则 · 深圳花牌', 'How to play · 3Card Royale');
  $('#rb-title').textContent = t('玩法规则', 'How to play');
  $('#rb-intro').textContent = t('每人 8 张，每轮一攻一守。满 5 伤输掉小局，赢下自己的 A 局就赢得整场。',
    'Eight cards each. Attack and defend once per round. Five wounds lose a game. Win your own Ace game to take the match.');
  $('#rb-ranks').innerHTML = icon('cards') + t('牌型与分数', 'Hand ranks');
  $('#rb-pdf').href = 'rules-print.' + lang + '.pdf';
  $('#rb-pdf').innerHTML = icon('download') + t('规则卡 PDF', 'Rules PDF');
  $('#rb-pdf').setAttribute('aria-label', t('查看 A4 规则卡 PDF', 'Open the A4 rules PDF'));
  $('#rb-play').href = V3.tableLink();
  $('#rb-play').innerHTML = V3.playLabel + icon('arrow');
  $('#rb-try').textContent = t('攻防演示', 'Compare hands');
  $('#rb-all').textContent = t('完整规则', 'Full rules');
  $('#rb-switch').title = t('对调攻守', 'Switch attack and defense');
  $('#rb-switch').setAttribute('aria-label', $('#rb-switch').title);

  // Each column is indexed by points, not the engine's hand type. Keep the
  // two pools physically disjoint, even after changing just one selection.
  const rows = [
    ['♠3 ♦5 ♣9', '♥8 ♥9 ♣9', '♠3 ♥4 ♦5', '♦3 ♦5 ♦9', '♦4 ♦5 ♦6', '♠A ♥A ♣A', '♠A ♥A ♣A ♦A', '♠A ♥A ♣A ♦A ♥2'],
    ['♣7 ♦J ♠K', '♠K ♥K ♣J', '♣J ♥Q ♠K', '♣7 ♣J ♣Q', '♦J ♦Q ♦K', '♠Q ♥Q ♣Q', '♠K ♥K ♣K ♦K', '♠K ♥K ♣K ♦K ♥2']
  ];
  function id(suit, rank) {
    return 13 * GK.SUITS.indexOf(suit) + '23456789TJQKA'.indexOf(rank);
  }
  function ids(example) {
    return example.split(' ').map(f => id(f[0], f[1]));
  }
  const evaluate = cards => ({cards, ...GK.evaluate(cards, level, GK.VERSION)});
  const options = rows[0].map((example, index) => {
    const ev = evaluate(ids(example));
    return '<option value="' + index + '">' + kind(ev.kind) + '</option>';
  }).reverse().join('');
  const presets = [
    { title: t('进攻胜', 'Attack'), scores: [5, 3], lesson: 'aces' },
    { title: t('防守胜', 'Defense'), scores: [2, 5] },
    { title: t('比点数', 'Ranks'), scores: [4, 4], lesson: 'defense' },
    { title: t('平手', 'Tie'), scores: [1, 1], tie: true }
  ];
  const players = all('.rb-player');
  const selects = all('.rb-choice select');
  const labels = [t('进攻', 'Attack'), t('防守', 'Defense')];
  let scores, flipped, tie;

  function deal(i) {
    if (tie) return ids(i ? '♦9 ♣9 ♠K' : '♠9 ♥9 ♣K');
    // The two playable lessons reproduce the opening exchanges of deals
    // 103 and 2. A five of a kind always takes priority for the one wild.
    if (i === 0 && scores[0] === 5 && scores[1] !== 7) return coverHand.slice();
    if (i === 1 && scores[1] === 4 && ![5, 7].includes(scores[0])) return ids('♦J ♦Q ♥2');
    return ids(rows[i][scores[i]]);
  }

  function explain(a, d, result) {
    const {effectiveDelta: delta} = GK.outcome(a, d, GK.VERSION);
    const n = Math.abs(delta);
    const summary = delta > 0 ? t('进攻胜，防守方受 ' + n + ' 伤', 'Attack wins. Defender takes ' + n + (n === 1 ? ' wound' : ' wounds'))
      : delta < 0 ? t('防守胜，可换牌 ' + n + ' 次', 'Defense wins ' + n + (n === 1 ? ' swap' : ' swaps'))
      : t('平手，无伤也不换牌', 'Tie. No wounds or swaps');
    const details = [];
    const m = a.wild ? a : d.wild ? d : null;
    if (m) {
      const rank = GK.rankLabel(m.rankKey[0]);
      details.push(face(m.wild.physical) + (m.kind === 7 ? t(' 补成第五张 ' + rank, ' is a fifth ' + rank)
        : t(' 当 ', ' plays as ') + face(m.wild.as)));
    }
    if (result.mode === 'points') {
      const diff = Math.max(a.score, d.score) + ' − ' + Math.min(a.score, d.score) + ' = ' + n;
      details.push(t('分差 ', 'Score gap ') + diff);
      if (delta >= 5) details.push(t('伤势达到 5，小局结束', 'Five or more wounds end the game'));
    } else if (delta) {
      const lead = result.values[result.winner], trail = result.values[1 - result.winner];
      details.push(t('同为' + kind(a.kind) + '，' + lead + ' 大于 ' + trail + '，按 1 分算',
        'Same hand type. ' + lead + ' beats ' + trail + ' for one point'));
    } else {
      details.push(t('两边都是一对 9 带 K，花色不分大小', 'Both have a pair of nines with a king. Suits do not break ties'));
    }
    $('#rb-outcome').innerHTML = '<strong>' + summary + '</strong><span>' + details.join(' · ') + '</span>';
  }

  function render() {
    const hands = [deal(0), deal(1)];
    if (flipped) hands.reverse();
    const values = hands.map(evaluate);
    const result = comparison(...values);
    $('#rb-comparison').innerHTML = comparator(result);
    players.forEach((player, i) => {
      const m = values[i];
      player.classList.toggle('winner', result.winner === i);
      player.querySelector('.rb-info').innerHTML = labels[i] + ' · ' + m.score + t(' 分', m.score === 1 ? ' pt' : ' pts');
      const row = player.querySelector('.rb-cards');
      V3.previewWild(row, () => { row.innerHTML = spread(m, level, result.keys?.[i]); });
      selects[i].value = m.score;
      selects[i].querySelector('[value="7"]').disabled = values[1 - i].score === 7;
    });
    const active = presets.findIndex(p => !flipped && tie === !!p.tie && p.scores.every((s, j) => s === scores[j]));
    all('#rb-examples button').forEach((button, i) => button.setAttribute('aria-pressed', String(active === i)));
    const lesson = presets[active]?.lesson;
    const link = $('#rb-practice');
    link.href = lesson ? 'play.html?lesson=' + lesson + '&start=1' : V3.tableLink();
    link.innerHTML = (lesson ? t('试打这手', 'Try this hand') : V3.playLabel) + icon('next');
    explain(...values, result);
  }

  function example(p) {
    scores = p.scores.slice();
    tie = !!p.tie;
    flipped = false;
    render();
  }

  $('#rb-examples').setAttribute('aria-label', t('攻防示例', 'Combat examples'));
  presets.forEach(p => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = p.title;
    button.addEventListener('click', () => example(p));
    $('#rb-examples').append(button);
  });
  selects.forEach((select, i) => {
    select.innerHTML = options;
    select.setAttribute('aria-label', labels[i] + t('牌型', ' hand'));
    select.parentElement.insertAdjacentHTML('beforeend', icon('chevron'));
    select.addEventListener('change', () => {
      scores[flipped ? 1 - i : i] = Number(select.value);
      tie = false;
      render();
    });
  });
  $('#rb-switch').addEventListener('click', () => {
    flipped = !flipped;
    render();
  });
  example(presets[0]);

  // Reuse the canonical rule text so the table, PDF and web manual stay in sync.
  const source = document.createElement('template');
  source.innerHTML = window.SZStandardRules[en ? 'en' : 'zh'];
  const chapters = $('#rb-chapters');
  let content;
  for (const el of Array.from(source.content.children)) {
    if (el.tagName === 'H2') {
      const chapter = document.createElement('details');
      const i = chapters.childElementCount + 1;
      chapter.id = 'rule-' + i;
      chapter.innerHTML = '<summary><b>' + String(i).padStart(2, '0') + '</b><span>' +
        el.textContent.replace(/^\d+\.\s*/, '') + '</span>' + icon('chevron') + '</summary>';
      content = document.createElement('div');
      content.className = 'rb-text';
      chapter.append(content);
      chapters.append(chapter);
    } else if (content) {
      if (el.tagName === 'TABLE') {
        // Keep the published rules but use the same suit symbols as the table.
        if (el.rows[0].cells.length === 4) {
          el.className = 'rb-ranks';
          for (const row of Array.from(el.rows).slice(1)) {
            const example = row.cells[3];
            example.innerHTML = example.textContent.replace(/([23456789TJQKA])([♠♥♣♦])|([♠♥♣♦])([23456789TJQKA])/g,
              (_, r, s, prefix, suffix) => face(id(s || prefix, r || suffix)));
          }
        }
        const wrap = document.createElement('div');
        wrap.className = 'rb-scroll';
        wrap.tabIndex = 0;
        wrap.append(el);
        content.append(wrap);
      } else content.append(el);
    }
  }
  const sections = all('#rb-chapters details');
  const expanded = () => sections.every(section => section.open);
  const sync = () => {
    $('#rb-expand').setAttribute('aria-expanded', String(expanded()));
    $('#rb-expand').textContent = expanded() ? t('全部收起', 'Collapse all') : t('全部展开', 'Expand all');
  };
  $('#rb-expand').addEventListener('click', () => {
    const open = !expanded();
    sections.forEach(section => { section.open = open; });
    sync();
  });
  sections.forEach(section => section.addEventListener('toggle', sync));
  function openHash() {
    const target = sections.find(section => '#' + section.id === location.hash);
    if (target) {
      target.open = true;
      target.scrollIntoView();
    }
  }
  $('#rb-ranks').addEventListener('click', () => {
    if (location.hash === '#rule-3') openHash();
  });
  window.addEventListener('hashchange', openHash);
  openHash();
  sync();
})();
