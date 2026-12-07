/* NurseDose GH - drug infusions (drips): medicine mixed in a bag or syringe, run on a pump.
     Concentration per ml = Amount of drug ÷ Volume of fluid
     Dose per hour        = Dose rate (× weight in kg if per kg) (× 60 if per minute)
     Rate (ml per hour)   = Dose per hour ÷ Concentration per ml
     Dose per hour        = Rate (ml per hour) × Concentration per ml        (the other way)
   Follows the Garden City University College study guide (dobutamine, heparin, fentanyl,
   dopamine, nitroglycerin and aminophylline examples). Works in the browser and in Node.
   For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.drip = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  var TO_MCG = { g: 1000000, mg: 1000, mcg: 1 };
  function fmt(n, dp) {
    var s = String(Number(n.toFixed(dp === undefined ? 2 : dp)));
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
  function positive(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function step(title, text, why) { return { title: title, text: text, why: why }; }
  function unitOk(u) { return u === 'units' || !!TO_MCG[u]; }
  function sameKind(a, b) { return (a === 'units') === (b === 'units'); }
  function convert(v, from, to) { return from === to || from === 'units' ? v : v * TO_MCG[from] / TO_MCG[to]; }

  /*
    input = {
      find: 'rate' | 'dose'
      drugAmount, drugUnit ('g'|'mg'|'mcg'|'units'), fluidVolume (ml)
      rate (find 'dose'): ml per hour
      doseRate, doseUnit, per: 'hour'|'minute', perKg: bool (find 'rate')
      weight, weightUnit: 'kg'|'lb'  (needed when perKg, optional for find 'dose')
      outUnit (find 'dose'): unit to show the dose in
    }
  */
  function calculateDrip(input) {
    var i = input || {};
    var errors = [];
    var find = i.find === 'dose' ? 'dose' : 'rate';
    var du = String(i.drugUnit || 'mg').toLowerCase();
    if (!positive(i.drugAmount)) errors.push('Enter the amount of drug in the bag or syringe.');
    if (!unitOk(du)) errors.push('Choose the unit of the drug amount.');
    if (!positive(i.fluidVolume)) errors.push('Enter the volume of fluid it is mixed in (ml).');
    var wu = String(i.weightUnit || 'kg').toLowerCase();
    var kg = null;
    if (positive(i.weight)) kg = wu === 'lb' ? i.weight / 2.2 : i.weight;
    var dose = null, doseUnit = String(i.doseUnit || 'mg').toLowerCase(), per = i.per === 'minute' ? 'minute' : 'hour';
    if (find === 'rate') {
      if (!positive(i.doseRate)) errors.push('Enter the ordered dose rate.');
      if (!unitOk(doseUnit)) errors.push('Choose the unit of the dose rate.');
      else if (unitOk(du) && !sameKind(du, doseUnit)) errors.push('Units cannot be changed into mg or mcg. Use units for both, or mg/mcg for both.');
      if (i.perKg && !positive(i.weight)) errors.push('The dose is per kg, so enter the patient’s weight.');
    } else {
      if (!positive(i.rate)) errors.push('Enter the pump rate in ml per hour.');
      doseUnit = String(i.outUnit || du).toLowerCase();
      if (!unitOk(doseUnit) || (unitOk(du) && !sameKind(du, doseUnit))) doseUnit = du;
    }
    if (errors.length) return { ok: false, errors: errors };

    var steps = [], warnings = [];
    var conc = convert(i.drugAmount, du, doseUnit) / i.fluidVolume;   // in dose units per ml
    steps.push(step('Read the question', 'Bag: ' + fmt(i.drugAmount) + ' ' + du + ' in ' + fmt(i.fluidVolume) + ' ml.' +
      (find === 'rate' ? ' Order: ' + fmt(i.doseRate) + ' ' + doseUnit + (i.perKg ? ' per kg' : '') + ' per ' + per + '.' : ' Pump rate: ' + fmt(i.rate) + ' ml per hour.'),
      find === 'rate' ? 'You know the dose to give and want the ml per hour to set on the pump.' : 'You know the pump rate and want the amount of drug the patient is getting.'));
    if (du !== doseUnit) {
      steps.push(step('Change the drug amount to ' + doseUnit, fmt(i.drugAmount) + ' ' + du + ' = ' + fmt(convert(i.drugAmount, du, doseUnit)) + ' ' + doseUnit,
        'The bag and the order must use the same unit. 1 g = 1000 mg, 1 mg = 1000 mcg.'));
    }
    steps.push(step('Concentration per ml', fmt(convert(i.drugAmount, du, doseUnit)) + ' ' + doseUnit + ' ÷ ' + fmt(i.fluidVolume) + ' ml = ' + fmt(conc, 4) + ' ' + doseUnit + ' per ml',
      'Divide the amount of drug by the volume of fluid to find how much drug is in each ml.'));
    if (wu === 'lb' && kg) steps.push(step('Change the weight to kg', fmt(i.weight) + ' lb ÷ 2.2 = ' + fmt(kg) + ' kg', 'Doses per kg use kg.'));

    if (find === 'rate') {
      var perHour = i.doseRate * (i.perKg ? kg : 1) * (per === 'minute' ? 60 : 1);
      var parts = [fmt(i.doseRate) + ' ' + doseUnit];
      if (i.perKg) parts.push(fmt(kg) + ' kg');
      if (per === 'minute') parts.push('60 minutes');
      var inMg = doseUnit === 'mcg' && perHour >= 1000 ? ' (' + fmt(perHour / 1000) + ' mg)' : '';
      steps.push(step('Dose per hour', (parts.length > 1 ? parts.join(' × ') + ' = ' : '') + fmt(perHour) + ' ' + doseUnit + ' per hour' + inMg,
        (i.perKg ? 'Multiply by the weight because the order is per kg. ' : '') + (per === 'minute' ? 'Multiply by 60 because the order is per minute and the pump runs per hour.' : 'The order is already per hour.')));
      var raw = perHour / conc;
      var ans = Number(raw.toFixed(1));
      steps.push(step('Formula', 'Rate (ml per hour) = Dose per hour ÷ Concentration per ml', 'How many ml hold the dose needed each hour.'));
      steps.push(step('Put in the numbers', fmt(perHour) + ' ÷ ' + fmt(conc, 4) + ' = ' + fmt(raw) + ' ml per hour', 'Divide the dose per hour by the amount in each ml.'));
      if (Math.abs(raw - ans) > 1e-9) steps.push(step('Round to the nearest tenth', fmt(raw) + ' → ' + fmt(ans, 1), 'Pumps are set to one decimal place. Your study guide rounds medicine answers to the nearest tenth.'));
      steps.push(step('Another way: ratio and proportion', fmt(convert(i.drugAmount, du, doseUnit)) + ' ' + doseUnit + ' is in ' + fmt(i.fluidVolume) + ' ml. ' + fmt(perHour) + ' ' + doseUnit + ' is in x ml. x = ' + fmt(perHour) + ' × ' + fmt(i.fluidVolume) + ' ÷ ' + fmt(convert(i.drugAmount, du, doseUnit)) + ' = ' + fmt(raw),
        'Cross-multiply and divide. Same answer.'));
      steps.push(step('Answer', fmt(ans, 1) + ' ml per hour', 'Set the pump to this rate.'));
      warnings.push('Drug infusions are high risk. Always check the rate with a second nurse and your hospital protocol.');
      return { ok: true, find: find, label: 'Pump rate', answer: ans, answerText: fmt(ans, 1) + ' ml/hr', extra: fmt(perHour) + ' ' + doseUnit + ' per hour' + inMg, steps: steps, warnings: warnings, errors: [] };
    }

    var dph = i.rate * conc;
    steps.push(step('Formula', 'Dose per hour = Rate (ml per hour) × Concentration per ml', 'Every ml that runs in carries this much drug.'));
    steps.push(step('Put in the numbers', fmt(i.rate) + ' ml per hour × ' + fmt(conc, 4) + ' = ' + fmt(dph) + ' ' + doseUnit + ' per hour', 'Multiply the pump rate by the amount in each ml.'));
    var extra = '';
    if (kg) {
      var perKgHour = dph / kg, perKgMin = perKgHour / 60;
      steps.push(step('Per kg', fmt(dph) + ' ÷ ' + fmt(kg) + ' kg = ' + fmt(perKgHour, 3) + ' ' + doseUnit + ' per kg per hour (' + fmt(perKgMin, 4) + ' per kg per minute)',
        'Divide by the weight to compare with a safe dose written per kg. Divide by 60 more for per minute.'));
      extra = fmt(perKgHour, 3) + ' ' + doseUnit + ' per kg per hour';
    }
    var a = Number(dph.toFixed(2));
    steps.push(step('Answer', fmt(dph) + ' ' + doseUnit + ' per hour', 'This is how much drug the patient is getting each hour.'));
    warnings.push('Compare the dose with the safe range in your drug reference. The app does not know safe doses.');
    return { ok: true, find: find, label: 'Dose being given', answer: a, answerText: fmt(dph) + ' ' + doseUnit + '/hr', extra: extra, steps: steps, warnings: warnings, errors: [] };
  }

  return { calculateDrip: calculateDrip };
}));
