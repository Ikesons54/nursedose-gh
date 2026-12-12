/* NurseDose GH - question levels, fresh-number questions, lesson sets and mastery.
   No screens here: only the logic, so it can be tested in Node.
     levelOf(q)           'easy' | 'intermediate' | 'difficult'
     variant(q, level)    the same kind of question with fresh numbers (or null)
     makeSet(opts)        a list of questions for a practice session
     lessonSet(bank, spec) a short set for the end of a lesson
     mastery*             wrong answers come back until they are right twice
   Fresh-number questions keep the medicine, its stock strength and its dose per kg from a
   question in the bank (for reconstitution and dilution: the vial label and the stock strength). Only the ordered amount, the weight, the volume or the time changes,
   so the app never invents a new dose rule. Works in the browser and in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./qkinds.js'), require('./calculator.js'));
  } else {
    root.NurseDose = root.NurseDose || {};
    root.NurseDose.drills = factory(root.NurseDose.qkinds, root.NurseDose.calculator);
  }
}(typeof self !== 'undefined' ? self : this, function (kinds, calc) {

  var LEVELS = ['easy', 'intermediate', 'difficult'];
  var LEVEL_NAMES = { easy: 'Easy', intermediate: 'Intermediate', difficult: 'Difficult' };
  var TO_MG = { g: 1000, mg: 1, mcg: 0.001 };

  function fmt(n) { return calc.fmt(n); }
  function round(n, dp) { var p = Math.pow(10, dp); return Math.round(n * p) / p; }
  function exactTo(n, dp) { return Math.abs(round(n, dp) - n) < 1e-9; }
  function decimals(n) { for (var d = 0; d < 6; d++) if (exactTo(n, d)) return d; return 6; }
  function pick(list, rand) { return list[Math.floor(rand() * list.length)]; }
  function range(a, b, step) { var out = []; for (var x = a; x <= b + 1e-9; x += step) out.push(round(x, 4)); return out; }
  function shuffle(list, rand) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- levels ---------- */
  function score(q) {
    var k = kinds.kindOf(q), s = 0, inp = q.input || {};
    var ans = q.expected;
    if (k === 'dose') {
      if (q.orderedUnit !== q.stockUnit) s++;
      if (!exactTo(ans, 0)) s++;
      if (!exactTo(ans * 2, 0)) s++;               // not a whole or a half
    } else if (k === 'weight') {
      if (inp.weightUnit !== 'kg') s++;
      if (inp.basis === 'day' && inp.dosesPerDay > 1) s++;
      if (inp.stock) s++;
    } else if (k === 'mgml') {
      if (inp.strengthType === 'percent') s++;
      if (inp.amountUnit && inp.strengthUnit && inp.amountUnit !== inp.strengthUnit) s++;
      if (!exactTo(ans, 0)) s++;
    } else if (k === 'halflife') {
      s = 1;
      var n = inp.time / inp.halfLife;
      if ((inp.halfLifeUnit || 'hours') !== (inp.timeUnit || 'hours') || Math.abs(n - Math.round(n)) > 1e-9) s++;
    } else if (k === 'safe') {
      s = 1;
      if (inp.weightUnit === 'lb') s++;
    } else if (k === 'drip') {
      s = 1;
      if (inp.perKg || inp.drugUnit !== inp.doseUnit) s++;
    } else if (k === 'recon') {
      if (inp.desiredUnit && inp.desiredUnit !== inp.vialUnit) s++;
      if (inp.finalVolume && inp.diluentVolume && inp.finalVolume !== inp.diluentVolume) s++;
      if (!exactTo(ans, 1)) s++;
    } else if (k === 'dilute') {
      if (inp.stockUnit !== inp.finalUnit || ['%', 'ratio'].indexOf(inp.stockUnit) !== -1) s++;
      if (inp.find === 'finalStrength' || inp.find === 'stockStrength') s++;
      if (!exactTo(ans, 0)) s++;
    } else if (k === 'child') {
      if (inp.rule === 'bsa') s++;
      if (inp.rule === 'clark' && inp.weightUnit === 'kg') s++;
      if (!exactTo(ans, 0)) s++;
    } else if (k === 'iv') {
      if (inp.mode === 'drops') s++;
      if (inp.minutes) s++;
      if (!exactTo(ans, 0)) s++;
    } else {
      s = exactTo(ans, 0) && exactTo(inp.value || 0, 0) ? 0 : 1;
      if (decimals(ans) >= 2) s++;
    }
    return s;
  }
  function levelOf(q) {
    if (q.level && LEVELS.indexOf(q.level) !== -1) return q.level;
    if (kinds.kindOf(q) === 'multi') return 'difficult';
    var s = score(q);
    return s === 0 ? 'easy' : s === 1 ? 'intermediate' : 'difficult';
  }

  /* ---------- fresh numbers ---------- */
  // A finished question: work out the answer with the app's own calculators.
  function finish(base, q, level, tag) {
    q.id = base.id + '-r' + tag;
    q.category = base.category;
    q.status = base.status;
    q.traps = [];
    q.generated = true;
    q.from = base.id;
    q.level = level;
    var r = kinds.solve(q);
    if (!r.ok) return null;
    q.expected = kinds.solvedNumber(q);
    if (!isFinite(q.expected) || q.expected <= 0) return null;
    return q;
  }
  function sameNumbers(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  // Ordered dose (tablets, syrups, injections)
  function doseVariant(base, level, rand) {
    var stockMg = base.stock * TO_MG[base.stockUnit];
    var tablet = base.form === 'tablet';
    var mults;
    if (tablet) {
      mults = level === 'easy' ? [1, 2, 3] : [0.5, 1.5, 2];
    } else {
      var v = base.volume;
      var all = level === 'easy' ? [0.5, 1, 1.5, 2, 2.5, 3, 4]
        : level === 'intermediate' ? [0.25, 0.5, 0.75, 1.25, 1.5, 2.5, 3.5]
          : [0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 1.2, 1.4, 1.6, 1.8];
      var cap = base.category === 'injections' ? 10 : 20;
      mults = all.filter(function (m) {
        var ml = m * v;
        if (ml > cap || ml < 0.1) return false;
        return level === 'easy' ? exactTo(ml, 0) : level === 'intermediate' ? exactTo(ml, 1) : exactTo(ml, 2);
      });
    }
    var tries = shuffle(mults, rand);
    for (var i = 0; i < tries.length; i++) {
      var m = tries[i];
      var orderedMg = stockMg * m;
      var unit = base.stockUnit, value = orderedMg / TO_MG[unit];
      if (level === 'difficult' || (level === 'intermediate' && rand() < 0.4)) {
        // Write the order in a different unit, so the student has to convert first.
        var options = [];
        if (orderedMg >= 100) options.push('g');
        if (orderedMg <= 5) options.push('mcg');
        if (unit !== 'mg') options.push('mg');
        options = options.filter(function (u) { return u !== unit && decimals(round(orderedMg / TO_MG[u], 6)) <= 2; });
        if (options.length) { unit = pick(options, rand); value = round(orderedMg / TO_MG[unit], 4); }
      }
      if (decimals(value) > 2) continue;
      var q = clone(base);
      q.ordered = value;
      q.orderedUnit = unit;
      if (sameNumbers([q.ordered, q.orderedUnit], [base.ordered, base.orderedUnit])) continue;
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done && decimals(done.expected) <= 2) return done;
    }
    return null;
  }

  // Weight-based dose
  function personOf(base) {
    var m = /^(A baby|The baby|The child|A child|The patient|The adult|The woman|The man)/.exec(base.text || '');
    return m ? m[1] : 'The child';
  }
  function weightText(q, person) {
    var i = q.input;
    var basis = i.basis === 'dose' ? 'for each dose'
      : i.dosesPerDay > 1 ? 'per day, in ' + i.dosesPerDay + ' equal doses' : 'per day, given once a day';
    var t = person + ' weighs ' + fmt(i.weight) + ' ' + i.weightUnit + '. The order is ' + q.drug.toLowerCase() + ' ' +
      fmt(i.dosePerKg) + ' ' + i.doseUnit + ' per kg ' + basis + '. ';
    if (i.stock) {
      t += i.stock.form === 'tablet'
        ? 'The stock is ' + fmt(i.stock.amount) + ' ' + i.stock.unit + ' tablets. How many tablets do you give?'
        : 'The stock is ' + fmt(i.stock.amount) + ' ' + i.stock.unit + ' in ' + fmt(i.stock.volume) + ' ml. How many ml do you give?';
    } else {
      t += 'How many ' + i.doseUnit + ' do you give ' + (i.basis === 'day' && i.dosesPerDay > 1 ? 'in each dose?' : 'in one dose?');
    }
    return t;
  }
  function weightVariant(base, level, rand) {
    var bi = base.input;
    var baby = bi.weightUnit === 'g' || /baby/i.test(base.text || '');
    var kgs = baby ? range(2.5, 4.5, 0.1) : range(6, 40, 1);
    var unit = 'kg';
    if (level === 'difficult') unit = baby ? 'g' : (bi.weightUnit === 'kg' ? 'lb' : bi.weightUnit);
    var tries = shuffle(kgs, rand);
    for (var i = 0; i < tries.length; i++) {
      var kg = tries[i];
      var q = clone(base);
      var inp = q.input;
      if (level === 'easy') delete inp.stock;
      inp.weightUnit = unit;
      inp.weight = unit === 'g' ? round(kg * 1000, 0) : unit === 'lb' ? round(kg * 2.2, 1) : kg;
      if (inp.weight === bi.weight && inp.weightUnit === bi.weightUnit) continue;
      if (inp.stock) q.unit = inp.stock.form === 'tablet' ? 'tablets' : 'ml';
      else q.unit = inp.doseUnit;
      q.text = weightText(q, personOf(base));
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (!done) continue;
      var a = done.expected;
      if (!exactTo(a, 2)) continue;
      if (done.unit === 'tablets' && (!exactTo(a * 2, 0) || a > 4)) continue;
      if (done.unit === 'ml' && (a > 20 || a < 0.1)) continue;
      if (done.unit !== 'ml' && done.unit !== 'tablets' && !exactTo(a, level === 'easy' ? 0 : 1)) continue;
      return done;
    }
    return null;
  }

  // mg and ml
  function strengthText(i) {
    if (i.strengthType === 'percent') return 'a ' + fmt(i.percent) + '% solution';
    return i.strengthVolume === 1
      ? fmt(i.strengthAmount) + ' ' + i.strengthUnit + ' per ml'
      : fmt(i.strengthAmount) + ' ' + i.strengthUnit + ' in ' + fmt(i.strengthVolume) + ' ml';
  }
  function mgmlText(i) {
    if (i.direction === 'toMg') return 'How many mg are in ' + fmt(i.volume) + ' ml of ' + (i.strengthType === 'percent' ? '' : 'a solution that has ') + strengthText(i) + '?';
    if (i.strengthType === 'percent') return 'The order is ' + fmt(i.amount) + ' ' + i.amountUnit + ' of ' + strengthText(i) + '. How many ml do you give?';
    return 'The order is ' + fmt(i.amount) + ' ' + i.amountUnit + '. The stock is ' + strengthText(i) + '. How many ml do you give?';
  }
  function mgmlVariant(base, level, rand) {
    var bi = base.input;
    var perMl = bi.strengthType === 'percent' ? bi.percent * 10 : bi.strengthAmount * TO_MG[bi.strengthUnit] / bi.strengthVolume;
    var mls = level === 'easy' ? range(1, 10, 1) : level === 'intermediate' ? range(0.5, 10, 0.5) : range(0.2, 10, 0.1);
    var tries = shuffle(mls, rand);
    for (var i = 0; i < tries.length; i++) {
      var ml = tries[i];
      var q = clone(base), inp = q.input;
      if (inp.direction === 'toMg') {
        inp.volume = ml;
        if (!exactTo(ml * perMl, 2)) continue;
      } else {
        var mg = round(ml * perMl, 6);
        var unit = 'mg', value = mg;
        if (level === 'difficult') {
          if (mg >= 100 && decimals(round(mg / 1000, 6)) <= 2) unit = 'g';
          else if (mg <= 5) unit = 'mcg';
          value = round(mg / TO_MG[unit], 6);
        }
        if (decimals(value) > 2) continue;
        inp.amount = value;
        inp.amountUnit = unit;
      }
      if (sameNumbers(inp, bi)) continue;
      q.text = mgmlText(inp);
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done && exactTo(done.expected, 2)) return done;
    }
    return null;
  }

  // IV and time
  function timeText(h, m) { return h + (h === 1 ? ' hour' : ' hours') + (m ? ' ' + m + ' minutes' : ''); }
  function ivVariant(base, level, rand) {
    var bi = base.input, mode = bi.mode;
    var volumes = level === 'easy' ? [500, 1000] : [250, 500, 1000];
    var cands = [];
    if (mode === 'rate' || mode === 'drops') {
      var mins = level === 'easy' ? [0] : level === 'intermediate' ? (mode === 'rate' ? [30] : [0, 30]) : [15, 30, 45];
      var factors = mode === 'drops' ? [15, 20, 60] : [null];
      volumes.forEach(function (v) {
        range(1, 12, 1).forEach(function (h) {
          mins.forEach(function (m) {
            factors.forEach(function (f) {
              var totalMin = h * 60 + m;
              var val = mode === 'rate' ? v / (totalMin / 60) : v * f / totalMin;
              var exact = mode === 'rate' ? exactTo(val, level === 'easy' ? 0 : 1) : exactTo(val, 0);
              if (level !== 'difficult' && !exact) return;
              if (mode === 'drops' && (val < 5 || val > 200)) return;
              if (mode === 'rate' && (val < 20 || val > 500)) return;
              cands.push({ v: v, h: h, m: m, f: f, exact: exact });
            });
          });
        });
      });
    } else if (mode === 'time') {
      var rates = [50, 60, 75, 80, 100, 120, 125, 150, 200, 250];
      volumes.forEach(function (v) {
        rates.forEach(function (r) {
          var hrs = v / r;
          var exact = level === 'easy' ? exactTo(hrs, 0) : exactTo(hrs, 2);
          if (level !== 'difficult' && !exact) return;
          if (level !== 'easy' && exactTo(hrs, 0)) return;
          if (hrs < 1 || hrs > 24) return;
          cands.push({ v: v, r: r, exact: exactTo(hrs, 2) });
        });
      });
    }
    var tries = shuffle(cands, rand);
    for (var i = 0; i < tries.length; i++) {
      var c = tries[i];
      var q = clone(base), inp = q.input;
      inp.volume = c.v;
      var t;
      if (mode === 'time') {
        inp.rate = c.r;
        t = fmt(c.v) + ' ml is running at ' + c.r + ' ml per hour. How many hours will it take?';
        if (!c.exact) t += ' Give a decimal, rounded to 2 decimal places.';
        else if (!exactTo(c.v / c.r, 0)) t += ' Give a decimal.';
      } else {
        inp.hours = c.h; inp.minutes = c.m;
        if (mode === 'drops') {
          inp.dropFactor = c.f;
          t = fmt(c.v) + ' ml must run over ' + timeText(c.h, c.m) + '. The drop factor is ' + c.f + ' drops per ml. How many drops per minute do you set?';
          if (!c.exact) t += ' Round to the nearest whole drop.';
        } else {
          t = fmt(c.v) + ' ml of fluid must run over ' + timeText(c.h, c.m) + '. What flow rate in ml per hour do you set?';
          if (!exactTo(c.v / ((c.h * 60 + c.m) / 60), 0)) t += ' Round to 1 decimal place.';
        }
      }
      if (sameNumbers(inp, bi)) continue;
      q.text = t;
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }

  function unitVariant(base, level, rand) {
    var bi = base.input;
    var steps = level === 'easy' ? range(1, 12, 0.5) : level === 'intermediate' ? range(0.25, 12, 0.25) : range(0.1, 12, 0.1);
    if (bi.from === 'minutes') steps = level === 'easy' ? range(30, 720, 30) : range(15, 720, 15);
    var SIZE = { tsp: 5, tbsp: 15, oz: 30, cup: 240 };
    if (bi.from === 'ml' && SIZE[bi.to]) steps = range(1, 8, 1).map(function (n) { return n * SIZE[bi.to]; });
    if (bi.from === 'ul') steps = range(500, 100000, 500);
    if (SIZE[bi.from]) steps = range(0.5, 8, 0.5);
    if (bi.from === 'mg' && bi.to === 'mcg') steps = range(0.5, 500, 0.5);
    if (bi.from === 'g' && bi.to === 'kg') steps = range(50, 5000, 50);
    if (bi.from === 'c') steps = range(35, 41, 0.5);
    if (bi.from === 'f') steps = range(95, 105, 0.2);
    var tries = shuffle(steps, rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base);
      q.input.value = tries[i];
      if (q.input.value === bi.value) continue;
      if (level !== 'easy' && exactTo(q.input.value, 0) && (bi.from === 'hours' || bi.from === 'minutes')) continue;
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (!done || !exactTo(done.expected, 2)) continue;
      var NICE = { gr: 'grains', ul: 'microlitres (µL)', tsp: 'teaspoons', tbsp: 'tablespoons', oz: 'ounces', cup: 'cups', l: 'L', c: '°C', f: '°F' };
      done.text = 'Change ' + fmt(tries[i]) + ' ' + (NICE[bi.from] || bi.from) + ' to ' + (NICE[bi.to] || bi.to) + '.';
      return done;
    }
    return null;
  }

  function timeVariant(base, level, rand) {
    var mins = level === 'easy' ? [30] : level === 'intermediate' ? [15, 45] : [10, 20, 40, 50];
    var cands = [];
    range(1, 10, 1).forEach(function (h) { mins.forEach(function (m) { cands.push([h, m]); }); });
    var tries = shuffle(cands, rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base);
      q.input = { mode: 'toDecimal', hours: tries[i][0], minutes: tries[i][1] };
      if (sameNumbers(q.input, base.input)) continue;
      var exact = exactTo(tries[i][1] / 60, 2);
      q.text = 'Change ' + timeText(tries[i][0], tries[i][1]) + ' to hours as a decimal.' + (exact ? '' : ' Round to 2 decimal places.');
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }

  // Young's and Clark's rules: keep the adult dose, change the age or the weight.
  function friedVariant(base, level, rand) {
    var bi = base.input;
    var tries = shuffle(range(1, 11, 1), rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base), m = tries[i];
      q.input.ageMonths = m;
      if (m === bi.ageMonths) continue;
      var a = m / 150 * bi.adultDose;
      if (level === 'easy' && !exactTo(a, 0)) continue;
      q.text = 'A baby is ' + m + (m === 1 ? ' month' : ' months') + ' old and needs ' + base.drug.toLowerCase() + '. The average adult dose is ' + fmt(bi.adultDose) + ' ' + bi.unit + '. Use Fried’s rule. How many ' + bi.unit + '?' + (exactTo(a, 2) ? '' : ' Round to 2 decimal places.');
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }
  function bsaVariant(base, level, rand) {
    var bi = base.input, known = bi.bsa > 0;
    var cands = known ? range(0.4, 1.6, 0.01) : range(10, 45, 0.5);
    var tries = shuffle(cands, rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base), inp = q.input, v = tries[i];
      if (known) inp.bsa = v; else inp.weight = v;
      if (sameNumbers(inp, bi)) continue;
      var r = kinds.solve(q);
      if (!r.ok) continue;
      if (level === 'easy' && !exactTo(r.answer, 1)) continue;
      var who = known ? 'A child has a BSA of ' + fmt(v) + ' m².'
        : 'A patient weighs ' + fmt(v) + (inp.weightUnit === 'lb' ? ' pounds' : ' kg') + ' and is ' +
          (inp.heightUnit === 'ftin' ? inp.feet + ' feet ' + inp.inches + ' inches' : fmt(inp.height) + (inp.heightUnit === 'in' ? ' inches' : inp.heightUnit === 'm' ? ' m' : ' cm')) + ' tall.';
      var ask = inp.use === 'bsaOnly' ? ' What is the BSA in m²?'
        : inp.use === 'perM2' ? ' The order is ' + fmt(inp.dosePerM2) + ' ' + inp.unit + ' per m². What dose in ' + inp.unit + '? (Round the BSA to 2 decimal places first.)'
          : ' The average adult dose is ' + fmt(inp.adultDose) + ' ' + inp.unit + '. Use the BSA rule. How many ' + inp.unit + '?' + (known ? '' : ' (Round the BSA to 2 decimal places first.)');
      q.text = who + ask + (inp.use !== 'bsaOnly' && !exactTo(r.answer, 1) ? ' Round to 2 decimal places.' : '');
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }
  function childVariant(base, level, rand) {
    if (base.input.rule === 'fried') return friedVariant(base, level, rand);
    if (base.input.rule === 'bsa') return bsaVariant(base, level, rand);
    var bi = base.input, young = bi.rule === 'young';
    var cands = young ? range(1, 12, 1) : (level === 'difficult' ? range(8, 40, 1) : range(15, 90, 1));
    var tries = shuffle(cands, rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base), inp = q.input, v = tries[i];
      if (young) inp.age = v;
      else { inp.weight = v; inp.weightUnit = level === 'difficult' ? 'kg' : 'lb'; }
      if (sameNumbers(inp, bi)) continue;
      var a = young ? v / (v + 12) * inp.adultDose : (inp.weightUnit === 'kg' ? v / 68 : v / 150) * inp.adultDose;
      if (level === 'easy' && !exactTo(a, 0)) continue;
      if (level !== 'easy' && young && exactTo(a, 0)) continue;     // Young: harder levels need rounding
      if (level === 'intermediate' && !young && !exactTo(a, 1)) continue;
      if (level === 'difficult' && !young && !exactTo(a, 0) && false) continue;
      var exact = exactTo(a, 1);
      var who = young ? (v === 8 || v === 11 ? 'An ' : 'A ') + fmt(v) + '-year-old child needs ' + base.drug.toLowerCase()
        : 'A child weighs ' + fmt(v) + (inp.weightUnit === 'kg' ? ' kg' : ' pounds') + ' and needs ' + base.drug.toLowerCase();
      q.text = who + '. The adult dose is ' + fmt(inp.adultDose) + ' ' + inp.unit + '. Using ' + (young ? 'Young' : 'Clark') + '’s rule' + (!young && inp.weightUnit === 'kg' ? ' (kg version)' : '') + ', what is the child’s dose?' + (exactTo(a, 2) ? '' : ' Round to 2 decimal places.');
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }

  // Safe dose: keep the safe range and how often it is given; change the weight.
  function safeVariant(base, level, rand) {
    var bi = base.input;
    var tries = shuffle(level === 'difficult' ? range(11, 66, 2.2) : range(4, 40, 1), rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base), inp = q.input, w = tries[i];
      if (level === 'difficult') { inp.weightUnit = 'lb'; inp.weight = round(w, 1); } else { inp.weightUnit = 'kg'; inp.weight = w; }
      if (sameNumbers(inp, bi)) continue;
      var r = kinds.solve(q);
      if (!r.ok) continue;
      var a = q.ask === 'low' ? r.low : r.high;
      if (!exactTo(a, level === 'easy' ? 0 : 1)) continue;
      var freq = inp.everyHours ? 'every ' + inp.everyHours + ' hours' : inp.dosesPerDay === 1 ? 'once a day' : inp.dosesPerDay + ' times a day';
      q.text = 'A patient weighs ' + fmt(inp.weight) + (inp.weightUnit === 'lb' ? ' pounds' : ' kg') + '. ' + base.drug + ' is given ' + freq + '. The safe dose is ' + fmt(inp.low) +
        (inp.high && inp.high !== inp.low ? ' to ' + fmt(inp.high) : '') + ' ' + inp.unit + ' per kg per ' + inp.per + '. What is the ' + (q.ask === 'low' ? 'lowest' : 'highest') + ' safe single dose in ' + inp.unit + '?';
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }

  // Drug drips: keep the bag; change the order or the pump rate.
  function dripVariant(base, level, rand) {
    var bi = base.input;
    var cands = bi.find === 'dose' ? range(1, 40, 1) : bi.perKg ? range(40, 110, 1) : bi.doseRate * 1 > 0 ? [0.25, 0.5, 0.75, 1.25, 1.5, 2, 2.5, 3].map(function (m) { return round(bi.doseRate * m, 4); }) : [];
    var tries = shuffle(cands, rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base), inp = q.input, v = tries[i];
      if (bi.find === 'dose') inp.rate = v; else if (bi.perKg) inp.weight = v; else inp.doseRate = v;
      if (sameNumbers(inp, bi)) continue;
      var r = kinds.solve(q);
      if (!r.ok) continue;
      if (level === 'easy' && !exactTo(r.answer, 0)) continue;
      var bag = fmt(inp.drugAmount) + ' ' + inp.drugUnit + ' in ' + fmt(inp.fluidVolume) + ' ml';
      if (bi.find === 'dose') {
        q.text = 'A ' + base.drug.toLowerCase() + ' drip of ' + bag + ' runs at ' + fmt(v) + ' ml per hour. How many ' + inp.outUnit + ' per hour is the patient getting?' + (exactTo(r.answer, 2) ? '' : ' Round to 2 decimal places.');
      } else {
        q.text = (inp.perKg ? 'A patient weighs ' + fmt(inp.weight) + (inp.weightUnit === 'lb' ? ' pounds' : ' kg') + '. ' : '') + 'The order is ' + base.drug.toLowerCase() + ' ' + fmt(inp.doseRate) + ' ' + inp.doseUnit +
          (inp.perKg ? ' per kg' : '') + ' per ' + inp.per + '. The bag is ' + bag + '. What rate in ml per hour do you set?' + (exactTo(r.answer, 0) ? '' : ' Round to the nearest tenth.');
      }
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }

  // More IV jobs: change one number and rebuild the question.
  function ivMoreVariant(base, level, rand) {
    var bi = base.input, mode = bi.mode;
    var factors = [10, 15, 20, 60];
    var tries = [];
    if (mode === 'dropsFromRate') { [50, 60, 75, 80, 100, 120, 125, 150, 200].forEach(function (r) { factors.forEach(function (f) { tries.push({ rate: r, dropFactor: f }); }); }); }
    else if (mode === 'volumeFromRate') { [50, 75, 80, 100, 120, 125, 150].forEach(function (r) { range(1, 12, 1).forEach(function (h) { tries.push({ rate: r, hours: h }); }); }); }
    else if (mode === 'volumeFromDrops') { [15, 20, 25, 30, 40, 60].forEach(function (d) { factors.forEach(function (f) { range(1, 8, 1).forEach(function (h) { tries.push({ dropsPerMin: d, dropFactor: f, hours: h }); }); }); }); }
    else if (mode === 'timeFromDrops') { [250, 500, 1000].forEach(function (v) { [15, 20, 25, 30, 40, 60].forEach(function (d) { factors.forEach(function (f) { tries.push({ volume: v, dropsPerMin: d, dropFactor: f }); }); }); }); }
    tries = shuffle(tries, rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base), inp = q.input, c = tries[i];
      Object.keys(c).forEach(function (k) { inp[k] = c[k]; });
      if (sameNumbers(inp, bi)) continue;
      var r = kinds.solve(q);
      if (!r.ok) continue;
      var exact = mode === 'dropsFromRate' ? exactTo(inp.rate * inp.dropFactor / 60, 0) : exactTo(r.answer, mode === 'timeFromDrops' ? 2 : 1);
      if (level === 'easy' && !exact) continue;
      if (mode === 'timeFromDrops' && !exactTo(inp.volume * inp.dropFactor / inp.dropsPerMin / 60, 2) && level !== 'difficult') continue;
      if (mode === 'dropsFromRate') q.text = 'The flow rate is ' + inp.rate + ' ml per hour. The drop factor is ' + inp.dropFactor + ' drops per ml. How many drops per minute?' + (exact ? '' : ' Round to the nearest whole drop.');
      else if (mode === 'volumeFromRate') q.text = 'A drip runs at ' + inp.rate + ' ml per hour. How many ml does the patient get in ' + timeText(inp.hours, 0) + '?';
      else if (mode === 'volumeFromDrops') q.text = 'The drip rate is ' + inp.dropsPerMin + ' drops per minute and the set delivers ' + inp.dropFactor + ' drops per ml. How many ml does the patient get in ' + timeText(inp.hours, 0) + '?' + (exactTo(r.answer, 1) ? '' : ' Round to the nearest tenth.');
      else q.text = fmt(inp.volume) + ' ml runs at ' + inp.dropsPerMin + ' drops per minute with a drop factor of ' + inp.dropFactor + ' drops per ml. How many hours will it take?' + (exactTo(r.answer, 0) ? '' : ' Round to 2 decimal places.');
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }

  // Half-life: keep the half-life; change the amount and the time.
  function halflifeVariant(base, level, rand) {
    var bi = base.input;
    var amounts = [100, 200, 250, 400, 500, 600, 800, 1000, 1200];
    var counts = level === 'difficult' ? [0.5, 1.5, 2.5, 3.5] : level === 'easy' ? [1, 2, 3] : [2, 3, 4, 5];
    var tries = [];
    amounts.forEach(function (a) { counts.forEach(function (n) { tries.push([a, n]); }); });
    tries = shuffle(tries, rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base), inp = q.input, a = tries[i][0], n = tries[i][1];
      inp.amount = a; inp.time = round(bi.halfLife * n, 4); inp.timeUnit = inp.halfLifeUnit || 'hours';
      if (sameNumbers(inp, bi)) continue;
      var left = a * Math.pow(0.5, n);
      if (level !== 'difficult' && !exactTo(left, 2)) continue;
      var hu = inp.halfLifeUnit || 'hours';
      q.text = fmt(a) + ' ' + inp.unit + ' of ' + base.drug.replace(/^Drug /, 'drug ').toLowerCase().replace(/^drug (\w)$/, function (m, l) { return 'drug ' + l.toUpperCase(); }) + ' is given. The half-life is ' + fmt(bi.halfLife) + ' ' + hu + '. How many ' + inp.unit + ' are left after ' + fmt(inp.time) + ' ' + hu + '?' + (exactTo(left, 2) ? '' : ' Round to 2 decimal places.');
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }

  /* ---------- reconstitution and dilution ---------- */
  // The vial label (amount in the vial, diluent, final volume) and the stock strength never change:
  // only the order (desired dose, final strength) and the volumes the student is asked about change.
  var MASS_MCG = { g: 1000000, mg: 1000, mcg: 1 };
  function fmtc(n) { var p = fmt(n).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }   // 4,000 like the bank
  function lowerFirst(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function roundNote(ans) { return exactTo(ans, 2) ? '' : ' Round to 2 decimal places.'; }
  function levelOk(level, ans) {
    if (level === 'easy') return exactTo(ans * 2, 0);
    if (level === 'intermediate') return exactTo(ans, 1);
    return true;
  }
  function reconVariant(base, level, rand) {
    var bi = base.input;
    if (bi.desiredDose === undefined) return null;   // "find the strength" comes only from the label
    var fr = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 1];
    var tries = [];
    fr.forEach(function (f) {
      var units = bi.vialUnit === 'units' ? ['units'] : level === 'easy' ? [bi.vialUnit] : ['mg', 'g', 'mcg'];
      units.forEach(function (u) { tries.push([f, u]); });
    });
    tries = shuffle(tries, rand);
    for (var i = 0; i < tries.length; i++) {
      var f = tries[i][0], u = tries[i][1];
      var dose = u === bi.vialUnit || u === 'units' ? bi.vialAmount * f : bi.vialAmount * f * MASS_MCG[bi.vialUnit] / MASS_MCG[u];
      dose = round(dose, 6);
      if (decimals(dose) > 3 || dose >= 100000) continue;
      var q = clone(base), inp = q.input;
      inp.desiredDose = dose; inp.desiredUnit = u;
      if (sameNumbers(inp, bi)) continue;
      if (level === 'difficult' && u === bi.vialUnit && f !== 1 && decimals(dose) === 0 && rand() < 0.5) continue;
      var r = kinds.solve(q);
      if (!r.ok || !levelOk(level, r.answer)) continue;
      var lbl = 'The label says to add ' + fmtc(bi.diluentVolume) + ' ml of diluent' +
        (bi.finalVolume && bi.finalVolume !== bi.diluentVolume ? ', which gives a final volume of ' + fmtc(bi.finalVolume) + ' ml.' : '.');
      q.text = 'The order is ' + fmtc(dose) + ' ' + u + ' of ' + lowerFirst(base.drug) + '. The vial holds ' + fmtc(bi.vialAmount) + ' ' + bi.vialUnit +
        ' of powder. ' + lbl + ' How many ml do you draw up?' + roundNote(r.answer);
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }

  var STRENGTH = {
    'mg/ml': { to: function (v) { return v; }, from: function (x) { return x; }, text: function (v) { return fmtc(v) + ' mg per ml'; } },
    'g/ml': { to: function (v) { return v * 1000; }, from: function (x) { return x / 1000; }, text: function (v) { return fmtc(v) + ' g per ml'; } },
    'mcg/ml': { to: function (v) { return v / 1000; }, from: function (x) { return x * 1000; }, text: function (v) { return fmtc(v) + ' mcg per ml'; } },
    'units/ml': { to: function (v) { return v; }, from: function (x) { return x; }, text: function (v) { return fmtc(v) + ' units per ml'; } },
    '%': { to: function (v) { return v * 10; }, from: function (x) { return x / 10; }, text: function (v) { return fmtc(v) + '%'; } },
    'ratio': { to: function (v) { return 1000 / v; }, from: function (x) { return 1000 / x; }, text: function (v) { return '1 in ' + fmtc(v); } }
  };
  function tidyStrength(v, unit) { return unit === 'ratio' ? exactTo(v, 0) : decimals(v) <= 4; }
  function diluteVariant(base, level, rand) {
    var bi = base.input, find = bi.find;
    var su = STRENGTH[bi.stockUnit], fu = STRENGTH[bi.finalUnit];
    if (!su || !fu || find === 'stockStrength') return null;
    var s1 = su.to(bi.stockStrength);
    var fracs = [0.5, 0.25, 0.2, 0.1, 0.05, 0.04, 0.02, 0.01];
    var vols = [10, 20, 25, 50, 100, 200, 250, 500];
    var stockVols = [0.5, 1, 2, 2.5, 4, 5, 10];
    var tries = [];
    if (find === 'stockVolume') fracs.forEach(function (f) { vols.forEach(function (v) { tries.push({ f: f, v2: v }); }); });
    else if (find === 'finalVolume') fracs.forEach(function (f) { stockVols.forEach(function (v) { tries.push({ f: f, v1: v }); }); });
    else stockVols.forEach(function (v1) { vols.forEach(function (v2) { if (v2 > v1) tries.push({ v1: v1, v2: v2 }); }); });
    tries = shuffle(tries, rand);
    var drug = lowerFirst(base.drug), stockText = su.text(bi.stockStrength);
    for (var i = 0; i < tries.length; i++) {
      var c = tries[i], q = clone(base), inp = q.input;
      if (c.f) {
        var fs = round(fu.from(s1 * c.f), 6);
        if (!tidyStrength(fs, bi.finalUnit)) continue;
        inp.finalStrength = fs;
      }
      if (c.v1) inp.stockVolume = c.v1;
      if (c.v2) inp.finalVolume = c.v2;
      if (sameNumbers(inp, bi)) continue;
      var r = kinds.solve(q);
      if (!r.ok || !levelOk(level, r.answer)) continue;
      if (find === 'finalStrength' && !tidyStrength(r.answer, bi.finalUnit)) continue;
      if (find === 'stockVolume') {
        q.text = 'The stock ' + drug + ' is ' + stockText + '. How many ml of stock do you need to make ' + fmtc(inp.finalVolume) + ' ml of ' + fu.text(inp.finalStrength) + '?' + roundNote(r.answer);
      } else if (find === 'finalVolume') {
        q.text = 'You have ' + fmtc(inp.stockVolume) + ' ml of ' + drug + ' ' + stockText + '. You dilute it to ' + fu.text(inp.finalStrength) + '. What is the final volume in ml?' + roundNote(r.answer);
      } else {
        q.text = fmtc(inp.stockVolume) + ' ml of ' + drug + ' ' + stockText + ' is made up to ' + fmtc(inp.finalVolume) + ' ml with diluent. What is the final strength in ' + base.unit + '?';
      }
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (done) return done;
    }
    return null;
  }

  function variant(base, level, rand) {
    rand = rand || Math.random;
    level = LEVELS.indexOf(level) !== -1 ? level : levelOf(base);
    var k = kinds.kindOf(base);
    if (k === 'time' && base.input.mode !== 'toDecimal') return null;
    var fn = { dose: doseVariant, weight: weightVariant, mgml: mgmlVariant, iv: ['rate', 'drops', 'time'].indexOf(base.input && base.input.mode) !== -1 ? ivVariant : ivMoreVariant, unit: unitVariant, time: timeVariant, child: childVariant, safe: safeVariant, drip: dripVariant, halflife: halflifeVariant, recon: reconVariant, dilute: diluteVariant }[k];
    if (!fn) return null;
    var out = fn(base, level, rand);
    // Some questions cannot be made harder or easier with sensible numbers (for example a bag
    // that only gives whole answers). Then any fresh numbers will do, labelled at the level asked.
    if (!out) { out = fn(base, level === 'easy' ? 'intermediate' : 'easy', rand); if (out) out.level = level; }
    return out;
  }

  /* ---------- building a session ---------- */
  function seen(list, q) {
    var t = kinds.text(q);
    return list.some(function (x) { return kinds.text(x) === t; });
  }
  /* opts = { bank, category ('all' or a key), level ('any' or a level), count, fresh (bool), rand, filter } */
  function makeSet(opts) {
    var rand = opts.rand || Math.random;
    var count = opts.count || 10;
    var level = opts.level && opts.level !== 'any' ? opts.level : null;
    var templates = opts.bank.filter(function (q) {
      return (!opts.category || opts.category === 'all' || q.category === opts.category) && (!opts.filter || opts.filter(q));
    });
    if (!templates.length) return [];
    var out = [];
    if (!opts.fresh) {
      out = shuffle(templates.filter(function (q) { return !level || levelOf(q) === level; }), rand).slice(0, count);
    }
    // Top up (or fill, for fresh numbers) with new questions at the chosen level.
    var guard = 0;
    while (out.length < count && guard < count * 12) {
      guard++;
      var base = pick(templates, rand);
      var lv = level || pick(LEVELS, rand);
      var q = variant(base, lv, rand);
      if (q && !seen(out, q)) out.push(q);
    }
    return out;
  }

  /* spec = { categories: [..], kinds: [..], modes: [..], conversion: bool }  (all optional) */
  function lessonFilter(spec) {
    spec = spec || {};
    return function (q) {
      var k = kinds.kindOf(q), inp = q.input || {};
      if (spec.categories && spec.categories.indexOf(q.category) === -1) return false;
      if (spec.kinds && spec.kinds.indexOf(k) === -1) return false;
      if (spec.modes && spec.modes.indexOf(inp.mode) === -1) return false;
      if (spec.rules && spec.rules.indexOf(inp.rule) === -1) return false;
      if (spec.conversion) {
        var conv = k === 'dose' ? q.orderedUnit !== q.stockUnit
          : k === 'mgml' ? (inp.amountUnit && inp.strengthUnit && inp.amountUnit !== inp.strengthUnit) || inp.strengthType === 'label'
            : k === 'unit' || k === 'time' || (k === 'weight' && inp.weightUnit !== 'kg');
        if (!conv) return false;
      }
      return true;
    };
  }
  // 5 questions: 2 easy, 2 intermediate, 1 difficult, always with fresh numbers.
  function lessonSet(bank, spec, rand) {
    rand = rand || Math.random;
    var filter = lessonFilter(spec);
    var templates = bank.filter(filter);
    if (!templates.length) return [];
    var plan = ['easy', 'easy', 'intermediate', 'intermediate', 'difficult'];
    var out = [];
    plan.forEach(function (lv) {
      for (var t = 0; t < 15; t++) {
        var q = variant(pick(templates, rand), lv, rand);
        if (q && !seen(out, q)) { out.push(q); return; }
      }
    });
    return out;
  }

  /* ---------- mastery ---------- */
  // Every question must be answered right once. A wrong answer comes back a few questions
  // later and must then be answered right twice before it leaves the list.
  var GAP = 2;
  function masteryStart(items) {
    return {
      queue: items.map(function (q, i) { return { q: q, key: i, need: 1, wrong: 0 }; }),
      done: [], answered: 0, firstTryRight: 0, total: items.length
    };
  }
  function masteryCurrent(st) { return st.queue[0] || null; }
  function masteryAnswer(st, correct) {
    var item = st.queue.shift();
    if (!item) return st;
    st.answered++;
    if (correct) {
      if (item.wrong === 0 && item.need === 1) st.firstTryRight++;
      item.need--;
      if (item.need <= 0) st.done.push(item);
      else st.queue.splice(Math.min(GAP, st.queue.length), 0, item);
    } else {
      item.wrong++;
      item.need = 2;
      st.queue.splice(Math.min(GAP, st.queue.length), 0, item);
    }
    return st;
  }
  function masteryFinished(st) { return st.queue.length === 0; }

  /* ---------- timed challenges ---------- */
  var TIMED_SECONDS = { all: 180, tablets: 120, syrups: 150, injections: 150, weight: 180, mgml: 150, iv: 180, child: 150, recon: 180 };
  function timedSeconds(cat) { return TIMED_SECONDS[cat] || 180; }

  return {
    LEVELS: LEVELS, LEVEL_NAMES: LEVEL_NAMES,
    levelOf: levelOf, variant: variant, makeSet: makeSet, lessonSet: lessonSet, lessonFilter: lessonFilter,
    masteryStart: masteryStart, masteryCurrent: masteryCurrent, masteryAnswer: masteryAnswer, masteryFinished: masteryFinished,
    timedSeconds: timedSeconds
  };
}));
