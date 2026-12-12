// Run with:  node tests/questions.test.js
// Checks every question: fields, unique ids, that the calculator gives the stored answer,
// and that every "trap" (a common wrong answer with a hint) is really different from the answer.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const kinds = require('../js/qkinds.js');

const dir = path.join(__dirname, '..', 'data', 'questions');
const files = ['tablets.json', 'syrups.json', 'injections.json', 'weight.json', 'mgml.json', 'iv.json', 'child.json', 'recon.json'];
const ids = new Set();
let count = 0, failed = 0;

files.forEach(f => {
  const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  data.questions.forEach(q => {
    try {
      q.category = data.category;
      assert.ok(q.id && q.drug, 'id and drug required');
      assert.ok(!ids.has(q.id), 'duplicate id ' + q.id);
      ids.add(q.id);
      assert.ok(['draft', 'approved'].includes(q.status), 'bad status');
      const kind = kinds.kindOf(q);
      assert.ok(['dose', 'weight', 'mgml', 'unit', 'time', 'iv', 'child', 'safe', 'drip', 'halflife', 'recon', 'dilute', 'multi'].includes(kind), 'bad kind ' + kind);
      if (kind === 'dose') {
        assert.ok(q.form === 'tablet' || q.form === 'liquid', 'bad form');
        if (q.form === 'liquid') assert.ok(q.volume > 0, 'volume needed');
      } else {
        assert.ok(q.text && q.text.length > 15, 'text needed');
        assert.ok(q.unit, 'unit needed');
        if (kind === 'multi') {
          assert.ok(Array.isArray(q.parts) && q.parts.length >= 2, 'a multi-step question needs at least 2 parts');
          kinds.parts(q).forEach((p, i) => {
            assert.ok(p.text && p.text.length > 8, q.id + ' part ' + i + ' needs a question');
            assert.ok(kinds.unit(p), q.id + ' part ' + i + ' needs a unit');
            assert.strictEqual(kinds.solve(p).ok, true, q.id + ' part ' + i + ' rejected');
            assert.ok(isFinite(p.expected), q.id + ' part ' + i + ' has no answer');
            (p.traps || []).forEach(t => assert.ok(Math.abs(t.value - p.expected) > 0.05, q.id + ' part ' + i + ' trap equals answer'));
          });
        } else assert.ok(q.input, 'input needed');
      }
      assert.ok(kinds.text(q).length > 15, 'no text');
      const r = kinds.solve(q);
      assert.strictEqual(r.ok, true, 'calculator rejected ' + q.id + ' ' + JSON.stringify(r.errors));
      assert.strictEqual(kinds.solvedNumber(q), q.expected, q.id + ' expected ' + q.expected + ' got ' + kinds.solvedNumber(q));
      (q.traps || []).forEach((t, i) => {
        assert.ok(t.hint && t.hint.length > 15 && t.reason, q.id + ' trap ' + i + ' needs hint and reason');
        assert.ok(Math.abs(t.value - q.expected) > 0.05, q.id + ' trap ' + i + ' is the same as the answer');
      });
      count++;
    } catch (e) { failed++; console.log('FAIL  ' + q.id + ': ' + e.message); }
  });
});
console.log(count + ' questions OK, ' + failed + ' failed');
if (failed) process.exitCode = 1;
