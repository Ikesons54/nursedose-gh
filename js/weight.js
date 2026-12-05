/* NurseDose GH - weight-based doses.
   Dose = dose per kg x weight in kg. Can divide a daily dose into several doses,
   change the dose to ml or tablets, and compare with a maximum the student types in.
   Works in the browser and in Node. For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./units.js'), require('./calculator.js'));
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.weight = factory(root.NurseDose.units, root.NurseDose.calculator);
  }
}(typeof self !== 'undefined' ? self : this, function (units, calc) {

  var LB_PER_KG = 2.2;

  function fmt(n) { return String(Number(n.toFixed(2))); }
  function positive(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function step(title, text, why) { return { title: title, text: text, why: why }; }

  function weightUnit(u) {
    var s = String(u === undefined || u === null ? '' : u).trim().toLowerCase();
    if (s === 'kg') return 'kg';
    if (s === 'lb' || s === 'lbs') return 'lb';
    if (s === 'g') return 'g';
    return null;
  }

  /*
    input = {
      weight, weightUnit: 'kg' | 'lb' | 'g'
      dosePerKg, doseUnit: 'mg' | 'mcg' | 'g'
      basis: 'dose' (per dose) | 'day' (per day)
      dosesPerDay                      (when basis is 'day')
      maxDose                          (optional, mg per dose, typed by the student)
      stock                            (optional) { form:'liquid'|'tablet', amount, unit, volume }
    }
  */
  function calculateWeightDose(input) {
    var i = input || {};
    var errors = [];
    var wu = weightUnit(i.weightUnit);
    var du = units.normalize(i.doseUnit);
    var basis = i.basis === 'day' ? 'day' : 'dose';

    if (!positive(i.weight)) errors.push('Enter the patient\u2019s weight as a number above 0.');
    if (!wu) errors.push('Choose the weight unit: kg, lb or g.');
    if (!positive(i.dosePerKg)) errors.push('Enter the ordered dose per kg as a number above 0.');
    if (!du || !units.isMass(du)) errors.push('Choose the dose unit: mg, mcg or g.');
    var n = 1;
    if (basis === 'day') {
      n = i.dosesPerDay;
      if (!(typeof n === 'number' && isFinite(n) && n >= 1 && n <= 24 && Math.floor(n) === n)) {
        errors.push('Enter how many doses per day, as a whole number from 1 to 24.');
      }
    }
    var hasMax = i.maxDose !== undefined && i.maxDose !== null && !(typeof i.maxDose === 'number' && isNaN(i.maxDose));
    if (hasMax && !positive(i.maxDose)) errors.push('The maximum dose must be a number above 0, or leave it empty.');
    if (errors.length) return { ok: false, errors: errors };

    var steps = [];
    var warnings = [];

    // 1. weight in kg
    var kg = wu === 'kg' ? i.weight : (wu === 'lb' ? i.weight / LB_PER_KG : i.weight / 1000);
    var perText = basis === 'day' ? 'per kg per day, in ' + n + (n === 1 ? ' dose' : ' doses') : 'per kg for each dose';
    steps.push(step('Read the question', 'Weight: ' + fmt(i.weight) + ' ' + wu + '. Ordered: ' + fmt(i.dosePerKg) + ' ' + du + ' ' + perText + '.',
      'Orders written per kg depend on how much the patient weighs.'));
    if (wu !== 'kg') {
      steps.push(step('Change the weight to kg',
        wu === 'lb' ? fmt(i.weight) + ' lb \u00F7 2.2 = ' + fmt(kg) + ' kg' : fmt(i.weight) + ' g \u00F7 1000 = ' + fmt(kg) + ' kg',
        wu === 'lb' ? 'Dose per kg needs the weight in kg. To change pounds to kg, divide by 2.2.' : 'Dose per kg needs the weight in kg. To change g to kg, divide by 1000.'));
    }
    if (kg < 0.3 || kg > 300) warnings.push('The weight looks unusual. Check the number and the unit.');

    // 2. dose from weight
    var amount = i.dosePerKg * kg;
    steps.push(step('Formula', basis === 'day' ? 'Daily dose = Dose per kg per day \u00D7 Weight (kg)' : 'Dose = Dose per kg \u00D7 Weight (kg)',
      'The order is per kg, so multiply by the number of kg.'));
    steps.push(step('Put in the numbers', fmt(i.dosePerKg) + ' \u00D7 ' + fmt(kg) + ' = ' + fmt(amount) + ' ' + du + (basis === 'day' ? ' per day' : ''),
      'Dose per kg times the weight in kg.'));

    steps.push(step('Another way: ratio and proportion',
      fmt(i.dosePerKg) + ' ' + du + ' for 1 kg. x ' + du + ' for ' + fmt(kg) + ' kg. x = ' + fmt(i.dosePerKg) + ' \u00D7 ' + fmt(kg) + ' \u00F7 1 = ' + fmt(amount) + ' ' + du,
      'The same working in a different order. Write what you know on one line and what you want on the next, then cross-multiply and divide.'));

    // 3. share a daily dose between doses
    var perDose = amount;
    if (basis === 'day') {
      perDose = amount / n;
      steps.push(step('Divide into doses', fmt(amount) + ' \u00F7 ' + n + ' = ' + fmt(perDose) + ' ' + du + ' per dose',
        'A daily amount is shared equally between the doses given in 24 hours.'));
    }
    var perDoseR = Number(perDose.toFixed(2));

    // 4. compare with the maximum the student typed in
    if (hasMax) {
      var perDoseMg = units.convert(perDose, du, 'mg').value;
      if (perDoseMg > i.maxDose + 1e-9) {
        steps.push(step('Compare with the maximum', fmt(perDoseMg) + ' mg is MORE than the maximum you entered (' + fmt(i.maxDose) + ' mg).',
          'Never give more than the maximum dose. Stop and check with the prescriber.'));
        warnings.push('This dose is more than the maximum you entered. Do not give it. Check with the prescriber.');
      } else {
        steps.push(step('Compare with the maximum', fmt(perDoseMg) + ' mg is within the maximum you entered (' + fmt(i.maxDose) + ' mg).',
          'The maximum comes from your drug reference. This app does not know it, so always type it in from the reference.'));
      }
    }

    // 5. change the dose to ml or tablets
    var answerText, extra, label;
    if (i.stock) {
      var s = i.stock;
      var r = calc.calculateDose({
        form: s.form === 'tablet' ? 'tablet' : 'liquid',
        ordered: perDose, orderedUnit: du, stock: s.amount, stockUnit: s.unit, volume: s.volume
      });
      if (!r.ok) return { ok: false, errors: r.errors };
      r.steps.forEach(function (st) {
        if (st.title === 'Make the units match') steps.push(step('Make the units match', st.text, st.why));
        if (st.title === 'Put in the numbers') steps.push(step(s.form === 'tablet' ? 'Change the dose to tablets' : 'Change the dose to ml', st.text, st.why));
      });
      r.warnings.forEach(function (w) { if (warnings.indexOf(w) === -1) warnings.push(w); });
      answerText = r.answerText;
      label = 'Give';
      extra = 'Dose: ' + fmt(perDoseR) + ' ' + du + (basis === 'day' ? ' per dose' : '');
    } else {
      answerText = fmt(perDoseR) + ' ' + du + (basis === 'day' ? ' per dose' : '');
      label = 'Dose';
      extra = basis === 'day' ? 'Daily total: ' + fmt(amount) + ' ' + du : null;
      if (Math.abs(perDose - perDoseR) > 1e-9) warnings.push('The answer is rounded to 2 decimal places.');
    }
    steps.push(step('Answer', answerText + (extra ? '. ' + extra + '.' : ''), 'This is what to give each time.'));

    // 6. work backwards
    var back = (basis === 'day' ? perDose * n : perDose) / kg;
    steps.push(step('Check it makes sense',
      fmt(basis === 'day' ? perDose * n : perDose) + ' ' + du + ' \u00F7 ' + fmt(kg) + ' kg = ' + fmt(back) + ' ' + du + ' per kg' + (basis === 'day' ? ' per day' : ''),
      'Work backwards. You should get the dose per kg that was ordered.'));

    var out = { ok: true, label: label, answer: perDoseR, answerText: answerText, steps: steps, warnings: warnings };
    if (extra) out.extra = extra;
    return out;
  }

  return { calculateWeightDose: calculateWeightDose };
}));
