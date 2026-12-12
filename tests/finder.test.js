// Run with:  node tests/finder.test.js
// Every path in "Which formula do I use?" leads to a real calculator, job and lesson.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const finder = require('../js/finder.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const lessons = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'lessons.json'), 'utf8')).lessons.map(l => l.id);
let passed = 0;
function test(name, fn) { try { fn(); passed++; } catch (e) { console.log('FAIL  ' + name + '\n  ' + e.message); process.exitCode = 1; } }

const ROUTES = ['calculator', 'weight', 'child', 'iv', 'reconstitute', 'dilute', 'convert'];
const IV_MODES = [...html.matchAll(/<option value="(\w+)">/g)].map(m => m[1]);
const RULES = ['young', 'fried', 'clark', 'bsa'];

test('every question to ask has at least one answer, and labels are unique', () => {
  const seen = new Set();
  finder.ASKS.forEach(a => {
    assert.ok(a.gives.length >= 1, a.key);
    assert.ok(!seen.has(a.key)); seen.add(a.key);
    const g = new Set(a.gives.map(x => x.key));
    assert.strictEqual(g.size, a.gives.length, 'duplicate give in ' + a.key);
  });
});

test('every result names a formula in full words and opens a real screen', () => {
  finder.ASKS.forEach(a => a.gives.forEach(g => {
    const r = g.result, id = a.key + '/' + g.key;
    assert.ok(r.title && r.formula && r.why && r.watch, id + ' incomplete');
    assert.ok(!/\bD\/H\b|\bS\b ÷|\bO\/S\b/.test(r.formula), id + ' uses letter abbreviations');
    assert.ok(ROUTES.includes(r.open.route), id + ' bad route ' + r.open.route);
    assert.ok(html.includes('data-view="' + r.open.route + '"'), id + ' screen missing');
    if (r.open.route === 'iv' && r.open.mode) assert.ok(IV_MODES.includes(r.open.mode), id + ' bad IV job ' + r.open.mode);
    if (r.open.route === 'iv') assert.ok(['fluids', 'drip'].includes(r.open.part), id + ' bad IV part');
    if (r.open.route === 'child') assert.ok(RULES.includes(r.open.part), id + ' bad rule');
    if (r.open.route === 'weight') assert.ok(['dose', 'safe'].includes(r.open.part), id + ' bad weight part');
    if (r.open.route === 'convert') assert.ok(['mgml', 'units', 'time', 'half'].includes(r.open.tab), id + ' bad tab');
    if (r.lesson) assert.ok(lessons.includes(r.lesson), id + ' lesson missing ' + r.lesson);   // reconstitution and dilution have no lesson until Day 4
    else assert.ok(['mix', 'dilute'].includes(a.key), id + ' needs a lesson');
  }));
});

test('key choices land on the right formula', () => {
  assert.strictEqual(finder.result('child', 'months').title, 'Fried’s rule');
  assert.strictEqual(finder.result('child', 'kg').formula, 'Child dose = Weight in kg ÷ 68 × Average adult dose');
  assert.strictEqual(finder.result('drops', 'mlhr').open.mode, 'dropsFromRate');
  assert.strictEqual(finder.result('rate', 'drug').open.part, 'drip');
  assert.strictEqual(finder.result('safe', 'range').open.part, 'safe');
  assert.strictEqual(finder.result('give', 'stock').formula, 'Desired dose ÷ Dose on hand × Quantity');
  assert.strictEqual(finder.result('nope', 'x'), null);
});

test('search finds the right tools', () => {
  assert.strictEqual(finder.search('heparin')[0].give, 'drug');
  assert.ok(finder.search('months').some(r => r.give === 'months'));
  assert.ok(finder.search('pounds').some(r => r.give === 'pounds'));
  assert.deepStrictEqual(finder.search(''), []);
});

console.log(passed + ' passed');
