// Run with:  node tests/share.test.js
// WhatsApp share text for calculator answers and scores.
const assert = require('assert');
const share = require('../js/share.js');
const calc = require('../js/calculator.js');

let passed = 0;
function test(name, fn) { fn(); passed++; }

test('a dose answer becomes a message with the answer, the steps and the safety line', () => {
  const r = calc.calculateDose({ form: 'liquid', ordered: 500, orderedUnit: 'mg', stock: 250, stockUnit: 'mg', volume: 5 });
  const t = share.resultText(r, 'Dose calculator');
  assert.ok(t.startsWith('*NurseDose GH: Dose calculator*'));
  assert.ok(t.includes('*' + r.answerText + '*'));
  assert.ok(t.includes('How we got it:'));
  assert.ok(t.includes('1. '));
  assert.ok(t.includes('Desired dose ÷ Dose on hand × Quantity'));
  assert.ok(t.includes('Learning aid only. Check with your tutor.'));
  assert.ok(t.includes(share.APP_URL));
});

test('no message for a result with errors', () => {
  assert.strictEqual(share.resultText({ ok: false, errors: ['x'] }, 'Dose'), '');
  assert.strictEqual(share.resultText(null), '');
});

test('practice score with topic, level and streak', () => {
  const t = share.scoreText({ kind: 'practice', right: 8, total: 10, topic: 'Tablets', level: 'Intermediate', streak: 4 });
  assert.ok(t.startsWith('I scored *8 of 10* (80%) in NurseDose GH practice (Tablets, Intermediate).'));
  assert.ok(t.includes('Study streak: 4 days in a row.'));
  assert.ok(t.includes(share.APP_URL));
});

test('exam and timed challenge wording; a 1-day streak is not mentioned', () => {
  assert.ok(share.scoreText({ kind: 'exam', right: 15, total: 20, streak: 1 }).startsWith('I scored *15 of 20* (75%) in a NurseDose GH exam.'));
  assert.ok(!share.scoreText({ kind: 'exam', right: 15, total: 20, streak: 1 }).includes('streak'));
  assert.ok(share.scoreText({ kind: 'timed', right: 12, topic: 'IV and time' }).startsWith('I got *12 right* in a NurseDose GH timed challenge (IV and time).'));
});

test('WhatsApp link encodes the whole message', () => {
  const link = share.waLink('Give 10 ml\nCheck: 5 ml & more');
  assert.ok(link.startsWith('https://wa.me/?text='));
  assert.strictEqual(decodeURIComponent(link.split('=')[1]), 'Give 10 ml\nCheck: 5 ml & more');
});

console.log('share: ' + passed + ' tests passed');
