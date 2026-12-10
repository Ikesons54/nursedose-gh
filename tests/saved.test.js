// Run with:  node tests/saved.test.js
// Saved items, mistake history and mastered counts.
const assert = require('assert');
const { create } = require('../js/saved.js');

function memory() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; }
let passed = 0;
function test(name, fn) { fn(); passed++; }

test('star and unstar a formula', () => {
  const s = create(memory());
  assert.strictEqual(s.has('formulas', 'f01'), false);
  assert.strictEqual(s.toggle('formulas', { id: 'f01', title: 'Dose formula' }), true);
  assert.strictEqual(s.has('formulas', 'f01'), true);
  assert.strictEqual(s.count(), 1);
  assert.strictEqual(s.toggle('formulas', { id: 'f01', title: 'Dose formula' }), false);
  assert.strictEqual(s.has('formulas', 'f01'), false);
});

test('unknown types and empty items are ignored', () => {
  const s = create(memory());
  assert.strictEqual(s.toggle('songs', { id: 'x' }), false);
  assert.strictEqual(s.toggle('lessons', null), false);
  assert.strictEqual(s.count(), 0);
});

test('a fresh-number question is saved whole', () => {
  const s = create(memory());
  const q = { id: 't01-r5', generated: true, drug: 'Paracetamol', ordered: 1, orderedUnit: 'g' };
  s.toggle('questions', { id: q.id, title: q.drug, data: q });
  assert.deepStrictEqual(s.list('questions')[0].data, q);
});

test('the same mistake twice counts twice, newest first', () => {
  const s = create(memory());
  const a = { id: 't01', category: 'tablets', drug: 'A' };
  const b = { id: 's01', category: 'syrups', drug: 'B' };
  s.addMistake(a, 'Question A', '5', '2 tablets');
  s.addMistake(b, 'Question B', '9', '10 ml');
  s.addMistake(a, 'Question A', '4', '2 tablets');
  const list = s.mistakes();
  assert.strictEqual(list.length, 2);
  assert.strictEqual(list[0].q.id, 't01');
  assert.strictEqual(list[0].times, 2);
  assert.strictEqual(list[0].typed, '4');
});

test('fresh-number mistakes are told apart by their wording', () => {
  const s = create(memory());
  s.addMistake({ id: 't01-r1', generated: true, category: 'tablets' }, 'Give 500 mg', '1', '2 tablets');
  s.addMistake({ id: 't01-r2', generated: true, category: 'tablets' }, 'Give 250 mg', '3', '1 tablet');
  s.addMistake({ id: 't01-r3', generated: true, category: 'tablets' }, 'Give 500 mg', '1', '2 tablets');
  assert.strictEqual(s.mistakes().length, 2);
});

test('mastering a question removes the mistake and counts it', () => {
  const s = create(memory());
  const a = { id: 'w01', category: 'weight' };
  s.addMistake(a, 'Weight question', '1', '300 mg');
  s.markMastered(a, 'Weight question');
  assert.strictEqual(s.mistakes().length, 0);
  assert.deepStrictEqual(s.mastered(), { weight: 1 });
});

test('remove one, clear all, and keep at most 60', () => {
  const s = create(memory());
  for (let i = 0; i < 70; i++) s.addMistake({ id: 'q' + i, category: 'iv' }, 'Q' + i, '0', '1');
  assert.strictEqual(s.mistakes().length, 60);
  s.removeMistake('id:q69');
  assert.strictEqual(s.mistakes().length, 59);
  s.clearMistakes();
  assert.strictEqual(s.mistakes().length, 0);
});

test('broken storage does not crash', () => {
  const bad = { getItem: () => '{oops', setItem: () => { throw new Error('full'); } };
  const s = create(bad);
  assert.strictEqual(s.count(), 0);
  s.toggle('lessons', { id: 'l1', title: 'Units' });
  s.addMistake({ id: 'a' }, 'x', '1', '2');
  assert.deepStrictEqual(s.mistakes(), []);
});

test('changes are announced', () => {
  const s = create(memory());
  let n = 0;
  s.onChange(() => n++);
  s.toggle('lessons', { id: 'l1', title: 'Units' });
  s.addMistake({ id: 'a' }, 'x', '1', '2');
  assert.strictEqual(n, 2);
});

console.log(passed + ' passed');
