'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),S=require('../src/spatial.js'),G=S.geometry;
const act=(q,r,a,d={})=>S.act(q,r,'spatial-'+a,{dataset:d});
test('screen-plane inverse remains continuous at edge-on XY views',()=>{
 for(const camera of [{pitch:45},{yaw:90,pitch:35},{quaternion:G.orbitQuaternion({},220,310)}]){
  const d=G.screenDelta(camera,2,-1),p=G.cameraPoint(d,camera);
  assert.ok(Math.abs(.8660254*(p[0]-p[1])-2)<1e-7);
  assert.ok(Math.abs(.5*(p[0]+p[1])-p[2]+1)<1e-7);
 }
});
test('precision axes follow projected direction and have explicit depth fallback',()=>{
 const c={quaternion:G.orbitQuaternion({},330,180)};
 for(let a=0;a<3;a++){const unit=[0,0,0];unit[a]=1;const p=G.cameraPoint(unit,c),v=[.8660254*(p[0]-p[1]),.5*(p[0]+p[1])-p[2]];
  if(Math.hypot(...v)>.2)assert.ok(Math.abs(G.axisDelta(c,a,v[0]*2,v[1]*2)-2)<1e-7);
 }
 const angle=Math.acos(1/Math.sqrt(3))/2,q=[-Math.sin(angle)/Math.sqrt(2),Math.sin(angle)/Math.sqrt(2),0,Math.cos(angle)];
 assert.equal(G.axisDelta({quaternion:q},2,0,-2),2);
});
test('keyboard orbit continues after pointer quaternion and frame stays fixed',()=>{
 const q=S.makeQuestion(6,0),r={};act(q,r,'view',{quaternion:JSON.stringify(G.orbitQuaternion({},80,45))});
 const before=G.cameraPoint([1,2,3],r.mouse),frame={...r.mouse.frame};
 act(q,r,'view',{yawStep:'15',pitchStep:'0'});
 assert.notDeepEqual(G.cameraPoint([1,2,3],r.mouse),before);assert.deepEqual(r.mouse.frame,frame);
 for(let i=0;i<40;i++)act(q,r,'view',{yawStep:'15',pitchStep:'15'});
 assert.ok(Math.abs(Math.hypot(...r.mouse.quaternion)-1)<1e-6);assert.equal(r.assisted,undefined);
});
test('new saved camera and modes validate strictly, old states still load',()=>{
 for(const mode of ['move','screen','x','y','z','turn','orbit'])assert.equal(S.validateResponse({mouse:{mode}}),true);
 assert.equal(S.validateResponse({mouse:{yaw:180,pitch:80}}),true);
 for(const mouse of [{quaternion:[0,0,0,2]},{quaternion:[0,0,0]},{frame:{scale:2,cx:0,cy:0,extra:1}},{frame:{scale:NaN,cx:0,cy:0}}])assert.throws(()=>S.validateResponse({mouse}));
});
test('fit and zoom are explicit, prediction-gated, and keep inspection assistance sticky',()=>{
 const q=S.makeQuestion(3,0),r={};assert.equal(act(q,r,'fit'),false);assert.equal(act(q,r,'zoom',{factor:'1.25'}),false);assert.deepEqual(r,{});
 act(q,r,'explore');act(q,r,'fit');const f={...r.mouse.frame};act(q,r,'zoom',{factor:'1.25'});assert.equal(r.mouse.frame.scale,f.scale*1.25);assert.equal(r.mouse.frame.cx,f.cx);
 act(q,r,'view-reset');assert.equal(r.assisted,true);
 const a=S.makeQuestion(6,0),s={};act(a,s,'fit');act(a,s,'zoom',{factor:'.8'});assert.equal(s.assisted,undefined);assert.equal(S.validateResponse(s,a),true);
});
test('long mixed orbit and roll sessions preserve unit rotations and rigid lengths',()=>{
 const q=S.makeQuestion(6,0),r={};
 for(let i=0;i<1000;i++){
  const quaternion=i%3?G.orbitQuaternion(r.mouse,71,-39):G.rollQuaternion(r.mouse,93);
  act(q,r,'view',{quaternion:JSON.stringify(quaternion)});act(q,r,'view',{rollStep:'15'});
  assert.equal(S.validateResponse(r,q),true);assert.ok(Math.abs(Math.hypot(...G.cameraPoint([2,3,4],r.mouse))-Math.hypot(2,3,4))<1e-10);
 }
});

