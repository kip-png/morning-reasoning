const test=require('node:test'),assert=require('node:assert/strict');
global.MRSpatial=require('../src/spatial');const P=require('../src/practice');
test('mouse host sees only current spatial question and persists sticky assistance',()=>{
 let saves=0;const s={};const p=P.create({getState:()=>s,save:()=>saves++,render:()=>{}});
 assert.equal(typeof p.interaction,'function');assert.equal(p.interaction(),null);
 p.act('practice-start',{dataset:{track:'spatial'}});let i=p.interaction();assert.equal(i.track,'spatial');assert.equal(i.q.id,'spatial-1-0');
 assert.equal(i.response,s.practice.active.pending.response);i.response.assisted=true;const n=saves;p.changed();assert.equal(saves,n+1);assert.equal(s.practice.active.pending.assisted,true);
 p.act('practice-menu',{});assert.equal(p.interaction(),null);
});
