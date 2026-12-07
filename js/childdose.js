/* NurseDose GH - child dose rules taught in Ghana nursing schools
   (Garden City University College dosage calculation study guide, and nursing school textbooks).
     Young's rule (1 to 12 years): Child dose = Age in years ÷ (Age in years + 12) × Average adult dose
     Fried's rule (under 1 year):  Infant's dose = Age in months ÷ 150 × Average adult dose
     Clark's rule (by weight):     Child dose = Weight in pounds ÷ 150 × Average adult dose
                                   or          Weight in kg ÷ 68 × Average adult dose
     Body surface area (BSA):      BSA (m²) = √(Weight in kg × Height in cm ÷ 3600)
                                   or         √(Weight in pounds × Height in inches ÷ 3131)
                                   Child dose = BSA ÷ 1.73 × Average adult dose
                                   Dose = Dose per m² × BSA
   Young's, Fried's and Clark's rules are for class and exams. On the ward, children's doses
   usually come from the dose per kg (or per m²) in the drug reference. Works in the browser and
   in Node. For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.childdose = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  var LB_PER_KG = 2.2;
  var UNITS = ['mg', 'mcg', 'g', 'ml', 'units'];
  var WARD_NOTE = 'Young’s, Fried’s and Clark’s rules are taught for class and exams. On the ward, follow the dose per kg in Ghana’s Standard Treatment Guidelines or your drug reference, and your hospital protocol.';

  function fmt(n) { return String(Number(n.toFixed(2))); }
  function fmt4(n) { return String(Number(n.toFixed(4))); }
  function positive(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function step(title, text, why) { return { title: title, text: text, why: why }; }
  function unitOf(u) { var s = String(u || 'mg').trim().toLowerCase(); return UNITS.indexOf(s) === -1 ? null : s; }
  function roundNote(raw, answer, warnings) {
    if (Math.abs(raw - answer) > 1e-9) warnings.push('The answer is rounded to 2 decimal places. Your tutor may ask for the nearest tenth: ' + String(Number(raw.toFixed(1))) + '.');
  }
  function done(label, answer, unit, steps, warnings, extra) {
    var out = { ok: true, label: label, answer: answer, unit: unit, answerText: fmt(answer) + ' ' + unit, steps: steps, warnings: warnings, errors: [] };
    if (extra) Object.keys(extra).forEach(function (k) { out[k] = extra[k]; });
    return out;
  }

  /* ---------- Young's rule: input = { age (years), adultDose, unit } ---------- */
  function young(input) {
    var i = input || {};
    var errors = [];
    var unit = unitOf(i.unit);
    if (!positive(i.age)) errors.push('Enter the child’s age in years as a number above 0.');
    if (!positive(i.adultDose)) errors.push('Enter the average adult dose as a number above 0.');
    if (!unit) errors.push('Choose a unit for the adult dose.');
    if (errors.length) return { ok: false, errors: errors };

    var age = i.age, adult = i.adultDose;
    var raw = age / (age + 12) * adult;
    var answer = Number(raw.toFixed(2));
    var warnings = [];
    if (age < 1) warnings.push('Young’s rule is meant for children aged 1 to 12 years. For a baby under 1 year, use Fried’s rule.');
    else if (age > 12) warnings.push('Young’s rule is meant for children aged 1 to 12 years. Check this age with your tutor.');
    roundNote(raw, answer, warnings);
    warnings.push(WARD_NOTE);

    var steps = [
      step('Read the question', 'Age: ' + fmt(age) + ' years. Average adult dose: ' + fmt(adult) + ' ' + unit + '.',
        'Young’s rule uses the child’s age to work out a share of the adult dose. It is for children aged 1 to 12.'),
      step('Formula', 'Child dose = Age in years ÷ (Age in years + 12) × Average adult dose',
        'Add 12 to the age for the bottom line. The fraction is the share of the adult dose the child gets.'),
      step('Put in the numbers', fmt(age) + ' ÷ (' + fmt(age) + ' + 12) × ' + fmt(adult) + ' = ' + fmt(age) + ' ÷ ' + fmt(age + 12) + ' × ' + fmt(adult),
        'Work out the bottom line first: ' + fmt(age) + ' + 12 = ' + fmt(age + 12) + '.'),
      step('Work it out', fmt(age) + ' ÷ ' + fmt(age + 12) + ' = ' + fmt4(age / (age + 12)) + ', then × ' + fmt(adult) + ' = ' + fmt(raw),
        'You can also multiply first and divide last; the answer is the same.'),
      step('Answer', fmt(answer) + ' ' + unit, 'This is the child dose by Young’s rule.'),
      step('Check it makes sense', 'A child gets less than the adult dose. ' + fmt(answer) + ' ' + unit + ' is less than ' + fmt(adult) + ' ' + unit + ', so this fits.',
        'Young’s rule always gives less than the adult dose. If your answer is bigger, the fraction is upside down.')
    ];
    return done('Child dose', answer, unit, steps, warnings);
  }

  /* ---------- Fried's rule: input = { ageMonths, adultDose, unit } ---------- */
  function fried(input) {
    var i = input || {};
    var errors = [];
    var unit = unitOf(i.unit);
    if (!positive(i.ageMonths)) errors.push('Enter the baby’s age in months as a number above 0.');
    if (!positive(i.adultDose)) errors.push('Enter the average adult dose as a number above 0.');
    if (!unit) errors.push('Choose a unit for the adult dose.');
    if (errors.length) return { ok: false, errors: errors };

    var m = i.ageMonths, adult = i.adultDose;
    var raw = m / 150 * adult;
    var answer = Number(raw.toFixed(2));
    var warnings = [];
    if (m >= 12) warnings.push('Fried’s rule is for babies under 1 year (under 12 months). For 1 to 12 years, use Young’s rule.');
    roundNote(raw, answer, warnings);
    warnings.push(WARD_NOTE);
    var steps = [
      step('Read the question', 'Age: ' + fmt(m) + ' months. Average adult dose: ' + fmt(adult) + ' ' + unit + '.',
        'Fried’s rule is for babies under 1 year. It uses the age in months, not years.'),
      step('Formula', 'Infant’s dose = Age in months ÷ 150 × Average adult dose',
        '150 months (12 and a half years) stands for the age when a child takes the adult dose.'),
      step('Put in the numbers', fmt(m) + ' ÷ 150 × ' + fmt(adult), 'Age in months goes on top, 150 goes underneath.'),
      step('Work it out', fmt(m) + ' × ' + fmt(adult) + ' = ' + fmt(m * adult) + ', then ÷ 150 = ' + fmt(raw),
        'Multiply first, then divide by 150. Dividing first gives the same answer.'),
      step('Answer', fmt(answer) + ' ' + unit, 'This is the infant’s dose by Fried’s rule.'),
      step('Check it makes sense', 'A baby gets a small share of the adult dose. ' + fmt(answer) + ' ' + unit + ' is much less than ' + fmt(adult) + ' ' + unit + '.',
        'If you used the age in years by mistake, the answer will be far too small.')
    ];
    return done('Infant’s dose', answer, unit, steps, warnings);
  }

  /* ---------- Clark's rule: input = { weight, weightUnit: 'lb' | 'kg', adultDose, unit } ---------- */
  function clark(input) {
    var i = input || {};
    var errors = [];
    var unit = unitOf(i.unit);
    var wu = String(i.weightUnit || 'lb').toLowerCase();
    if (wu === 'lbs' || wu === 'pounds' || wu === 'pound') wu = 'lb';
    if (!positive(i.weight)) errors.push('Enter the child’s weight as a number above 0.');
    if (wu !== 'lb' && wu !== 'kg') errors.push('Choose pounds or kg for the weight.');
    if (!positive(i.adultDose)) errors.push('Enter the average adult dose as a number above 0.');
    if (!unit) errors.push('Choose a unit for the adult dose.');
    if (errors.length) return { ok: false, errors: errors };

    var adult = i.adultDose;
    var kgVersion = wu === 'kg';
    var lb = kgVersion ? i.weight * LB_PER_KG : i.weight;
    var raw = kgVersion ? i.weight / 68 * adult : lb / 150 * adult;
    var answer = Number(raw.toFixed(2));
    var warnings = [];
    if ((kgVersion && i.weight >= 68) || (!kgVersion && lb >= 150)) warnings.push('This is an adult weight. Clark’s rule is for children.');
    roundNote(raw, answer, warnings);
    warnings.push(WARD_NOTE);

    var steps = [
      step('Read the question', 'Weight: ' + fmt(i.weight) + ' ' + (kgVersion ? 'kg' : 'pounds') + '. Average adult dose: ' + fmt(adult) + ' ' + unit + '.',
        'Clark’s rule compares the child’s weight with an average adult: 150 pounds, or 68 kg.')
    ];
    if (kgVersion) {
      steps.push(step('Formula (kg version)', 'Child dose = Weight in kg ÷ 68 × Average adult dose',
        '68 kg is the same average adult as 150 pounds (150 ÷ 2.2 = 68). With the weight in kg, divide by 68.'));
      steps.push(step('Put in the numbers', fmt(i.weight) + ' ÷ 68 × ' + fmt(adult),
        'Weight in kg goes on top, 68 goes underneath, then multiply by the average adult dose.'));
      steps.push(step('Work it out', fmt(i.weight) + ' × ' + fmt(adult) + ' = ' + fmt(i.weight * adult) + ', then ÷ 68 = ' + fmt(raw),
        'You can also divide first; the answer is the same.'));
      steps.push(step('Another way: pounds', fmt(i.weight) + ' kg × 2.2 = ' + fmt(lb) + ' pounds. ' + fmt(lb) + ' ÷ 150 × ' + fmt(adult) + ' = ' + fmt(lb / 150 * adult),
        'Changing to pounds and dividing by 150 gives almost the same answer. Use the version your tutor uses.'));
    } else {
      steps.push(step('Formula', 'Child dose = Weight in pounds ÷ 150 × Average adult dose',
        'The fraction is the child’s weight compared with an average adult of 150 pounds.'));
      steps.push(step('Put in the numbers', fmt(lb) + ' ÷ 150 × ' + fmt(adult),
        'Weight in pounds goes on top, 150 goes underneath, then multiply by the average adult dose.'));
      steps.push(step('Work it out', fmt(lb) + ' × ' + fmt(adult) + ' = ' + fmt(lb * adult) + ', then ÷ 150 = ' + fmt(raw),
        'You can also divide first; the answer is the same.'));
    }
    steps.push(step('Answer', fmt(answer) + ' ' + unit, 'This is the child dose by Clark’s rule.'));
    steps.push(step('Check it makes sense',
      (kgVersion ? i.weight < 68 : lb < 150) ? 'The child weighs less than an average adult, so the dose is less than the adult dose. ' + fmt(answer) + ' ' + unit + ' fits that.'
        : 'The weight is not less than an average adult, so the dose is not less than the adult dose. Check the weight.',
      'Divide pounds by 150, or kg by 68. Mixing them up gives a wrong answer.'));
    return done('Child dose', answer, unit, steps, warnings);
  }

  /* ---------- body surface area ----------
     input = { weight, weightUnit: 'kg'|'lb', height, heightUnit: 'cm'|'m'|'in'|'ftin', feet, inches }
     returns { ok, bsa (rounded to 2 places), steps } */
  function bsaOf(input) {
    var i = input || {};
    var errors = [];
    var wu = String(i.weightUnit || 'kg').toLowerCase();
    var hu = String(i.heightUnit || 'cm').toLowerCase();
    if (wu === 'lbs' || wu === 'pounds') wu = 'lb';
    if (!positive(i.weight)) errors.push('Enter the weight as a number above 0.');
    if (wu !== 'kg' && wu !== 'lb') errors.push('Choose kg or pounds for the weight.');
    var heightIn = null, heightCm = null, steps = [];
    if (hu === 'ftin') {
      var ft = i.feet || 0, inch = i.inches || 0;
      if (!(ft >= 0 && inch >= 0) || ft * 12 + inch <= 0) errors.push('Enter the height in feet and inches.');
      else heightIn = ft * 12 + inch;
    } else if (hu === 'in') {
      if (!positive(i.height)) errors.push('Enter the height as a number above 0.'); else heightIn = i.height;
    } else if (hu === 'cm' || hu === 'm') {
      if (!positive(i.height)) errors.push('Enter the height as a number above 0.'); else heightCm = hu === 'm' ? i.height * 100 : i.height;
    } else errors.push('Choose cm, metres, inches or feet and inches for the height.');
    if (errors.length) return { ok: false, errors: errors };

    if (hu === 'ftin') {
      steps.push(step('Change the height to inches', fmt(i.feet || 0) + ' feet × 12 = ' + fmt((i.feet || 0) * 12) + ' inches. ' + fmt((i.feet || 0) * 12) + ' + ' + fmt(i.inches || 0) + ' = ' + fmt(heightIn) + ' inches',
        '1 foot = 12 inches. The formula needs the whole height in inches.'));
    }
    if (hu === 'm') steps.push(step('Change the height to cm', fmt(i.height) + ' m × 100 = ' + fmt(heightCm) + ' cm', '1 metre = 100 cm.'));
    var metric = wu === 'kg';
    var w = i.weight;
    if (metric && heightCm === null) {
      heightCm = heightIn * 2.54;
      steps.push(step('Change inches to cm', fmt(heightIn) + ' inches × 2.54 = ' + fmt(heightCm) + ' cm', 'The weight is in kg, so use the kg and cm formula. 1 inch = 2.54 cm.'));
    }
    if (!metric && heightIn === null) {
      heightIn = heightCm / 2.54;
      steps.push(step('Change cm to inches', fmt(heightCm) + ' cm ÷ 2.54 = ' + fmt(heightIn) + ' inches', 'The weight is in pounds, so use the pounds and inches formula. 1 inch = 2.54 cm.'));
    }
    var h = metric ? heightCm : heightIn;
    var top = w * h;
    var div = metric ? 3600 : 3131;
    var inside = top / div;
    var raw = Math.sqrt(inside);
    var bsa = Number(raw.toFixed(2));
    steps.push(step('BSA formula', metric ? 'BSA (m²) = √(Weight in kg × Height in cm ÷ 3600)' : 'BSA (m²) = √(Weight in pounds × Height in inches ÷ 3131)',
      metric ? 'Use 3600 when the weight is in kg and the height in cm (Mosteller).' : 'Use 3131 when the weight is in pounds and the height in inches.'));
    steps.push(step('Work out the BSA', fmt(w) + ' × ' + fmt(h) + ' = ' + fmt(top) + '. ' + fmt(top) + ' ÷ ' + div + ' = ' + fmt4(inside) + '. √' + fmt4(inside) + ' = ' + fmt4(raw) + ', so BSA = ' + fmt(bsa) + ' m²',
      'Multiply weight by height, divide, then press the square root key. Round the BSA to 2 decimal places.'));
    return { ok: true, bsa: bsa, steps: steps };
  }

  /* input = { bsa (if known) or the bsaOf fields, use: 'bsaOnly'|'adult'|'perM2', adultDose, dosePerM2, unit } */
  function bsaRule(input) {
    var i = input || {};
    var errors = [];
    var use = i.use === 'perM2' ? 'perM2' : i.use === 'bsaOnly' ? 'bsaOnly' : 'adult';
    var unit = unitOf(i.unit);
    var b = null, steps = [];
    if (positive(i.bsa)) {
      b = i.bsa;
      steps.push(step('Read the question', 'BSA: ' + fmt(b) + ' m².', 'The body surface area is given, so you can use it straight away.'));
    } else {
      var r = bsaOf(i);
      if (!r.ok) errors = errors.concat(r.errors); else { b = r.bsa; steps = r.steps; }
    }
    if (use === 'adult' && !positive(i.adultDose)) errors.push('Enter the average adult dose as a number above 0.');
    if (use === 'perM2' && !positive(i.dosePerM2)) errors.push('Enter the dose per m² as a number above 0.');
    if (use !== 'bsaOnly' && !unit) errors.push('Choose a unit for the dose.');
    if (errors.length) return { ok: false, errors: errors };

    var warnings = [];
    if (b > 2.5) warnings.push('A BSA above 2.5 m² is very large. Check the weight and height units.');
    if (use === 'bsaOnly') {
      steps.push(step('Answer', fmt(b) + ' m²', 'This is the body surface area.'));
      return done('Body surface area', b, 'm²', steps, warnings, { bsa: b });
    }
    var raw;
    if (use === 'adult') {
      raw = b / 1.73 * i.adultDose;
      steps.push(step('Child dose formula', 'Child dose = BSA ÷ 1.73 × Average adult dose', '1.73 m² is the BSA of an average adult.'));
      steps.push(step('Put in the numbers', fmt(b) + ' ÷ 1.73 × ' + fmt(i.adultDose) + ' = ' + fmt(raw), 'Divide the BSA by 1.73, then multiply by the average adult dose.'));
    } else {
      raw = i.dosePerM2 * b;
      steps.push(step('Dose formula', 'Dose = Dose per m² × BSA', 'The order gives the dose for every square metre of body surface.'));
      steps.push(step('Put in the numbers', fmt(i.dosePerM2) + ' ' + unit + ' × ' + fmt(b) + ' = ' + fmt(raw), 'Multiply the dose per m² by the BSA.'));
    }
    var answer = Number(raw.toFixed(2));
    roundNote(raw, answer, warnings);
    steps.push(step('Answer', fmt(answer) + ' ' + unit, use === 'adult' ? 'This is the child dose by the BSA rule.' : 'This is the dose for this patient’s body surface area.'));
    if (use === 'adult') {
      steps.push(step('Check it makes sense', b < 1.73 ? 'The BSA is less than 1.73 m², so the dose is less than the adult dose.' : 'The BSA is not less than 1.73 m², so the dose is not less than the adult dose.',
        'A small child has a small BSA, so a small share of the adult dose.'));
    }
    return done(use === 'adult' ? 'Child dose' : 'Dose', answer, unit, steps, warnings, { bsa: b });
  }

  /* input = { rule: 'young' | 'fried' | 'clark' | 'bsa', ... } */
  function calculateChildDose(input) {
    var r = input && input.rule;
    if (r === 'young') return young(input);
    if (r === 'fried') return fried(input);
    if (r === 'clark') return clark(input);
    if (r === 'bsa') return bsaRule(input);
    return { ok: false, errors: ['Choose a rule: Young, Fried, Clark or body surface area.'] };
  }

  return { young: young, fried: fried, clark: clark, bsaOf: bsaOf, bsaRule: bsaRule, calculateChildDose: calculateChildDose, LB_PER_KG: LB_PER_KG };
}));
