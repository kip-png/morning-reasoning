const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../src/core.js');
test('new pack starts today without deleting original pilot progress',()=>{
 const old={index:2,finished:false,responses:{q1:{value:'my first answer'}}};
 const state=C.freshState();state.sessions.m01=old;state.day={date:'2026-10-22',missionId:'m01'};
 const missions=[{id:'f01'},{id:'f02'},{id:'m01',archived:true}];
 assert.equal(C.selectDay(state,missions,'2026-10-22'),'f01');
 assert.deepEqual(state.sessions.m01,old);
 state.sessions.f01={finished:true};state.sessions.f02={finished:true};
 assert.equal(C.selectDay(state,missions,'2026-10-23'),null,'archived missions must not re-enter daily rotation');
});
