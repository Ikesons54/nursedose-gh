// Run with:  node tests/syringe.test.js
// Build 0.34 (V1.5 Day 6): the syringe picture matches the answer, and is wired into the answers.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let passed = 0;
function test(name, fn) { try { fn(); passed++; } catch (e) { console.log('FAIL  ' + name + '\n  ' + e.message); process.exitCode = 1; } }
const S = require('../js/syringe.js');
const calc = require('../js/calculator.js');
const recon = require('../js/reconstitute.js');
const dil = require('../js/dilute.js');

// the number written on the picture, read back out of the SVG
const labelOf = svg => { const m = svg.match(/font-weight="700"[^>]*>([\d.]+) (ml|units)</); return m && Number(m[1]); };
// where the plunger stopper sits, as a fraction of the barrel
const fillOf = svg => {
  const m = svg.match(/<rect x="([\d.]+)" y="41" width="8"/);
  return m ? (Number(m[1]) + 6 - 44) / 200 : null;
};

test('the smallest common syringe that holds the volume is drawn', () => {
  [[0.5, 1], [1, 1], [1.2, 3], [3, 3], [3.4, 5], [5, 5], [7.5, 10], [10, 10], [12, 20], [20, 20]].forEach(([ml, size]) => assert.strictEqual(S.forMl(ml).size, size, ml + ' ml'));
});
test('more than 20 ml, zero and negative volumes get no picture, with a reason', () => {
  [25, 0, -1, NaN].forEach(v => { const r = S.forMl(v); assert.strictEqual(r.ok, false); assert.ok(r.reason.length > 10); });
});
test('the plunger sits at the right fraction of the barrel, and the number on the picture is the answer', () => {
  [[0.3, 1], [0.8, 1], [1.6, 3], [2.5, 3], [3.4, 5], [7.4, 10], [15, 20]].forEach(([ml, cap]) => {
    const r = S.forMl(ml);
    assert.ok(Math.abs(fillOf(r.svg) - ml / cap) < 0.006, ml + ' ml in ' + cap + ' ml: ' + fillOf(r.svg));
    assert.strictEqual(labelOf(r.svg), ml);
  });
});
test('a volume between two marks is said to be between two marks', () => {
  assert.strictEqual(S.forMl(4.4).onMark, true);
  const r = S.forMl(4.5);
  assert.strictEqual(r.onMark, false);
  assert.ok(/between the marks at 4\.4 and 4\.6/.test(r.text));
});
test('insulin: units are drawn on a 30, 50 or 100 unit syringe', () => {
  [[10, 30], [30, 30], [40, 50], [50, 50], [75, 100], [100, 100]].forEach(([u, size]) => {
    const r = S.forUnits(u); assert.strictEqual(r.size, size); assert.strictEqual(labelOf(r.svg), u); assert.ok(/units/.test(r.text));
    assert.ok(Math.abs(fillOf(r.svg) - u / size) < 0.006, u);
  });
  assert.strictEqual(S.forUnits(120).ok, false);
});
test('every picture has a text description and says it is a training picture', () => {
  [S.forMl(2.5), S.forMl(0.45), S.forUnits(20)].forEach(r => { assert.ok(/aria-label="[^"]*filled to/.test(r.svg)); assert.ok(/Training picture/.test(r.svg)); assert.ok(r.text.length > 20); });
});
test('the picture agrees with the dose calculator answer', () => {
  const r = calc.calculateDose({ form: 'liquid', ordered: 250, orderedUnit: 'mg', stock: 500, stockUnit: 'mg', volume: 5 });
  assert.strictEqual(r.answer, 2.5);
  assert.strictEqual(labelOf(S.forMl(r.answer).svg), r.answer);
});
test('the picture agrees with the reconstitution and dilution answers', () => {
  const r = recon.calculateReconstitution({ vialAmount: 500, vialUnit: 'mg', finalVolume: 5, desiredDose: 300, desiredUnit: 'mg' });
  assert.ok(r.ok && r.find === 'volume', JSON.stringify(r.errors));
  assert.strictEqual(labelOf(S.forMl(r.answer).svg), r.answer);
  const d = dil.calculateDilution({ find: 'stockVolume', stockStrength: 50, stockUnit: 'mg/ml', finalStrength: 10, finalUnit: 'mg/ml', finalVolume: 10 });
  assert.ok(d.ok && d.answer === 2, JSON.stringify(d));
  assert.strictEqual(labelOf(S.forMl(d.answer).svg), d.answer);
});
test('a mixed liquid of 100 units in each ml reads in units on an insulin syringe', () => {
  const r = recon.calculateReconstitution({ vialAmount: 1000, vialUnit: 'units', finalVolume: 10, desiredDose: 37, desiredUnit: 'units' });
  assert.ok(r.ok && r.workUnit === 'units' && r.strength === 100, JSON.stringify(r.errors || r));
  assert.strictEqual(Number((r.answer * 100).toFixed(2)), 37);
  assert.strictEqual(labelOf(S.forUnits(37).svg), 37);
});
test('the picture is wired in: script order, offline list, and only the right answers get one', () => {
  const html = read('index.html'), sw = read('sw.js'), app = read('js/app.js');
  assert.ok(html.indexOf('js/syringe.js') > 0 && html.indexOf('js/syringe.js') < html.indexOf('js/app.js'));
  assert.ok(sw.includes("'js/syringe.js'"));
  assert.ok(/function syringeFor/.test(app) && /forUnits/.test(app));
  assert.ok(/r\.find === 'volume' \|\| r\.find === 'stockVolume'/.test(app));
});
console.log('syringe: ' + passed + ' tests passed');
