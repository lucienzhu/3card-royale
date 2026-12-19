'use strict';
const assert=require('node:assert/strict');

// The paper rises without a badge or a painted edge. Study examples use
// .held instead of a toggle button, but share the same elevation.
module.exports=async function checkSelection(page,selector,expected){
  const states=await page.locator(selector).evaluateAll(cards=>cards.map(card=>{
    const style=getComputedStyle(card);
    const pressed=card.closest('button[aria-pressed]')?.getAttribute('aria-pressed');
    return {
      selected:pressed==null?!!card.closest('.held,.blind'):pressed==='true',
      elevated:!!style.getPropertyValue('--raised')&&style.getPropertyValue('--depth')===style.getPropertyValue('--raised'),
      unmarked:style.outlineStyle==='none'&&['::before','::after'].every(part=>getComputedStyle(card,part).content==='none')
    };
  }));
  assert.ok(states.length,selector);
  for(const state of states){
    assert.equal(state.elevated,state.selected,selector+' shadow');
    if(state.selected)assert.ok(state.unmarked,selector+' selected face must stay clear');
  }
  const count=states.filter(s=>s.selected).length;
  if(expected===undefined)assert.ok(count>0,selector+' selection');
  else assert.equal(count,expected,selector+' selection');
};
