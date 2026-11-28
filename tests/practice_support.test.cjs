const test=require('node:test');const assert=require('node:assert/strict');const P=require('../src/practice.js');
test('parent first-hint setting carries into new practice questions without promotion',()=>{
 const state={settings:{guided:true}};const p=P.create({getState:()=>state,save:()=>{},render:()=>{}});const act=(a,d={})=>p.act(a,{dataset:d});
 act('practice-start',{track:'logic'});assert.equal(state.practice.active.pending.hint,true);assert.equal(state.practice.active.pending.assisted,true);
 for(let i=0;i<2;i++){act('practice-choose',{value:'0'});act('practice-check');act('practice-next');}
 assert.equal(state.practice.tracks.logic.level,1);assert.equal(state.practice.tracks.logic.streak,0);assert.equal(state.practice.active.pending.hint,true);
});
