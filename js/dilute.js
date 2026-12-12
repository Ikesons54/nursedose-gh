/* NurseDose GH - dilution: making a weaker liquid from a stronger one by adding more diluent.
     Stock strength × Stock volume = Final strength × Final volume
   The student types three of the four numbers and chooses which one to find. Strengths can be
   written as mg per ml, g per ml, mcg per ml, units per ml, a percentage (grams in 100 ml) or a
   ratio ("1 in 1000"). This module never supplies a strength, a volume or a diluent: every number
   comes from the order, the label or the product information. Works in the browser and in Node.
   For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.dilute = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  // every strength is changed to mg per ml (or units per ml) to compare like with like
  var UNITS = {
    'mg/ml': { label: 'mg per ml', kind: 'mass', toBase: function (v) { return v; }, fromBase: function (x) { return x; } },
    'g/ml': { label: 'g per ml', kind: 'mass', toBase: function (v) { return v * 1000; }, fromBase: function (x) { return x / 1000; } },
    'mcg/ml': { label: 'mcg per ml', kind: 'mass', toBase: function (v) { return v / 1000; }, fromBase: function (x) { return x * 1000; } },
    'units/ml': { label: 'units per ml', kind: 'units', toBase: function (v) { return v; }, fromBase: function (x) { return x; } },
    // a % solution is that many grams in 100 ml: 1% = 1 g in 100 ml = 10 mg per ml
    '%': { label: '%', kind: 'mass', toBase: function (v) { return v * 10; }, fromBase: function (x) { return x / 10; } },
    // a ratio "1 in N" is 1 g in N ml: 1 in 1000 = 1000 mg in 1000 ml = 1 mg per ml
    'ratio': { label: 'ratio', kind: 'mass', toBase: function (v) { return 1000 / v; }, fromBase: function (x) { return 1000 / x; } }
  };
  var FINDS = ['stockVolume', 'finalVolume', 'finalStrength', 'stockStrength'];

  function fmt(n, dp) {
    var s = String(Number(n.toFixed(dp === undefined ? 2 : dp)));
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
  function strengthText(v, u, dp) {
    if (u === 'ratio') return '1 in ' + fmt(v, dp === undefined ? 4 : dp);
    if (u === '%') return fmt(v, dp === undefined ? 4 : dp) + '%';
    return fmt(v, dp === undefined ? 4 : dp) + ' ' + UNITS[u].label;
  }
  function positive(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function step(title, text, why) { return { title: title, text: text, why: why }; }
  function close(a, b) { return Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)); }

  /*
    input = {
      find: 'stockVolume' | 'finalVolume' | 'finalStrength' | 'stockStrength',
      stockStrength, stockUnit, stockVolume (ml), finalStrength, finalUnit, finalVolume (ml)
    }
    Give the three numbers that are known; the one named in find is worked out. The unit of the
    strength being found is the unit the answer is written in.
    returns { ok:true, find, answer, answerText, diluentToAdd, diluentText, workUnit, steps[], warnings[] }
         or { ok:false, errors[] }
  */
  function calculateDilution(input) {
    var i = input || {};
    var errors = [];
    var find = i.find;
    if (FINDS.indexOf(find) === -1) errors.push('Choose what to find.');
    var su = UNITS[i.stockUnit], fu = UNITS[i.finalUnit];
    if (!su) errors.push('Choose the unit of the stock strength.');
    if (!fu) errors.push('Choose the unit of the final strength.');
    if (su && fu && su.kind !== fu.kind) errors.push('Units cannot be changed into mg, g or mcg. Both strengths must be in units per ml, or both in mass (mg, g, mcg, a percentage or a ratio).');

    if (find !== 'stockStrength' && !positive(i.stockStrength)) errors.push('Enter the stock strength as a number above 0.');
    if (find !== 'finalStrength' && !positive(i.finalStrength)) errors.push('Enter the final strength as a number above 0.');
    if (find !== 'stockVolume' && !positive(i.stockVolume)) errors.push('Enter the volume of stock (ml) as a number above 0.');
    if (find !== 'finalVolume' && !positive(i.finalVolume)) errors.push('Enter the final volume (ml) as a number above 0.');
    [['stockStrength', 'stockUnit', 'stock'], ['finalStrength', 'finalUnit', 'final']].forEach(function (p) {
      if (i[p[1]] === '%' && positive(i[p[0]]) && i[p[0]] > 100 && find !== p[0]) errors.push('A percentage strength cannot be more than 100%.');
    });
    if (errors.length) return { ok: false, errors: errors };

    var s1 = find === 'stockStrength' ? null : su.toBase(i.stockStrength);
    var s2 = find === 'finalStrength' ? null : fu.toBase(i.finalStrength);
    var v1 = find === 'stockVolume' ? null : i.stockVolume;
    var v2 = find === 'finalVolume' ? null : i.finalVolume;

    if (s1 !== null && s2 !== null && s2 > s1 && !close(s1, s2)) errors.push('The final strength cannot be stronger than the stock. A dilution makes a liquid weaker. Read the numbers again.');
    if (v1 !== null && v2 !== null && v2 < v1) errors.push('The final volume cannot be less than the volume of stock used. Read the numbers again.');
    if (errors.length) return { ok: false, errors: errors };

    var steps = [], warnings = [];
    var workUnit = su.kind === 'units' ? 'units' : 'mg';
    var perMl = workUnit + ' per ml';

    var read = [];
    if (find !== 'stockStrength') read.push('Stock strength: ' + strengthText(i.stockStrength, i.stockUnit));
    if (find !== 'stockVolume') read.push('Volume of stock: ' + fmt(i.stockVolume) + ' ml');
    if (find !== 'finalStrength') read.push('Final strength: ' + strengthText(i.finalStrength, i.finalUnit));
    if (find !== 'finalVolume') read.push('Final volume: ' + fmt(i.finalVolume) + ' ml');
    var findNames = { stockVolume: 'the volume of stock to use', finalVolume: 'the final volume', finalStrength: 'the final strength', stockStrength: 'the stock strength' };
    steps.push(step('Read the order and the label', read.join('. ') + '. To find: ' + findNames[find] + '.',
      'Every number comes from the order, the label or the product information. Write down the three you know and the one you want.'));

    var changed = [];
    if (find !== 'stockStrength' && i.stockUnit !== 'mg/ml' && i.stockUnit !== 'units/ml') changed.push(strengthText(i.stockStrength, i.stockUnit) + ' = ' + fmt(s1, 4) + ' ' + perMl);
    if (find !== 'finalStrength' && i.finalUnit !== 'mg/ml' && i.finalUnit !== 'units/ml') changed.push(strengthText(i.finalStrength, i.finalUnit) + ' = ' + fmt(s2, 4) + ' ' + perMl);
    if (changed.length) {
      steps.push(step('Write both strengths in ' + perMl, changed.join('. '),
        'You can only compare strengths written the same way. A percentage is grams in 100 ml (1% = 10 mg per ml). A ratio "1 in N" is 1 g in N ml (1 in 1000 = 1 mg per ml). 1 g = 1000 mg and 1 mg = 1000 mcg.'));
    }

    steps.push(step('Formula', 'Stock strength × Stock volume = Final strength × Final volume',
      'The amount of drug stays the same when you add diluent. Only the liquid around it increases. So the drug in the stock you use equals the drug in the final liquid.'));

    var raw, answer, answerText, rearr, work;
    if (find === 'stockVolume') {
      raw = s2 * v2 / s1;
      answer = Number(raw.toFixed(2)); answerText = fmt(answer) + ' ml of stock';
      rearr = 'Stock volume = Final strength × Final volume ÷ Stock strength';
      work = fmt(s2, 4) + ' × ' + fmt(v2) + ' ÷ ' + fmt(s1, 4) + ' = ' + fmt(raw, 4) + ' ml';
      v1 = raw;
    } else if (find === 'finalVolume') {
      raw = s1 * v1 / s2;
      answer = Number(raw.toFixed(2)); answerText = fmt(answer) + ' ml final volume';
      rearr = 'Final volume = Stock strength × Stock volume ÷ Final strength';
      work = fmt(s1, 4) + ' × ' + fmt(v1) + ' ÷ ' + fmt(s2, 4) + ' = ' + fmt(raw, 4) + ' ml';
      v2 = raw;
    } else if (find === 'finalStrength') {
      raw = s1 * v1 / v2;
      s2 = raw;
      var fs = fu.fromBase(raw);
      answer = Number(fs.toFixed(4)); answerText = strengthText(fs, i.finalUnit);
      rearr = 'Final strength = Stock strength × Stock volume ÷ Final volume';
      work = fmt(s1, 4) + ' × ' + fmt(v1) + ' ÷ ' + fmt(v2) + ' = ' + fmt(raw, 4) + ' ' + perMl;
      raw = fs;
    } else {
      raw = s2 * v2 / v1;
      s1 = raw;
      var ss = su.fromBase(raw);
      answer = Number(ss.toFixed(4)); answerText = strengthText(ss, i.stockUnit);
      rearr = 'Stock strength = Final strength × Final volume ÷ Stock volume';
      work = fmt(s2, 4) + ' × ' + fmt(v2) + ' ÷ ' + fmt(v1) + ' = ' + fmt(raw, 4) + ' ' + perMl;
      raw = ss;
    }
    steps.push(step('Rearrange for what you want', rearr, 'Divide both sides by the number that is next to the one you want to find.'));
    steps.push(step('Put in the numbers', work, 'Keep the full number for the next step and round only the answer.'));
    if (find === 'finalStrength' && i.finalUnit !== 'mg/ml' && i.finalUnit !== 'units/ml') {
      steps.push(step('Write the answer the way you chose', fmt(s2, 4) + ' ' + perMl + ' = ' + answerText,
        'Change back from ' + perMl + ' to the form you asked for.'));
    }
    if (find === 'stockStrength' && i.stockUnit !== 'mg/ml' && i.stockUnit !== 'units/ml') {
      steps.push(step('Write the answer the way you chose', fmt(s1, 4) + ' ' + perMl + ' = ' + answerText,
        'Change back from ' + perMl + ' to the form you asked for.'));
    }
    steps.push(step('Answer', answerText, 'This is the number you set out to find.'));

    var drugStock = s1 * v1, drugFinal = s2 * v2;
    steps.push(step('Check it makes sense',
      'Drug in the stock: ' + fmt(s1, 4) + ' × ' + fmt(v1, 4) + ' = ' + fmt(drugStock, 4) + ' ' + workUnit + '. Drug in the final liquid: ' + fmt(s2, 4) + ' × ' + fmt(v2, 4) + ' = ' + fmt(drugFinal, 4) + ' ' + workUnit + '.',
      'Work backwards. Both sides must hold the same amount of drug. The final liquid is weaker, and there is more of it.'));

    var diluent = v2 - v1;
    var diluentText = null;
    if (diluent > 1e-9) {
      diluentText = 'Diluent to add: ' + fmt(diluent) + ' ml';
      steps.push(step('Find the diluent to add', fmt(v2, 4) + ' ml − ' + fmt(v1, 4) + ' ml = ' + fmt(diluent, 4) + ' ml',
        'The final volume minus the stock you use is the diluent to add, when the stock and the diluent mix to give the full final volume. Which diluent to use comes from the order, the label or the product information.'));
      warnings.push('Which diluent to use comes from the order, the label or the product information. This screen only works out how much.');
    } else {
      warnings.push('The final strength equals the stock strength, so nothing is diluted.');
    }
    if (find === 'finalStrength' || find === 'stockStrength') {
      if (Math.abs(raw - answer) > 1e-9) warnings.push('The answer is rounded to 4 decimal places.');
    } else if (Math.abs(raw - answer) > 1e-9) warnings.push('The answer is rounded to 2 decimal places.');

    return { ok: true, find: find, answer: answer, answerText: answerText,
      diluentToAdd: diluentText ? Number(diluent.toFixed(2)) : 0, diluentText: diluentText,
      workUnit: workUnit, steps: steps, warnings: warnings };
  }

  return { calculateDilution: calculateDilution, UNITS: UNITS, FINDS: FINDS, fmt: fmt };
}));
