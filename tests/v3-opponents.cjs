// Optional integration test. Set V3_DIST to test the flattened release instead.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const GK=require('../gamecore.js');
const root=path.resolve(process.env.V3_DIST||path.join(__dirname,'..'));
const route=process.env.V3_DIST?'/play.html':'/v3/play.html';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json',
  '.wasm':'application/wasm','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer(async(req,res)=>{
  try{
    const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
    if(!file.startsWith(root+path.sep))throw Error('Invalid path');
    const content=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(content);
  }catch{res.writeHead(404).end()}
});
async function run(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin='http://127.0.0.1:'+server.address().port;
    const url=origin+route+'?lang=en';
    const p=await browser.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'});
    p.setDefaultTimeout(6000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==origin)errors.push(r.url())});
    const save={v:1,game:new GK.Game(103,{first:0,record:false}).save(),first:0,firstOption:null,history:[],frame:null};
    await p.addInitScript(state=>{
      localStorage.setItem('sz3.match',JSON.stringify(state));
      localStorage.setItem('sz3.ai','"standard"');
      window.notices=[];window.observations=[];
      document.addEventListener('v3:opponent-notice',e=>notices.push(e.detail));
      const post=Worker.prototype.postMessage;
      Worker.prototype.postMessage=function(data,...args){
        if(data.observation)observations.push(Object.keys(data.observation));
        return post.call(this,data,...args);
      };
    },save);
    const open=()=>p.click('[data-action=settings]');
    // Wait for the table's queued close handler to finish rescheduling the turn.
    const close=()=>p.evaluate(()=>new Promise(resolve=>{
      document.querySelector('#sheet').addEventListener('close',()=>resolve(),{once:true});
      document.querySelector('#sheet #close').click();
    }));
    const choose=async mode=>{
      await open();
      await p.selectOption('[data-pref=ai]',mode);
      if(mode==='godlike')assert.match(await p.innerText('[data-opponent-options]'),/Sees your hand/);
      if(mode==='arena')await p.waitForSelector('[data-policy]:enabled');
      assert.equal(await p.evaluate(()=>document.querySelector('#sheet').scrollWidth<=document.querySelector('#sheet').clientWidth),true);
      await close();
    };
    const act=()=>p.evaluate(async()=>{
      observations.length=0;notices.length=0;
      const game=new GK.Game(103,{first:1,record:false});
      const played=await V3Opponents.step(game);
      game.check();
      return {played,phase:game.phase,observations,notices,hand:game.active[1]?.cards,label:V3Opponents.label()};
    });
    const check=async mode=>{
      const result=await act();
      assert.equal(result.played,true,mode);
      assert.deepEqual(result.notices,[],mode);
      assert.equal(result.phase,'defend',mode);
      if(mode==='standard')assert.deepEqual(result.hand,[12,13,38]);
      if(mode==='godlike'||mode==='nn'||mode==='arena'){
        assert.equal(result.observations.length,1,mode);
        const keys=result.observations[0];
        assert.equal(keys.includes('enemy_hand'),mode==='godlike');
        assert.equal(keys.includes('discard'),mode!=='godlike');
        assert(!keys.some(k=>['stock','seed','rng','players'].includes(k)));
      }
    };
    await p.goto(url);
    await check('standard');
    for(const mode of ['easy','nn','godlike','arena']){
      await choose(mode);await check(mode);
    }
    await open();
    await p.waitForSelector('[data-policy]:enabled');
    const options=await p.locator('[data-policy] option').evaluateAll(rows=>rows.map(row=>row.value));
    assert(options.includes('nn-structured-v2'));assert(options.includes('code-table-v1'));
    for(const id of options){
      await p.waitForSelector('[data-policy]:enabled');
      await p.selectOption('[data-policy]',id);
      await close();await check('arena');await open();
    }
    await close();
    assert.equal(await p.evaluate(async()=>{
      const game=new GK.Game(42,{first:1,record:false});
      const task=V3Opponents.step(game);
      document.querySelector('[data-action=settings]').click();
      return !(await task)&&game.phase==='attack'&&!notices.length;
    }),true,'Settings must interrupt search without applying a fallback action');
    await close();
    // Play a full exchange via the table, exercising its timer, review log and persisted game.
    await p.goto(url+'&policy=code-table-v1');
    await p.evaluate(()=>{
      V3.store.set('auto',false);
      V3.store.set('speed','fast');
      for(const id of [12,13,38])document.querySelector('#you [data-card="'+id+'"]').click();
      document.querySelector('[data-action=play]').click();
    });
    await p.waitForFunction(()=>BayMatch.history.length===1);
    assert.equal(await p.evaluate(()=>V3.store.get('match').history.length),1);
    assert.deepEqual(await p.evaluate(()=>notices),[]);
    assert.equal(await p.evaluate(()=>observations.length>0),true);
    // An out-of-range worker reply must not reach the engine.
    await p.goto(url);
    await choose('nn');
    await p.evaluate(()=>{
      Worker.prototype.postMessage=function({id}){
        queueMicrotask(()=>this.onmessage({data:{id,index:-1}}));
      };
    });
    const corrupt=await act();
    assert.equal(corrupt.phase,'defend');assert.equal(corrupt.label,'Easy AI');
    assert.equal(corrupt.notices.length,1);
    await p.goto(url+'&policy=https%3A%2F%2Finvalid.example%2Finjected.mjs');
    const invalid=await act();
    assert.equal(invalid.label,'Easy AI');assert.equal(invalid.notices.length,1);
    assert.deepEqual(invalid.observations,[]);
    await p.goto(url+'&classic=1');
    assert.equal(await p.evaluate(()=>BayMatch.slot),'classic');
    await open();assert.equal(await p.locator('[data-pref=ai]').count(),0);
    await p.goto(url+'&classic=1&seed=10');
    assert.equal(await p.evaluate(()=>BayMatch.slot),'seed');
    await p.goto(url+'&seed=103&first=0&start=1&move=12.13.38');
    assert.equal(new URL(p.url()).searchParams.has('start'),false);
    assert.equal(await p.evaluate(()=>BayMatch.game.phase),'attack','Seed links cannot play a lesson move');
    await p.goto(pathToFileURL(path.join(root,route)).href+'?lang=en');
    for(const mode of ['nn','godlike','arena']){
      await open();await p.selectOption('[data-pref=ai]',mode);
      assert.match(await p.innerText('[data-opponent-options]'),/local server/);
      await close();
      const offline=await act();
      assert.equal(offline.phase,'defend');assert.equal(offline.notices.length,1);
      assert.equal(offline.label,mode==='godlike'?'Standard AI':'Easy AI');
      assert.deepEqual(offline.observations,[]);
    }
    assert.deepEqual(errors,[]);
    console.log('V3 opponents passed: 5 modes, '+options.length+' registered policies, cancellation, unknown ID, private hands, classic, offline fallback');
  }finally{
    await browser.close();
    server.close();
  }
}
run().catch(err=>{console.error(err);process.exitCode=1});
