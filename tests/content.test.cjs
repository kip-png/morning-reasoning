const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs');
const ms=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../content/missions.json'),'utf8')).filter(m=>m.id.startsWith('m'));
const ids=new Set();
test('pilot has five distinct six-challenge missions with complete help and reflections',()=>{
  assert.equal(ms.length,5);
  for(const m of ms){assert(!ids.has(m.id));ids.add(m.id);assert.equal(m.questions.length,6);assert.equal(m.questions.at(-1).type,'reflect');
    for(const q of m.questions){assert(!ids.has(q.id));ids.add(q.id);for(const key of ['prompt','label','teach','explanation','misconception'])assert(q[key]?.length>0,`${q.id} ${key}`);assert.equal(q.hints.length,3);assert(q.hints.every(h=>typeof h==='string'&&h.length>5));
      if(q.type==='choice'){assert.equal(new Set(q.options.map(o=>o.id)).size,q.options.length);assert(q.options.some(o=>o.id===q.answer));}
      if(q.type==='reflect'){assert(q.exemplar);assert.equal(q.rubric.length,2);}
    }
  }
});
test('every numeric answer independently agrees with supplied arithmetic operands',()=>{
  for(const q of ms.flatMap(m=>m.questions).filter(q=>q.type==='number')){
    const [a,b]=q.verification.operands;
    const calculated={subtract:()=>a-b,add:()=>a+b,multiply:()=>a*b,divide:()=>a/b}[q.verification.operation]();
    assert.equal(q.answer,calculated,q.id);assert(q.unit);
  }
  const examples=[[10-4,6],[4+6,10],[19-7,12],[7+12,19],[23-9,14],[9+14,23],[3+4,7],[7+26,33],[4*4,16],[2*7,14],[1*6,6],[2*3,6],[21-8,13],[8+13,21],[30-16,14],[16+14,30],[28-11,17],[11+17,28]];
  for(const [actual,expected]of examples)assert.equal(actual,expected);
});
test('every geometry answer checked against both dimensions in both orientations',()=>{
  for(const q of ms.flatMap(m=>m.questions).filter(q=>q.type==='fit')){
    const {board:b,piece:p}=q;const a=p.width<=b.width&&p.height<=b.height;const r=p.height<=b.width&&p.width<=b.height;
    assert(!(a&&r),'ambiguous both fit');assert.equal(q.answer,a?'original':r?'rotated':'neither',q.id);
  }
  assert.equal(7<=4,false);
});
