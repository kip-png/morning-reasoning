'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const modulePath = path.join(__dirname, '../src/detective.js');

// Independent editorial key. Each rejected answer was reviewed against the
// question's explicit constraint, not merely against its grammatical form.
const reviewedAnswers = [
  ['mark', 'source', 'spill', 'orange'],
  ['csl', 'lee', 'ridge', 'interval'],
  ['tray', 'lid', 'roof', 'gust'],
  ['update', 'resolved', 'bottle', 'possible']
];

test('all 16 editorially reviewed answer keys survive every option rotation', () => {
  const api = require(modulePath);
  for (let level = 1; level <= 4; level++) {
    for (let serial = 0; serial < 16; serial++) {
      assert.equal(api.makeQuestion(level, serial).answer, reviewedAnswers[level - 1][serial % 4]);
    }
  }
});

test('chronology and position deductions have one independently enumerated solution', () => {
  const api = require(modulePath);
  const permutations = xs => xs.length ? xs.flatMap((x, i) => permutations(xs.filter((_, j) => i !== j)).map(rest => [x, ...rest])) : [[]];
  const closing = permutations(['cover', 'sweep', 'lock']).filter(xs => xs.indexOf('cover') < xs.indexOf('sweep') && xs.indexOf('sweep') < xs.indexOf('lock'));
  assert.deepEqual(closing, [['cover', 'sweep', 'lock']]);
  const closingQ = api.makeQuestion(2, 0);
  assert.match(closingQ.setup.join(' '), /covered before sweeping.*locked after sweeping/);
  const fittingOptions = closingQ.options.filter(o => o.text.toLowerCase().replace(/\./g, '') === closing[0].join(', '));
  assert.equal(fittingOptions.length, 1);
  assert.equal(closingQ.answer, fittingOptions[0].id);

  const trail = permutations(['Pine', 'Creek', 'Ridge']).filter(xs => xs[1] === 'Creek' && xs.indexOf('Pine') < xs.indexOf('Ridge'));
  assert.deepEqual(trail, [['Pine', 'Creek', 'Ridge']]);
  const trailQ = api.makeQuestion(2, 2);
  assert.match(trailQ.setup.join(' '), /Pine is somewhere left of Ridge.*Creek is not in the first or last/);
  assert.equal(trailQ.options.find(o => o.id === trailQ.answer).text, `${trail[0][2]}.`);
});

test('alibi, contradiction, and reopened window use the entire stated interval', () => {
  const api = require(modulePath);
  // Times are minutes after the hour, with the fixtures independent of module internals.
  const removalTimes = Array.from({ length: 10 }, (_, i) => i + 1);
  assert.ok(removalTimes.every(t => t >= -5 && t <= 15), 'outside interval covers every possible removal time');
  const alibi = api.makeQuestion(2, 1);
  assert.match(alibi.setup.join(' '), /4:00.*4:10.*continuously.*3:55 to 4:15/);
  assert.equal(alibi.answer, 'lee');

  const afternoon = Array.from({ length: 12 * 60 }, (_, i) => i + 12 * 60);
  assert.equal(afternoon.filter(t => t > 17 * 60 + 5 && t < 17 * 60).length, 0);
  const bell = api.makeQuestion(2, 3);
  assert.match(bell.setup.join(' '), /bell at 5:00.*lamp going out at 5:05/);
  assert.equal(bell.answer, 'interval');

  const possibleFallTimes = Array.from({ length: 19 }, (_, i) => i + 1);
  const openWindowTimes = possibleFallTimes.filter(t => t < 5);
  assert.ok(openWindowTimes.length > 0, 'latching later does not exclude an earlier gust');
  assert.ok(openWindowTimes.length < possibleFallTimes.length, 'a gust is not established throughout the window');
  const atlas = api.makeQuestion(4, 3);
  assert.match(atlas.setup.join(' '), /2:00.*2:05.*2:20/);
  assert.equal(atlas.answer, 'possible');
});

test('neutral lid question discriminates tins while the shared color does not', () => {
  const api = require(modulePath);
  const tins = [{ kind: 'token', color: 'blue', lid: 'star' }, { kind: 'biscuit', color: 'blue', lid: 'moon' }];
  assert.equal(new Set(tins.map(t => t.color)).size, 1);
  assert.equal(new Set(tins.map(t => t.lid)).size, 2);
  const q = api.makeQuestion(3, 1);
  assert.match(q.setup.join(' '), /token tin has a star.*biscuit tin has a moon.*Both tins are blue/);
  assert.equal(q.answer, 'lid');
  assert.match(q.options.find(o => o.id === q.answer).text, /What, if anything/);
  const update = api.makeQuestion(4, 1);
  const matchingTins = tins.filter(t => t.lid === 'moon');
  assert.equal(matchingTins.length, 1);
  assert.equal(matchingTins[0].kind, 'biscuit');
  assert.equal(update.answer, 'resolved');
  assert.match(update.setup.join(' '), /All club tokens are inside.*Nobody saw who/);
});

test('browser global works without CommonJS, assets, network, or DOM access', () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(modulePath, 'utf8'), context, { timeout: 1000 });
  assert.equal(context.window.MRDetective.variantCount, 4);
  const commonJS = require(modulePath);
  for (let level = 1; level <= 4; level++) {
    for (let serial = 0; serial < 4; serial++) {
      assert.equal(JSON.stringify(context.window.MRDetective.makeQuestion(level, serial)), JSON.stringify(commonJS.makeQuestion(level, serial)));
    }
  }
});

test('returned arrays and option objects cannot corrupt later questions', () => {
  const api = require(modulePath);
  const expected = api.makeQuestion(4, 3);
  const mutated = api.makeQuestion(4, 3);
  mutated.setup[0] = 'changed';
  mutated.options[0].text = 'changed';
  mutated.options.push({ id: 'extra', text: 'changed' });
  mutated.answer = 'extra';
  assert.deepEqual(api.makeQuestion(4, 3), expected);
});

test('invalid and coercible inputs are rejected without running user conversion hooks', () => {
  const api = require(modulePath);
  const hostile = { valueOf() { throw new Error('conversion hook ran'); }, toString() { throw new Error('conversion hook ran'); } };
  for (const level of [undefined, null, true, '1', 0, -1, 5, 1.5, NaN, Infinity, {}, [], hostile, Symbol('x'), 1n]) {
    assert.throws(() => api.makeQuestion(level, 0), { name: 'RangeError', message: 'level must be an integer from 1 to 4' });
  }
  for (const serial of [undefined, null, false, '0', -1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, {}, [], hostile, Symbol('x'), 0n]) {
    assert.throws(() => api.makeQuestion(1, serial), { name: 'RangeError', message: 'serial must be a nonnegative safe integer' });
  }
  assert.doesNotThrow(() => api.makeQuestion(4, Number.MAX_SAFE_INTEGER));
});

test('first case is a playable observation question through the public API', () => {
  assert.ok(fs.existsSync(modulePath), 'detective module must exist');
  const api = require(modulePath);
  const q = api.makeQuestion(1, 0);
  assert.equal(q.type, 'choice');
  assert.equal(q.id, 'detective-1-0');
  assert.equal(q.options.find(o => o.id === q.answer).text, 'There is a crescent-shaped grease mark on the cloth.');
  assert.match(q.explanation, /observ/i);
});

test('all four levels have four complete, distinct, readable casefiles', () => {
  const api = require(modulePath);
  assert.equal(api.variantCount, 4);
  const titles = new Set();
  for (let level = 1; level <= 4; level++) {
    for (let serial = 0; serial < 4; serial++) {
      const q = api.makeQuestion(level, serial);
      for (const key of ['id', 'caseTitle', 'prompt', 'teach', 'hint', 'explanation', 'answer']) {
        assert.equal(typeof q[key], 'string', `${level}/${serial}: ${key}`);
        assert.ok(q[key].trim().length > 0);
      }
      assert.equal(q.type, 'choice');
      assert.ok(q.setup.length >= 2);
      assert.ok(q.setup.every(s => typeof s === 'string' && s.length > 0));
      assert.ok(q.setup.join(' ').split(/\s+/).length < 90, q.caseTitle);
      assert.ok(q.prompt.split(/\s+/).length <= 25, q.caseTitle);
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options.map(o => o.id)).size, 4);
      assert.equal(new Set(q.options.map(o => o.text)).size, 4);
      assert.equal(q.options.filter(o => o.id === q.answer).length, 1);
      assert.ok(q.options.every(o => typeof o.text === 'string' && o.text.length));
      assert.ok(!JSON.stringify(q).includes('\u2014'), 'no em dashes');
      titles.add(q.caseTitle);
    }
  }
  assert.equal(titles.size, 16);
});

test('serials deterministically cycle cases while rotating stable option IDs', () => {
  const api = require(modulePath);
  for (let level = 1; level <= 4; level++) {
    for (let variant = 0; variant < 4; variant++) {
      const positions = new Set();
      const first = api.makeQuestion(level, variant);
      for (let cycle = 0; cycle < 4; cycle++) {
        const serial = variant + cycle * 4;
        const q = api.makeQuestion(level, serial);
        assert.deepEqual(q, api.makeQuestion(level, serial));
        assert.equal(q.caseTitle, first.caseTitle);
        assert.deepEqual(q.setup, first.setup);
        assert.equal(q.answer, first.answer);
        assert.deepEqual([...q.options].sort((a, b) => a.id.localeCompare(b.id)), [...first.options].sort((a, b) => a.id.localeCompare(b.id)));
        positions.add(q.options.findIndex(o => o.id === q.answer));
      }
      assert.equal(positions.size, 4, first.caseTitle);
    }
  }
});
