const test=require('node:test'),assert=require('node:assert/strict');
global.MRSpatial=require('../src/spatial');global.MRDetective=require('../src/detective');const P=require('../src/practice');
function h(s={}){const p=P.create({getState:()=>s,save:()=>{},render:()=>{}});return {s,p,act:(a,d={})=>p.act(a,{dataset:d})};}
test('switching tracks pauses the old question and resumes exact response without advancing',()=>{
 const x=h();x.act('practice-start',{track:'detective'});x.act('practice-choose',{value:'mark'});const before=JSON.stringify(x.s.practice.active);
 x.act('practice-start',{track:'spatial'});assert.equal(x.s.practice.active.track,'spatial');assert.equal(JSON.stringify(x.s.practice.paused.detective),before);
 x.act('practice-start',{track:'detective'});assert.equal(JSON.stringify(x.s.practice.active),before);assert.ok(x.s.practice.paused.spatial);assert.equal(x.s.practice.paused.detective,undefined);
 P.validate(x.s.practice);assert.equal(x.s.practice.tracks.detective.serial,1);
});
test('old progress remains valid while malformed paused records are rejected',()=>{
 const x=h();x.act('practice-start',{track:'detective'});const old=JSON.parse(JSON.stringify(x.s.practice));delete old.paused;assert.doesNotThrow(()=>P.validate(old));
 x.act('practice-start',{track:'spatial'});P.validate(x.s.practice);
 for(const edit of [p=>p.paused.detective.track='logic',p=>p.paused.detective.done=true,p=>p.paused.detective.pending.level=100,p=>p.paused.fake=p.paused.detective,p=>p.paused.spatial=p.active]){
  const bad=JSON.parse(JSON.stringify(x.s.practice));edit(bad);assert.throws(()=>P.validate(bad));
 }
});
