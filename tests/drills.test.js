// Run with:  node tests/drills.test.js
// Levels, fresh-number questions, lesson sets and mastery.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const drills = require('../js/drills.js');
const kinds = require('../js/qkinds.js');
const grader = require('../js/grader.js');

const dir = path.join(__dirname, '..', 'data', 'questions');
const bank = [];
['tablets', 'syrups', 'injections', 'weight', 'mgml', 'iv', 'child', 'recon'].forEach(f => {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f + '.json'), 'utf8'));
  d.questions.forEach(q => { q.category = d.category; bank.push(q); });
});
const lessons = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'lessons.json'), 'utf8')).lessons;

// A fixed random sequence, so a failure can be repeated.
function seeded(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

let passed = 0;
function test(name, fn) { fn(); passed++; }

test('every bank question has a level, and all three levels are used', () => {
  const seen = new Set(bank.map(q => drills.levelOf(q)));
  bank.forEach(q => assert.ok(drills.LEVELS.includes(drills.levelOf(q)), q.id));
  drills.LEVELS.forEach(l => assert.ok(seen.has(l), 'no ' + l + ' questions'));
});

test('a level written in the data wins', () => {
  assert.strictEqual(drills.levelOf(Object.assign({}, bank[0], { level: 'difficult' })), 'difficult');
});

// A reconstitution question that only reads the label (strength after mixing) has nothing that may change:
// the vial amount and the volumes are the label's, never invented. It stays as written, like multi-step questions.
const labelOnly = q => kinds.kindOf(q) === 'recon' && q.input.desiredDose === undefined;
test('fresh numbers: every question, every level, 20 tries each (multi-step and label-only questions stay as written)', () => {
  const rand = seeded(7);
  bank.filter(q => kinds.kindOf(q) !== 'multi' && !labelOnly(q)).forEach(q => drills.LEVELS.forEach(lv => {
    let made = 0;
    for (let i = 0; i < 20; i++) {
      const v = drills.variant(q, lv, rand);
      if (!v) continue;
      made++;
      const r = kinds.solve(v);
      assert.strictEqual(r.ok, true, v.id + ' rejected');
      assert.strictEqual(kinds.solvedNumber(v), v.expected, v.id + ' answer mismatch');
      assert.ok(v.expected > 0, v.id + ' answer must be above 0');
      assert.strictEqual(grader.gradeAnswer(v, String(v.expected)).status, 'correct', v.id + ' own answer not marked right');
      assert.strictEqual(v.generated, true);
      assert.strictEqual(v.level, lv);
      assert.strictEqual(v.drug, q.drug, 'medicine must not change');
      const t = kinds.text(v);
      assert.ok(t.length > 15, v.id + ' no text');
      (t.match(/\d+\.\d+/g) || []).forEach(n => assert.ok(n.split('.')[1].length <= 2, v.id + ' shows ' + n));
      if (kinds.unit(v) === 'tablets') assert.ok(v.expected % 0.5 === 0 && v.expected <= 4, v.id + ' odd tablets ' + v.expected);
      if (kinds.kindOf(q) === 'weight') assert.strictEqual(v.input.dosePerKg, q.input.dosePerKg, 'dose per kg must not change');
      if (kinds.kindOf(q) === 'dose') { assert.strictEqual(v.stock, q.stock); assert.strictEqual(v.stockUnit, q.stockUnit); }
      if (kinds.kindOf(q) === 'recon') ['vialAmount', 'vialUnit', 'diluentVolume', 'finalVolume'].forEach(k => assert.strictEqual(v.input[k], q.input[k], v.id + ' changed the label: ' + k));
      if (kinds.kindOf(q) === 'dilute') { assert.strictEqual(v.input.stockStrength, q.input.stockStrength, v.id + ' changed the stock strength'); assert.strictEqual(v.input.stockUnit, q.input.stockUnit); }
    }
    assert.ok(made > 0, 'no fresh question for ' + q.id + ' at ' + lv);
  }));
});

test('makeSet gives the count asked, at the level asked, with no repeats', () => {
  const rand = seeded(11);
  ['all', 'tablets', 'syrups', 'injections', 'weight', 'mgml', 'iv', 'child', 'recon'].forEach(cat => {
    drills.LEVELS.concat(['any']).forEach(lv => {
      [false, true].forEach(fresh => {
        const set = drills.makeSet({ bank, category: cat, level: lv, count: 10, fresh, rand });
        assert.strictEqual(set.length, 10, cat + ' ' + lv + ' gave ' + set.length);
        if (lv !== 'any') set.forEach(q => assert.strictEqual(drills.levelOf(q), lv));
        if (cat !== 'all') set.forEach(q => assert.strictEqual(q.category, cat));
        assert.strictEqual(new Set(set.map(q => kinds.text(q))).size, 10, 'repeat in ' + cat + ' ' + lv);
        if (fresh) set.forEach(q => assert.ok(q.generated));
      });
    });
  });
});

test('every lesson has a 5-question practice set: 2 easy, 2 intermediate, 1 difficult', () => {
  const rand = seeded(3);
  lessons.forEach(l => {
    assert.ok(l.set, l.id + ' has no practice set');
    const set = drills.lessonSet(bank, l.set, rand);
    assert.strictEqual(set.length, 5, l.id + ' gave ' + set.length);
    assert.deepStrictEqual(set.map(q => q.level), ['easy', 'easy', 'intermediate', 'intermediate', 'difficult'], l.id);
    const f = drills.lessonFilter(l.set);
    set.forEach(q => assert.ok(f(bank.find(b => b.id === q.from)), l.id + ' off-topic ' + q.id));
  });
});

test('mastery: a wrong answer comes back and must be right twice', () => {
  const st = drills.masteryStart(['a', 'b', 'c', 'd']);
  const seen = [];
  const wrongOnce = new Set();
  while (!drills.masteryFinished(st)) {
    const it = drills.masteryCurrent(st);
    seen.push(it.q);
    const right = !(it.q === 'b' && !wrongOnce.has('b'));
    if (!right) wrongOnce.add('b');
    drills.masteryAnswer(st, right);
    assert.ok(seen.length < 20, 'never finished');
  }
  assert.deepStrictEqual(seen, ['a', 'b', 'c', 'd', 'b', 'b']);
  assert.strictEqual(st.firstTryRight, 3);
  assert.strictEqual(st.done.length, 4);
});

test('mastery: wrong twice in a row still needs two rights after', () => {
  const st = drills.masteryStart(['x']);
  drills.masteryAnswer(st, false);
  drills.masteryAnswer(st, true);
  drills.masteryAnswer(st, false);
  assert.strictEqual(drills.masteryFinished(st), false);
  drills.masteryAnswer(st, true);
  assert.strictEqual(drills.masteryFinished(st), false);
  drills.masteryAnswer(st, true);
  assert.strictEqual(drills.masteryFinished(st), true);
  assert.strictEqual(st.answered, 5);
});

test('timed challenges have a time for every topic', () => {
  ['all', 'tablets', 'syrups', 'injections', 'weight', 'mgml', 'iv', 'child', 'recon'].forEach(c => assert.ok(drills.timedSeconds(c) >= 60));
});

console.log(passed + ' passed');
