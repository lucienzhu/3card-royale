'use strict';
const assert=require('node:assert/strict');

// Check the visible signal against the selection model, including decorative
// examples that have no interactive button. A hint must never get a check.
module.exports=async function checkSelection(page,selector,expected){
  const states=await page.locator(selector).evaluateAll(cards=>cards.map(card=>{
    const mark=getComputedStyle(card,'::after');
    const pressed=card.closest('button[aria-pressed]')?.getAttribute('aria-pressed');
    return {
      selected:pressed==null?!!card.closest('.held'):pressed==='true',
      checked:mark.content!=='none'&&mark.backgroundImage.includes('svg')&&parseFloat(mark.width)>0,
      rim:getComputedStyle(card,'::before').boxShadow.includes('inset')
    };
  }));
  assert.ok(states.length,selector);
  for(const state of states){
    assert.equal(state.checked,state.selected,selector+' check');
    if(state.selected)assert.ok(state.rim,selector+' rim');
  }
  const count=states.filter(s=>s.selected).length;
  if(expected===undefined)assert.ok(count>0,selector+' selection');
  else assert.equal(count,expected,selector+' selection');
};
