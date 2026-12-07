/* NurseDose GH - question kinds. Every practice or exam question has a kind:
     dose (default)  weight  mgml  unit  time  iv  child  safe  drip
   This file knows how to show the text, name the answer unit, and solve each kind.
   Works in the browser and in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./calculator.js'), require('./weight.js'), require('./convert.js'), require('./iv.js'), require('./childdose.js'), require('./safedose.js'), require('./drip.js'));
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.qkinds = factory(root.NurseDose.calculator, root.NurseDose.weight, root.NurseDose.convert, root.NurseDose.iv, root.NurseDose.childdose, root.NurseDose.safedose, root.NurseDose.drip);
  }
}(typeof self !== 'undefined' ? self : this, function (calc, weight, convert, iv, child, safe, drip) {

  function kindOf(q) { return q.kind || 'dose'; }

  function text(q) {
    if (kindOf(q) !== 'dose') return q.text;
    var f = calc.fmt;
    if (q.form === 'tablet') {
      return 'Give ' + f(q.ordered) + ' ' + q.orderedUnit + ' of ' + q.drug.toLowerCase() +
        '. The dose on hand is ' + f(q.stock) + ' ' + q.stockUnit + ' tablets. How many tablets do you give?';
    }
    return 'Give ' + f(q.ordered) + ' ' + q.orderedUnit + ' of ' + q.drug.toLowerCase() +
      '. The dose on hand is ' + f(q.stock) + ' ' + q.stockUnit + ' in ' + f(q.volume) +
      ' ml. How many ml do you give?';
  }

  // The unit written next to the answer box.
  function unit(q) {
    if (kindOf(q) === 'dose') return q.form === 'tablet' ? 'tablets' : 'ml';
    return q.unit;
  }

  // Run the matching calculator. Returns { ok, answerText, steps, warnings, ... }
  function solve(q) {
    switch (kindOf(q)) {
      case 'weight': return weight.calculateWeightDose(q.input);
      case 'mgml': return convert.convertMgMl(q.input);
      case 'unit': return convert.convertUnit(q.input.value, q.input.from, q.input.to);
      case 'time': return convert.convertTime(q.input);
      case 'iv': return iv.calculateIV(q.input);
      case 'child': return child.calculateChildDose(q.input);
      case 'safe': return safe.checkSafeDose(q.input);
      case 'drip': return drip.calculateDrip(q.input);
      default: return calc.calculateDose(q);
    }
  }

  // The number the calculator gives for this question (used by tests to check the stored answer).
  function solvedNumber(q) {
    var r = solve(q);
    if (!r.ok) return NaN;
    var k = kindOf(q);
    if (k === 'weight' || k === 'mgml') return parseFloat(r.answerText);
    if (k === 'safe') return q.ask === 'low' ? r.low : r.high;
    return Number(Number(r.answer).toFixed(2));
  }

  // Which screen holds the matching tool.
  function tool(q) {
    return { dose: 'calculator', weight: 'weight', mgml: 'convert', unit: 'convert', time: 'convert', iv: 'iv', child: 'child', safe: 'weight', drip: 'iv' }[kindOf(q)];
  }

  return { kindOf: kindOf, text: text, unit: unit, solve: solve, solvedNumber: solvedNumber, tool: tool };
}));
