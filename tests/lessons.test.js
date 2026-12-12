// Run with:  node tests/lessons.test.js
// Checks the lesson data and re-does all the arithmetic in the examples and "check yourself" questions.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { gradeAnswer } = require('../js/grader.js');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'lessons.json'), 'utf8'));
const ROUTES = ['calculator', 'iv', 'weight', 'child', 'convert', 'practice-mode', 'practice-syrups', 'practice-iv', 'practice-mgml', 'practice-weight', 'exam', 'reconstitute', 'dilute'];
const TYPES = ['idea', 'example', 'mistakes', 'check'];
const ids = new Set();
let ok = 0, bad = 0, checks = 0;

function evalExpr(e) {
  assert.ok(/^(?:[0-9+\-*\/(). ]|sqrt)+$/.test(e), 'unsafe expression ' + e);
  return Function('"use strict"; return (' + e.replace(/sqrt\(/g, 'Math.sqrt(') + ')')();
}

data.lessons.forEach(l => {
  try {
    assert.ok(l.id && l.title && l.summary && l.minutes > 0, 'missing field');
    assert.ok(!ids.has(l.id), 'duplicate id'); ids.add(l.id);
    assert.ok(['draft', 'approved'].includes(l.status), 'bad status');
    assert.ok(ROUTES.includes(l.try.route) && ROUTES.includes(l.practise.route), 'bad route');
    assert.ok(l.try.label && l.practise.label, 'missing button label');
    if (l.practise.category) assert.ok(['all', 'tablets', 'syrups', 'injections', 'weight', 'mgml', 'iv', 'child', 'recon'].includes(l.practise.category), 'bad practice category');
    if (l.practise.category) assert.strictEqual(l.practise.route, 'practice-mode', 'a practice category needs the practice-mode route');
    assert.ok(l.pages.length >= 4 && l.pages.length <= 8, 'a lesson should have 4 to 8 pages');
    assert.ok(l.pages[l.pages.length - 1].type === 'check', 'last page should be Check yourself');
    l.pages.forEach(p => {
      assert.ok(TYPES.includes(p.type), 'bad page type ' + p.type);
      assert.ok(p.title, 'page needs a title');
      if (p.type === 'idea') assert.ok(p.text, 'idea needs text');
      if (p.type === 'example') {
        assert.ok(p.question && p.steps.length && p.answer, 'bad example');
        assert.ok(p.checks && p.checks.length, 'example needs arithmetic checks');
        p.checks.forEach(c => { const v = evalExpr(c.expr); assert.ok(Math.abs(v - c.result) < 0.011, c.expr + ' = ' + v + ', not ' + c.result); checks++; });
      }
      if (p.type === 'mistakes') assert.ok(p.items.length >= 2, 'needs mistakes');
      if (p.type === 'check') {
        assert.ok(p.items.length >= 2, 'needs questions');
        p.items.forEach(it => {
          assert.ok(it.text && it.unit && it.hint, 'bad check item');
          const v = evalExpr(it.expr);
          assert.ok(Math.abs(v - it.expected) <= (it.tol || 0.011), it.text + ': ' + it.expr + ' = ' + v + ', not ' + it.expected);
          // the in-app marking accepts the stored answer
          assert.strictEqual(gradeAnswer({ kind: 'lesson', expected: it.expected, traps: [] }, String(it.expected)).status, 'correct', it.text);
          checks++;
        });
      }
    });
    ok++;
  } catch (e) { bad++; console.log('FAIL  ' + l.id + ': ' + e.message); }
});
console.log(ok + ' lessons OK, ' + bad + ' failed, ' + checks + ' calculations re-checked');
if (bad) process.exitCode = 1;
