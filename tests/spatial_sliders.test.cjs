'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),S=require('../src/spatial.js'),G=S.geometry;
const act=(q,r,a,d={})=>S.act(q,r,'spatial-'+a,{dataset:d});
const near=(a,b)=>a.forEach((n,i)=>assert.ok(Math.abs(n-b[i])<1e-8,`${a} != ${b}`));
test('inspection sliders rotate each axis in fixed XYZ order, preserve frame and gate prediction',()=>{
 const q=S.makeQuestion(2,2),r={value:q.answer};
 for(const axis of 'xyz')assert.match(S.render(q,r),new RegExp(`data-spatial-slider="inspect" data-axis="${axis}"`));
 for(const axis of 'xyz'){
  const s={};assert.equal(act(q,s,'inspect-slider',{axis,value:'90'}),true);
  near(G.cameraPoint([1,2,3],s.mouse),G.rotate([1,2,3],axis));assert.equal(s.assisted,true);
 }
 for(const [axis,value] of [['x','37'],['y','-90'],['z','142']])act(q,r,'inspect-slider',{axis,value});
 const frame={...r.mouse.frame};act(q,r,'inspect-slider',{axis:'x',value:'180'});assert.deepEqual(r.mouse.frame,frame);assert.equal(S.check(q,r),true);
 const m=S.makeQuestion(3,0),s={};assert.equal(act(m,s,'inspect-slider',{axis:'x',value:'90'}),false);assert.deepEqual(s,{});assert.doesNotMatch(S.render(m,s),/data-spatial-slider/);
 act(m,s,'explore');act(m,s,'inspect-slider',{axis:'z',value:'-180'});act(m,s,'view-reset');assert.equal(s.assisted,true);
});
test('piece sliders cover all rigid orientations and preserve exact grading and selected-piece state',()=>{
 const q=S.makeQuestion(6,0),r={};assert.match(S.render(q,r),/Rotate selected piece A/);
 const reached=new Set();
 for(let x=0;x<360;x+=90)for(let y=0;y<360;y+=90)for(let z=0;z<360;z+=90){
  for(const [i,axis] of [...'xyz'].entries())assert.equal(act(q,r,'piece-slider',{axis,value:String([x,y,z][i])}),true);
  const basis=G.orientations[r.pieces[0].rotation];reached.add(r.pieces[0].rotation);
  basis.forEach((p,i)=>near(p,G.cameraPoint([0,1,2].map(a=>a===i?1:0),{quaternion:G.eulerQuaternion([x,y,z])})));
  assert.deepEqual(G.pieceAngles(r,0),[x,y,z]);
 }
 assert.equal(reached.size,24);assert.equal(r.assisted,undefined);
 const first=JSON.stringify(r.pieces[0]);act(q,r,'select',{value:'1'});act(q,r,'piece-slider',{axis:'x',value:'90'});assert.equal(JSON.stringify(r.pieces[0]),first);
 r.pieces=JSON.parse(JSON.stringify(q.solution));assert.equal(S.check(q,r),true);
 for(let i=0;i<q.pieces.length;i++){act(q,r,'select',{value:String(i)});const angles=G.pieceAngles(r,i);for(const [a,axis] of [...'xyz'].entries())act(q,r,'piece-slider',{axis,value:String(angles[a])});}
 assert.equal(S.check(q,r),true);assert.equal(S.validateResponse(JSON.parse(JSON.stringify(r)),q),true);
 act(q,r,'rotate',{axis:'z'});const angles=G.pieceAngles(r,r.selectedPiece);assert.equal(G.eulerOrientation(angles),r.pieces[r.selectedPiece].rotation);
 act(q,r,'reset');assert.deepEqual(G.pieceAngles(r,0),[0,0,0]);
});
test('reset discards equivalent nonzero piece slider representation',()=>{
 const q=S.makeQuestion(5,0),r={};for(const axis of 'xyz')act(q,r,'piece-slider',{axis,value:'180'});
 assert.equal(r.pieces[0].rotation,0);assert.deepEqual(G.pieceAngles(r,0),[180,180,180]);
 act(q,r,'reset');assert.deepEqual(G.pieceAngles(r,0),[0,0,0]);
});
test('Euler quaternion decomposition roundtrips random orbit views and both singular poles',()=>{
 const samples=[];let camera={};
 for(let i=0;i<400;i++){camera={quaternion:G.orbitQuaternion(camera,Math.sin(i*17)*130,Math.cos(i*31)*190)};samples.push(camera.quaternion);}
 for(const y of [-90,90])for(const x of [-180,-71,0,93,180])for(const z of [-180,-43,0,157,180])samples.push(G.eulerQuaternion([x,y,z]));
 for(const quaternion of samples){const angles=G.quaternionEuler(quaternion),r={mouse:{quaternion}};angles.forEach(n=>assert.ok(Number.isFinite(n)&&Math.abs(n)<=180));
  const recovered=G.eulerQuaternion(angles);for(const p of [[1,0,0],[0,1,0],[0,0,1]])near(G.cameraPoint(p,{quaternion}),G.cameraPoint(p,{quaternion:recovered}));
  const q=S.makeQuestion(2,2);act(q,r,'inspect-slider',{axis:'x',value:String(angles[0])});near(G.cameraPoint([1,2,3],r.mouse),G.cameraPoint([1,2,3],{quaternion}));
 }
});
test('new optional mouse fields validate strictly and legacy camera saves remain valid',()=>{
 for(const mouse of [{inspectAngles:[180,-180,0]},{pieceAngles:[[0,90,270]]},{yaw:30,pitch:-12},{}])assert.equal(S.validateResponse({mouse}),true);
 for(const mouse of [{inspectAngles:[181,0,0]},{inspectAngles:[0,NaN,0]},{inspectAngles:[0,0]},{pieceAngles:[[0,1,90]]},{pieceAngles:[]},{pieceAngles:[[0,0,0,0]]},{pieceAngles:[null]}])assert.throws(()=>S.validateResponse({mouse}));
 const q=S.makeQuestion(2,0),r={};act(q,r,'inspect-slider',{axis:'x',value:'121'});act(q,r,'view',{yawStep:'15'});
 near(G.cameraPoint([1,2,3],{quaternion:G.eulerQuaternion(G.inspectAngles(r.mouse))}),G.cameraPoint([1,2,3],r.mouse));
});
test('malformed slider axes never mutate a response',()=>{
 for(const kind of ['inspect','piece'])for(const axis of ['', 'xy', null, undefined,'bad']){
  const q=S.makeQuestion(5,0),r={};assert.equal(act(q,r,kind+'-slider',{axis,value:'90'}),false);assert.deepEqual(r,{});
 }
});
