// Run with:  node tests/studyguide.test.js
// Safe dose check, extra IV jobs, drug drips and units, checked against the
// Garden City University College dosage calculation study guide (worked examples and exercises).
const assert = require('assert');
const safe = require('../js/safedose.js');
const iv = require('../js/iv.js');
const drip = require('../js/drip.js');
const convert = require('../js/convert.js');
const halflife = require('../js/halflife.js');
const kinds = require('../js/qkinds.js');
let passed = 0;
function test(name, fn) { try { fn(); passed++; } catch (e) { console.log('FAIL  ' + name + '\n  ' + e.message); process.exitCode = 1; } }

/* ---------- safe dose ---------- */
test('Guide example 1: cefuroxime 2 g every 8 hours, 75–150 mg/kg/day, 30 kg: range 750–1500 mg per dose, not safe', () => {
  const r = safe.checkSafeDose({ weight: 30, weightUnit: 'kg', low: 75, high: 150, unit: 'mg', per: 'day', everyHours: 8, ordered: 2, orderedUnit: 'g' });
  assert.strictEqual(r.low, 750); assert.strictEqual(r.high, 1500);
  assert.strictEqual(r.status, 'above');
  assert.strictEqual(r.answerText, '750 – 1,500 mg');
  assert.ok(r.steps.some(s => s.text.includes('2,250') && s.text.includes('4,500')));
});
test('Guide example 2: ibuprofen 300 mg every 4 hours, 6 kg, 75–150 mg/kg/day: not within range', () => {
  const r = safe.checkSafeDose({ weight: 6, weightUnit: 'kg', low: 75, high: 150, unit: 'mg', per: 'day', everyHours: 4, ordered: 300, orderedUnit: 'mg' });
  assert.strictEqual(r.status, 'above');
  assert.ok(r.steps.some(s => s.text.includes('1,800 mg per day')));
});
test('Exercise 46: fluconazole 19.5 kg, 6–12 mg/kg/day once a day, 120 mg is within 117–234', () => {
  const r = safe.checkSafeDose({ weight: 19.5, weightUnit: 'kg', low: 6, high: 12, unit: 'mg', per: 'day', dosesPerDay: 1, ordered: 120, orderedUnit: 'mg', maxPerDay: 600 });
  assert.strictEqual(r.low, 117); assert.strictEqual(r.high, 234); assert.strictEqual(r.status, 'within');
});
test('Below the range is not safe; a daily maximum is respected; pounds become kg (rounded to a tenth)', () => {
  assert.strictEqual(safe.checkSafeDose({ weight: 20, low: 10, high: 20, unit: 'mg', per: 'dose', everyHours: 6, ordered: 100 }).status, 'below');
  const m = safe.checkSafeDose({ weight: 50, low: 10, high: 20, unit: 'mg', per: 'day', dosesPerDay: 1, ordered: 900, maxPerDay: 600 });
  assert.strictEqual(m.status, 'above');
  const lb = safe.checkSafeDose({ weight: 150, weightUnit: 'lb', low: 1, unit: 'mg', per: 'dose', everyHours: 24, ordered: 68.2 });
  assert.ok(lb.steps[0].text.includes('68.2 kg')); assert.strictEqual(lb.status, 'within');
});
test('Safe check needs the range from the user and mixes no units with mg', () => {
  assert.strictEqual(safe.checkSafeDose({ weight: 10, ordered: 5, everyHours: 8 }).ok, false);
  assert.strictEqual(safe.checkSafeDose({ weight: 10, low: 5, unit: 'units', everyHours: 8, ordered: 5, orderedUnit: 'mg' }).ok, false);
});

/* ---------- more IV ---------- */
test('Guide: drip rate from flow rate, 125 ml/h with 15 drops/ml = 31; microdrip 100 ml/h = 100', () => {
  assert.strictEqual(iv.calculateIV({ mode: 'dropsFromRate', rate: 125, dropFactor: 15 }).answer, 31);
  assert.strictEqual(iv.calculateIV({ mode: 'dropsFromRate', rate: 100, dropFactor: 60 }).answer, 100);
  assert.strictEqual(iv.calculateIV({ mode: 'dropsFromRate', rate: 20, dropFactor: 60 }).answer, 20);   // exercise 9
});
test('Guide: 20 drops/min with a 15 drops/ml set for 2 hours = 160 ml; exercise 15: 1080 ml', () => {
  assert.strictEqual(iv.calculateIV({ mode: 'volumeFromDrops', dropsPerMin: 20, dropFactor: 15, hours: 2 }).answer, 160);
  assert.strictEqual(iv.calculateIV({ mode: 'volumeFromDrops', dropsPerMin: 60, dropFactor: 20, hours: 6 }).answer, 1080);
});
test('Volume from ml per hour (exercise 29: 3 L in 18 h, after 10 h = 1666.67 ml) and time from drops (exercise 53)', () => {
  assert.strictEqual(iv.calculateIV({ mode: 'volumeFromRate', rate: 3000 / 18, hours: 10 }).answer, 1666.67);
  const t = iv.calculateIV({ mode: 'timeFromDrops', volume: 1000, dropFactor: 20, dropsPerMin: 15 });
  assert.strictEqual(t.answer, 22.22); assert.strictEqual(t.extra, '22 hours 13 minutes');
});
test('Guide drip-rate examples: 125 ml in 60 min at 10 = 21; 1000 ml in 8 h at 15 = 31; blood 450 ml in 3 h at 10 = 25', () => {
  assert.strictEqual(iv.calculateIV({ mode: 'drops', volume: 125, hours: 1, dropFactor: 10 }).answer, 21);
  assert.strictEqual(iv.calculateIV({ mode: 'drops', volume: 1000, hours: 8, dropFactor: 15 }).answer, 31);
  assert.strictEqual(iv.calculateIV({ mode: 'drops', volume: 450, hours: 3, dropFactor: 10 }).answer, 25);
});
test('Extra IV jobs explain missing boxes', () => {
  assert.strictEqual(iv.calculateIV({ mode: 'dropsFromRate', rate: 100 }).ok, false);
  assert.strictEqual(iv.calculateIV({ mode: 'volumeFromDrops', dropsPerMin: 20, dropFactor: 15 }).ok, false);
});

/* ---------- drug drips ---------- */
test('Exercise 10: heparin 200 units/h, 20,000 units in 500 ml = 5 ml/h', () => {
  assert.strictEqual(drip.calculateDrip({ find: 'rate', drugAmount: 20000, drugUnit: 'units', fluidVolume: 500, doseRate: 200, doseUnit: 'units', per: 'hour' }).answer, 5);
});
test('Exercise 33: fentanyl 1 mg/100 ml at 200 mcg/h = 20 ml/h (mg changed to mcg)', () => {
  const r = drip.calculateDrip({ find: 'rate', drugAmount: 1, drugUnit: 'mg', fluidVolume: 100, doseRate: 200, doseUnit: 'mcg', per: 'hour' });
  assert.strictEqual(r.answer, 20); assert.ok(r.steps.some(s => s.title.startsWith('Change the drug amount')));
});
test('Exercise 36: dopamine 15 mcg/kg/min, 85 kg, 320 mg/100 ml = 23.9 ml/h', () => {
  assert.strictEqual(drip.calculateDrip({ find: 'rate', drugAmount: 320, drugUnit: 'mg', fluidVolume: 100, doseRate: 15, doseUnit: 'mcg', per: 'minute', perKg: true, weight: 85 }).answer, 23.9);
});
test('Guide example: dobutamine 10 mcg/kg/min, 200 lb, gives 54.5 mg per hour', () => {
  const r = drip.calculateDrip({ find: 'rate', drugAmount: 250, drugUnit: 'mg', fluidVolume: 500, doseRate: 10, doseUnit: 'mcg', per: 'minute', perKg: true, weight: 200, weightUnit: 'lb' });
  assert.ok(r.extra.includes('54.55 mg')); assert.strictEqual(r.answer, 109.1);
});
test('Exercise 16 and 41: dose being given from the pump rate, with per kg', () => {
  assert.strictEqual(drip.calculateDrip({ find: 'dose', drugAmount: 50, drugUnit: 'mg', fluidVolume: 250, rate: 8, outUnit: 'mg' }).answer, 1.6);
  const a = drip.calculateDrip({ find: 'dose', drugAmount: 100, drugUnit: 'mg', fluidVolume: 100, rate: 20, outUnit: 'mg', weight: 150, weightUnit: 'lb' });
  assert.strictEqual(a.answer, 20); assert.ok(a.extra.startsWith('0.293 mg per kg per hour'));
});
test('Drips refuse to mix units with mg', () => {
  assert.strictEqual(drip.calculateDrip({ find: 'rate', drugAmount: 25000, drugUnit: 'units', fluidVolume: 500, doseRate: 1, doseUnit: 'mg', per: 'hour' }).ok, false);
  assert.strictEqual(drip.calculateDrip({ find: 'rate', drugAmount: 250, drugUnit: 'mg', fluidVolume: 500, doseRate: 5, doseUnit: 'mcg', per: 'minute', perKg: true }).ok, false);
});

/* ---------- units ---------- */
test('Conversion table: 60 ml = 4 tablespoons; 200 mg = 200000 mcg; 850 g = 0.85 kg', () => {
  assert.strictEqual(convert.convertUnit(60, 'ml', 'tbsp').answerText, '4 tablespoons');
  assert.strictEqual(convert.convertUnit(200, 'mg', 'mcg').answer, 200000);
  assert.strictEqual(convert.convertUnit(850, 'g', 'kg').answer, 0.85);
});
test('Grains: 1 grain = 60 mg and 15 grains = 1 g, with a note that they differ', () => {
  const a = convert.convertUnit(2, 'gr', 'mg');
  assert.strictEqual(a.answer, 120);
  assert.ok(a.warnings[0].includes('15 grains = 1 g'));
  assert.strictEqual(convert.convertUnit(1, 'g', 'gr').answer, 15);
  assert.strictEqual(convert.convertUnit(30, 'gr', 'g').answer, 2);
});
test('Household and small volumes: 1 oz = 30 ml, 1 tsp = 5 ml, 1 cc = 1 ml, 47,500 µL = 47.5 ml', () => {
  assert.strictEqual(convert.convertUnit(1, 'oz', 'ml').answer, 30);
  assert.strictEqual(convert.convertUnit(3, 'tsp', 'tbsp').answerText, '1 tablespoon');
  assert.strictEqual(convert.convertUnit(1, 'cc', 'ml').answer, 1);
  assert.strictEqual(convert.convertUnit(47500, 'µl', 'ml').answer, 47.5);
  assert.ok(convert.convertUnit(2, 'tsp', 'ml').warnings.some(w => w.includes('oral syringe')));
});

/* ---------- half-life, temperature, multi-step ---------- */
test('Exercise 24: 500 mg, half-life 5 hours, after 4 half-lives = 31.25 mg (halved 4 times)', () => {
  const r = halflife.calculateHalfLife({ amount: 500, unit: 'mg', halfLife: 5, time: 20 });
  assert.strictEqual(r.answer, 31.25); assert.strictEqual(r.halfLives, 4);
  assert.ok(r.steps.some(s => s.text === '500 → 250 → 125 → 62.5 → 31.25 mg'));
});
test('Half-life with mixed units and a part half-life', () => {
  assert.strictEqual(halflife.calculateHalfLife({ amount: 80, unit: 'mg', halfLife: 30, halfLifeUnit: 'minutes', time: 2, timeUnit: 'hours' }).answer, 5);
  assert.strictEqual(halflife.calculateHalfLife({ amount: 500, unit: 'mg', halfLife: 6, time: 15 }).answer, 88.39);
  assert.strictEqual(halflife.calculateHalfLife({ amount: 0, halfLife: 5, time: 1 }).ok, false);
});
test('Temperature: 37 °C = 98.6 °F; 101.3 °F = 38.5 °C; °C cannot become mg', () => {
  assert.strictEqual(convert.convertUnit(37, 'c', 'f').answer, 98.6);
  assert.strictEqual(convert.convertUnit(101.3, '°F', '°C').answer, 38.5);
  assert.strictEqual(convert.convertUnit(-4, 'f', 'c').answer, -20);
  assert.strictEqual(convert.convertUnit(5, 'c', 'mg').ok, false);
});
test('Multi-step question: each part has its own answer, and the last part is the final answer', () => {
  const q = { id: 't', drug: 'Amoxicillin', kind: 'multi', text: 'Child 22 kg.', parts: [
    { ask: 'Highest safe single dose?', kind: 'safe', unit: 'mg', end: 'high', input: { weight: 22, low: 50, high: 100, unit: 'mg', per: 'day', everyHours: 6, ordered: 400 } },
    { ask: 'ml per dose?', kind: 'dose', unit: 'ml', form: 'liquid', ordered: 400, orderedUnit: 'mg', stock: 250, stockUnit: 'mg', volume: 5 },
    { ask: 'mg in 48 hours?', kind: 'arith', unit: 'mg', input: { expr: '400 * 4 * 2' } } ] };
  const ps = kinds.parts(q);
  assert.deepStrictEqual(ps.map(p => p.expected), [550, 8, 3200]);
  assert.strictEqual(kinds.solvedNumber(q), 3200);
  assert.ok(kinds.text(q).includes('(b) ml per dose?'));
  assert.strictEqual(kinds.solve(q).steps.length, 3);
});
test('arith parts refuse anything that is not a plain sum', () => {
  assert.strictEqual(kinds.solve({ kind: 'arith', input: { expr: 'alert(1)' } }).ok, false);
});

console.log(passed + ' passed');
