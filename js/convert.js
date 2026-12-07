/* NurseDose GH - conversions students find hard:
   1) mg <-> ml (needs the strength of the medicine)   2) units (kg, g, mg, mcg, lb, L, ml, hours, minutes)
   3) decimal hours <-> hours and minutes.   Works in the browser and in Node. For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.convert = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  var LB_PER_KG = 2.2;   // the figure taught in nursing dosage calculation

  function positive(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function step(title, text, why) { return { title: title, text: text, why: why }; }

  // 2 decimal places, no trailing zeros. Small numbers keep their digits.
  function fmt(n) {
    var s = String(Number(n.toFixed(2)));
    if (Number(s) === 0 && n !== 0) s = String(Number(n.toPrecision(3)));
    return s;
  }
  function fmtSmart(n) {
    var s = String(Number(n.toPrecision(8)));
    if (s.indexOf('e') !== -1) s = n.toFixed(8).replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }

  /* ---------------- units ---------------- */
  // Size of each unit inside its own family (grams, millilitres, minutes).
  var FAMILIES = {
    mass:   { kg: 1000, g: 1, mg: 0.001, mcg: 0.000001, lb: 1000 / LB_PER_KG, gr: 0.06 },
    volume: { l: 1000, ml: 1, cc: 1, ul: 0.001, tsp: 5, tbsp: 15, oz: 30, cup: 240 },
    time:   { hours: 60, minutes: 1 }
  };
  var ALIASES = {
    kg: 'kg', kilogram: 'kg', kilograms: 'kg', g: 'g', gram: 'g', grams: 'g', mg: 'mg', milligram: 'mg', milligrams: 'mg',
    mcg: 'mcg', ug: 'mcg', '\u00B5g': 'mcg', microgram: 'mcg', micrograms: 'mcg', lb: 'lb', lbs: 'lb', pound: 'lb', pounds: 'lb',
    l: 'l', litre: 'l', liter: 'l', litres: 'l', ml: 'ml', millilitre: 'ml', milliliter: 'ml', millilitres: 'ml',
    gr: 'gr', grain: 'gr', grains: 'gr', cc: 'cc', ul: 'ul', '\u00B5l': 'ul', mcl: 'ul', microlitre: 'ul', microlitres: 'ul',
    tsp: 'tsp', teaspoon: 'tsp', teaspoons: 'tsp', tbsp: 'tbsp', tablespoon: 'tbsp', tablespoons: 'tbsp',
    oz: 'oz', ounce: 'oz', ounces: 'oz', cup: 'cup', cups: 'cup',
    c: 'c', '\u00B0c': 'c', celsius: 'c', centigrade: 'c', f: 'f', '\u00B0f': 'f', fahrenheit: 'f',
    h: 'hours', hr: 'hours', hrs: 'hours', hour: 'hours', hours: 'hours', min: 'minutes', mins: 'minutes', minute: 'minutes', minutes: 'minutes'
  };
  var LABELS = { kg: 'kg', g: 'g', mg: 'mg', mcg: 'mcg', lb: 'lb', gr: 'grains', l: 'L', ml: 'ml', cc: 'cc', ul: '\u00B5L', tsp: 'teaspoons', tbsp: 'tablespoons', oz: 'ounces', cup: 'cups', c: '\u00B0C', f: '\u00B0F', hours: 'hours', minutes: 'minutes' };

  function normUnit(u) {
    if (u === undefined || u === null) return null;
    return ALIASES[String(u).trim().toLowerCase()] || null;
  }
  function familyOf(u) {
    var f = null;
    Object.keys(FAMILIES).forEach(function (k) { if (FAMILIES[k][u] !== undefined) f = k; });
    return f;
  }
  function label(u) { return LABELS[u] || u; }
  var ONE = { grains: 'grain', teaspoons: 'teaspoon', tablespoons: 'tablespoon', ounces: 'ounce', cups: 'cup', hours: 'hour', minutes: 'minute' };
  function labelFor(v, u) { var l = label(u); return Math.abs(v - 1) < 1e-9 && ONE[l] ? ONE[l] : l; }

  // One hop between two units in the same family -> { value, text, why }
  function hop(value, from, to) {
    var fam = familyOf(from);
    if (from === 'lb' && to === 'kg') return { value: value / LB_PER_KG, text: fmt(value) + ' lb \u00F7 2.2', why: 'To change pounds to kg, divide by 2.2.' };
    if (from === 'kg' && to === 'lb') return { value: value * LB_PER_KG, text: fmt(value) + ' kg \u00D7 2.2', why: 'To change kg to pounds, multiply by 2.2.' };
    // The study guide's two grain rules: 1 grain = 60 mg, and 15 grains = 1 g
    if (from === 'gr' && to === 'mg') return { value: value * 60, text: fmtSmart(value) + ' grains \u00D7 60', why: '1 grain = 60 mg. To change grains to mg, multiply by 60.' };
    if (from === 'mg' && to === 'gr') return { value: value / 60, text: fmtSmart(value) + ' mg \u00F7 60', why: '1 grain = 60 mg. To change mg to grains, divide by 60.' };
    if (from === 'gr' && to === 'g') return { value: value / 15, text: fmtSmart(value) + ' grains \u00F7 15', why: '15 grains = 1 g. To change grains to g, divide by 15.' };
    if (from === 'g' && to === 'gr') return { value: value * 15, text: fmtSmart(value) + ' g \u00D7 15', why: '15 grains = 1 g. To change g to grains, multiply by 15.' };
    var ratio = FAMILIES[fam][from] / FAMILIES[fam][to];
    if (ratio >= 1) {
      return { value: value * ratio, text: fmtSmart(value) + ' \u00D7 ' + fmtSmart(ratio),
        why: label(from) + ' is bigger than ' + label(to) + ', so there are more ' + label(to) + '. Multiply by ' + fmtSmart(ratio) + '.' };
    }
    var inv = FAMILIES[fam][to] / FAMILIES[fam][from];
    return { value: value / inv, text: fmtSmart(value) + ' \u00F7 ' + fmtSmart(inv),
      why: label(from) + ' is smaller than ' + label(to) + ', so there are fewer ' + label(to) + '. Divide by ' + fmtSmart(inv) + '.' };
  }

  /* Temperature is not a simple multiply: it has an offset (32). */
  function convertTemp(value, f, t) {
    if (!(typeof value === 'number' && isFinite(value))) return { ok: false, errors: ['Enter the temperature as a number.'] };
    var steps = [step('Read the question', 'Change ' + fmtSmart(value) + ' ' + label(f) + ' to ' + label(t) + '.', 'Celsius and Fahrenheit start at different points, so you cannot just multiply.')];
    var v;
    if (f === t) v = value;
    else if (f === 'c') {
      v = value * 9 / 5 + 32;
      steps.push(step('Formula', '°F = (°C × 9 ÷ 5) + 32', 'Multiply by 9 ÷ 5 (that is 1.8), then add 32.'));
      steps.push(step('Put in the numbers', fmtSmart(value) + ' × 9 ÷ 5 = ' + fmtSmart(value * 9 / 5) + '. ' + fmtSmart(value * 9 / 5) + ' + 32 = ' + fmtSmart(v), 'Multiply first, then add 32.'));
    } else {
      v = (value - 32) * 5 / 9;
      steps.push(step('Formula', '°C = (°F − 32) × 5 ÷ 9', 'Take away 32 first, then multiply by 5 ÷ 9.'));
      steps.push(step('Put in the numbers', fmtSmart(value) + ' − 32 = ' + fmtSmart(value - 32) + '. ' + fmtSmart(value - 32) + ' × 5 ÷ 9 = ' + fmtSmart(v), 'Take away 32 before you multiply.'));
    }
    v = Number(v.toFixed(2));
    var answerText = fmtSmart(v) + ' ' + label(t);
    steps.push(step('Answer', answerText, 'This is the same temperature in ' + label(t) + '.'));
    var warnings = [];
    var c = t === 'c' ? v : f === 'c' ? value : null;
    if (c !== null) steps.push(step('Check it makes sense', 'Normal body temperature is about 37 °C (98.6 °F).', 'A fever is about 38 °C (100.4 °F) or above.'));
    return { ok: true, label: 'Answer', answer: v, answerText: answerText, steps: steps, warnings: warnings };
  }

  function convertUnit(value, from, to) {
    var f = normUnit(from), t = normUnit(to);
    if (f && t && (f === 'c' || f === 'f' || t === 'c' || t === 'f')) {
      if (!((f === 'c' || f === 'f') && (t === 'c' || t === 'f'))) return { ok: false, errors: ['Temperature can only be changed to another temperature unit (°C or °F).'] };
      return convertTemp(value, f, t);
    }
    if (!(typeof value === 'number' && isFinite(value) && value >= 0)) return { ok: false, errors: ['Enter the amount as a number (0 or more).'] };
    if (!f || !t) return { ok: false, errors: ['Choose both units.'] };
    var ff = familyOf(f), tf = familyOf(t);
    if (ff !== tf) {
      var msg = (ff === 'mass' && tf === 'volume') || (ff === 'volume' && tf === 'mass')
        ? 'You cannot change ' + label(f) + ' to ' + label(t) + ' directly. Weight units (kg, g, mg, mcg) and ml (volume) measure different things. To go between mg and ml you need the strength of the medicine. Use the "mg and ml" tab.'
        : label(f) + ' and ' + label(t) + ' measure different things, so they cannot be changed into each other.';
      return { ok: false, errors: [msg] };
    }
    var steps = [step('Read the question', 'Change ' + fmtSmart(value) + ' ' + label(f) + ' to ' + label(t) + '.', 'Both units must measure the same thing (weight, volume or time).')];
    if (f === t) {
      steps.push(step('Answer', fmtSmart(value) + ' ' + label(t), 'The units are the same, so nothing changes.'));
      return { ok: true, label: 'Answer', answer: value, answerText: fmtSmart(value) + ' ' + label(t), steps: steps, warnings: [] };
    }
    // lb only talks to kg directly; go through kg for the others
    var path = [f, t];
    if (f === 'lb' && t !== 'kg') path = ['lb', 'kg', t];
    if (t === 'lb' && f !== 'kg') path = [f, 'kg', 'lb'];
    // grains only talk to mg directly (1 grain = 60 mg); household measures go through ml
    if (f === 'gr' && t !== 'mg' && t !== 'g') path = t === 'lb' ? ['gr', 'g', 'kg', 'lb'] : ['gr', 'g', t];
    if (t === 'gr' && f !== 'mg' && f !== 'g') path = f === 'lb' ? ['lb', 'kg', 'g', 'gr'] : [f, 'g', 'gr'];
    var HOUSE = ['tsp', 'tbsp', 'oz', 'cup'];
    if (HOUSE.indexOf(f) !== -1 && t !== 'ml') path = ['ml'].indexOf(t) === -1 ? [f, 'ml', t] : path;
    if (HOUSE.indexOf(t) !== -1 && f !== 'ml' && path.length === 2) path = [f, 'ml', t];
    var v = value;
    for (var i = 0; i < path.length - 1; i++) {
      var h = hop(v, path[i], path[i + 1]);
      v = h.value;
      steps.push(step(path.length > 2 ? 'Step ' + (i + 1) + ': ' + label(path[i]) + ' to ' + label(path[i + 1]) : 'Change the unit',
        h.text + ' = ' + fmtSmart(v) + ' ' + label(path[i + 1]), h.why));
    }
    v = Number(v.toPrecision(12));   // tidy floating-point dust (200000.00000000003)
    var answerText = fmtSmart(v) + ' ' + labelFor(v, t);
    steps.push(step('Answer', answerText, 'This is the same amount, written in ' + label(t) + '.'));
    var warnings = [];
    if (f === 'gr' || t === 'gr') warnings.push('Grains are an old unit. The study guide uses two rules: 1 grain = 60 mg (for mg) and 15 grains = 1 g (for g). They do not match exactly (15 × 60 = 900 mg, not 1000), so mg and g answers can differ a little. Use the rule your question or tutor gives.');
    if (['tsp', 'tbsp', 'oz', 'cup'].indexOf(f) !== -1 || ['tsp', 'tbsp', 'oz', 'cup'].indexOf(t) !== -1) warnings.push('Household spoons and cups vary in size. Give liquid medicine with an oral syringe or a marked measuring cup.');
    return { ok: true, label: 'Answer', answer: v, answerText: answerText, steps: steps, warnings: warnings };
  }

  /* ---------------- mg <-> ml ---------------- */
  /*
    input = {
      direction: 'toMl' | 'toMg'
      amount, amountUnit            (toMl: the dose in mg, g or mcg)
      volume                        (toMg: how many ml)
      strengthType: 'label' | 'percent'
      strengthAmount, strengthUnit, strengthVolume    (label, e.g. 250 mg in 5 ml)
      percent                       (percent, e.g. 2)
    }
  */
  function convertMgMl(input) {
    var i = input || {};
    var errors = [];
    var dir = i.direction === 'toMg' ? 'toMg' : 'toMl';
    var type = i.strengthType === 'percent' ? 'percent' : 'label';

    if (dir === 'toMl') {
      if (!positive(i.amount)) errors.push('Enter the dose you have, as a number above 0.');
      var au = normUnit(i.amountUnit);
      if (!au || familyOf(au) !== 'mass' || au === 'kg' || au === 'lb') errors.push('Choose the dose unit: mg, g or mcg.');
    } else if (!positive(i.volume)) {
      errors.push('Enter the volume in ml, as a number above 0.');
    }
    var su = normUnit(i.strengthUnit);
    if (type === 'label') {
      if (!positive(i.strengthAmount)) errors.push('Enter the strength from the label, as a number above 0.');
      if (!su || familyOf(su) !== 'mass' || su === 'kg' || su === 'lb') errors.push('Choose the strength unit: mg, g or mcg.');
      if (!positive(i.strengthVolume)) errors.push('Enter how many ml the strength is in, as a number above 0.');
    } else if (!positive(i.percent) || i.percent > 100) {
      errors.push('Enter the percentage as a number above 0 and up to 100.');
    }
    if (errors.length) return { ok: false, errors: errors };

    var steps = [];
    var perMl;   // strength in mg per ml

    steps.push(step('Remember',
      'mg measures weight. ml measures volume.',
      'You cannot change one into the other without the strength of the medicine. The strength tells you how many mg are in each ml.'));

    if (type === 'label') {
      var sMg = i.strengthAmount * FAMILIES.mass[su] / FAMILIES.mass.mg;
      if (su !== 'mg') {
        steps.push(step('Change the strength to mg', fmtSmart(i.strengthAmount) + ' ' + su + ' = ' + fmtSmart(sMg) + ' mg',
          'Work in mg. 1 g = 1000 mg and 1 mg = 1000 mcg.'));
      }
      perMl = sMg / i.strengthVolume;
      steps.push(step('Find the strength in 1 ml', fmtSmart(sMg) + ' mg \u00F7 ' + fmtSmart(i.strengthVolume) + ' ml = ' + fmtSmart(perMl) + ' mg per ml',
        'Divide the mg by the ml on the label to find how much is in every single ml.'));
    } else {
      var gramsIn100 = i.percent;
      var mgIn100 = gramsIn100 * 1000;
      perMl = mgIn100 / 100;
      steps.push(step('Read the percentage', fmtSmart(i.percent) + '% means ' + fmtSmart(gramsIn100) + ' g in 100 ml.', 'Per cent means per 100.'));
      steps.push(step('Change grams to mg', fmtSmart(gramsIn100) + ' g = ' + fmtSmart(mgIn100) + ' mg', '1 g = 1000 mg.'));
      steps.push(step('Find the strength in 1 ml', fmtSmart(mgIn100) + ' mg \u00F7 100 ml = ' + fmtSmart(perMl) + ' mg per ml',
        'Divide by 100 ml to find how much is in each ml. A shortcut: percentage \u00D7 10 = mg per ml.'));
    }

    var warnings = [];
    if (dir === 'toMl') {
      var amtMg = i.amount * FAMILIES.mass[normUnit(i.amountUnit)] / FAMILIES.mass.mg;
      if (normUnit(i.amountUnit) !== 'mg') {
        steps.push(step('Change the dose to mg', fmtSmart(i.amount) + ' ' + normUnit(i.amountUnit) + ' = ' + fmtSmart(amtMg) + ' mg', 'Use mg so the units match the strength.'));
      }
      steps.push(step('Formula', 'ml = Dose (mg) \u00F7 Strength (mg per ml)', 'This tells you how many ml hold the dose you want.'));
      var ml = amtMg / perMl;
      var mlR = Number(ml.toFixed(2));
      steps.push(step('Put in the numbers', fmtSmart(amtMg) + ' \u00F7 ' + fmtSmart(perMl) + ' = ' + fmtSmart(ml), 'Dose goes on top, strength goes underneath.'));
      var rpMg = type === 'label' ? sMg : mgIn100, rpMl = type === 'label' ? i.strengthVolume : 100;
      steps.push(step('Another way: ratio and proportion',
        fmtSmart(rpMg) + ' mg is in ' + fmtSmart(rpMl) + ' ml. ' + fmtSmart(amtMg) + ' mg is in x ml. x = ' + fmtSmart(amtMg) + ' \u00D7 ' + fmtSmart(rpMl) + ' \u00F7 ' + fmtSmart(rpMg) + ' = ' + fmtSmart(ml) + ' ml',
        'The same working in a different order. Write what you know on one line and what you want on the next, then cross-multiply and divide.'));
      steps.push(step('Answer', fmt(mlR) + ' ml', 'This is the volume that contains the dose.'));
      steps.push(step('Check it makes sense', fmt(mlR) + ' ml \u00D7 ' + fmtSmart(perMl) + ' mg per ml = ' + fmt(mlR * perMl) + ' mg',
        'Work backwards. You should get the dose you started with.'));
      if (Math.abs(ml - mlR) > 1e-9) warnings.push('The answer is rounded to 2 decimal places.');
      return { ok: true, label: 'Volume', answer: mlR, answerText: fmt(mlR) + ' ml', steps: steps, warnings: warnings };
    }

    steps.push(step('Formula', 'Amount (mg) = Volume (ml) \u00D7 Strength (mg per ml)', 'Each ml holds the strength, so multiply by the number of ml.'));
    var mg = i.volume * perMl;
    var mgR = Number(mg.toFixed(2));
    steps.push(step('Put in the numbers', fmtSmart(i.volume) + ' \u00D7 ' + fmtSmart(perMl) + ' = ' + fmtSmart(mg), 'Volume times the strength in each ml.'));
    var rqMg = type === 'label' ? sMg : mgIn100, rqMl = type === 'label' ? i.strengthVolume : 100;
    steps.push(step('Another way: ratio and proportion',
      fmtSmart(rqMg) + ' mg is in ' + fmtSmart(rqMl) + ' ml. x mg is in ' + fmtSmart(i.volume) + ' ml. x = ' + fmtSmart(i.volume) + ' \u00D7 ' + fmtSmart(rqMg) + ' \u00F7 ' + fmtSmart(rqMl) + ' = ' + fmtSmart(mg) + ' mg',
      'The same working in a different order. Write what you know on one line and what you want on the next, then cross-multiply and divide.'));
    steps.push(step('Answer', fmt(mgR) + ' mg', 'This is how much medicine is in that volume.'));
    steps.push(step('Check it makes sense', fmt(mgR) + ' mg \u00F7 ' + fmtSmart(perMl) + ' mg per ml = ' + fmt(mgR / perMl) + ' ml',
      'Work backwards. You should get the volume you started with.'));
    if (Math.abs(mg - mgR) > 1e-9) warnings.push('The answer is rounded to 2 decimal places.');
    return { ok: true, label: 'Amount', answer: mgR, answerText: fmt(mgR) + ' mg', steps: steps, warnings: warnings };
  }

  /* ---------------- decimal hours <-> hours and minutes ---------------- */
  function plural(n, one, many) { return fmt(n) + ' ' + (n === 1 ? one : many); }
  function hmLabel(h, m) {
    var parts = [];
    if (h > 0) parts.push(plural(h, 'hour', 'hours'));
    if (m > 0) parts.push(plural(m, 'minute', 'minutes'));
    return parts.length ? parts.join(' ') : '0 minutes';
  }

  // input = { mode:'toHM', decimalHours }  or  { mode:'toDecimal', hours, minutes }
  function convertTime(input) {
    var i = input || {};
    var steps = [];
    if (i.mode === 'toDecimal') {
      var h = i.hours === undefined ? 0 : i.hours, m = i.minutes === undefined ? 0 : i.minutes;
      if (!(typeof h === 'number' && isFinite(h) && h >= 0) || !(typeof m === 'number' && isFinite(m) && m >= 0) || h * 60 + m <= 0) {
        return { ok: false, errors: ['Enter hours and/or minutes (0 or more).'] };
      }
      var frac = m / 60;
      var dec = h + frac;
      steps.push(step('Read the question', 'Change ' + hmLabel(h, m) + ' into hours as a decimal.', 'Formulas such as volume \u00F7 time need the time in hours, written as a decimal.'));
      steps.push(step('Change the minutes to hours', fmtSmart(m) + ' \u00F7 60 = ' + fmt(frac) + ' hours', 'There are 60 minutes in 1 hour, so divide the minutes by 60.'));
      steps.push(step('Add the whole hours', fmtSmart(h) + ' + ' + fmt(frac) + ' = ' + fmt(dec) + ' hours', 'Add the whole hours and the part of an hour.'));
      steps.push(step('Answer', fmt(dec) + ' hours', 'This is the time in decimal hours.'));
      steps.push(step('Check it makes sense', fmt(dec) + ' hours: the part after the decimal point, ' + fmt(dec - Math.floor(dec)) + ' \u00D7 60 = ' + fmt((dec - Math.floor(dec)) * 60) + ' minutes.',
        'Work backwards. You should get your minutes again, allowing for rounding.'));
      var warn = Math.abs(dec - Number(dec.toFixed(2))) > 1e-9 ? ['The answer is rounded to 2 decimal places.'] : [];
      return { ok: true, label: 'Decimal hours', answer: Number(dec.toFixed(2)), answerText: fmt(dec) + ' hours', steps: steps, warnings: warn };
    }

    var d = i.decimalHours;
    if (!positive(d)) return { ok: false, errors: ['Enter the time in hours as a number above 0, for example 6.75.'] };
    var totalMin = Math.round(d * 60);
    var hh = Math.floor(totalMin / 60), mm = totalMin % 60;
    var part = d - Math.floor(d);
    steps.push(step('Read the question', 'Change ' + fmtSmart(d) + ' hours into hours and minutes.', 'The part after the decimal point is part of an hour, not minutes.'));
    steps.push(step('Take the whole hours', fmtSmart(Math.floor(d)) + ' hours', 'The number before the decimal point is the whole hours.'));
    steps.push(step('Change the decimal part to minutes', fmt(part) + ' \u00D7 60 = ' + fmt(part * 60) + ' minutes', 'There are 60 minutes in an hour, so multiply the decimal part by 60.'));
    steps.push(step('Answer', hmLabel(hh, mm), 'Put the whole hours and the minutes together.'));
    steps.push(step('Check it makes sense', fmt(hh) + ' hours + ' + fmt(mm) + ' \u00F7 60 = ' + fmt(hh + mm / 60) + ' hours',
      'Work backwards. You should get the decimal hours you started with.'));
    var warn2 = Math.abs(part * 60 - Math.round(part * 60)) > 1e-6 ? ['The minutes are rounded to the nearest whole minute.'] : [];
    return { ok: true, label: 'Hours and minutes', answer: totalMin, answerText: hmLabel(hh, mm), steps: steps, warnings: warn2 };
  }

  return { convertUnit: convertUnit, convertMgMl: convertMgMl, convertTime: convertTime, fmtSmart: fmtSmart };
}));
