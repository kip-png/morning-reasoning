'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),S=require('../src/spatial.js');
const act=(q,r,a,d={})=>S.act(q,r,'spatial-'+a,{dataset:d});
test('prediction stays fixed until explicit exploration and schema rejects unsafe mouse state',()=>{
 const q=S.makeQuestion(3,0),r={};act(q,r,'view',{yaw:'40',pitch:'10'});assert.deepEqual(r,{});
 act(q,r,'explore');assert.equal(r.assisted,true);assert.equal(r.mouse.explore,true);
 act(q,r,'view',{yaw:'40',pitch:'10'});assert.equal(r.mouse.yaw,40);
 act(q,r,'view-reset');assert.equal(r.assisted,true);
 for(const mouse of [{yaw:Infinity},{pitch:81},{mode:'bad'},{axis:'xy'},{explore:1},{junk:0}])assert.throws(()=>S.validateResponse({mouse}));
});
test('render exposes enabled mouse surfaces only after prediction exploration',()=>{
 const q=S.makeQuestion(3,0),r={};assert.match(S.render(q,r),/data-mouse-enabled="false"/);
 act(q,r,'explore');assert.match(S.render(q,r),/data-mouse-enabled="true"/);
 const a=S.makeQuestion(6,0),v={};act(a,v,'mode',{value:'move'});assert.match(S.render(a,v),/data-mouse-mode="move"/);
});
test('keyboard camera keeps legacy angle bounds without clamping the quaternion view',()=>{
 const q=S.makeQuestion(4,0),r={};act(q,r,'view',{yawStep:'15',pitchStep:'0'});assert.equal(r.mouse.yaw,15);assert.equal(r.assisted,true);
 for(let i=0;i<20;i++)act(q,r,'view',{yawStep:'15',pitchStep:'15'});
 assert.equal(r.mouse.yaw,180);assert.equal(r.mouse.pitch,80);
 const before=S.geometry.cameraPoint([1,2,3],r.mouse);act(q,r,'view',{yawStep:'15',pitchStep:'15'});assert.notDeepEqual(S.geometry.cameraPoint([1,2,3],r.mouse),before);
});
test('orbit transforms rendered solid geometry without changing answers; reset keeps assistance',()=>{
 const q=S.makeQuestion(2,1),r={value:q.answer},before=S.render(q,r);
 act(q,r,'view',{yaw:'45',pitch:'20'});
 assert.notEqual(S.render(q,r),before);assert.match(S.render(q,r),/Orbit view/);
 assert.equal(r.assisted,true);assert.equal(S.check(q,r),true);
 act(q,r,'view-reset');assert.equal(r.mouse.yaw,0);assert.equal(r.assisted,true);
});
