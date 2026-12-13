'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const GK = require('../gamecore.js');
const tactics = require('../v3/tactics.js');
const script = new vm.Script(fs.readFileSync(require.resolve('../v3/match.js'), 'utf8'), { filename: 'match.js' });

// Reload the real page controller with the same JSON storage but no shared JS objects.
const data = new Map();
const store = {
  get(key, fallback = null) { return data.has(key) ? JSON.parse(data.get(key)) : fallback; },
  set(key, value) { data.set(key, JSON.stringify(value)); return true; }
};
let randomSeed = 42, today = 20261213;
function open(search = '') {
  const window = {};
  const V3 = { store, query: new URLSearchParams(search), daily: () => today };
  const crypto = { getRandomValues(array) { return array.fill(randomSeed++); } };
  script.runInNewContext({ window, GK, V3, crypto });
  return window.BayMatch;
}
function reload(match, search = '') {
  assert.ok(match.persist());
  const restored = open(search);
  assert.deepEqual(restored.game.save(), match.game.save());
  assert.equal(JSON.stringify(restored.history), JSON.stringify(match.history));
  assert.equal(restored.first, match.first);
  return restored;
}

// An attack saved before the rival responds must produce one complete review after reload.
let free = open();
assert.equal(free.slot, 'match');
assert.equal(free.first, 0);
assert.deepEqual(free.game.save(), new GK.Game(42, { record: false }).save());
const opening = free.game.view(0);
free.play(GK.choosePlay(opening));
assert.equal(free.history.length, 0);
free = reload(free);
free.ai();
assert.equal(free.history.length, 1);
assert.deepEqual(free.history[0].hand, opening.hand);
assert.deepEqual(free.history[0].moves, free.game.lastCombat.moves);
free = reload(free);

// The cover is a real deal. Just visiting never commits a play or alters free play.
const acesRoute='?lesson=aces';
let aces=open(acesRoute);
assert.equal(aces.coverOpening,true);
assert.equal(aces.game.currentActor(),0);
assert.equal(aces.game.seed,103);
assert.deepEqual(aces.game.save(),new GK.Game(103,{first:0,record:false}).save());
aces.play([12,38,13]);
assert.equal(aces.coverOpening,false);
aces=reload(aces,acesRoute);
aces.ai();
assert.equal(aces.game.lastCombat.moves[0].wild.as,25);
assert.equal(aces.game.lastCombat.effectiveDelta,2);
assert.deepEqual(open().game.save(),free.game.save());

// Use both real home-page choices. The table must pick up AFTER the chosen defense.
const demo = new GK.Game(2, { first: 1, record: false });
demo.aiStep();
const [power, reserve] = tactics.suggest(demo.view(0));
const lesson = plan => '?lesson=' + plan.cards.join('.');
const url = lesson(power);
let practice = open(url);
assert.equal(practice.slot, 'lesson');
demo.play(0, power.cards);
assert.deepEqual(practice.game.save(), demo.save());
assert.equal(practice.game.pendingRefresh.remaining, 2);
practice.game.skipRefresh();
practice = reload(practice, url);
assert.equal(practice.game.pendingRefresh.remaining, 1);
practice.game.refresh(practice.game.refreshOptions().find(o => o.exchange === 'opponent'));
assert.equal(practice.game.phase, 'resolved');
assert.equal(practice.history.length, 1);
practice = reload(practice, url);
practice.game.advance();
assert.equal(practice.game.currentActor(), 0);
assert.equal(practice.game.players[0].hand.length, 4); // no mid-round refill
const alternative = open(lesson(reserve));
assert.equal(alternative.game.pendingRefresh.remaining, 1);
assert.equal(alternative.history[0].reason, 'rank_defend');
for (const invalid of ['1.1.13', '0.1.13', '1.14.19.28', 'bad']) {
  const fallback = open('?lesson=' + invalid);
  assert.equal(fallback.game.phase, 'defend');
  assert.equal(fallback.history.length, 0);
}

// Shared openings reproduce the deal; changing first player or day invalidates an old save.
const shared = open('?seed=2&first=1');
shared.ai();
reload(shared, '?seed=2&first=1');
assert.equal(open('?seed=2&first=0').game.currentActor(), 0);
assert.equal(open('?seed=3&first=1').game.seed, 3);
const daily = open('?daily=1');
assert.equal(daily.game.seed, today);
reload(daily, '?daily=1');
today++;
assert.equal(open('?daily=1').game.seed, today);
assert.deepEqual(open().game.save(), free.game.save());

// Drive a full match through the same public methods as play.js. Check against an
// uninterrupted engine run, including reloads in between games and review frames.
const baseline = new GK.Game(42, { record: false });
for (let step = 0; baseline.aiStep(); step++) assert.ok(step < 5000, 'baseline should terminate');
for (let step = 0; free.game.phase !== 'match_over'; step++) {
  assert.ok(step < 5000, 'match should terminate');
  const g = free.game;
  if (g.phase === 'game_over') {
    free = reload(free);
    free.game.nextGame();
  } else if (g.phase === 'resolved') g.advance();
  else if (g.currentActor() === 1) free.ai();
  else if (g.phase === 'refresh') g.refresh(GK.chooseRefresh(g.view(0)));
  else free.play(GK.choosePlay(g.view(0)));
}
assert.deepEqual(free.game.save(), baseline.save());
assert.equal(free.history.length, baseline.stats.battles);
for (const entry of free.history) {
  const pool = entry.hand.concat(entry.table.map(w => w.card));
  assert.ok(entry.moves[0].cards.every(id => pool.includes(id)));
  const delta = GK.outcome(entry.moves[entry.attacker], entry.moves[1 - entry.attacker]);
  assert.equal(entry.effectiveDelta, delta.effectiveDelta);
  assert.equal(entry.reason, delta.reason);
}
assert.ok(free.persist());
assert.notEqual(open().game.seed, baseline.seed); // fresh free play after a completed match
console.log('V3 match passed:', baseline.game, 'games,', free.history.length, 'reviews');
