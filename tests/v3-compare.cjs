'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const GK = require('../gamecore.js');

// Run the actual table renderer. Capture its markup and button events without a browser.
const scripts = ['app/mark', 'app/card-face', 'app/theme-tokens', 'app/bloom-assets',
  'v3/ui', 'v3/tactics', 'v3/match', 'v3/play'].map(name => {
  const filename = require.resolve('../' + name + '.js');
  return new vm.Script(fs.readFileSync(filename, 'utf8'), { filename });
});

function table(lang = 'zh-CN', first = 1) {
  const els = {}, clicks = [], noop = () => {};
  const node = sel => els[sel] ??= {
    dataset: {}, classList: { remove: noop }, style: { setProperty: noop }, addEventListener: noop,
    setAttribute: noop, showModal: noop
  };
  const document = {
    body: { dataset: { page: 'play' } }, documentElement: node('html'), hidden: true,
    querySelector: node, querySelectorAll: () => [],
    addEventListener: (name, fn) => { if (name === 'click') clicks.push(fn); }
  };
  const ctx = vm.createContext({
    document, GK, URLSearchParams, location: { search: '?seed=2&first=' + first + '&lang=' + lang },
    matchMedia: () => ({ matches: true }), localStorage: { setItem: noop },
    clearTimeout: noop, addEventListener: noop
  });
  ctx.window = ctx;
  scripts.slice(0, -1).forEach(script => script.runInContext(ctx));
  if (first === 1) ctx.BayMatch.ai();
  scripts.at(-1).runInContext(ctx);
  const click = dataset => clicks.forEach(fn => fn({
    target: { closest: sel => sel === 'button' ? { dataset } : null }
  }));
  return { game: ctx.BayMatch.game, click, html: (sel = '#battle') => node(sel).innerHTML };
}
const faces = (html, decisive = false) => [...html.matchAll(/class="pc([^"]*)" data-face="(\d+)"/g)]
  .filter(m => !decisive || m[1].includes('decisive')).map(m => Number(m[2]));
function expectComparison(html, mode, a, sign, b) {
  if (html.includes('score verdict')) {
    assert.ok(html.includes('is-'+mode));
    assert.doesNotMatch(html,/class="sign"/);
    if (mode==='tie') {
      assert.equal(a,b);
      assert.match(html,/Exact tie<\/small><b>Draw/);
      return;
    }
    const attackWins=sign==='&gt;';
    assert.ok(html.includes(attackWins?'left-side':'right'));
    assert.ok(html.includes(`进攻 ${a}，防守 ${b}`) || html.includes(`attack ${a}, defense ${b}`));
    const amount=mode==='rank'?1:Math.abs(Number(a)-Number(b));
    assert.ok(html.includes('<em>'+amount+'</em>'));
    if(mode==='rank'){
      const [hi,lo]=attackWins?[a,b]:[b,a];
      assert.ok(html.includes(hi+' 胜 '+lo) || html.includes(hi+' beats '+lo));
    }
    return;
  }
  assert.ok(html.includes('score compare is-' + mode));
  const values = [...html.matchAll(/class="(?:lhs|sign|rhs)">([^<]+)/g)].map(m => m[1]);
  assert.deepEqual(values, [a, sign, b]);
}

const { game, click, html } = table();
function expectDeckOnly(){
  assert.match(html(),new RegExp(`class="stock" data-count="${game.stock.length}"`));
  assert.doesNotMatch(html(),/>VS<|class="score[ "]|class="discard/);
}
expectDeckOnly();
assert.match(html('#rival'), /--count:5/);
const before = game.save();
click({ plan: '0' });
expectComparison(html(), 'points', '4', '&lt;', '6');
assert.match(html(),/forecast is-points won right/);
assert.match(html(),/可换 <em>2<\/em> 次/);
assert.deepEqual(faces(html(), true), []);
click({ plan: '1' });
expectComparison(html(), 'rank', '6', '&lt;', 'K');
assert.match(html(), /K 胜 6/);
assert.match(html(), /可换 <em>1<\/em> 次/);
assert.deepEqual(faces(html(), true), [43, 13]); // ♦6 and ♥2 played as ♦K
assert.deepEqual(faces(html()), [41, 42, 43, 48, 49, 13]);
click({ card: '19' }); // an invalid four-card selection
expectDeckOnly();
assert.doesNotMatch(html(), /compare|verdict|decisive|winner/);
click({ card: '19' });
assert.deepEqual(game.save(), before, 'previews never modify the match');
click({ action: 'play' });
assert.equal(game.phase, 'refresh');
assert.match(html(),/settled is-rank won right/);
expectComparison(html(), 'rank', '6', '&lt;', 'K');
click({ action: 'skip' });
assert.equal(game.phase, 'resolved');
click({ action: 'advance' });
expectDeckOnly();
click({ action: 'last' });
expectComparison(html('#body'), 'rank', '6', '&lt;', 'K');
assert.deepEqual(faces(html('#body'), true), [43, 13]);

// Use two disjoint legal hands to exercise uncommon tie breakers. Attacker is now seat zero.
function compare(left, right) {
  const en = table('en', 0), g = en.game;
  const pool = Array.from({length:52}, (_,i) => i).filter(id => !left.includes(id) && !right.includes(id));
  g.players[0].hand = left.concat(pool.splice(0, 8-left.length));
  g.players[1].hand = right.concat(pool.splice(0, 8-right.length));
  g.stock = pool;
  g.check();
  g.play(0, left);
  g.play(1, right);
  en.click({ action: 'clear' });
  return en.html();
}
const wheel = compare([1, 12, 0], [28, 26, 27]);
assert.deepEqual(faces(wheel), [12, 0, 1, 26, 27, 28]); // A 2 3 before 2 3 4
expectComparison(wheel, 'rank', '3', '&lt;', '4');
assert.match(wheel, /4 beats 3/);
const lowStraight = compare([1, 38, 0], [28, 39, 27]);
assert.deepEqual(faces(lowStraight), [38, 0, 1, 39, 27, 28]);
expectComparison(lowStraight, 'rank', '3', '&lt;', '4');
const pairs = compare([7, 20, 11], [33, 46, 8]);
expectComparison(pairs, 'rank', 'K', '&gt;', '10');
assert.deepEqual(faces(pairs, true), [11, 8]);
const flushes = compare([1, 8, 12], [28, 34, 38]);
expectComparison(flushes, 'rank', '3', '&lt;', '4');
assert.deepEqual(faces(flushes, true), [1, 28]);
const tie = compare([7, 20, 11], [33, 46, 37]);
expectComparison(tie, 'tie', '1', '=', '1');
assert.doesNotMatch(tie, /decisive|winner|key-rank/);
console.log('V3 comparison passed. Points, ranks, wild, preview, settlement, replay, A23, kickers, flushes and tie.');
