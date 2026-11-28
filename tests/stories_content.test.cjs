const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.join(__dirname,'..');
const S=require('../src/story.js'),Spatial=require('../src/spatial.js'),Detective=require('../src/detective.js');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'content',name),'utf8'));
test('every active daily question has its own scene and archived questions stay untouched',()=>{
 const bank=read('mission-stories.json'),missions=read('missions.json');const ids=missions.filter(m=>!m.archived).flatMap(m=>m.questions.map(q=>q.id));
 assert.equal(ids.length,60);assert.deepEqual(Object.keys(bank).sort(),ids.sort());
 for(const story of Object.values(bank)){assert.ok(story.split(/\s+/).length>=20);assert.ok(story.length<1000);assert.ok(!story.includes('\u2014'));}
 assert.equal(new Set(Object.values(bank)).size,60);
});
test('all 59 practice variants resolve narratives including later detective repeats',()=>{
 const bank=read('practice-stories.json'),ids=[];
 for(const track of ['spatial','detective','observation','logic'])for(let level=1;level<=(track==='spatial'?6:4);level++){
  const n=track==='spatial'?Spatial.VARIANT_COUNTS[level]:track==='detective'?4:3;
  for(let v=0;v<n;v++){
   const id=`${track}-${level}-${v}`;ids.push(id);assert.ok(typeof bank[id]==='string',id);
   assert.ok(bank[id].split(/\s+/).length>=20,id);assert.ok(bank[id].length<1500,id);assert.ok(!bank[id].includes('\u2014'),id);
   if(track==='detective')assert.equal(S.get(Detective.makeQuestion(level,v+16),track,bank),bank[id]);
  }
 }
 assert.equal(ids.length,59);assert.deepEqual(Object.keys(bank).sort(),ids.sort());assert.equal(new Set(Object.values(bank)).size,59);
});
test('editorial layer preserves canonical missions and detective data; spatial questions retain original semantics',()=>{
 for(const file of ['content/missions.json','src/detective.js']){
  const baseline=fs.readFileSync(path.join(__dirname,'fixtures','baseline-1.2',file));assert.deepEqual(fs.readFileSync(path.join(root,file)),baseline,file);
 }
 const vm=require('node:vm'),sandbox={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'fixtures','baseline-1.2','src','spatial.js'),'utf8'),sandbox);
 for(let level=1;level<=6;level++)for(let serial=0;serial<Spatial.VARIANT_COUNTS[level];serial++){
  assert.deepEqual(JSON.parse(JSON.stringify(Spatial.makeQuestion(level,serial))),JSON.parse(JSON.stringify(sandbox.window.MRSpatial.makeQuestion(level,serial))));
 }
});
