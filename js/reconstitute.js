/* NurseDose GH - reconstitution: a powder in a vial made into a liquid by adding a diluent.
     Strength after mixing = Amount of drug in the vial ÷ Final volume
     Volume to draw up     = Desired dose ÷ Strength after mixing
   The final volume is the volume on the label after mixing. Some powders take up space, so the
   label can give a final volume larger than the diluent added; then the label's final volume is used.
   The student types every number from the label or the product information. This module never
   supplies a diluent, a volume or a dose. Works in the browser and in Node. For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.reconstitute = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  var TO_MCG = { g: 1000000, mg: 1000, mcg: 1 };
  var ALIASES = {
    'g': 'g', 'gram': 'g', 'grams': 'g',
    'mg': 'mg', 'milligram': 'mg', 'milligrams': 'mg',
    'mcg': 'mcg', 'ug': 'mcg', 'µg': 'mcg', 'μg': 'mcg', 'microgram': 'mcg', 'micrograms': 'mcg',
    'units': 'units', 'unit': 'units', 'iu': 'units', 'international units': 'units'
  };

  function normUnit(u) {
    if (u === undefined || u === null) return null;
    var k = String(u).trim().toLowerCase();
    return ALIASES[k] || null;
  }
  // Up to dp decimal places (2 by default), trailing zeros dropped, thousands with commas.
  function fmt(n, dp) {
    var s = String(Number(n.toFixed(dp === undefined ? 2 : dp)));
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
  function positive(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function given(n) { return n !== undefined && n !== null && n !== ''; }
  function step(title, text, why) { return { title: title, text: text, why: why }; }
  function sameKind(a, b) { return (a === 'units') === (b === 'units'); }
  function convert(v, from, to) { return from === to ? v : v * TO_MCG[from] / TO_MCG[to]; }
  function close(a, b) { return Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)); }

  /*
    input = {
      vialAmount: number, vialUnit: 'g' | 'mg' | 'mcg' | 'units'   (amount of drug in the vial, from the label)
      diluentVolume: number (ml of diluent to add, from the label)                optional
      finalVolume: number   (ml after mixing, when the label gives it)            optional
                            (at least one of diluentVolume and finalVolume is needed)
      desiredDose: number, desiredUnit: 'g' | 'mg' | 'mcg' | 'units'             optional
                            (leave out to find the strength after mixing only)
    }
    returns { ok:true, find:'strength'|'volume', workUnit, finalVolume, usedLabelVolume,
              strength, strengthText, answer, answerText, steps[], warnings[] }
         or { ok:false, errors[] }
    answer is the volume to draw up in ml (find 'volume') or the strength per ml (find 'strength').
    Each step is { title, text, why }.
  */
  function calculateReconstitution(input) {
    var i = input || {};
    var errors = [];
    var vu = normUnit(i.vialUnit);
    var hasDiluent = given(i.diluentVolume), hasFinal = given(i.finalVolume);
    var wantsVolume = given(i.desiredDose);
    var du = wantsVolume ? normUnit(i.desiredUnit) : null;

    if (!positive(i.vialAmount)) errors.push('Enter the amount of drug in the vial, from the label, as a number above 0.');
    if (!vu) errors.push('Choose the unit of the drug in the vial (g, mg, mcg or units).');
    if (!hasDiluent && !hasFinal) errors.push('Enter the volume of diluent to add, or the final volume the label gives after mixing.');
    if (hasDiluent && !positive(i.diluentVolume)) errors.push('Enter the diluent volume (ml) as a number above 0.');
    if (hasFinal && !positive(i.finalVolume)) errors.push('Enter the final volume (ml) as a number above 0.');
    if (positive(i.diluentVolume) && positive(i.finalVolume) && i.finalVolume < i.diluentVolume) {
      errors.push('The final volume cannot be less than the diluent added. Read both numbers on the label again.');
    }
    if (wantsVolume) {
      if (!positive(i.desiredDose)) errors.push('Enter the desired dose as a number above 0.');
      if (!du) errors.push('Choose the unit of the desired dose (g, mg, mcg or units).');
      else if (vu && !sameKind(vu, du)) errors.push('Units cannot be changed into g, mg or mcg. The vial and the desired dose must both be in units, or both in g, mg or mcg.');
    }
    if (errors.length) return { ok: false, errors: errors };

    var steps = [], warnings = [];
    var usedLabelVolume = positive(i.finalVolume);
    var finalVolume = usedLabelVolume ? i.finalVolume : i.diluentVolume;
    // Work in the unit of the desired dose, the way the order is written. With no order, use the vial's unit.
    var wu = wantsVolume ? du : vu;
    var amount = convert(i.vialAmount, vu, wu);

    var readText = 'Vial: ' + fmt(i.vialAmount) + ' ' + vu + ' of powder.';
    if (hasDiluent) readText += ' Diluent to add: ' + fmt(i.diluentVolume) + ' ml.';
    if (usedLabelVolume) readText += ' Final volume on the label: ' + fmt(i.finalVolume) + ' ml.';
    if (wantsVolume) readText += ' Desired dose: ' + fmt(i.desiredDose) + ' ' + du + '.';
    steps.push(step('Read the label', readText,
      'Every number comes from the label or the product information: the amount of drug in the vial, the diluent and how much of it to add, and the final volume after mixing. The desired dose is what the doctor ordered.'));

    if (vu !== wu) {
      steps.push(step('Make the units match', fmt(i.vialAmount) + ' ' + vu + ' = ' + fmt(amount, 4) + ' ' + wu,
        'You can only compare like with like. Change the amount in the vial to the unit of the desired dose. 1 g = 1000 mg and 1 mg = 1000 mcg.'));
    }

    if (usedLabelVolume && hasDiluent && !close(i.finalVolume, i.diluentVolume)) {
      steps.push(step('Find the final volume',
        'Use the final volume from the label: ' + fmt(i.finalVolume) + ' ml, not the ' + fmt(i.diluentVolume) + ' ml of diluent.',
        'The powder takes up space. When ' + fmt(i.diluentVolume) + ' ml is added, the liquid in the vial becomes ' + fmt(i.finalVolume) + ' ml. The drug is spread through all of it.'));
    } else if (usedLabelVolume) {
      steps.push(step('Find the final volume', 'Final volume: ' + fmt(finalVolume) + ' ml, from the label.',
        'The drug is spread through the whole final volume after mixing.'));
    } else {
      steps.push(step('Find the final volume', 'Final volume: ' + fmt(finalVolume) + ' ml (the diluent added).',
        'With no final volume on the label, use the volume of diluent added. If the label gives a different final volume, use that instead.'));
      warnings.push('Some powders add to the volume when mixed. If the label gives a final volume after mixing, enter it and use that.');
    }

    var strength = amount / finalVolume;
    var strengthText = fmt(strength, 4) + ' ' + wu + ' per ml';
    steps.push(step('Formula: strength after mixing', 'Strength after mixing = Amount of drug in the vial ÷ Final volume',
      'This tells you how much drug is in each ml of the mixed liquid.'));
    steps.push(step('Put in the numbers', fmt(amount, 4) + ' ' + wu + ' ÷ ' + fmt(finalVolume) + ' ml = ' + strengthText,
      'The amount of drug goes on top, the final volume goes underneath. Keep the full number for the next step.'));

    if (!wantsVolume) {
      var sRounded = Number(strength.toFixed(4));
      steps.push(step('Answer', strengthText, 'This is the strength of the mixed liquid: how much drug is in each ml.'));
      steps.push(step('Check it makes sense', fmt(strength, 4) + ' ' + wu + ' per ml × ' + fmt(finalVolume) + ' ml = ' + fmt(strength * finalVolume, 4) + ' ' + wu,
        'Work backwards. You should get the amount of drug in the vial.'));
      if (!close(strength, sRounded)) warnings.push('The strength is rounded to 4 decimal places.');
      return { ok: true, find: 'strength', workUnit: wu, finalVolume: finalVolume, usedLabelVolume: usedLabelVolume,
        strength: strength, strengthText: strengthText, answer: sRounded, answerText: strengthText, steps: steps, warnings: warnings };
    }

    var desired = i.desiredDose;
    var raw = desired / strength;
    var answer = Number(raw.toFixed(2));
    var answerText = fmt(answer) + ' ml';

    steps.push(step('Formula: volume to draw up', 'Volume to draw up = Desired dose ÷ Strength after mixing',
      'This tells you how many ml hold the dose that was ordered. It is the same as Desired dose ÷ Dose on hand × Quantity, with the amount in the vial as the dose on hand and the final volume as the quantity.'));
    steps.push(step('Put in the numbers', fmt(desired) + ' ' + wu + ' ÷ ' + strengthText + ' = ' + fmt(raw, 4) + ' ml',
      'The desired dose goes on top, the strength after mixing goes underneath.'));
    steps.push(step('Another way: ratio and proportion',
      fmt(amount, 4) + ' ' + wu + ' is in ' + fmt(finalVolume) + ' ml. ' + fmt(desired) + ' ' + wu + ' is in x ml. x = ' +
        fmt(desired) + ' × ' + fmt(finalVolume) + ' ÷ ' + fmt(amount, 4) + ' = ' + answerText,
      'The same working in a different order. Write what you know on one line and what you want on the next, then cross-multiply and divide.'));
    steps.push(step('Answer', answerText, 'This is the volume of mixed liquid to draw up.'));

    var ratio = desired / amount;
    var sense;
    if (close(ratio, 1)) sense = 'The desired dose is the whole vial, so you draw up all ' + fmt(finalVolume) + ' ml.';
    else if (ratio < 1) sense = 'The desired dose is less than the whole vial, so you draw up less than ' + fmt(finalVolume) + ' ml. ' + answerText + ' fits that.';
    else sense = 'The desired dose is more than the whole vial holds, so ' + answerText + ' is more than the ' + fmt(finalVolume) + ' ml in one vial.';
    steps.push(step('Check it makes sense',
      fmt(answer) + ' ml × ' + strengthText + ' = ' + fmt(answer * strength) + ' ' + wu + '. ' + sense,
      'Work backwards. You should get the desired dose you started with. Also compare with the whole vial: a small part of the vial means a small part of the final volume.'));

    if (Math.abs(raw - answer) > 1e-9) warnings.push('The answer is rounded to 2 decimal places.');
    if (ratio > 1 && !close(ratio, 1)) warnings.push('The desired dose is more than one vial holds. Check the order and the label again, and ask your tutor before using more than one vial.');
    if (answer <= 0) warnings.push('The answer rounds to 0 ml. Check the numbers again.');

    return { ok: true, find: 'volume', workUnit: wu, finalVolume: finalVolume, usedLabelVolume: usedLabelVolume,
      strength: strength, strengthText: strengthText, answer: answer, answerText: answerText, steps: steps, warnings: warnings };
  }

  return { calculateReconstitution: calculateReconstitution, normUnit: normUnit, fmt: fmt };
}));
