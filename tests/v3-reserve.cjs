'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const GK = require('../gamecore.js');

// Exercise the real controls, save/reload and engine. Only fake the DOM and the timer.
const scripts = ['app/mark', 'app/card-face', 'app/theme-tokens', 'app/bloom-assets',
  'v3/ui', 'v3/tactics', 'v3/match', 'v3/play'].map(name => {
  const filename = require.resolve('../' + name + '.js');
  return new vm.Script(fs.readFileSync(filename, 'utf8'), {filename});
});
function open(search, storage = new Map()) {
  const clicks = [], noop = () => {}, elements = {};
  const node = id => elements[id] ??= {
    classList: {remove: noop}, dataset: {}, style: {setProperty: noop},
    addEventListener: noop, setAttribute: noop, close: noop
  };
  const document = {
    hidden: true, body: {dataset: {page: 'play'}}, documentElement: node('html'),
    querySelector: node, querySelectorAll: () => [],
    addEventListener: (event, fn) => { if (event === 'click') clicks.push(fn); }
  };
  const ctx = vm.createContext({
    document, GK, URLSearchParams, location: {search}, addEventListener: noop,
    setTimeout: noop, clearTimeout: noop, matchMedia: () => ({matches: true}),
    localStorage: {getItem: key => storage.get(key), setItem: (key, val) => storage.set(key, val)}
  });
  ctx.window = ctx;
  scripts.forEach(script => script.runInContext(ctx));
  const match = ctx.BayMatch;
  return {
    match, game: match.game, html: () => node('#prompt').innerHTML,
    ids: () => Array.from(match.reserve?.cards || []).sort((a,b) => a-b),
    click: data => clicks.forEach(fn => fn({target: {closest: sel =>
      sel === 'button' ? {dataset: typeof data === 'string' ? {action: data} : data} : null}})),
    reload: () => { assert.ok(match.persist()); return open(search,storage); }
  };
}

// The first lamp click previews. Neither the lamp nor choosing a hand opts into marking.
let p = open('?lesson=aces');
const initial = p.game.save();
p.click('hint');
p.click('hint');
assert.deepEqual(p.ids(), []);
p.click('reserve');
assert.deepEqual(p.ids(), [0,2,7]);
assert.deepEqual(p.game.save(),initial);
p.click('reserve');
assert.deepEqual(p.ids(), []);
p.click('reserve');
p.click({card:13});
assert.deepEqual(p.ids(), [], 'changing the first hand cancels its associated draft');
p.click({card:13});
p.click('reserve');
p = p.reload();
assert.deepEqual(p.ids(), [0,2,7]);
p.click('play');
p.match.ai();
p = p.reload();
p.click('advance');
p.match.ai();
p = p.reload();
assert.equal(p.game.phase, 'defend');
assert.deepEqual(p.ids(), [0,2,7]);
const before = p.game.save();
p.click('reserve');
assert.match(p.html(), /同花/);
assert.deepEqual(p.game.save(),before,'recalling a mark never plays it');
p.click('reserve');
p.click('play');
assert.deepEqual(p.game.save(),before,'deselecting the marked hand leaves nothing submitted');
p.click('reserve');
p.click('play');
assert.equal(p.game.lastCombat.effectiveDelta,1);
assert.deepEqual(p.ids(), []);

function defend(wound = false) {
  const t = open('?seed=2&first=1');
  t.match.ai();
  if (wound) {
    const me = t.game.players[0];
    me.table.push({up:true,card:me.hand[0]});
    me.hand[0] = t.game.stock.pop();
    t.game.check();
  }
  const q = t.reload();
  [13,48,49].forEach(card => q.click({card}));
  q.click('reserve');
  assert.deepEqual(q.ids(),[1,14,40]);
  const r = q.reload();
  r.click('play');
  assert.equal(r.game.phase,'refresh');
  return r;
}
for (const card of [1,19]) {
  const q = defend();
  q.click({card});
  q.click('draw');
  assert.deepEqual(q.reload().ids(),card===1?[]:[1,14,40]);
}
p = defend(true);
p.click({card:1}); // trade a marked wound for our own hand card
p.click({target:'19'});
assert.deepEqual(p.ids(), [1,14,40]);
p.click('advance');
p.click('reserve');
p.click('play');
assert.equal(p.game.active[0].score,5);
assert.deepEqual(p.ids(),[]);
p = defend();
p.click('restart');
assert.deepEqual(p.ids(),[]);
p = defend();
p.match.reserve.round++;
assert.deepEqual(p.reload().ids(),[],'ignore stale marks');
console.log('V3 reserve passed. Opt-in, hint, draft, reload, recall, cancellation, swaps, wounds and restart.');
