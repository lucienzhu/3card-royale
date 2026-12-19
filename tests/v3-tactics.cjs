'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const GK = require('../gamecore.js');
const { suggest, remaining } = require('../v3/tactics.js');
const wound = card => ({ up: true, card });
const attack = (hand, table = []) => ({ hand, table, flowerLevel: 2, role: 'attack' });
const defend = (hand, cards, table = []) => ({
  ...attack(hand, table), role: 'defend', attackMove: GK.evaluate(cards, 2)
});

// The same opening can win two swaps now, or one while keeping a triple.
const game = new GK.Game(2, { first: 1 });
game.aiStep();
const opening = game.view(0);
const plans = suggest(opening);
assert.deepEqual(plans.map(p => [p.style, p.eval.score, p.effect.effectiveDelta, p.keep.eval.score]),
  [['power', 6, -2, 0], ['reserve', 4, -1, 5]]);
assert.equal(plans[1].eval.wild.as, 50); // ♥2 stands for ♦K
assert.equal(plans[1].effect.reason, 'rank_defend');
const context = vm.createContext({ GK });
vm.runInContext(fs.readFileSync(require.resolve('../v3/tactics.js'), 'utf8'), context);
assert.equal(JSON.stringify(context.V3Tactics.suggest(opening)), JSON.stringify(plans));

// Moving two cards into the public area gives a cheaper third defense.
const exposed = { ...opening, hand: opening.hand.slice(2), table: opening.hand.slice(0, 2).map(wound) };
const efficient = suggest(exposed)[2];
assert.equal(efficient.style, 'efficient');
assert.equal(efficient.cards.filter(c => exposed.hand.includes(c)).length, 2);
assert.equal(efficient.effect.effectiveDelta, -1);

// A hidden wound and a pending wound can never complete a hand.
const short = attack([1, 14], [{ up: false, get card() { throw Error('hidden'); } }, wound(null)]);
assert.deepEqual(suggest(short), []);
assert.equal(remaining(short, []), null);
short.table.push(wound(27));
assert.equal(suggest(short)[0].eval.score, 5);
assert.equal(suggest(short)[0].keep, null);

// The shared flower differs from our personal level. It can complete a five-bomb.
const bomb = { ...attack([12, 25, 38, 51, 3, 17, 31], [wound(18)]), level: 2, flowerLevel: 7 };
assert.equal(suggest(bomb)[0].eval.score, 7);
assert.equal(remaining(bomb, [3, 17, 31]).eval.score, 7);
assert.equal(remaining(bomb, [18]).eval.score, 6);
assert.equal(suggest(defend([1, 2, 3], [27, 28, 29]))[0].effect.reason, 'exact_tie');
const fatal = defend([1, 6, 21], [12, 25, 38, 51, 13], [5, 18, 10, 46].map(wound));
assert.equal(suggest(fatal).length, 1);
assert.ok(suggest(fatal)[0].effect.effectiveDelta >= 1);

// Compare real turns to a brute-force oracle. Never use hidden cards or mutate the view.
let checked = 0;
for (let seed = 1; seed <= 8; seed++) {
  const g = new GK.Game(seed, { first: seed % 2 });
  while (g.game <= 2 && g.phase !== 'match_over') {
    if (g.phase === 'attack' || g.phase === 'defend') {
      const actor = g.currentActor(), view = g.view(actor), before = JSON.stringify(view);
      const all = GK.legalPlays(g.available(actor), view.flowerLevel, GK.VERSION)
        .map(cards => ({ cards, eval: GK.evaluate(cards, view.flowerLevel) }));
      const options = suggest(view);
      assert.ok(options.length >= 1 && options.length <= 3);
      assert.equal(new Set(options.map(p => [...p.cards].sort().join(','))).size, options.length);
      assert.ok(all.every(p => GK.outcome(p.eval, options[0].eval).effectiveDelta <= 0));
      for (const p of options) {
        assert.ok(all.some(m => m.cards.join() === p.cards.join()));
        assert.deepEqual(p.eval, GK.evaluate(p.cards, view.flowerLevel));
        if (view.role === 'defend') {
          assert.deepEqual(p.effect, GK.outcome(view.attackMove, p.eval));
          assert.ok(p.effect.effectiveDelta <= Math.max(0, options[0].effect.effectiveDelta));
        } else assert.equal(p.effect, null);
        assert.deepEqual(p.keep, remaining(view, p.cards));
        const rest = all.filter(m => m.cards.every(c => !p.cards.includes(c)));
        assert.equal(p.keep === null, rest.length === 0);
        assert.ok(rest.every(m => GK.outcome(m.eval, p.keep.eval).effectiveDelta <= 0));
      }
      assert.equal(JSON.stringify(view), before);
      checked++;
    }
    g.aiStep();
  }
}
console.log('V3 tactics passed:', checked, 'live turns plus edge cases');
