// Run with:  node tests/childdose.test.js
// Young's rule and Clark's rule, checked against the Ghana nursing textbook examples.
const assert = require('assert');
const c = require('../js/childdose.js');
let passed = 0;
function test(name, fn) { fn(); passed++; }

test('Textbook: Young, 3 years, adult dose 100 mg gives 20 mg', () => {
  const r = c.young({ age: 3, adultDose: 100, unit: 'mg' });
  assert.strictEqual(r.ok, true); assert.strictEqual(r.answer, 20); assert.strictEqual(r.answerText, '20 mg');
});
test('Textbook: Clark, 30 pounds, adult dose 100 mg gives 20 mg', () => {
  assert.strictEqual(c.clark({ weight: 30, weightUnit: 'lb', adultDose: 100, unit: 'mg' }).answer, 20);
});
test('Study guide: Clark kg version, 38 kg, adult dose 600 mg gives 335 mg (kg divided by 68)', () => {
  const r = c.clark({ weight: 38, weightUnit: 'kg', adultDose: 600, unit: 'mg' });
  assert.strictEqual(r.answer, 335.29);
  assert.ok(r.steps.some(s => s.title === 'Formula (kg version)' && s.text.includes('÷ 68')));
  assert.ok(r.steps.some(s => s.title === 'Another way: pounds'));
});
test('Study guide: Clark pound version, 50 lb, 600 mg gives 200 mg', () => {
  assert.strictEqual(c.clark({ weight: 50, weightUnit: 'lb', adultDose: 600, unit: 'mg' }).answer, 200);
});
test('Study guide: Fried, 4 months, 600 mg gives 16 mg; warns at 12 months or more', () => {
  const r = c.fried({ ageMonths: 4, adultDose: 600, unit: 'mg' });
  assert.strictEqual(r.answer, 16);
  assert.strictEqual(r.steps.find(s => s.title === 'Formula').text, 'Infant’s dose = Age in months ÷ 150 × Average adult dose');
  assert.ok(c.fried({ ageMonths: 14, adultDose: 600, unit: 'mg' }).warnings.some(w => w.includes('under 1 year')));
});
test('Study guide: Young, 6 years, 600 mg gives 200 mg', () => {
  assert.strictEqual(c.young({ age: 6, adultDose: 600, unit: 'mg' }).answer, 200);
});
test('Study guide BSA: 163 lb and 5 ft 7 in gives 1.87 m²; 27.2 kg and 91 cm gives 0.83 m²', () => {
  const a = c.bsaRule({ weight: 163, weightUnit: 'lb', heightUnit: 'ftin', feet: 5, inches: 7, use: 'bsaOnly' });
  assert.strictEqual(a.answer, 1.87);
  assert.ok(a.steps.some(s => s.text.includes('67 inches')));
  assert.strictEqual(c.bsaRule({ weight: 27.2, weightUnit: 'kg', height: 91, heightUnit: 'cm', use: 'bsaOnly' }).answer, 0.83);
});
test('Study guide BSA: 46 lb, 3 ft 9 in, 10 mg per m² per day gives 8.1 mg', () => {
  const r = c.bsaRule({ weight: 46, weightUnit: 'lb', heightUnit: 'ftin', feet: 3, inches: 9, use: 'perM2', dosePerM2: 10, unit: 'mg' });
  assert.strictEqual(r.bsa, 0.81); assert.strictEqual(r.answer, 8.1);
});
test('BSA rule: child dose = BSA ÷ 1.73 × adult dose, with mixed units handled', () => {
  assert.strictEqual(c.bsaRule({ bsa: 1.73, use: 'adult', adultDose: 500, unit: 'mg' }).answer, 500);
  const mixed = c.bsaRule({ weight: 20, weightUnit: 'kg', height: 45, heightUnit: 'in', use: 'bsaOnly' });
  assert.ok(mixed.steps.some(s => s.title === 'Change inches to cm'));
  assert.strictEqual(mixed.answer, Number(Math.sqrt(20 * 45 * 2.54 / 3600).toFixed(2)));
});
test('Young rounds to 2 decimal places and says so', () => {
  const r = c.young({ age: 6, adultDose: 250, unit: 'mg' });
  assert.strictEqual(r.answer, 83.33);
  assert.ok(r.warnings.some(w => w.includes('rounded')));
});
test('Always shows the ward note', () => {
  assert.ok(c.young({ age: 5, adultDose: 100, unit: 'mg' }).warnings.some(w => w.includes('dose per kg')));
  assert.ok(c.clark({ weight: 40, weightUnit: 'lb', adultDose: 100, unit: 'mg' }).warnings.some(w => w.includes('dose per kg')));
});
test('Warns outside ages 1 to 12, and at adult weights', () => {
  assert.ok(c.young({ age: 15, adultDose: 100, unit: 'mg' }).warnings.some(w => w.includes('1 to 12')));
  assert.ok(c.clark({ weight: 160, weightUnit: 'lb', adultDose: 100, unit: 'mg' }).warnings.some(w => w.includes('adult weight')));
  assert.ok(c.young({ age: 0.5, adultDose: 100, unit: 'mg' }).warnings.some(w => w.includes('Fried')));
});
test('Formulas are written in full words', () => {
  const y = c.young({ age: 3, adultDose: 100, unit: 'mg' }).steps.find(s => s.title === 'Formula').text;
  const k = c.clark({ weight: 30, weightUnit: 'lb', adultDose: 100, unit: 'mg' }).steps.find(s => s.title === 'Formula').text;
  assert.strictEqual(y, 'Child dose = Age in years ÷ (Age in years + 12) × Average adult dose');
  assert.strictEqual(k, 'Child dose = Weight in pounds ÷ 150 × Average adult dose');
});
test('Bad input is explained', () => {
  const r = c.young({ age: 0, adultDose: -1, unit: 'cups' });
  assert.strictEqual(r.ok, false); assert.strictEqual(r.errors.length, 3);
  assert.strictEqual(c.calculateChildDose({ rule: 'x' }).ok, false);
  assert.strictEqual(c.clark({ weight: 20, weightUnit: 'stone', adultDose: 100, unit: 'mg' }).ok, false);
});
test('The child dose is less than the adult dose for children', () => {
  for (let age = 1; age <= 12; age++) assert.ok(c.young({ age, adultDose: 500, unit: 'mg' }).answer < 500);
  for (let lb = 10; lb < 150; lb += 10) assert.ok(c.clark({ weight: lb, weightUnit: 'lb', adultDose: 500, unit: 'mg' }).answer < 500);
});
console.log(passed + ' passed');
