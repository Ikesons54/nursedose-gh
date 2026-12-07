/* NurseDose GH - dose calculator. Works in the browser and in Node.
   Formula:  dose to give = Desired dose / Dose on hand x Quantity  (also called Ordered / Stock x Volume)
   For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./units.js'));
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.calculator = factory(root.NurseDose.units);
  }
}(typeof self !== 'undefined' ? self : this, function (units) {

  // Show up to 2 decimal places and drop trailing zeros: 2.50 -> 2.5, 1.00 -> 1
  function fmt(n) {
    return String(Number(n.toFixed(2)));
  }

  function isPositiveNumber(n) {
    return typeof n === 'number' && isFinite(n) && n > 0;
  }

  function step(title, text, why) {
    return { title: title, text: text, why: why };
  }

  /*
    input = {
      form: 'liquid' | 'tablet'      (default 'liquid')
      ordered: number, orderedUnit: 'mg' | 'g' | 'mcg' | other
      stock: number,   stockUnit: same options
      volume: number                  (ml in the bottle/ampoule; not used for tablets)
    }
    returns { ok:true, answer, answerText, unit, steps[], warnings[] }
         or { ok:false, errors[] }
    Each step is { title, text, why }.
  */
  function calculateDose(input) {
    var errors = [];
    var form = input && input.form === 'tablet' ? 'tablet' : 'liquid';
    var ordered = input ? input.ordered : NaN;
    var stock = input ? input.stock : NaN;
    var volume = form === 'tablet' ? 1 : (input ? input.volume : NaN);

    if (!isPositiveNumber(ordered)) errors.push('Enter the desired dose as a number above 0.');
    if (!isPositiveNumber(stock)) errors.push('Enter the dose on hand as a number above 0.');
    if (form === 'liquid' && !isPositiveNumber(volume)) errors.push('Enter the quantity (ml) as a number above 0.');

    var orderedUnit = units.normalize(input && input.orderedUnit);
    var stockUnit = units.normalize(input && input.stockUnit);
    if (!orderedUnit || !stockUnit) errors.push('Choose a unit for both the desired dose and the dose on hand.');

    if (errors.length) return { ok: false, errors: errors };

    // Put the ordered dose into the same unit as the stock.
    var conv = units.convert(ordered, orderedUnit, stockUnit);
    if (!conv.ok) return { ok: false, errors: [conv.error] };

    var orderedInStock = conv.value;
    var raw = orderedInStock / stock * volume;
    var answer = Number(raw.toFixed(2));
    var warnings = [];
    var steps = [];
    var isTablet = form === 'tablet';

    var stockText = isTablet
      ? fmt(stock) + ' ' + stockUnit + ' in each tablet'
      : fmt(stock) + ' ' + stockUnit + ' in every ' + fmt(volume) + ' ml';

    steps.push(step(
      'Read the question',
      'Desired dose: ' + fmt(ordered) + ' ' + orderedUnit + '. Dose on hand: ' + stockText + '.',
      'The desired dose is what the doctor ordered. The dose on hand is what the label says the medicine contains (the stock).'
    ));

    if (conv.converted) {
      steps.push(step(
        'Make the units match',
        fmt(ordered) + ' ' + orderedUnit + ' = ' + fmt(orderedInStock) + ' ' + stockUnit,
        'You can only compare like with like. Remember: 1 g = 1000 mg and 1 mg = 1000 mcg. Change the desired dose to the unit on the label.'
      ));
    }

    if (isTablet) {
      steps.push(step(
        'Formula',
        'Desired dose \u00F7 Dose on hand = number of tablets',
        'This tells you how many tablets or capsules hold the dose that was ordered. Also called Ordered \u00F7 Stock.'
      ));
      steps.push(step(
        'Put in the numbers',
        fmt(orderedInStock) + ' \u00F7 ' + fmt(stock),
        'The desired dose goes on top, the dose on hand goes underneath.'
      ));
    } else {
      steps.push(step(
        'Formula',
        'Desired dose \u00F7 Dose on hand \u00D7 Quantity',
        'Desired dose \u00F7 Dose on hand tells you what fraction of the stock you need. Multiplying by the quantity turns that fraction into ml. Also called Ordered \u00F7 Stock \u00D7 Volume.'
      ));
      steps.push(step(
        'Put in the numbers',
        fmt(orderedInStock) + ' \u00F7 ' + fmt(stock) + ' \u00D7 ' + fmt(volume),
        'The desired dose goes on top, the dose on hand goes underneath, then multiply by the quantity (the ml the dose on hand comes in).'
      ));
    }

    var unitLabel = isTablet ? (answer === 1 ? 'tablet' : 'tablets') : 'ml';
    var answerText = fmt(answer) + ' ' + unitLabel;
    var inUnit = isTablet ? (answer === 1 ? ' tablet' : ' tablets') : ' ml';
    steps.push(step('Another way: ratio and proportion',
      fmt(stock) + ' ' + stockUnit + ' is in ' + fmt(volume) + (isTablet ? (volume === 1 ? ' tablet' : ' tablets') : ' ml') + '. ' +
      fmt(orderedInStock) + ' ' + stockUnit + ' is in x' + (isTablet ? ' tablets' : ' ml') + '. x = ' + fmt(orderedInStock) + ' \u00D7 ' + fmt(volume) + ' \u00F7 ' + fmt(stock) + ' = ' + fmt(answer) + inUnit,
      'The same working in a different order. The amount you want is to the stock amount as the answer is to its volume. Cross-multiply, then divide.'));
    steps.push(step('Answer', answerText, 'This is the amount to give.'));

    // Does the answer make sense? Compare the order with one full stock unit.
    var ratio = orderedInStock / stock;
    var oneUnit = isTablet ? 'one tablet' : 'the full ' + fmt(volume) + ' ml';
    var sense;
    if (Math.abs(ratio - 1) < 1e-9) {
      sense = 'The desired dose is the same as the dose on hand, so you give ' + oneUnit + '.';
    } else if (ratio < 1) {
      sense = 'The desired dose is less than the dose on hand, so you give less than ' + oneUnit + '. ' + answerText + ' fits that.';
    } else {
      sense = 'The desired dose is more than the dose on hand, so you give more than ' + oneUnit + '. ' + answerText + ' fits that.';
    }
    steps.push(step(
      'Check it makes sense',
      sense,
      'Always ask: is this answer sensible? A quick check can catch a wrong decimal point.'
    ));

    if (Math.abs(raw - answer) > 1e-9) {
      warnings.push('The answer is rounded to 2 decimal places.');
    }
    if (isTablet && Math.round(answer * 2) !== answer * 2) {
      warnings.push('Tablets are usually given whole or as a half. Re-check the numbers and ask your tutor.');
    }
    if (answer <= 0) {
      warnings.push('The answer rounds to 0. Re-check the numbers.');
    }

    return { ok: true, answer: answer, answerText: answerText, unit: unitLabel, steps: steps, warnings: warnings };
  }

  return { calculateDose: calculateDose, fmt: fmt };
}));
