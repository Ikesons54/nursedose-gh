// Run with:  node tests/weight.test.js
const assert = require('assert');
const { calculateWeightDose } = require('../js/weight.js');

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('PASS  ' + name); }
  catch (e) { console.log('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; }
}

test('Per dose: 10 mg/kg x 15 kg = 150 mg', () => {
  const r = calculateWeightDose({ weight: 15, weightUnit: 'kg', dosePerKg: 10, doseUnit: 'mg', basis: 'dose' });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.answerText, '150 mg');
  assert.strictEqual(r.label, 'Dose');
});

test('Pounds: 66 lb = 30 kg (source example), 40 mg/kg/day in 2 doses = 600 mg each, 400 mg per 5 ml -> 7.5 ml', () => {
  const r = calculateWeightDose({
    weight: 66, weightUnit: 'lb', dosePerKg: 40, doseUnit: 'mg', basis: 'day', dosesPerDay: 2,
    stock: { form: 'liquid', amount: 400, unit: 'mg', volume: 5 }
  });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.answerText, '7.5 ml');
  assert.strictEqual(r.extra, 'Dose: 600 mg per dose');
  assert.ok(r.steps.some(s => s.title === 'Change the weight to kg' && s.text.includes('30 kg')));
  assert.ok(r.steps.some(s => s.title === 'Divide into doses'));
});

test('Per day, no stock: 3 mg/kg/day x 55 kg in 2 doses = 82.5 mg each, daily total 165 mg (source worksheet)', () => {
  const r = calculateWeightDose({ weight: 55, weightUnit: 'kg', dosePerKg: 3, doseUnit: 'mg', basis: 'day', dosesPerDay: 2 });
  assert.strictEqual(r.answerText, '82.5 mg per dose');
  assert.strictEqual(r.extra, 'Daily total: 165 mg');
});

test('Grams: 3500 g = 3.5 kg; 100 mg/kg/day in 3 doses = 116.67 mg (rounded)', () => {
  const r = calculateWeightDose({ weight: 3500, weightUnit: 'g', dosePerKg: 100, doseUnit: 'mg', basis: 'day', dosesPerDay: 3 });
  assert.strictEqual(r.answerText, '116.67 mg per dose');
  assert.ok(r.warnings.some(w => w.includes('rounded')));
});

test('Micrograms to ml: 15 mcg/kg x 10 kg = 150 mcg, stock 0.5 mg in 1 ml -> 0.3 ml', () => {
  const r = calculateWeightDose({
    weight: 10, weightUnit: 'kg', dosePerKg: 15, doseUnit: 'mcg', basis: 'dose',
    stock: { form: 'liquid', amount: 0.5, unit: 'mg', volume: 1 }
  });
  assert.strictEqual(r.answerText, '0.3 ml');
  assert.ok(r.steps.some(s => s.title === 'Make the units match'));
});

test('Tablets: 5 mg/kg/day x 20 kg in 2 doses = 50 mg, 25 mg tablets -> 2 tablets', () => {
  const r = calculateWeightDose({
    weight: 20, weightUnit: 'kg', dosePerKg: 5, doseUnit: 'mg', basis: 'day', dosesPerDay: 2,
    stock: { form: 'tablet', amount: 25, unit: 'mg' }
  });
  assert.strictEqual(r.answerText, '2 tablets');
});

test('Maximum dose: warns when over the maximum the student typed, calm when within', () => {
  const over = calculateWeightDose({ weight: 30, weightUnit: 'kg', dosePerKg: 20, doseUnit: 'mg', basis: 'dose', maxDose: 500 });
  assert.ok(over.warnings.some(w => w.includes('more than the maximum')));
  assert.ok(over.steps.some(s => s.title === 'Compare with the maximum' && s.text.includes('MORE')));
  const ok = calculateWeightDose({ weight: 30, weightUnit: 'kg', dosePerKg: 10, doseUnit: 'mg', basis: 'dose', maxDose: 500 });
  assert.strictEqual(ok.warnings.length, 0);
  assert.ok(ok.steps.some(s => s.title === 'Compare with the maximum' && s.text.includes('within')));
});

test('Unusual weight gets a warning', () => {
  const r = calculateWeightDose({ weight: 600, weightUnit: 'kg', dosePerKg: 1, doseUnit: 'mg', basis: 'dose' });
  assert.ok(r.warnings.some(w => w.includes('weight looks unusual')));
});

test('Check step works backwards to the dose per kg', () => {
  const r = calculateWeightDose({ weight: 40, weightUnit: 'kg', dosePerKg: 3, doseUnit: 'mg', basis: 'day', dosesPerDay: 2 });
  const c = r.steps.find(s => s.title === 'Check it makes sense');
  assert.ok(c.text.includes('= 3 mg per kg per day'), c.text);
});

test('Every success has the standard steps with "why"', () => {
  const r = calculateWeightDose({ weight: 20, weightUnit: 'lb', dosePerKg: 10, doseUnit: 'mg', basis: 'dose', maxDose: 1000 });
  ['Read the question', 'Change the weight to kg', 'Formula', 'Put in the numbers', 'Compare with the maximum', 'Answer', 'Check it makes sense']
    .forEach(t => assert.ok(r.steps.some(s => s.title === t), t));
  r.steps.forEach(s => assert.ok(s.why && s.why.length > 10, s.title));
});

test('Bad input is rejected', () => {
  [
    { weight: 0, weightUnit: 'kg', dosePerKg: 10, doseUnit: 'mg', basis: 'dose' },
    { weight: 10, weightUnit: 'stone', dosePerKg: 10, doseUnit: 'mg', basis: 'dose' },
    { weight: 10, weightUnit: 'kg', dosePerKg: -1, doseUnit: 'mg', basis: 'dose' },
    { weight: 10, weightUnit: 'kg', dosePerKg: 10, doseUnit: 'ml', basis: 'dose' },
    { weight: 10, weightUnit: 'kg', dosePerKg: 10, doseUnit: 'mg', basis: 'day', dosesPerDay: 0 },
    { weight: 10, weightUnit: 'kg', dosePerKg: 10, doseUnit: 'mg', basis: 'day', dosesPerDay: 2.5 },
    { weight: 10, weightUnit: 'kg', dosePerKg: 10, doseUnit: 'mg', basis: 'dose', maxDose: 0 },
    { weight: 10, weightUnit: 'kg', dosePerKg: 10, doseUnit: 'mg', basis: 'dose', stock: { form: 'liquid', amount: 100, unit: 'mg' } },
    {}
  ].forEach(i => {
    const r = calculateWeightDose(i);
    assert.strictEqual(r.ok, false, JSON.stringify(i));
    assert.ok(r.errors.length > 0);
  });
});

console.log('\n' + passed + ' passed');
