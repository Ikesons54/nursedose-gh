/* NurseDose GH - is the ordered dose within the safe range?
   The student types the safe range from the drug reference (the app never supplies it):
     1. Safe range = Weight in kg × low dose per kg, and × high dose per kg
     2. If the range is per day but the order is per dose: divide by the number of doses a day
        (Number of doses a day = 24 ÷ hours between doses)
     3. Compare the ordered dose with the range. Below or above the range is not safe.
   Follows the Garden City University College study guide. Works in the browser and in Node.
   For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.safedose = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  var TO_MG = { g: 1000, mg: 1, mcg: 0.001 };
  function fmt(n) {
    var s = String(Number(n.toFixed(2)));
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');   // 4500 -> 4,500 (study guide rule)
    return parts.join('.');
  }
  function positive(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function step(title, text, why) { return { title: title, text: text, why: why }; }

  /*
    input = {
      weight, weightUnit: 'kg' | 'lb'
      low, high        safe dose per kg (high optional: a single safe dose)
      unit             'mg' | 'mcg' | 'g' | 'units'   (unit of the safe dose)
      per              'day' | 'dose'                 (how the safe dose is written)
      everyHours       hours between doses (e.g. 8)   or dosesPerDay
      ordered, orderedUnit, orderedPer: 'dose' | 'day'
      maxPerDay        optional "not to exceed" amount per day, in the same unit as the safe dose
    }
  */
  function checkSafeDose(input) {
    var i = input || {};
    var errors = [];
    var wu = String(i.weightUnit || 'kg').toLowerCase();
    if (!positive(i.weight)) errors.push('Enter the patient’s weight as a number above 0.');
    if (wu !== 'kg' && wu !== 'lb') errors.push('Choose kg or pounds for the weight.');
    if (!positive(i.low)) errors.push('Enter the safe dose per kg from your drug reference.');
    if (i.high !== undefined && i.high !== null && i.high !== 0 && !(positive(i.high) && i.high >= i.low)) errors.push('The high end of the range must be the same as or bigger than the low end.');
    var unit = String(i.unit || 'mg').toLowerCase();
    var units = unit === 'units';
    if (!units && !TO_MG[unit]) errors.push('Choose the unit of the safe dose.');
    var per = i.per === 'dose' ? 'dose' : 'day';
    var dpd = positive(i.dosesPerDay) ? i.dosesPerDay : positive(i.everyHours) ? 24 / i.everyHours : NaN;
    if (!positive(dpd)) errors.push('Enter how often the dose is given (every how many hours), or the number of doses a day.');
    if (!positive(i.ordered)) errors.push('Enter the ordered dose as a number above 0.');
    var ou = String(i.orderedUnit || unit).toLowerCase();
    if (units !== (ou === 'units') || (!units && !TO_MG[ou])) errors.push('The ordered dose and the safe dose must use units that can be compared (mg, g and mcg, or units).');
    if (errors.length) return { ok: false, errors: errors };

    var steps = [], warnings = [];
    var high = positive(i.high) ? i.high : i.low;
    var range = high !== i.low;
    var kg = i.weight;
    if (wu === 'lb') {
      kg = Number((i.weight / 2.2).toFixed(1));
      steps.push(step('Change the weight to kg', fmt(i.weight) + ' lb ÷ 2.2 = ' + fmt(kg) + ' kg',
        'Safe doses are written per kg. Round the kg to the nearest tenth before you go on, as the study guide says.'));
    }
    var perText = per === 'day' ? ' per day' : ' per dose';
    steps.push(step('1. Work out the safe ' + (range ? 'range' : 'dose') + ' for this weight',
      fmt(kg) + ' kg × ' + fmt(i.low) + ' ' + unit + ' = ' + fmt(kg * i.low) + ' ' + unit + perText +
      (range ? '. ' + fmt(kg) + ' kg × ' + fmt(high) + ' ' + unit + ' = ' + fmt(kg * high) + ' ' + unit + perText : ''),
      'Multiply the weight by the low safe dose and by the high safe dose. This gives the range.'));
    var lowDay = per === 'day' ? kg * i.low : kg * i.low * dpd;
    var highDay = per === 'day' ? kg * high : kg * high * dpd;
    var lowDose = lowDay / dpd, highDose = highDay / dpd;

    var dpdText = fmt(dpd) + (dpd === 1 ? ' dose' : ' doses');
    if (per === 'day') {
      steps.push(step('2. Change it to a range per dose',
        (positive(i.everyHours) ? '24 ÷ ' + fmt(i.everyHours) + ' hours = ' + dpdText + ' a day. ' : dpdText + ' a day. ') +
        fmt(lowDay) + (range ? ' – ' + fmt(highDay) : '') + ' ÷ ' + fmt(dpd) + ' = ' + fmt(lowDose) + (range ? ' – ' + fmt(highDose) : '') + ' ' + unit + ' per dose',
        'The safe dose is written per day, but each dose is only part of the day’s amount. Divide by the number of doses.'));
    } else {
      steps.push(step('2. The range per day',
        fmt(lowDose) + (range ? ' – ' + fmt(highDose) : '') + ' × ' + dpdText + ' = ' + fmt(lowDay) + (range ? ' – ' + fmt(highDay) : '') + ' ' + unit + ' per day',
        'The safe dose is written per dose. Multiply by the number of doses to see the amount for a whole day.'));
    }

    // ordered dose in the same unit
    var ordered = i.ordered;
    if (!units && ou !== unit) {
      ordered = i.ordered * TO_MG[ou] / TO_MG[unit];
      steps.push(step('Change the ordered dose to ' + unit, fmt(i.ordered) + ' ' + ou + ' = ' + fmt(ordered) + ' ' + unit,
        'Both numbers must be in the same unit before you compare them.'));
    }
    var orderedPer = i.orderedPer === 'day' ? 'day' : 'dose';
    var ordDose = orderedPer === 'dose' ? ordered : ordered / dpd;
    var ordDay = orderedPer === 'dose' ? ordered * dpd : ordered;
    var verdict, status;
    var lo = Number(lowDose.toFixed(4)), hi = Number(highDose.toFixed(4)), od = Number(ordDose.toFixed(4));
    if (od < lo) { status = 'below'; verdict = 'Below the safe range: not safe (the patient would get too little).'; }
    else if (od > hi) { status = 'above'; verdict = 'Above the safe range: not safe (the patient would get too much).'; }
    else { status = 'within'; verdict = 'Within the safe range.'; }
    var maxText = '';
    if (positive(i.maxPerDay) && ordDay > i.maxPerDay + 1e-9) {
      status = 'above';
      verdict = 'Above the most allowed per day: not safe.';
      maxText = ' The order gives ' + fmt(ordDay) + ' ' + unit + ' a day, more than the ' + fmt(i.maxPerDay) + ' ' + unit + ' a day limit.';
    }
    steps.push(step('3. Compare the order with the range',
      'Ordered: ' + fmt(ordDose) + ' ' + unit + ' per dose (' + fmt(ordDay) + ' ' + unit + ' per day). Safe: ' + fmt(lowDose) + (range ? ' – ' + fmt(highDose) : '') + ' ' + unit + ' per dose. ' + verdict + maxText,
      'If the ordered dose is inside the range, it is safe. Below or above the range, it is not safe: do not give it, and check with the prescriber.'));

    if (status !== 'within') warnings.push('Not a safe dose. Do not give it. Check the order with the prescriber and your tutor.');
    warnings.push('The safe range comes from your drug reference, not from this app. Always check it.');

    return {
      ok: true, label: 'Safe range per dose', status: status, verdict: verdict,
      answer: Number(highDose.toFixed(2)), low: Number(lowDose.toFixed(2)), high: Number(highDose.toFixed(2)),
      answerText: fmt(lowDose) + (range ? ' – ' + fmt(highDose) : '') + ' ' + unit,
      extra: verdict, steps: steps, warnings: warnings, errors: []
    };
  }

  return { checkSafeDose: checkSafeDose };
}));
