const assert=require('node:assert/strict');
const GK=require('../gamecore.js'),records=require('../v3/records.js');
const archive=require('node:fs').readFileSync(require.resolve('../app/replays.js'),'utf8');
const example=require('node:vm').runInNewContext(archive+';ROLLOUTS["1.0.0"]');
assert.equal(JSON.stringify(records.sample().map(m=>m.moves)),JSON.stringify(example.events.filter(e=>e.kind==='defend').map(e=>e.state.active)));
const g=new GK.Game(405,{first:1}), phases=new Set();
function check(){
  const saved=g.save(),out=records.rebuild({save:saved});
  const next=GK.Game.restore(out.game);
  assert.deepEqual(next.snapshot(),g.snapshot());
  assert.equal(out.history.length,g.events.filter(e=>e.kind==='defend').length);
  assert.equal(out.first,1);
  const pub=records.publicLog({game:g,history:out.history});
  assert.doesNotMatch(JSON.stringify(pub),/"(seed|hand|table|origins|stock|rng|players|source)"/);
  phases.add(g.phase);
}
let skipped=false;
for(let i=0;i<2000;i++){
  if(!phases.has(g.phase))check();
  if(g.phase==='match_over')break;
  if(g.phase==='resolved')g.advance();
  else if(g.phase==='game_over')g.nextGame();
  else if(g.phase==='refresh'&&!skipped){g.skipRefresh();skipped=true;check()}
  else g.aiStep();
}
assert.equal(g.phase,'match_over');
assert.equal(phases.size,6);
assert.throws(()=>records.rebuild({...g,events:g.events.slice(0,1)}));
assert.throws(()=>records.rebuild({...g,version:'0.3.3'}));
assert.throws(()=>records.rebuild({...g,seed:'<b>bad</b>'}));
const random=new GK.Game(12);random.aiStep();random.aiStep();
assert.equal(records.rebuild(random.save()).first,random.first);
const early=new GK.Game(1,{first:0});early.aiStep();early.aiStep();
const sdk=Object.create(require('../sdk').Game.prototype);sdk.g=early;
sdk.step({type:'stop_swaps'});
for(const advance of [false,true]){
  if(advance)early.advance();
  assert.deepEqual(GK.Game.restore(records.rebuild(early.save()).game).snapshot(),early.snapshot());
}
console.log('Classic replay, six phases, skipped swaps, public log and malformed records passed.');
