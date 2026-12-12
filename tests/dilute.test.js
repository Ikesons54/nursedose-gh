// Run with:  node tests/dilute.test.js
// Dilution: Stock strength × Stock volume = Final strength × Final volume (any one of the four can be found).
const assert = require('assert');
const { calculateDilution: d } = require('../js/dilute.js');
let passed = 0;
function test(name, fn) { try { fn(); passed++; } catch (e) { console.log('FAIL  ' + name + '\n  ' + e.message); process.exitCode = 1; } }
const near = (a, b) => Math.abs(a - b) < 1e-6;

test('find the volume of stock: 50 mg per ml stock, make 100 ml of 10 mg per ml', () => {
  const r = d({ find: 'stockVolume', stockStrength: 50, stockUnit: 'mg/ml', finalStrength: 10, finalUnit: 'mg/ml', finalVolume: 100 });
  assert.ok(r.ok); assert.strictEqual(r.answer, 20); assert.strictEqual(r.answerText, '20 ml of stock');
  assert.strictEqual(r.diluentText, 'Diluent to add: 80 ml');
});
test('find the final volume', () => {
  const r = d({ find: 'finalVolume', stockStrength: 100, stockUnit: 'mg/ml', stockVolume: 5, finalStrength: 20, finalUnit: 'mg/ml' });
  assert.ok(r.ok); assert.strictEqual(r.answer, 25); assert.strictEqual(r.diluentToAdd, 20);
});
test('find the final strength', () => {
  const r = d({ find: 'finalStrength', stockStrength: 500, stockUnit: 'mg/ml', stockVolume: 2, finalVolume: 10, finalUnit: 'mg/ml' });
  assert.ok(r.ok); assert.strictEqual(r.answer, 100); assert.strictEqual(r.answerText, '100 mg per ml');
});
test('find the stock strength', () => {
  const r = d({ find: 'stockStrength', stockUnit: 'mg/ml', stockVolume: 2, finalStrength: 100, finalUnit: 'mg/ml', finalVolume: 10 });
  assert.ok(r.ok); assert.strictEqual(r.answer, 500);
});
test('percentages: 1 ml of a 10% solution made up to 20 ml is 0.5%', () => {
  const r = d({ find: 'finalStrength', stockStrength: 10, stockUnit: '%', stockVolume: 1, finalUnit: '%', finalVolume: 20 });
  assert.ok(r.ok); assert.strictEqual(r.answer, 0.5); assert.strictEqual(r.answerText, '0.5%');
});
test('a % solution is grams in 100 ml: 2% = 20 mg per ml', () => {
  const r = d({ find: 'stockVolume', stockStrength: 2, stockUnit: '%', finalStrength: 10, finalUnit: 'mg/ml', finalVolume: 50 });
  assert.ok(r.ok); assert.strictEqual(r.answer, 25);
});
test('ratio strengths: 1 in 1000 stock makes 1 in 10000, 5 ml of stock gives 50 ml', () => {
  const r = d({ find: 'finalVolume', stockStrength: 1000, stockUnit: 'ratio', stockVolume: 5, finalStrength: 10000, finalUnit: 'ratio' });
  assert.ok(r.ok); assert.strictEqual(r.answer, 50);
});
test('the answer can be written as a ratio', () => {
  const r = d({ find: 'finalStrength', stockStrength: 1, stockUnit: 'mg/ml', stockVolume: 1, finalUnit: 'ratio', finalVolume: 10 });
  assert.ok(r.ok); assert.strictEqual(r.answerText, '1 in 10,000');
});
test('g, mg and mcg per ml are changed to match', () => {
  const r = d({ find: 'stockVolume', stockStrength: 1, stockUnit: 'g/ml', finalStrength: 250, finalUnit: 'mcg/ml', finalVolume: 40 });
  assert.ok(r.ok); assert.strictEqual(r.answer, 0.01);
  assert.ok(r.steps.some(s => /Write both strengths/.test(s.title)));
});
test('units per ml work, and units cannot be mixed with mg', () => {
  const ok = d({ find: 'finalVolume', stockStrength: 1000, stockUnit: 'units/ml', stockVolume: 1, finalStrength: 100, finalUnit: 'units/ml' });
  assert.ok(ok.ok); assert.strictEqual(ok.answer, 10);
  const bad = d({ find: 'finalVolume', stockStrength: 1000, stockUnit: 'units/ml', stockVolume: 1, finalStrength: 100, finalUnit: 'mg/ml' });
  assert.ok(!bad.ok && /Units cannot be changed/.test(bad.errors.join(' ')));
});
test('the check step: both sides hold the same amount of drug', () => {
  const r = d({ find: 'stockVolume', stockStrength: 50, stockUnit: 'mg/ml', finalStrength: 10, finalUnit: 'mg/ml', finalVolume: 100 });
  const chk = r.steps.find(s => /Check/.test(s.title)).text;
  assert.ok(/1,000 mg\. Drug in the final liquid: .* = 1,000 mg/.test(chk), chk);
});
test('rounding: 2 places for volumes, with a warning', () => {
  const r = d({ find: 'stockVolume', stockStrength: 30, stockUnit: 'mg/ml', finalStrength: 7, finalUnit: 'mg/ml', finalVolume: 10 });
  assert.ok(r.ok); assert.strictEqual(r.answer, 2.33);
  assert.ok(r.warnings.some(w => /rounded to 2/.test(w)));
});
test('the screen never fills in a number: missing, zero, negative and text are refused', () => {
  const r = d({ find: 'stockVolume', stockUnit: 'mg/ml', finalUnit: 'mg/ml' });
  assert.ok(!r.ok && r.errors.length === 3);
  assert.ok(!d({ find: 'finalVolume', stockStrength: 0, stockUnit: 'mg/ml', stockVolume: 1, finalStrength: 1, finalUnit: 'mg/ml' }).ok);
  assert.ok(!d({ find: 'finalVolume', stockStrength: -5, stockUnit: 'mg/ml', stockVolume: 1, finalStrength: 1, finalUnit: 'mg/ml' }).ok);
  assert.ok(!d({ find: 'finalVolume', stockStrength: NaN, stockUnit: 'mg/ml', stockVolume: 1, finalStrength: 1, finalUnit: 'mg/ml' }).ok);
  assert.ok(!d({ find: 'nothing' }).ok);
  assert.ok(!d().ok);
});
test('a final strength stronger than the stock, or a smaller final volume, is refused', () => {
  const a = d({ find: 'stockVolume', stockStrength: 10, stockUnit: 'mg/ml', finalStrength: 50, finalUnit: 'mg/ml', finalVolume: 10 });
  assert.ok(!a.ok && /stronger than the stock/.test(a.errors[0]));
  const b = d({ find: 'finalStrength', stockStrength: 10, stockUnit: 'mg/ml', stockVolume: 10, finalUnit: 'mg/ml', finalVolume: 5 });
  assert.ok(!b.ok && /less than the volume of stock/.test(b.errors[0]));
});
test('a percentage above 100 is refused', () => {
  assert.ok(!d({ find: 'finalVolume', stockStrength: 150, stockUnit: '%', stockVolume: 1, finalStrength: 1, finalUnit: '%' }).ok);
});
test('equal strengths say nothing is diluted', () => {
  const r = d({ find: 'finalVolume', stockStrength: 10, stockUnit: 'mg/ml', stockVolume: 5, finalStrength: 10, finalUnit: 'mg/ml' });
  assert.ok(r.ok && r.diluentText === null && r.warnings.some(w => /nothing is diluted/.test(w)));
});
test('every answer works backwards from the original numbers (60 mixed cases)', () => {
  let n = 0;
  for (const u of ['mg/ml', 'g/ml', 'mcg/ml', '%']) for (const f of [2, 4, 5, 10, 12.5]) for (const sv of [1, 2.5, 4]) {
    const stock = { mg: 100, 'g/ml': 0.1, 'mcg/ml': 100000, '%': 10 };
    const s1 = u === 'mg/ml' ? 100 : u === 'g/ml' ? 0.1 : u === 'mcg/ml' ? 100000 : 10;
    const r = d({ find: 'finalStrength', stockStrength: s1, stockUnit: u, stockVolume: sv, finalUnit: u, finalVolume: sv * f });
    assert.ok(r.ok); assert.ok(near(r.answer, Number((s1 / f).toFixed(4))), u + ' ' + f + ' ' + sv + ' got ' + r.answer);
    n++;
  }
  assert.strictEqual(n, 60);
});
test('formulas and steps use full words, not letter abbreviations', () => {
  const r = d({ find: 'stockVolume', stockStrength: 50, stockUnit: 'mg/ml', finalStrength: 10, finalUnit: 'mg/ml', finalVolume: 100 });
  const all = r.steps.map(s => s.text + ' ' + s.why).join(' ');
  assert.ok(!/\bC1\b|\bV1\b|\bC2\b|\bV2\b/.test(all));
  assert.ok(r.steps.some(s => s.text === 'Stock strength × Stock volume = Final strength × Final volume'));
});

console.log('dilute: ' + passed + ' tests passed');
