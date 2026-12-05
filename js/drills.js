/* NurseDose GH - question levels, fresh-number questions, lesson sets and mastery.
   No screens here: only the logic, so it can be tested in Node.
     levelOf(q)           'easy' | 'intermediate' | 'difficult'
     variant(q, level)    the same kind of question with fresh numbers (or null)
     makeSet(opts)        a list of questions for a practice session
     lessonSet(bank, spec) a short set for the end of a lesson
     mastery*             wrong answers come back until they are right twice
   Fresh-number questions keep the medicine, its stock strength and its dose per kg from a
   question in the bank. Only the ordered amount, the weight, the volume or the time changes,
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
    var tries = shuffle(steps, rand);
    for (var i = 0; i < tries.length; i++) {
      var q = clone(base);
      q.input.value = tries[i];
      if (q.input.value === bi.value) continue;
      if (level !== 'easy' && exactTo(q.input.value, 0)) continue;
      var done = finish(base, q, level, Math.floor(rand() * 1e6));
      if (!done || !exactTo(done.expected, 2)) continue;
      done.text = 'Change ' + fmt(tries[i]) + ' ' + bi.from + ' to ' + bi.to + '.';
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

  function variant(base, level, rand) {
    rand = rand || Math.random;
    level = LEVELS.indexOf(level) !== -1 ? level : levelOf(base);
    var k = kinds.kindOf(base);
    if (k === 'time' && base.input.mode !== 'toDecimal') return null;
    var fn = { dose: doseVariant, weight: weightVariant, mgml: mgmlVariant, iv: ivVariant, unit: unitVariant, time: timeVariant }[k];
    return fn ? fn(base, level, rand) : null;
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
  var TIMED_SECONDS = { all: 180, tablets: 120, syrups: 150, injections: 150, weight: 180, mgml: 150, iv: 180 };
  function timedSeconds(cat) { return TIMED_SECONDS[cat] || 180; }

  return {
    LEVELS: LEVELS, LEVEL_NAMES: LEVEL_NAMES,
    levelOf: levelOf, variant: variant, makeSet: makeSet, lessonSet: lessonSet, lessonFilter: lessonFilter,
    masteryStart: masteryStart, masteryCurrent: masteryCurrent, masteryAnswer: masteryAnswer, masteryFinished: masteryFinished,
    timedSeconds: timedSeconds
  };
}));
