'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const GK = require('../gamecore.js');
const records = require('../v3/records.js');
const tactics = require('../v3/tactics.js');
const script = new vm.Script(fs.readFileSync(require.resolve('../v3/match.js'), 'utf8'), { filename: 'match.js' });

// Reload the real page controller with the same JSON storage but no shared JS objects.
const data = new Map();
const store = {
  get(key, fallback = null) { return data.has(key) ? JSON.parse(data.get(key)) : fallback; },
  set(key, value) { data.set(key, JSON.stringify(value)); return true; }
};
let randomSeed = 42, today = 20261213, location;
function open(search = '', navigation = 'navigate') {
  location = new URL('file:///v3/play.html' + search);
  const window = {
    performance:{getEntriesByType:()=>[{type:navigation}]},
    history:{replaceState:(_state,_title,href)=>{location.href=href;}}
  };
  const V3 = { store, query: new URLSearchParams(location.search), daily: () => today, coverHand:[12,38,13] };
  const crypto = { getRandomValues(array) { return array.fill(randomSeed++); } };
  script.runInNewContext({ window, GK, V3, crypto, URL, location });
  return window.BayMatch;
}
function reload(match, search = '') {
  assert.ok(match.persist());
  if(match.history.some(m=>m.swapOrderUnknown))assert.throws(()=>records.backup(match));
  else{
    const copy=records.rebuild(records.backup(match));
    assert.deepEqual(GK.Game.restore(copy.game).snapshot(),match.game.snapshot());
  }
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

// Homepage attacks are optional. Only a fresh handoff may commit a move.
for (const [name,seed,first,move] of [
  ['attack',103,0,[12,38,13]],
  ['wounds',2,1,[11,48,49]]
]) {
  const route='?lesson='+name+'&lang=en';
  const start=route+'&start=1', command='&move='+move.join('.');
  const expected=new GK.Game(seed,{first,record:false});
  if(name==='wounds'){
    expected.aiStep();
    expected.play(0,[1,19,40]);
    expected.advance();
  }
  const opening=expected.save(), view=expected.view(0);
  const prior=expected.battleIndex;
  for(const path of [route,route+command,start,start+'&move=bad',start+'&move=13.13.13',
    start+'&move=30.31.32',start+'&move='+view.hand.slice(0,4).join('.')]){
    const initial=open(path);
    assert.equal(initial.coverOpening,false);
    assert.deepEqual(initial.game.save(),opening);
    assert.equal(initial.history.length,prior);
  }
  let trial=open(start+command+'#table');
  assert.equal(location.search+location.hash,route+'#table');
  expected.play(0,move);
  assert.deepEqual(trial.game.save(),expected.save());
  assert.equal(trial.history.length,prior);
  if(name==='wounds'){
    assert.deepEqual(trial.history[0].moves[0].cards,[1,19,40]);
    assert.equal(trial.game.view(0).table[1].pending,true);
  }
  trial=reload(trial,route);
  trial.ai();
  expected.aiStep();
  assert.deepEqual(trial.game.save(),expected.save());
  assert.equal(trial.history.length,prior+1);
  assert.deepEqual(trial.history[prior].hand,view.hand);
  assert.deepEqual(trial.history[prior].table,view.table);
  assert.deepEqual(trial.history[prior].moves[0].cards,move);
  reload(trial,route+command);
  trial.begin();
  assert.deepEqual(trial.game.save(),opening);
  assert.equal(trial.history.length,prior);
}
assert.deepEqual(open(acesRoute).game.save(),store.get('lesson.aces').game);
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
assert.deepEqual([...practice.history[0].swaps], []);
practice.game.skipRefresh();
practice = reload(practice, url);
assert.deepEqual(practice.history[0].swaps, ['skip']);
assert.equal(practice.game.pendingRefresh.remaining, 1);
practice.game.refresh(practice.game.refreshOptions().find(o => o.exchange === 'opponent'));
assert.equal(practice.game.phase, 'resolved');
assert.equal(practice.history.length, 1);
practice = reload(practice, url);
assert.deepEqual(practice.history[0].swaps, ['skip', 'opponent']);
assert.equal(practice.history[0].swapOrderUnknown, undefined);
practice.game.advance();
assert.equal(practice.game.currentActor(), 0);
assert.equal(practice.game.players[0].hand.length, 4); // no mid-round refill
practice.play(GK.choosePlay(practice.game.view(0)));
practice.ai();
assert.equal(practice.game.pendingRefresh.remaining, 3);
const fork = 'lesson.' + power.cards.join('.');
practice.persist();
const earlier = open(url);
while (practice.game.phase === 'refresh') practice.ai();
assert.deepEqual([...practice.history[1].swaps], ['opponent', 'opponent', 'opponent']);
practice = reload(practice, url);
assert.equal(practice.history[1].refill, undefined);
practice.game.advance();
practice = reload(practice, url);
assert.equal(practice.history[0].refill, undefined);
assert.deepEqual(practice.history[1].refill, [7, 6]);

// A legacy save knows the types of exchanges and the last event, but not
// where an earlier skip occurred. Do not fabricate a timeline.
earlier.game.skipRefresh();
earlier.persist();
earlier.game.refresh(earlier.game.refreshOptions().find(o => o.exchange === 'deck'));
earlier.persist();
earlier.game.refresh(earlier.game.refreshOptions().find(o => o.exchange === 'opponent'));
earlier.persist();
assert.deepEqual([...earlier.history[1].swaps], ['skip', 'deck', 'opponent']);
assert.equal(earlier.history[1].swapOrderUnknown, undefined);
const old = store.get(fork);
for (const entry of old.history) delete entry.swaps;
store.set(fork, old);
const recovered = reload(open(url), url);
assert.equal(recovered.history[0].swaps, undefined);
assert.equal(recovered.history[1].swapOrderUnknown, true);
assert.deepEqual(recovered.history[1].swaps.slice().sort(), ['deck', 'opponent', 'skip']);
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
// Both players have wounds here. Record which pool changed, never a private
// card or target index. A previous round's refill stays on its second play.
const woundRoute = '?seed=21&first=0';
let wounds = open(woundRoute);
wounds.play([44, 5, 31]);
wounds.ai();
wounds.game.advance();
wounds.ai();
wounds.play([0, 1, 9]);
wounds.game.advance();
wounds = reload(wounds, woundRoute);
wounds.ai();
wounds.play([13, 41, 2]);
for (const who of [0, 1]) {
  wounds.game.refresh(wounds.game.refreshOptions().find(o => o.exchange === 'card' && o.who === who));
  wounds = reload(wounds, woundRoute);
}
assert.deepEqual(wounds.history[2].swaps, ['own', 'wound']);
assert.equal(wounds.history[2].refill, undefined);
assert.deepEqual(wounds.history[1].refill, [6, 6]);
assert.equal(wounds.history[1].swaps, undefined);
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
function complete(match, search = '') {
  for (let step = 0; match.game.phase !== 'match_over'; step++) {
    assert.ok(step < 5000, 'match should terminate');
    const g = match.game;
    if (g.phase === 'game_over') {
      match = reload(match, search);
      match.game.nextGame();
    } else if (g.phase === 'resolved') g.advance();
    else if (g.currentActor() === 1) match.ai();
    else if (g.phase === 'refresh') g.refresh(GK.chooseRefresh(g.view(0)));
    else match.play(GK.choosePlay(g.view(0)));
    assert.ok(match.persist());
  }
  return match;
}
free = complete(free);
assert.deepEqual(free.game.save(), baseline.save());
assert.equal(free.history.length, baseline.stats.battles);
for (const entry of free.history) {
  const pool = entry.hand.concat(entry.table.map(w => w.card));
  assert.ok(entry.moves[0].cards.every(id => pool.includes(id)));
  const delta = GK.outcome(entry.moves[entry.attacker], entry.moves[1 - entry.attacker]);
  assert.equal(entry.effectiveDelta, delta.effectiveDelta);
  assert.equal(entry.reason, delta.reason);
  if (entry.action === 'refresh') {
    assert.equal(entry.swaps.length, entry.amount);
    assert.equal(entry.swapOrderUnknown, undefined);
    assert.ok(entry.swaps.every(kind => ['deck', 'opponent', 'own', 'wound', 'skip'].includes(kind)));
  } else assert.equal(entry.swaps, undefined);
  const dealt = entry.battle === 1 && entry.round < baseline.results[entry.game - 1].rounds;
  assert.equal(Array.isArray(entry.refill), dealt);
}
assert.ok(free.persist());
for (const [search,type] of [['?lang=en','reload'],['','back_forward'],['?resume=1','navigate']]) {
  const completed = open(search,type);
  assert.deepEqual(completed.game.save(),baseline.save());
  assert.equal(completed.history.length,baseline.stats.battles);
}
assert.notEqual(open().game.seed, baseline.seed); // fresh free play after a completed match

// Long matches should keep the opening hand as well as the last. Simulate a
// storage limit separately so the smaller fallback still restores the deal.
const long = complete(open('?seed=18'), '?seed=18');
assert.ok(long.history.length>200);
assert.equal(reload(long,'?seed=18').history[0].game,1);
const write=store.set;
try{
  store.set=(key,value)=>value.history.length<=200 && write(key,value);
  assert.ok(long.persist());
}finally{store.set=write}
const limited=open('?seed=18');
assert.deepEqual(limited.game.save(),long.game.save());
assert.equal(limited.history.length,200);
assert.throws(()=>records.backup(limited));
assert.equal(JSON.stringify(limited.history),JSON.stringify(long.history.slice(-200)));
console.log('V3 match passed:', baseline.game, 'games,', free.history.length, 'reviews');
