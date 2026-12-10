// Run with:  node tests/convert.test.js
const assert = require('assert');
const { convertUnit, convertMgMl, convertTime } = require('../js/convert.js');

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('PASS  ' + name); }
  catch (e) { console.log('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; }
}

test('mg to ml with a label: 150 mg, strength 250 mg in 5 ml (50 mg/ml) = 3 ml', () => {
  const r = convertMgMl({ direction: 'toMl', amount: 150, amountUnit: 'mg', strengthType: 'label', strengthAmount: 250, strengthUnit: 'mg', strengthVolume: 5 });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.answerText, '3 ml');
});

test('mg to ml, source example: 75 mg at 25 mg/ml = 3 ml', () => {
  assert.strictEqual(convertMgMl({ direction: 'toMl', amount: 75, amountUnit: 'mg', strengthType: 'label', strengthAmount: 25, strengthUnit: 'mg', strengthVolume: 1 }).answerText, '3 ml');
});

test('Percentage: 2% = 20 mg/ml, so 100 mg = 5 ml (source: 1% = 10 mg/ml)', () => {
  const r = convertMgMl({ direction: 'toMl', amount: 100, amountUnit: 'mg', strengthType: 'percent', percent: 2 });
  assert.strictEqual(r.answerText, '5 ml');
  assert.ok(r.steps.some(s => s.text.includes('20 mg per ml')));
  assert.ok(r.steps.some(s => s.text.includes('2% means 2 g in 100 ml')));
});

test('Units differ: 0.5 g at 50 mg/ml = 10 ml; label in mcg: 600 mcg at 250 mcg/ml = 2.4 ml', () => {
  const a = convertMgMl({ direction: 'toMl', amount: 0.5, amountUnit: 'g', strengthType: 'label', strengthAmount: 250, strengthUnit: 'mg', strengthVolume: 5 });
  assert.strictEqual(a.answerText, '10 ml');
  assert.ok(a.steps.some(s => s.title === 'Change the dose to mg'));
  const b = convertMgMl({ direction: 'toMl', amount: 0.6, amountUnit: 'mg', strengthType: 'label', strengthAmount: 250, strengthUnit: 'mcg', strengthVolume: 1 });
  assert.strictEqual(b.answerText, '2.4 ml');
  assert.ok(b.steps.some(s => s.title === 'Change the strength to mg'));
});

test('ml to mg: 4 ml of 25 mg/ml = 100 mg; 10 ml of 1% = 100 mg', () => {
  assert.strictEqual(convertMgMl({ direction: 'toMg', volume: 4, strengthType: 'label', strengthAmount: 25, strengthUnit: 'mg', strengthVolume: 1 }).answerText, '100 mg');
  assert.strictEqual(convertMgMl({ direction: 'toMg', volume: 10, strengthType: 'percent', percent: 1 }).answerText, '100 mg');
});

test('mg/ml steps start with the reminder that you need the strength', () => {
  const r = convertMgMl({ direction: 'toMl', amount: 100, amountUnit: 'mg', strengthType: 'percent', percent: 2 });
  assert.strictEqual(r.steps[0].title, 'Remember');
  r.steps.forEach(s => assert.ok(s.why && s.why.length > 5, s.title));
  assert.ok(r.steps.some(s => s.title === 'Check it makes sense'));
});

test('mg/ml bad input rejected', () => {
  [
    { direction: 'toMl', amount: 0, amountUnit: 'mg', strengthType: 'percent', percent: 2 },
    { direction: 'toMl', amount: 5, amountUnit: 'ml', strengthType: 'percent', percent: 2 },
    { direction: 'toMl', amount: 5, amountUnit: 'mg', strengthType: 'percent', percent: 0 },
    { direction: 'toMl', amount: 5, amountUnit: 'mg', strengthType: 'percent', percent: 101 },
    { direction: 'toMl', amount: 5, amountUnit: 'mg', strengthType: 'label', strengthAmount: 250, strengthUnit: 'mg' },
    { direction: 'toMg', volume: -1, strengthType: 'percent', percent: 2 },
    {}
  ].forEach(i => assert.strictEqual(convertMgMl(i).ok, false, JSON.stringify(i)));
});

test('Units: g to mg, mcg to mg, kg to g, L to ml, hours to minutes', () => {
  assert.strictEqual(convertUnit(1.5, 'g', 'mg').answerText, '1500 mg');
  assert.strictEqual(convertUnit(500, 'mcg', 'mg').answerText, '0.5 mg');
  assert.strictEqual(convertUnit(2.5, 'kg', 'g').answerText, '2500 g');
  assert.strictEqual(convertUnit(2.5, 'L', 'ml').answerText, '2500 ml');
  assert.strictEqual(convertUnit(250, 'ml', 'L').answerText, '0.25 L');
  assert.strictEqual(convertUnit(2.5, 'hours', 'minutes').answerText, '150 minutes');
  assert.strictEqual(convertUnit(90, 'minutes', 'hours').answerText, '1.5 hours');
});

test('Units: pounds use 2.2 (source: 66 lb = 30 kg), also through kg for other units', () => {
  assert.strictEqual(convertUnit(66, 'lb', 'kg').answerText, '30 kg');
  assert.strictEqual(convertUnit(60, 'kg', 'lb').answerText, '132 lb');
  const r = convertUnit(22, 'lb', 'g');
  assert.strictEqual(r.answerText, '10000 g');
  assert.ok(r.steps.some(s => s.title.startsWith('Step 1')));
});

test('Units: mg to ml is refused and explains why', () => {
  const r = convertUnit(500, 'mg', 'ml');
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors[0].includes('strength'));
  assert.ok(convertUnit(5, 'ml', 'mg').errors[0].includes('strength'));
  assert.strictEqual(convertUnit(5, 'hours', 'kg').ok, false);
});

test('Units: every step has a why; same unit changes nothing', () => {
  convertUnit(1.5, 'g', 'mg').steps.forEach(s => assert.ok(s.why && s.why.length > 5, s.title));
  assert.strictEqual(convertUnit(5, 'mg', 'mg').answerText, '5 mg');
});

test('Units: bad input rejected', () => {
  assert.strictEqual(convertUnit(-1, 'g', 'mg').ok, false);
  assert.strictEqual(convertUnit(NaN, 'g', 'mg').ok, false);
  assert.strictEqual(convertUnit(1, 'stone', 'mg').ok, false);
  assert.strictEqual(convertUnit(1, '', 'mg').ok, false);
});

test('Time: 6.75 hours = 6 hours 45 minutes; 6.6667 = 6 hours 40 minutes (source); 0.5 = 30 minutes', () => {
  assert.strictEqual(convertTime({ mode: 'toHM', decimalHours: 6.75 }).answerText, '6 hours 45 minutes');
  assert.strictEqual(convertTime({ mode: 'toHM', decimalHours: 6.6667 }).answerText, '6 hours 40 minutes');
  assert.strictEqual(convertTime({ mode: 'toHM', decimalHours: 0.5 }).answerText, '30 minutes');
  assert.strictEqual(convertTime({ mode: 'toHM', decimalHours: 2 }).answerText, '2 hours');
  assert.strictEqual(convertTime({ mode: 'toHM', decimalHours: 9.3 }).answerText, '9 hours 18 minutes');
});

test('Time: 2 h 20 min = 2.33 hours (rounded); 45 minutes = 0.75 hours', () => {
  const r = convertTime({ mode: 'toDecimal', hours: 2, minutes: 20 });
  assert.strictEqual(r.answerText, '2.33 hours');
  assert.ok(r.warnings.some(w => w.includes('rounded')));
  assert.strictEqual(convertTime({ mode: 'toDecimal', hours: 0, minutes: 45 }).answerText, '0.75 hours');
});

test('Time: bad input rejected, steps have a why', () => {
  assert.strictEqual(convertTime({ mode: 'toHM', decimalHours: 0 }).ok, false);
  assert.strictEqual(convertTime({ mode: 'toDecimal', hours: 0, minutes: 0 }).ok, false);
  assert.strictEqual(convertTime({ mode: 'toDecimal', hours: -1, minutes: 5 }).ok, false);
  convertTime({ mode: 'toHM', decimalHours: 6.75 }).steps.forEach(s => assert.ok(s.why && s.why.length > 5, s.title));
});

console.log('\n' + passed + ' passed');
