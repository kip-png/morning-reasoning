const test = require('node:test');
const assert = require('node:assert/strict');
let C = {}; try { C = require('../src/core.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
test('daily selection stays stable and resumes unfinished work across dates', () => {
  assert.equal(typeof C.selectDay, 'function', 'daily selection is implemented');
  const state = C.freshState();
  const missions = [{id:'m01'}, {id:'m02'}];
  assert.equal(C.selectDay(state, missions, '2026-10-22'), 'm01');
  assert.equal(C.selectDay(state, missions, '2026-10-23'), 'm01');
  assert.equal(state.day.date, '2026-10-23');
});
test('completion advances only on a later day and exhaustion is explicit', () => {
  const s = C.freshState(), ms = [{id:'m01'},{id:'m02'}];
  C.selectDay(s,ms,'2026-10-22'); s.sessions.m01 = {finished:true};
  assert.equal(C.selectDay(s,ms,'2026-10-22'),'m01');
  assert.equal(C.selectDay(s,ms,'2026-10-20'),'m01');
  assert.equal(C.selectDay(s,ms,'2026-10-25'),'m02');
  s.sessions.m02 = {finished:true};
  assert.equal(C.selectDay(s,ms,'2026-10-26'),null);
});
test('progress import validates shape and does not merge untrusted fields', () => {
  assert.equal(typeof C.parseProgress,'function');
  const ms = [{id:'m01',questions:[{id:'q1'}]}];
  const s = C.freshState(); s.sessions.m01 = {index:0,finished:false,responses:{q1:{value:'12',hints:1,attempts:1,resolved:true,correct:true}},mood:'just-right'};
  assert.deepEqual(C.parseProgress(JSON.stringify(s),ms),s);
  assert.throws(() => C.parseProgress('{"version":99}',ms));
  assert.throws(() => C.parseProgress('{"__proto__":{},"version":1}',ms));
  assert.throws(() => C.parseProgress(JSON.stringify({...s,sessions:{unknown:s.sessions.m01}}),ms));
  assert.throws(() => C.parseProgress(JSON.stringify({...s,sessions:{m01:{index:99}}}),ms));
});
test('numeric answers reject blanks and junk but accept equivalent decimals', () => {
  assert.equal(typeof C.checkAnswer, 'function');
  const q = {type:'number', answer:12, tolerance:0.001};
  assert.equal(C.checkAnswer(q,'12.0'), true);
  assert.equal(C.checkAnswer(q,'12 bananas'), false);
  assert.equal(C.checkAnswer({type:'number',answer:0},''), false);
  assert.equal(C.checkAnswer(q,'Infinity'), false);
  assert.equal(C.checkAnswer({type:'choice',answer:'b'},'b'), true);
  assert.equal(C.checkAnswer({type:'fit',answer:'rotated'},'original'), false);
  assert.equal(C.checkAnswer({type:'reflect'},'anything'), null);
});
