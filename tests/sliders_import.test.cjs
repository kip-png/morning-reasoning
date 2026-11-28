const test=require('node:test'),assert=require('node:assert/strict');global.MRSpatial=require('../src/spatial.js');const P=require('../src/practice.js');
test('host import validates saved slider angles against the actual question piece count',()=>{
 const s={};const p=P.create({getState:()=>s,save:()=>{},render:()=>{}});p.act('practice-start',{dataset:{track:'spatial'}});
 const a=s.practice.active;a.pending.level=5;s.practice.tracks.spatial.level=5;a.pending.response.mouse={pieceAngles:[[0,0,0],[0,0,0]]};assert.doesNotThrow(()=>P.validate(s.practice));
 a.pending.response.mouse.pieceAngles.push([0,0,0]);assert.throws(()=>P.validate(s.practice));
 a.pending.level=2;s.practice.tracks.spatial.level=2;a.pending.response.mouse.pieceAngles=[[0,0,0]];assert.throws(()=>P.validate(s.practice));
});
