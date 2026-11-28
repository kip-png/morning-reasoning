const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const all=JSON.parse(fs.readFileSync(path.join(__dirname,'../content/missions.json'),'utf8'));
const active=all.filter(m=>!m.archived);
const words=s=>String(s||'').trim().split(/\s+/).filter(Boolean).length;
test('revised pack provides ten missions and keeps original IDs intact',()=>{
 assert.equal(active.length,10); assert(active.every(m=>/^f\d\d$/.test(m.id)));
 assert.equal(all.filter(m=>m.archived).length,5);
 assert.equal(new Set(all.map(m=>m.id)).size,all.length);
 for(const m of active){assert.equal(m.questions.length,6);assert.equal(m.questions.at(-1).type,'reflect');}
});
test('plain questions ask one small task without a paragraph of setup',()=>{
 for(const m of active)for(const q of m.questions){
  assert(words(q.prompt)<=35,`${q.id} prompt: ${words(q.prompt)} words`);
  assert(words(q.teach)<=55,`${q.id} teaching too long`);
  for(const h of q.hints)assert(words(h)<=30,`${q.id} hint too long`);
  for(const o of q.options||[])assert(words(o.text)<=20,`${q.id} option too long`);
  assert(!/[—]/.test(JSON.stringify(q)),q.id);
 }
});
test('math and code are small parts of a varied practical pack',()=>{
 const qs=active.flatMap(m=>m.questions);
 assert(qs.filter(q=>q.type==='number').length<=5);
 assert(qs.filter(q=>q.skill==='algebra').length<=1,'missing-number practice should not repeat through the pack');
 assert(qs.filter(q=>q.skill==='coding').length<=2);
 assert(qs.some(q=>q.memory)); assert(qs.some(q=>q.map)); assert(qs.some(q=>q.type==='fit'));
});
test('new answers, hints, and map/recall data are complete and internally consistent',()=>{
 const ids=new Set();
 for(const m of active)for(const q of m.questions){
  assert(!ids.has(q.id));ids.add(q.id);
  for(const key of ['prompt','label','teach','explanation','misconception'])assert(q[key]?.length,`${q.id} ${key}`);
  assert.equal(q.hints.length,3);
  if(q.type==='choice') {assert(q.options.some(o=>o.id===q.answer));assert.equal(new Set(q.options.map(o=>o.id)).size,q.options.length);}
  if(q.type==='number'){const [a,b]=q.verification.operands;const v={add:a+b,subtract:a-b,multiply:a*b,divide:a/b}[q.verification.operation];assert.equal(v,q.answer,q.id);}
  if(q.type==='fit'){const b=q.board,p=q.piece,a=p.width<=b.width&&p.height<=b.height,r=p.height<=b.width&&p.width<=b.height;assert(!(a&&r));assert.equal(q.answer,a?'original':r?'rotated':'neither');}
  if(q.type==='reflect'){assert(q.exemplar);assert(q.rubric.length>=2);}
  if(q.memory){assert.equal(q.type,'reflect');assert(q.memory.items.length<=6);assert(q.memory.prompt);}
  if(q.map){const ns=new Set(q.map.nodes.map(n=>n.id));assert.equal(ns.size,q.map.nodes.length);for(const n of q.map.nodes){assert(n.x>=0&&n.x<=6&&n.y>=0&&n.y<=6);}for(const e of q.map.edges){assert(ns.has(e.from)&&ns.has(e.to));assert(e.label);}}
 }
});
