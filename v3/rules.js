(() => {
  'use strict';

  const { t, en, lang, card, kind, icon } = window.V3;
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const level = 2;

  document.title = t('玩法规则 · 深圳花牌', 'How to play · 3Card Royale');
  $('#rb-edition').textContent = t('标准规则 1.0', 'Standard rules 1.0');
  $('#rb-title').textContent = t('玩法规则', 'How to play');
  $('#rb-intro').textContent = t('每人 8 张牌，每轮各攻一次。5 伤输掉小局，赢下自己的 A 局就赢得整场。',
    'Eight cards each. Attack once a round. Five wounds lose the game. Win your own Ace game to take the match.');
  $('#rb-pdf').href = '../docs/shenzhen-flower-rules-a4.' + (en ? 'en' : 'zh-CN') + '.pdf';
  $('#rb-pdf').innerHTML = icon('download') + '<span>A4 <span>' + t('规则卡 · ', 'rules card · ') + '</span>PDF</span>';
  $('#rb-pdf').setAttribute('aria-label', t('下载 A4 规则卡 PDF', 'Download A4 rules card PDF'));
  $('#rb-play').href = 'play.html?lang=' + lang;
  $('#rb-play').innerHTML = t('上桌试试', 'Play a game') + icon('arrow');
  $('#rb-try').textContent = t('换个牌型，比一比', 'Compare hands');
  $('#rb-all').textContent = t('完整规则', 'Full rules');
  $('#rb-switch').title = t('对调攻守', 'Switch attack and defense');
  $('#rb-switch').setAttribute('aria-label', $('#rb-switch').title);

  // Rows are indexed by points, not the engine's kind ID. The two decks of
  // examples use disjoint ranks, except for the single shared wildcard.
  const rows = [
    ['♠3 ♦5 ♣9', '♥8 ♥9 ♣9', '♠3 ♥4 ♦5', '♦3 ♦5 ♦9', '♦3 ♦4 ♦5', '♣7 ♥7 ♦7', '♠7 ♥7 ♣7 ♦7', '♠7 ♥7 ♣7 ♦7 ♥2'],
    ['♣6 ♦J ♠A', '♠K ♥K ♣J', '♣J ♥Q ♠K', '♠6 ♠J ♠A', '♦J ♦Q ♦K', '♠Q ♥Q ♣Q', '♠A ♥A ♣A ♦A', '♠A ♥A ♣A ♦A ♥2']
  ];
  function ids(example) {
    return example.split(' ').map(face =>
      13 * GK.SUITS.indexOf(face[0]) + '23456789TJQKA'.indexOf(face[1]));
  }
  const evaluate = hand => GK.evaluate(hand, level, GK.VERSION);
  const options = rows[0].map((example, index) => {
    const ev = evaluate(ids(example));
    return '<option value="' + index + '">' + kind(ev.kind) + '</option>';
  }).reverse().join('');
  const presets = [
    { title: t('进攻打伤', 'Wounds'), scores: [3, 1] },
    { title: t('防守换牌', 'Swaps'), scores: [2, 5] },
    { title: t('花牌比点', 'Wild card'), scores: [4, 4] },
    { title: t('平手', 'Tie'), scores: [1, 1], tie: true }
  ];
  const players = all('.rb-player');
  const selects = all('.rb-choice select');
  const labels = [t('进攻', 'Attack'), t('防守', 'Defense')];
  let scores, flipped, tie;

  function deal(i) {
    if (tie) return ids(i ? '♦9 ♣9 ♠K' : '♠9 ♥9 ♣K');
    // When the other hand needs ♥2 for five of a kind, use a natural run.
    if (i === 1 && scores[i] === 4 && scores[0] !== 7) return ids('♦J ♦Q ♥2');
    return ids(rows[i][scores[i]]);
  }

  function explain(a, d) {
    const { effectiveDelta: delta, reason } = GK.outcome(a, d, GK.VERSION);
    const n = Math.abs(delta);
    const result = delta > 0 ? t('进攻胜，防守方受 ' + n + ' 伤', 'Attack wins. Defender takes ' + n + (n === 1 ? ' wound' : ' wounds'))
      : delta < 0 ? t('防守胜，可换牌 ' + n + ' 次', 'Defense wins ' + n + (n === 1 ? ' swap' : ' swaps'))
      : t('平手，无伤也不换牌', 'Tie. No wounds or swaps');
    const detail = [];
    const wild = a.wild ? a : d.wild ? d : null;
    if (wild) {
      const rank = GK.rankLabel(wild.rankKey[0]);
      detail.push(wild.score === 7 ? t('♥2 补成第五张 ' + rank, '♥2 is a fifth ' + rank)
        : t('花牌 ♥2 当作 ', '♥2 plays as ') + GK.label(wild.wild.as));
    }
    if (reason === 'type') {
      const diff = Math.max(a.score, d.score) + ' − ' + Math.min(a.score, d.score) + ' = ' + n;
      detail.push(t('分差为 ', 'Score gap ') + diff);
      if (delta >= 5) detail.push(t('伤势达到 5，进攻方赢下小局', 'Five or more wounds end the game'));
    } else if (delta) {
      const ranks = [a, d].map(e => GK.rankLabel(e.rankKey[0]));
      const lead = delta > 0 ? ranks[0] : ranks[1];
      const trail = delta > 0 ? ranks[1] : ranks[0];
      detail.push(t('同为' + kind(a.kind) + '，' + lead + ' 大于 ' + trail + '，按 1 分算',
        'Same hand type. ' + lead + ' beats ' + trail + ' for a one-point win'));
    } else {
      detail.push(t('两边都是一对 9 带 K，花色不分大小', 'Both have a pair of nines with a king. Suits do not break ties'));
    }
    $('#rb-outcome').innerHTML = '<strong>' + result + '</strong><span>' + detail.join(' · ') + '</span>';
  }

  function render() {
    const hands = [deal(0), deal(1)];
    if (flipped) hands.reverse();
    const values = hands.map(evaluate);
    const outcome = GK.outcome(values[0], values[1], GK.VERSION);
    players.forEach((player, i) => {
      const ev = values[i];
      player.classList.toggle('rb-winner', i ? outcome.effectiveDelta < 0 : outcome.effectiveDelta > 0);
      player.querySelector('.rb-info').innerHTML = labels[i] + ' <b>' + ev.score + t(' 分', ev.score === 1 ? ' pt' : ' pts') + '</b>';
      const group = player.querySelector('.rb-cards');
      group.innerHTML = hands[i].map(id => card(id, { level, move: ev })).join('');
      group.setAttribute('role', 'img');
      group.setAttribute('aria-label', hands[i].map(GK.label).join(' '));
      selects[i].value = ev.score;
      selects[i].querySelector('[value="7"]').disabled = values[1 - i].score === 7;
    });
    all('#rb-examples button').forEach((button, i) => {
      const p = presets[i];
      const active = !flipped && tie === !!p.tie && p.scores.every((s, j) => s === scores[j]);
      button.setAttribute('aria-pressed', String(active));
    });
    explain(...values);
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
  window.addEventListener('hashchange', openHash);
  openHash();
  sync();
})();
