/* NurseDose GH - question kinds. Every practice or exam question has a kind:
     dose (default)  weight  mgml  unit  time  iv  child  safe  drip  halflife  recon  dilute  arith  multi
   recon  = reconstitution: a powder in a vial mixed with a diluent (js/reconstitute.js)
   dilute = dilution: a weaker liquid made from a stronger one (js/dilute.js)
   arith  = one worked sum (used inside multi-step questions), e.g. "50 × 22 ÷ 4"
   multi  = a question in parts (a), (b), (c); each part is a question of another kind
   This file knows how to show the text, name the answer unit, and solve each kind.
   Works in the browser and in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./calculator.js'), require('./weight.js'), require('./convert.js'), require('./iv.js'), require('./childdose.js'), require('./safedose.js'), require('./drip.js'), require('./halflife.js'), require('./reconstitute.js'), require('./dilute.js'));
  } else {
    root.NurseDose = root.NurseDose || {};
    var N = root.NurseDose;
    root.NurseDose.qkinds = factory(N.calculator, N.weight, N.convert, N.iv, N.childdose, N.safedose, N.drip, N.halflife, N.reconstitute, N.dilute);
  }
}(typeof self !== 'undefined' ? self : this, function (calc, weight, convert, iv, child, safe, drip, halflife, recon, dilute) {

  var LETTERS = 'abcdefgh';
  function kindOf(q) { return q.kind || 'dose'; }

  /* ---------- parts of a multi-step question ---------- */
  function partQuestion(q, i) {
    var p = q.parts[i];
    var pq = {};
    Object.keys(p).forEach(function (k) { pq[k] = p[k]; });
    pq.id = q.id + '-' + LETTERS[i];
    pq.drug = q.drug;
    pq.category = q.category;
    pq.status = q.status;
    pq.text = p.ask;
    pq.traps = p.traps || [];
    pq.partOf = q.id;
    pq.expected = solvedNumber(pq);
    return pq;
  }
  function parts(q) { return (q.parts || []).map(function (p, i) { return partQuestion(q, i); }); }

  function text(q) {
    var k = kindOf(q);
    if (k === 'multi') {
      return q.text + ' ' + q.parts.map(function (p, i) { return '(' + LETTERS[i] + ') ' + p.ask; }).join(' ');
    }
    if (k !== 'dose') return q.text;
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
    var k = kindOf(q);
    if (k === 'dose') return q.form === 'tablet' ? 'tablets' : 'ml';
    if (k === 'multi') return unit(q.parts[q.parts.length - 1]);
    return q.unit;
  }

  /* One worked sum. input = { expr: '50 * 22 / 4', steps: ['…'], why } */
  function arith(q) {
    var i = q.input || {};
    var expr = String(i.expr || '');
    if (!/^[0-9+\-*\/(). ]+$/.test(expr)) return { ok: false, errors: ['This sum cannot be worked out.'] };
    var v;
    try { v = Function('"use strict"; return (' + expr + ')')(); } catch (e) { return { ok: false, errors: ['This sum cannot be worked out.'] }; }
    if (!isFinite(v)) return { ok: false, errors: ['This sum cannot be worked out.'] };
    var answer = Number(v.toFixed(2));
    var shown = expr.replace(/\*/g, '×').replace(/\//g, '÷');
    var steps = (i.steps || []).map(function (t, n) { return { title: 'Step ' + (n + 1), text: t, why: '' }; });
    steps.push({ title: 'Work it out', text: shown + ' = ' + calc.fmt(answer), why: i.why || 'Do the multiplying and dividing from left to right.' });
    steps.push({ title: 'Answer', text: calc.fmt(answer) + ' ' + (q.unit || ''), why: '' });
    return { ok: true, label: 'Answer', answer: answer, answerText: calc.fmt(answer) + ' ' + (q.unit || ''), steps: steps, warnings: [], errors: [] };
  }

  function partAnswerText(pq, r) { return pq.kind === 'safe' ? calc.fmt(pq.expected) + ' ' + pq.unit : r.answerText; }

  /* A multi-step question shown as one: each part becomes a step. */
  function multi(q) {
    var ps = parts(q), steps = [], last = null;
    for (var i = 0; i < ps.length; i++) {
      var r = solve(ps[i]);
      if (!r.ok) return { ok: false, errors: ['Part ' + LETTERS[i] + ': ' + (r.errors || []).join(' ')] };
      steps.push({ title: 'Part (' + LETTERS[i] + ')', text: ps[i].ask + ' → ' + partAnswerText(ps[i], r),
        why: (r.steps || []).filter(function (s) { return /formula|put in|work|^\d\./i.test(s.title); }).map(function (s) { return s.text; }).slice(0, 2).join(' · ') });
      last = { r: r, q: ps[i] };
    }
    return { ok: true, label: 'Final answer', answer: last.q.expected, answerText: partAnswerText(last.q, last.r), steps: steps, warnings: [], errors: [] };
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
      case 'halflife': return halflife.calculateHalfLife(q.input);
      case 'recon': return recon ? recon.calculateReconstitution(q.input) : { ok: false, errors: ['The reconstitution tool has not loaded.'] };
      case 'dilute': return dilute ? dilute.calculateDilution(q.input) : { ok: false, errors: ['The dilution tool has not loaded.'] };
      case 'arith': return arith(q);
      case 'multi': return multi(q);
      default: return calc.calculateDose(q);
    }
  }

  // The number the calculator gives for this question (used by tests to check the stored answer).
  function solvedNumber(q) {
    var k = kindOf(q);
    if (k === 'multi') { var ps = parts(q); return ps.length ? ps[ps.length - 1].expected : NaN; }
    var r = solve(q);
    if (!r.ok) return NaN;
    if (k === 'weight' || k === 'mgml') return parseFloat(r.answerText);
    if (k === 'safe') return (q.end || q.ask) === 'low' ? r.low : r.high;
    return Number(Number(r.answer).toFixed(2));
  }

  // Which screen holds the matching tool.
  function tool(q) {
    var k = kindOf(q);
    if (k === 'multi') return tool(q.parts[q.parts.length - 1]);
    return { dose: 'calculator', weight: 'weight', mgml: 'convert', unit: 'convert', time: 'convert', iv: 'iv', child: 'child', safe: 'weight', drip: 'iv', halflife: 'convert', recon: 'reconstitute', dilute: 'dilute', arith: 'calculator' }[k];
  }

  return { kindOf: kindOf, text: text, unit: unit, solve: solve, solvedNumber: solvedNumber, tool: tool, parts: parts, partQuestion: partQuestion, LETTERS: LETTERS };
}));
