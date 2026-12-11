// Run with:  node tests/reconstitute.test.js
// Reconstitution (V1.5 Day 1). Worked examples use fictional training vials, not real products.
const assert = require('assert');
const r = require('../js/reconstitute.js');
let passed = 0;
function test(name, fn) { fn(); passed++; }
const calc = r.calculateReconstitution;
const titles = res => res.steps.map(s => s.title);
const stepText = (res, title) => (res.steps.find(s => s.title === title) || {}).text || '';

test('Worked example 1: 1 g vial, 10 ml diluent, order 500 mg gives 100 mg per ml and 5 ml', () => {
  const res = calc({ vialAmount: 1, vialUnit: 'g', diluentVolume: 10, desiredDose: 500, desiredUnit: 'mg' });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.find, 'volume');
  assert.strictEqual(res.strength, 100);
  assert.strictEqual(res.strengthText, '100 mg per ml');
  assert.strictEqual(res.answer, 5);
  assert.strictEqual(res.answerText, '5 ml');
  assert.strictEqual(stepText(res, 'Make the units match'), '1 g = 1,000 mg');
});

test('Worked example 2: the label final volume is used when the powder adds volume (500 mg, add 4.8 ml, final 5 ml, order 250 mg gives 2.5 ml)', () => {
  const res = calc({ vialAmount: 500, vialUnit: 'mg', diluentVolume: 4.8, finalVolume: 5, desiredDose: 250, desiredUnit: 'mg' });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.usedLabelVolume, true);
  assert.strictEqual(res.finalVolume, 5);
  assert.strictEqual(res.strength, 100);
  assert.strictEqual(res.answer, 2.5);
  assert.ok(stepText(res, 'Find the final volume').includes('5 ml, not the 4.8 ml of diluent'));
  assert.ok(!res.warnings.some(w => w.includes('add to the volume')));
});

test('Using the diluent alone, 500 mg in 4.8 ml gives a different (wrong) answer, so the label volume matters', () => {
  const res = calc({ vialAmount: 500, vialUnit: 'mg', diluentVolume: 4.8, desiredDose: 250, desiredUnit: 'mg' });
  assert.strictEqual(res.answer, 2.4);
  assert.ok(res.warnings.some(w => w.includes('If the label gives a final volume')));
});

test('Worked example 3: units, 1,000,000 units in 4 ml, order 600,000 units gives 250,000 units per ml and 2.4 ml', () => {
  const res = calc({ vialAmount: 1000000, vialUnit: 'units', finalVolume: 4, desiredDose: 600000, desiredUnit: 'units' });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.strengthText, '250,000 units per ml');
  assert.strictEqual(res.answer, 2.4);
  assert.ok(!titles(res).includes('Make the units match'));
});

test('Worked example 4: 2 g in 8 ml, order 750 mg gives 250 mg per ml and 3 ml', () => {
  const res = calc({ vialAmount: 2, vialUnit: 'g', diluentVolume: 8, desiredDose: 750, desiredUnit: 'mg' });
  assert.strictEqual(res.strength, 250);
  assert.strictEqual(res.answer, 3);
});

test('Worked example 5: mcg, 1 mg in 2 ml, order 250 mcg gives 500 mcg per ml and 0.5 ml', () => {
  const res = calc({ vialAmount: 1, vialUnit: 'mg', diluentVolume: 2, desiredDose: 250, desiredUnit: 'mcg' });
  assert.strictEqual(res.workUnit, 'mcg');
  assert.strictEqual(res.strengthText, '500 mcg per ml');
  assert.strictEqual(res.answer, 0.5);
});

test('Worked example 6: order in g, 500 mg vial in 5 ml, order 0.25 g gives 2.5 ml', () => {
  const res = calc({ vialAmount: 500, vialUnit: 'mg', diluentVolume: 5, desiredDose: 0.25, desiredUnit: 'g' });
  assert.strictEqual(res.answer, 2.5);
});

test('Strength only: 250 mg in 5 ml gives 50 mg per ml, with a backwards check', () => {
  const res = calc({ vialAmount: 250, vialUnit: 'mg', finalVolume: 5 });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.find, 'strength');
  assert.strictEqual(res.answer, 50);
  assert.strictEqual(res.answerText, '50 mg per ml');
  assert.strictEqual(stepText(res, 'Check it makes sense'), '50 mg per ml × 5 ml = 250 mg');
});

test('Rounding: 750 mg in 7 ml, order 100 mg gives 0.93 ml and says it is rounded', () => {
  const res = calc({ vialAmount: 750, vialUnit: 'mg', diluentVolume: 7, desiredDose: 100, desiredUnit: 'mg' });
  assert.strictEqual(res.answer, 0.93);
  assert.strictEqual(res.strengthText, '107.1429 mg per ml');
  assert.ok(res.warnings.includes('The answer is rounded to 2 decimal places.'));
});

test('Every answer has the formulas in full words, a "why" for every step, ratio and proportion and a backwards check', () => {
  const res = calc({ vialAmount: 1, vialUnit: 'g', diluentVolume: 10, desiredDose: 500, desiredUnit: 'mg' });
  assert.deepStrictEqual(titles(res), ['Read the label', 'Make the units match', 'Find the final volume',
    'Formula: strength after mixing', 'Put in the numbers', 'Formula: volume to draw up', 'Put in the numbers',
    'Another way: ratio and proportion', 'Answer', 'Check it makes sense']);
  assert.strictEqual(stepText(res, 'Formula: strength after mixing'), 'Strength after mixing = Amount of drug in the vial ÷ Final volume');
  assert.strictEqual(stepText(res, 'Formula: volume to draw up'), 'Volume to draw up = Desired dose ÷ Strength after mixing');
  assert.strictEqual(stepText(res, 'Another way: ratio and proportion'), '1,000 mg is in 10 ml. 500 mg is in x ml. x = 500 × 10 ÷ 1,000 = 5 ml');
  assert.ok(stepText(res, 'Check it makes sense').startsWith('5 ml × 100 mg per ml = 500 mg.'));
  res.steps.forEach(s => assert.ok(s.why && s.why.length > 10, 'step "' + s.title + '" needs a why'));
});

test('Formulas never use letter abbreviations', () => {
  const res = calc({ vialAmount: 1, vialUnit: 'g', diluentVolume: 10, desiredDose: 500, desiredUnit: 'mg' });
  res.steps.filter(s => s.title.startsWith('Formula')).forEach(s => assert.ok(!/\b[A-Z]\s*[÷×=]/.test(s.text), s.text));
});

test('The whole vial: order equal to the vial gives the full final volume', () => {
  const res = calc({ vialAmount: 1, vialUnit: 'g', finalVolume: 4, desiredDose: 1000, desiredUnit: 'mg' });
  assert.strictEqual(res.answer, 4);
  assert.ok(stepText(res, 'Check it makes sense').includes('whole vial'));
  assert.strictEqual(res.warnings.length, 0);
});

test('More than one vial: a warning, but the arithmetic still shows', () => {
  const res = calc({ vialAmount: 500, vialUnit: 'mg', finalVolume: 5, desiredDose: 750, desiredUnit: 'mg' });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.answer, 7.5);
  assert.ok(res.warnings.some(w => w.includes('more than one vial holds')));
});

test('Missing information: no vial amount, no volume, no units', () => {
  const res = calc({});
  assert.strictEqual(res.ok, false);
  assert.ok(res.errors.some(e => e.includes('amount of drug in the vial')));
  assert.ok(res.errors.some(e => e.includes('unit of the drug')));
  assert.ok(res.errors.some(e => e.includes('volume of diluent')));
  assert.strictEqual(calc(null).ok, false);
});

test('A final volume less than the diluent is refused', () => {
  const res = calc({ vialAmount: 500, vialUnit: 'mg', diluentVolume: 5, finalVolume: 4 });
  assert.strictEqual(res.ok, false);
  assert.ok(res.errors[0].includes('cannot be less than the diluent'));
});

test('Units and mg cannot be mixed; a desired dose needs its unit; numbers must be above 0', () => {
  assert.ok(calc({ vialAmount: 1000000, vialUnit: 'units', finalVolume: 4, desiredDose: 500, desiredUnit: 'mg' }).errors[0].includes('Units cannot be changed'));
  assert.ok(calc({ vialAmount: 500, vialUnit: 'mg', finalVolume: 5, desiredDose: 250 }).errors[0].includes('unit of the desired dose'));
  assert.strictEqual(calc({ vialAmount: -1, vialUnit: 'mg', finalVolume: 5 }).ok, false);
  assert.strictEqual(calc({ vialAmount: 500, vialUnit: 'mg', diluentVolume: 0 }).ok, false);
  assert.strictEqual(calc({ vialAmount: 500, vialUnit: 'mg', finalVolume: 5, desiredDose: 0, desiredUnit: 'mg' }).ok, false);
  assert.strictEqual(calc({ vialAmount: 500, vialUnit: 'ml', finalVolume: 5 }).ok, false);
});

test('Unit names the student may type are understood', () => {
  assert.strictEqual(r.normUnit('Grams'), 'g');
  assert.strictEqual(r.normUnit('µg'), 'mcg');
  assert.strictEqual(r.normUnit('IU'), 'units');
  assert.strictEqual(r.normUnit(''), null);
});

test('Backwards check: volume times strength returns the desired dose for many fresh numbers', () => {
  for (const amt of [250, 500, 1000, 2000]) for (const vol of [2, 4, 5, 10, 20]) for (const dose of [50, 125, 250, 400]) {
    const res = calc({ vialAmount: amt, vialUnit: 'mg', finalVolume: vol, desiredDose: dose, desiredUnit: 'mg' });
    assert.ok(Math.abs(res.answer * res.strength - dose) <= res.strength * 0.005 + 1e-9, amt + '/' + vol + '/' + dose);
  }
});

console.log(passed + ' passed');
