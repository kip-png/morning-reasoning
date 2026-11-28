'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const S=require('../src/spatial.js');
test('drawn 2D shapes have deterministic visual answers and usable choice controls',()=>{
  const ids=new Set();
  for(let serial=0;serial<3;serial++){
    const q=S.makeQuestion(1,serial),r={};ids.add(q.id);
    assert.deepEqual(q,S.makeQuestion(1,serial));
    const html=S.render(q,r);assert.match(html,/<svg/);assert.match(html,/spatial-choose/);
    assert.match(html,/aria-pressed="false"/);assert.equal(S.check(q,r),false);
    for(const o of q.options){S.act(q,r,'spatial-choose',{dataset:{value:o.id}});assert.equal(S.check(q,r),o.id===q.answer);}
    assert.equal(q.options.filter(o=>o.id===q.answer).length,1);
  }
  assert.equal(ids.size,3);
});
test('solid recognition projects actual meshes with sorted faces and fixed labeled axes',()=>{
  const seen=new Set();for(let i=0;i<3;i++){
    const q=S.makeQuestion(2,i);seen.add(q.answer);
    const m=S.geometry.solidMesh(q.visual.solid);assert.ok(m.faces.length>=5);
    assert.ok(m.vertices.every(v=>v.length===3&&v.every(Number.isFinite)));
    const html=S.render(q,{});assert.match(html,/<polygon/);assert.match(html,/Fixed camera/);assert.match(html,/\+Z/);
    const depths=S.geometry.projectFaces(m).map(f=>f.depth);assert.deepEqual(depths,[...depths].sort((a,b)=>a-b));
    assert.equal(S.check(q,{value:q.answer}),true);
  }assert.equal(seen.size,3);
});
test('rotation prediction offers four genuinely different geometric outcomes before assisted reveal',()=>{
 for(let i=0;i<3;i++){
  const q=S.makeQuestion(3,i),r={};assert.equal(q.visual.kind,'cells');
  const correct=S.geometry.cellKey(q.visual.cells.map(p=>S.geometry.rotate(p,q.axis)));
  assert.equal(new Set(q.options.map(o=>S.geometry.cellKey(o.visual.cells))).size,4);
  assert.deepEqual(q.options.filter(o=>S.geometry.cellKey(o.visual.cells)===correct).map(o=>o.id),[q.answer]);
  assert.match(S.render(q,r),/Predict first/);assert.equal(r.assisted,undefined);
  assert.equal(S.act(q,r,'spatial-reveal',{}),true);assert.equal(r.assisted,true);
  assert.match(S.render(q,r),/Revealed result/);
 }
});
test('slicing keys distinguish crosswise, lengthwise and curved banana-model cuts',()=>{
 const expected=['circle','rectangle','triangle','circle'];
 for(let i=0;i<4;i++){
  const q=S.makeQuestion(4,i),html=S.render(q,{});assert.equal(q.answer,expected[i]);
  assert.equal(S.geometry.sectionKey(q.visual.solid,q.visual.cut),expected[i]);
  assert.match(html,/stroke-dasharray/);assert.equal(q.options.filter(o=>o.id===q.answer).length,1);
  assert.ok(q.options.every(o=>o.visual.kind==='shape'));assert.equal(S.check(q,{value:q.answer}),true);
 }
 assert.throws(()=>S.geometry.sectionKey('banana','lengthwise'),/supported/);
 const banana=S.geometry.solidMesh('banana');assert.ok(banana.vertices.length>100);assert.ok(banana.faces.length>100);
});
test('reconstruction starts separated, accepts transformed geometry only, and can be solved with real controls',()=>{
 const el=dataset=>({dataset});
 for(let i=0;i<3;i++){
  const q=S.makeQuestion(5,i),r={};assert.equal(q.type,'assembly');assert.equal(S.check(q,r),false);
  S.render(q,r);assert.match(S.render(q,r),/spatial-move/);assert.equal(r.pieces,undefined,'render is pure');
  for(let part=0;part<q.pieces.length;part++){
   S.act(q,r,'spatial-select',el({value:String(part)}));
   const target=q.solution[part];let guard=0;
   // Search the 24 orientations and turn using real delegated actions.
   const path=S.geometry.rotationPath(r.pieces[part].rotation,target.rotation);
   for(const axis of path)S.act(q,r,'spatial-rotate',el({axis}));
   for(let axis=0;axis<3;axis++)while(r.pieces[part].position[axis]!==target.position[axis]){assert.ok(guard++<80);S.act(q,r,'spatial-move',el({axis:'xyz'[axis],step:String(Math.sign(target.position[axis]-r.pieces[part].position[axis]))}));}
  }
  assert.equal(S.check(q,r),true);assert.equal(r.assisted,undefined);
  r.pieces[0].position[2]++;assert.equal(S.check(q,r),false);
 }
});
test('3D composition uses multi-axis orientations and rejects overlap, gaps and translated impostors',()=>{
 assert.equal(S.geometry.orientations.length,24);
 for(let i=0;i<3;i++){
  const q=S.makeQuestion(6,i);assert.equal(q.type,'assembly');assert.equal(q.pieces.length,3);
  assert.ok(q.solution.some(p=>new Set(S.geometry.rotationPath(0,p.rotation)).size>=2));
  const r={pieces:structuredClone(q.solution)};assert.equal(S.check(q,r),true);
  const cells=q.pieces.flatMap((p,j)=>S.geometry.transform(p.cells,r.pieces[j]));
  assert.equal(new Set(cells.map(p=>p.join(','))).size,cells.length);
  assert.equal(S.geometry.cellKey(cells),S.geometry.cellKey(q.target));
  r.pieces[1]=structuredClone(r.pieces[0]);assert.equal(S.check(q,r),false);
  r.pieces=structuredClone(q.solution);r.pieces.forEach(p=>p.position[0]++);assert.equal(S.check(q,r),false);
  r.pieces=structuredClone(q.solution);r.pieces.pop();assert.equal(S.check(q,r),false);
  const reveal={};S.act(q,reveal,'spatial-reveal',{});assert.equal(reveal.assisted,true);assert.equal(S.check(q,reveal),true);
  S.act(q,reveal,'spatial-reset',{});assert.equal(reveal.assisted,true);assert.equal(S.check(q,reveal),false);
 }
});
test('geometry response validation is bounded but permits unrelated practice metadata',()=>{
 assert.doesNotThrow(()=>S.validateResponse({value:'circle',hints:2,attempts:1,assisted:true,customEngineKey:'ok'}));
 assert.doesNotThrow(()=>S.validateResponse({pieces:[{position:[-6,0,6],rotation:23}],selectedPiece:0}));
 for(const bad of [null,[],{value:2},{value:'x'.repeat(65)},{pieces:[]},{pieces:[{position:[0,0,7],rotation:0}]},{pieces:[{position:[0,.5,0],rotation:0}]},{pieces:[{position:[0,0,0],rotation:24}]},{selectedPiece:3},{revealed:'yes'}])assert.throws(()=>S.validateResponse(bad));
 for(const [level,serial] of [[0,0],[7,0],[1,-1],[1,NaN],[1,1.5]])assert.throws(()=>S.makeQuestion(level,serial));
 for(let level=1;level<=6;level++){
  const count=S.VARIANT_COUNTS[level];assert.ok(count>=3);
  for(let serial=0;serial<count;serial++){
   const q=S.makeQuestion(level,serial);assert.equal(q.variantCount,count);assert.match(S.render(q,{}),/finite variants/);
   assert.deepEqual(S.makeQuestion(level,serial+count),q);
  }
 }
 assert.equal(S.check(S.makeQuestion(6,0),{pieces:[{position:[0,0,0],rotation:99}]}),false);
});
test('solid projection hides back faces and joined blocks omit internal contact faces',()=>{
 assert.equal(S.geometry.projectFaces(S.geometry.solidMesh('cube')).length,3);
 const mesh=S.geometry.cellMesh([{cells:[[0,0,0],[1,0,0]]}]);assert.equal(mesh.faces.length,10);
 for(const f of S.geometry.projectFaces(mesh))assert.ok(f.facing>0);
});
test('rotation alternative labels describe display order rather than leaking the correct turn count',()=>{
 const labels=new Set();for(let i=0;i<3;i++){
  const q=S.makeQuestion(3,i);assert.deepEqual(q.options.map(o=>o.text),['Option A','Option B','Option C','Option D']);
  labels.add(q.options.find(o=>o.id===q.answer).text);
 }assert.equal(labels.size,3);
});
test('assembly comparison has an origin and matched scale so translated shapes cannot look falsely solved',()=>{
 const q=S.makeQuestion(5,0),r={pieces:structuredClone(q.solution)},html=S.render(q,r);
 assert.equal((html.match(/data-world-origin/g)||[]).length,2);
 const scales=[...html.matchAll(/data-projection-scale="([^"]+)"/g)].map(m=>m[1]);assert.equal(scales.length,2);assert.equal(scales[0],scales[1]);
 assert.match(html,/matched scale/);
});
test('question-context validation rejects impossible selections and malformed delegated axes cannot move pieces',()=>{
 const q=S.makeQuestion(5,0);
 assert.throws(()=>S.render(q,{selectedPiece:2}),/piece selection/);
 assert.throws(()=>S.render(q,{pieces:[{position:[0,0,0],rotation:0}]}),/piece count/);
 const r={};S.act(q,r,'spatial-select',{dataset:{value:'0'}});const before=structuredClone(r);
 S.act(q,r,'spatial-move',{dataset:{axis:'xy',step:'1'}});assert.deepEqual(r,before);
 S.act(q,r,'spatial-rotate',{dataset:{axis:''}});assert.deepEqual(r,before);
 assert.throws(()=>S.geometry.rotate([1,2,3],'no-axis'),/axis/);
 for(let i=0;i<30;i++)S.act(q,r,'spatial-move',{dataset:{axis:'x',step:'-1'}});
 assert.equal(r.pieces[0].position[0],-6);
});
test('actual mesh-plane intersections independently recover the taught cut faces',()=>{
 const G=S.geometry;
 const cross=G.sectionPolygon(G.solidMesh('cylinder'),'z',0);assert.equal(cross.length,32);
 cross.forEach(p=>assert.ok(Math.abs(Math.hypot(p[0],p[1])-1)<1e-8));
 const length=G.sectionPolygon(G.solidMesh('cylinder'),'y',0);assert.equal(length.length,4);
 assert.deepEqual(new Set(length.map(p=>p.map(n=>Math.round(n*2)/2).join(','))),new Set(['-1,0,-1.5','1,0,-1.5','-1,0,1.5','1,0,1.5']));
 const cone=G.sectionPolygon(G.solidMesh('cone'),'y',0);assert.equal(cone.length,3);
 assert.ok(cone.some(p=>p[2]===1.5));
 const banana=G.sectionPolygon(G.solidMesh('banana'),'x',0);assert.equal(banana.length,20);
 banana.forEach(p=>assert.ok(Math.abs(Math.hypot(p[1],p[2])-.36)<1e-8));
 assert.equal(G.sectionPolygon(G.solidMesh('cylinder'),'z',5).length,0);
});
test('quarter turns preserve handedness and round-trip on all axes',()=>{
  for(const axis of ['x','y','z']){
    let p=[2,-1,3];for(let i=0;i<4;i++)p=S.geometry.rotate(p,axis);
    assert.deepEqual(p,[2,-1,3]);
  }
  assert.deepEqual(S.geometry.rotate([1,2,3],'x'),[1,-3,2]);
  assert.deepEqual(S.geometry.rotate([1,2,3],'y'),[3,2,-1]);
  assert.deepEqual(S.geometry.rotate([1,2,3],'z'),[-2,1,3]);
});
