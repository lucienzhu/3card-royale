/* Standard 1.0. Read only the player's view. Never project a draw or a wound refill. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../gamecore.js'));
  else root.V3Tactics = factory(root.GK);
})(globalThis, function (GK) {
  'use strict';

  function available(view) {
    return view.hand.concat(view.table.filter(x => x.up && x.card != null).map(x => x.card));
  }

  // Positive means a wins. Even a zero-point high card beats no available play.
  function compare(a, b) {
    if (!a || !b) return Number(!!a) - Number(!!b);
    return GK.outcome(a.eval, b.eval, GK.VERSION).effectiveDelta;
  }

  function ranked(view, pool) {
    const level = view.flowerLevel;
    return GK.legalPlays(pool, level, GK.VERSION)
      .map(cards => ({ cards, eval: GK.evaluate(cards, level, GK.VERSION) }))
      .sort((a, b) => compare(b, a));
  }

  function remaining(view, cards) {
    return ranked(view, available(view).filter(id => !cards.includes(id)))[0] || null;
  }

  function suggest(view) {
    const pool = available(view);
    const plays = ranked(view, pool);
    if (!plays.length) return [];

    // A legal next play is exactly a disjoint member of the same sorted list.
    // Index by position (at most eight hand cards and four wounds), not by card ID.
    const bits = new Map(pool.map((id, i) => [id, 1 << i]));
    const masks = plays.map(p => p.cards.reduce((mask, id) => mask | bits.get(id), 0));
    const defending = view.role === 'defend';
    const choices = plays.map((p, i) => {
      const next = masks.findIndex(mask => !(mask & masks[i]));
      const effect = defending ? GK.outcome(view.attackMove, p.eval, GK.VERSION) : null;
      const cost = p.cards.filter(id => view.hand.includes(id)).length;
      return { ...p, keep: plays[next] || null, effect, cost };
    });

    const byKeep = (a, b) => compare(a.keep, b.keep);
    const byCost = (a, b) => b.cost - a.cost;
    const best = (list, cmp) => list.reduce((a, b) => cmp(a, b) >= 0 ? a : b);
    const power = best(choices, (a, b) => compare(a, b) || byKeep(a, b) || byCost(a, b));
    const result = [];
    function add(style, { cards, eval: value, keep, effect }) {
      result.push({ style, cards, eval: value, keep, effect });
    }
    add('power', power);

    // Never propose taking avoidable damage. If defeat is certain, stop at best defense.
    // On attack, consider trading at most one point of pressure for a stronger reserve.
    const damage = defending ? Math.max(0, power.effect.effectiveDelta) : 0;
    if (defending && damage + view.table.length >= 5) return result;
    const floor = power.eval.score > 1 ? power.eval.score - 1 : power.eval.score;
    const viable = choices.filter(c => defending
      ? c.effect.effectiveDelta <= damage
      : c.eval.score >= floor);

    const reserve = best(viable, (a, b) => byKeep(a, b) || compare(a, b) || byCost(a, b));
    if (byKeep(reserve, power) > 0) add('reserve', reserve);

    const efficient = best(viable, (a, b) => byCost(a, b) || compare(a, b) || byKeep(a, b));
    if (efficient.cost < Math.min(power.cost, reserve.cost)) add('efficient', efficient);
    return result;
  }

  return { suggest, remaining };
});
