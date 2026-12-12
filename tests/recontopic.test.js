// Run with:  node tests/recontopic.test.js
// V1.5 Day 4: the "Reconstitution and dilution" topic, lessons 15 and 16, and the new question kinds are wired in everywhere.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const kinds = require('../js/qkinds.js');
const drills = require('../js/drills.js');
let passed = 0;
function test(name, fn) { try { fn(); passed++; } catch (e) { console.log('FAIL  ' + name + '\n  ' + e.message); process.exitCode = 1; } }
const bank = JSON.parse(read('data/questions/recon.json'));
bank.questions.forEach(q => { q.category = 'recon'; });
const qs = bank.questions;
function seeded(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

test('about 16 questions, all Draft, both kinds and every level', () => {
  assert.ok(qs.length >= 14 && qs.length <= 20, qs.length + ' questions');
  assert.ok(qs.every(q => q.status === 'draft'), 'new questions wait for tutor review');
  const k = new Set(qs.map(q => kinds.kindOf(q)));
  ['recon', 'dilute', 'multi'].forEach(x => assert.ok(k.has(x), 'no ' + x + ' question'));
  drills.LEVELS.forEach(l => assert.ok(qs.some(q => drills.levelOf(q) === l), 'no ' + l + ' question'));
});
test('training names only: no real medicine names, so no real diluent volumes are implied', () => {
  qs.forEach(q => assert.ok(/^Drug [A-Z]$/.test(q.drug), q.id + ' uses ' + q.drug));
});
test('every question has a trap hint or is multi-step', () => {
  qs.forEach(q => assert.ok(kinds.kindOf(q) === 'multi' || q.traps.length >= 1, q.id));
});
test('the topic is listed in Questions, Practice, Exam, saved scores, Browse and offline files', () => {
  assert.ok(/key: 'recon', label: 'Reconstitution and dilution'/.test(read('js/questions.js')));
  assert.ok(/'child', 'recon'\]/.test(read('js/questions.js')));
  assert.ok(/key: 'recon', label: 'Reconstitution and dilution'/.test(read('js/practice.js')));
  assert.ok(/key: 'recon', label: 'Reconstitution and dilution', count: \d+/.test(read('js/exam.js')));
  assert.ok(/'child', 'recon'\]/.test(read('js/results.js')));
  assert.ok(/id: 'practice-recon'[^\n]*filter: 'recon'/.test(read('js/menu.js')));
  assert.ok(read('sw.js').includes("'data/questions/recon.json'"));
  assert.ok(/'recon'\]\)\)/.test(read('docs/supabase/004_recon_category.sql')), 'Supabase update 004 must allow the topic');
});
test('the Draft topic is saved but kept out of exam readiness until reviewed', () => {
  global.window = { NurseDose: {} }; global.localStorage = { getItem: () => null, setItem: () => {} };
  const src = read('js/results.js');
  assert.ok(/DRAFT_TOPICS = \['recon'\]/.test(src));
});
test('lessons 15 and 16 exist, are Draft, and their practice sets have 5 fresh questions', () => {
  const ls = JSON.parse(read('data/lessons.json')).lessons;
  const l15 = ls.find(l => l.id === 'l15'), l16 = ls.find(l => l.id === 'l16');
  assert.ok(l15 && l16 && l15.status === 'draft' && l16.status === 'draft');
  assert.strictEqual(l15.try.route, 'reconstitute'); assert.strictEqual(l16.try.route, 'dilute');
  [l15, l16].forEach(l => assert.strictEqual(drills.lessonSet(qs, l.set, seeded(3)).length, 5, l.id));
  assert.ok(ls.findIndex(l => l.id === 'l16') < ls.findIndex(l => l.id === 'l8'), '"Does the answer make sense?" stays last');
});
test('the question kinds open the right tools, and formulas link to them', () => {
  assert.strictEqual(kinds.tool({ kind: 'recon' }), 'reconstitute');
  assert.strictEqual(kinds.tool({ kind: 'dilute' }), 'dilute');
  const f = JSON.parse(read('data/formulas.json')).formulas;
  ['f34', 'f35', 'f36'].forEach(id => assert.ok(f.find(x => x.id === id), id));
  assert.ok(/reconstitute: \['Open Reconstitute', 'reconstitute'\]/.test(read('js/formulas.js')));
});
test('a timed challenge in the topic has a time limit', () => {
  assert.ok(drills.timedSeconds('recon') >= 120);
});
console.log('recontopic: ' + passed + ' tests passed');
