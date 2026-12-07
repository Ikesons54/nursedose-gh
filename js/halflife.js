/* NurseDose GH - half-life: how much drug is left in the body.
     Number of half-lives = Time ÷ Half-life
     Amount left = Starting amount × (½) to the power of the number of half-lives
   With a whole number of half-lives, the steps simply halve the amount again and again,
   the way the study guide teaches it. Works in the browser and in Node. For learning only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.NurseDose = root.NurseDose || {}; root.NurseDose.halflife = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {

  var UNITS = ['mg', 'mcg', 'g', 'units', 'ml'];
  function fmt(n) { return String(Number(n.toFixed(2))); }
  function positive(n) { return typeof n === 'number' && isFinite(n) && n > 0; }
  function step(title, text, why) { return { title: title, text: text, why: why }; }
  var TO_H = { hours: 1, minutes: 1 / 60, days: 24 };

  /* input = { amount, unit, halfLife, halfLifeUnit, time, timeUnit } */
  function calculateHalfLife(input) {
    var i = input || {};
    var errors = [];
    var unit = String(i.unit || 'mg').toLowerCase();
    var hu = i.halfLifeUnit || 'hours', tu = i.timeUnit || 'hours';
    if (!positive(i.amount)) errors.push('Enter the starting amount as a number above 0.');
    if (UNITS.indexOf(unit) === -1) errors.push('Choose a unit for the amount.');
    if (!positive(i.halfLife)) errors.push('Enter the half-life as a number above 0.');
    if (!(typeof i.time === 'number' && isFinite(i.time) && i.time >= 0)) errors.push('Enter the time that has passed (0 or more).');
    if (!TO_H[hu] || !TO_H[tu]) errors.push('Choose hours, minutes or days.');
    if (errors.length) return { ok: false, errors: errors };

    var steps = [], warnings = [];
    var hl = i.halfLife * TO_H[hu], t = i.time * TO_H[tu];
    steps.push(step('Read the question', 'Starting amount: ' + fmt(i.amount) + ' ' + unit + '. Half-life: ' + fmt(i.halfLife) + ' ' + hu + '. Time passed: ' + fmt(i.time) + ' ' + tu + '.',
      'The half-life is the time it takes for half of the drug to leave the body.'));
    if (hu !== tu) {
      steps.push(step('Use the same time unit', 'Half-life = ' + fmt(hl) + ' hours. Time = ' + fmt(t) + ' hours.', 'Both times must be in the same unit before you divide.'));
    }
    var n = t / hl;
    steps.push(step('1. Number of half-lives', fmt(t) + ' ÷ ' + fmt(hl) + ' = ' + fmt(n), 'Number of half-lives = Time ÷ Half-life.'));
    var left = i.amount * Math.pow(0.5, n);
    var whole = Math.abs(n - Math.round(n)) < 1e-9 && Math.round(n) <= 10;
    if (whole) {
      var a = i.amount, chain = [fmt(a)];
      for (var k = 0; k < Math.round(n); k++) { a = a / 2; chain.push(fmt(a)); }
      steps.push(step('2. Halve it ' + Math.round(n) + (Math.round(n) === 1 ? ' time' : ' times'), chain.join(' → ') + ' ' + unit,
        'After each half-life, half of what was there is left.'));
    } else {
      steps.push(step('Formula', 'Amount left = Starting amount × (½) to the power of ' + fmt(n), 'The number of half-lives is not a whole number, so use the power key on your calculator: 0.5 ^ ' + fmt(n) + ' = ' + String(Number(Math.pow(0.5, n).toFixed(4))) + '.'));
      steps.push(step('2. Put in the numbers', fmt(i.amount) + ' × ' + String(Number(Math.pow(0.5, n).toFixed(4))) + ' = ' + fmt(left), 'Multiply the starting amount by that fraction.'));
    }
    var answer = Number(left.toFixed(2));
    steps.push(step('Answer', fmt(answer) + ' ' + unit + ' left', 'This is how much is still in the body.'));
    steps.push(step('Check it makes sense', 'After ' + fmt(n) + ' half-lives, less than ' + (n >= 1 ? 'half' : 'all') + ' of the drug is left: ' + fmt(answer) + ' of ' + fmt(i.amount) + ' ' + unit + '.',
      'The amount gets smaller every half-life but never quite reaches zero.'));
    var pct = Number((left / i.amount * 100).toFixed(2));
    return { ok: true, label: 'Amount left', answer: answer, unit: unit, halfLives: Number(n.toFixed(4)), percentLeft: pct,
      answerText: fmt(answer) + ' ' + unit, extra: pct + '% of the dose is left', steps: steps, warnings: warnings, errors: [] };
  }

  return { calculateHalfLife: calculateHalfLife };
}));
