/* NurseDose GH - Practice mode: answer first, then get feedback and the worked steps.
   Four ways to practise:
     normal   10 questions, then your score
     mastery  wrong answers come back until you get them right twice
     timed    as many as you can before the clock runs out (fresh numbers each time)
     lesson   5 questions at the end of a lesson (2 easy, 2 intermediate, 1 difficult)
   You choose the topic, the level (Easy / Intermediate / Difficult) and whether the
   questions come from the bank or get fresh numbers. */
(function () {
  var NS = window.NurseDose;
  var grader = NS.grader;
  var ui = NS.ui;
  var qs = NS.questions;
  var drills = NS.drills;
  var el = ui.el;

  var LENGTH = 10;
  var MASTERY_LENGTH = 8;
  var BEST_KEY = 'nd_best';
  var CATS = [
    { key: 'all', label: 'Mixed' },
    { key: 'tablets', label: 'Tablets' },
    { key: 'syrups', label: 'Syrups' },
    { key: 'injections', label: 'Injections' },
    { key: 'weight', label: 'Weight-based' },
    { key: 'mgml', label: 'mg and ml' },
    { key: 'iv', label: 'IV and time' },
    { key: 'child', label: 'Child dose rules' },
    { key: 'recon', label: 'Reconstitution and dilution' }
  ];
  var LEVELS = [
    { key: 'any', label: 'Any level' },
    { key: 'easy', label: 'Easy' },
    { key: 'intermediate', label: 'Intermediate' },
    { key: 'difficult', label: 'Difficult' }
  ];
  var STYLES = [
    { key: 'normal', label: '10 questions', about: 'Answer 10 questions, then see your score and the ones to go over.' },
    { key: 'mastery', label: 'Mastery', about: 'A wrong answer comes back a little later. Get it right twice to master it.' },
    { key: 'timed', label: 'Timed challenge', about: 'Answer as many as you can before the time runs out. Fresh numbers every time.' }
  ];
  var NAMES = { tablets: 'Tablets', syrups: 'Syrups', injections: 'Injections', weight: 'Weight-based', mgml: 'mg and ml', iv: 'IV and time', child: 'Child dose rules', recon: 'Reconstitution and dilution' };

  var setupEl = document.getElementById('pm-setup');
  var quizEl = document.getElementById('pm-quiz');
  var resultsEl = document.getElementById('pm-results');

  var bank = [];
  var choice = { category: 'all', level: 'any', fresh: false, style: 'normal' };
  var session = null;
  var timerId = null;

  function kinds() { return NS.qkinds; }
  function questionText(q) { return kinds().text(q); }
  function poolFor(cat, level) {
    return bank.filter(function (q) {
      return (cat === 'all' || q.category === cat) && (!level || level === 'any' || drills.levelOf(q) === level);
    });
  }
  function showPanel(which) {
    setupEl.hidden = which !== 'setup';
    quizEl.hidden = which !== 'quiz';
    resultsEl.hidden = which !== 'results';
  }
  function button(text, cls, onClick) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function chipRow(list, current, labelFn, onPick, name) {
    var row = el('div', 'chips');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', name);
    list.forEach(function (c) {
      var b = el('button', 'chip', labelFn(c));
      b.type = 'button';
      b.setAttribute('aria-pressed', String(c.key === current));
      b.addEventListener('click', function () { onPick(c.key); });
      row.appendChild(b);
    });
    return row;
  }
  function levelTag(q) {
    var lv = drills.levelOf(q);
    return el('span', 'lv-tag lv-' + lv, drills.LEVEL_NAMES[lv]);
  }
  function minutes(secs) { var m = Math.round(secs / 60 * 10) / 10; return m + (m === 1 ? ' minute' : ' minutes'); }

  /* ---------- best scores for timed challenges ---------- */
  function bestKey(cat, level) { return cat + ':' + level; }
  function loadBest() { try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function getBest(cat, level) { return loadBest()[bestKey(cat, level)] || 0; }
  function setBest(cat, level, n) {
    var all = loadBest();
    var old = all[bestKey(cat, level)] || 0;
    if (n > old) { all[bestKey(cat, level)] = n; try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch (e) { /* ignore */ } }
    return n > old;
  }

  /* ---------- setup ---------- */
  function renderSetup() {
    setupEl.textContent = '';
    setupEl.appendChild(el('p', 'muted', 'Answer each question yourself, then get instant feedback and the worked steps.'));

    setupEl.appendChild(el('h2', 'pm-label', 'Topic'));
    setupEl.appendChild(chipRow(CATS, choice.category, function (c) {
      return c.label + (bank.length ? ' (' + poolFor(c.key).length + ')' : '');
    }, function (k) { choice.category = k; renderSetup(); }, 'Topic'));

    setupEl.appendChild(el('h2', 'pm-label', 'Level'));
    setupEl.appendChild(chipRow(LEVELS, choice.level, function (c) { return c.label; },
      function (k) { choice.level = k; renderSetup(); }, 'Level'));

    setupEl.appendChild(el('h2', 'pm-label', 'How to practise'));
    setupEl.appendChild(chipRow(STYLES, choice.style, function (c) { return c.label; },
      function (k) { choice.style = k; renderSetup(); }, 'How to practise'));
    var style = STYLES.filter(function (s) { return s.key === choice.style; })[0];
    setupEl.appendChild(el('p', 'muted pm-about', style.about));

    if (choice.style !== 'timed') {
      var fresh = el('label', 'pm-switch');
      var box = el('input');
      box.type = 'checkbox';
      box.checked = choice.fresh;
      box.addEventListener('change', function () { choice.fresh = box.checked; renderSetup(); });
      fresh.appendChild(box);
      fresh.appendChild(el('span', null, 'Fresh numbers: the same kinds of question with new numbers each time'));
      setupEl.appendChild(fresh);
    }

    var info = '';
    var ready = bank.length > 0;
    if (ready && choice.style === 'timed') {
      info = minutes(drills.timedSeconds(choice.category)) + ' on the clock';
      var best = getBest(choice.category, choice.level);
      if (best) info += ' · Your best: ' + best + ' right';
    } else if (ready) {
      var have = poolFor(choice.category, choice.level).length;
      var n = choice.style === 'mastery' ? MASTERY_LENGTH : LENGTH;
      info = choice.fresh ? n + ' questions with fresh numbers'
        : have >= n ? n + ' questions from the bank'
          : have + ' from the bank and ' + (n - have) + ' with fresh numbers';
    }
    if (info) setupEl.appendChild(el('p', 'ex-info', info));

    var label = !ready ? 'Loading questions…' : choice.style === 'timed' ? 'Start the clock' : 'Start';
    var start = el('button', 'primary install-btn', label);
    start.type = 'button';
    start.disabled = !ready;
    start.addEventListener('click', startChosen);
    setupEl.appendChild(start);

    setupEl.appendChild(el('p', 'muted pm-note', choice.category === 'recon'
      ? 'Draft questions: waiting for review by a nursing tutor and a pharmacist. Fresh-number questions keep the vial label and the stock strength from a question in the bank.'
      : 'Questions reviewed by a nursing tutor and a pharmacist. Fresh-number questions keep the medicine, its strength and its dose per kg from a question in the bank.'));
  }

  function startChosen() {
    var c = choice;
    if (c.style === 'timed') return beginTimed(c.category, c.level);
    var n = c.style === 'mastery' ? MASTERY_LENGTH : LENGTH;
    var items = drills.makeSet({ bank: bank, category: c.category, level: c.level, count: n, fresh: c.fresh });
    if (!items.length) return;
    begin({ style: c.style, category: c.category, level: c.level, fresh: c.fresh, items: items });
  }

  /* ---------- a session ---------- */
  function begin(opts) {
    stopTimer();
    session = {
      style: opts.style || 'normal', category: opts.category || 'all', level: opts.level || 'any', fresh: !!opts.fresh,
      title: opts.title || '', items: opts.items, i: 0, score: 0, results: [], finished: false, partIdx: 0, partResults: []
    };
    if (session.style === 'mastery') session.m = drills.masteryStart(session.items);
    if (session.items.length) renderQuestion();
  }

  function currentQuestion() {
    if (session.style === 'mastery') { var it = drills.masteryCurrent(session.m); return it ? it.q : null; }
    return session.items[session.i];
  }

  function topBar() {
    var top = el('div', 'pm-top');
    var progress = 0;
    if (session.style === 'mastery') {
      var m = session.m;
      top.appendChild(el('span', 'pm-count', 'Mastered ' + m.done.length + ' of ' + m.total));
      top.appendChild(el('span', 'pm-score', m.queue.length + ' to go'));
      progress = m.done.length / m.total;
    } else if (session.style === 'timed') {
      top.appendChild(el('span', 'pm-count', 'Right: ' + session.score + ' · Tried: ' + session.results.length));
      var t = el('span', 'ex-timer', NS.examlogic.clock(session.endAt - Date.now()));
      t.id = 'pm-timer';
      t.setAttribute('role', 'timer');
      t.setAttribute('aria-label', 'Time left');
      top.appendChild(t);
      progress = Math.max(0, (session.endAt - Date.now()) / (session.seconds * 1000));
    } else {
      top.appendChild(el('span', 'pm-count', 'Question ' + (session.i + 1) + ' of ' + session.items.length));
      top.appendChild(el('span', 'pm-score', 'Score: ' + session.score));
      progress = session.i / session.items.length;
    }
    quizEl.appendChild(top);
    var bar = el('div', 'pm-bar');
    var fill = el('div', 'pm-fill');
    fill.id = 'pm-fill';
    fill.style.width = Math.round(progress * 100) + '%';
    bar.appendChild(fill);
    quizEl.appendChild(bar);
  }

  function renderQuestion() {
    showPanel('quiz');
    quizEl.textContent = '';
    var q = currentQuestion();
    var multi = kinds().kindOf(q) === 'multi';
    if (!multi) { session.partIdx = 0; session.partResults = []; }
    var pIdx = session.partIdx || 0;
    var pq = multi ? kinds().partQuestion(q, pIdx) : q;    // the question being answered now
    if (session.title) quizEl.appendChild(el('p', 'pm-session-title', session.title));
    topBar();

    var card = el('div', 'pm-card');
    var head = el('div', 'pm-qhead');
    head.appendChild(el('h2', 'q-drug', q.drug));
    head.appendChild(levelTag(q));
    if (q.generated) head.appendChild(el('span', 'lv-tag lv-fresh', 'Fresh numbers'));
    card.appendChild(head);
    if (session.style === 'mastery') {
      var item = drills.masteryCurrent(session.m);
      if (item.wrong) card.appendChild(el('p', 'pm-again', item.need === 2 ? 'This one came back. Get it right twice to master it.' : 'Nearly there. Get it right once more.'));
    }
    if (multi) {
      card.appendChild(el('p', 'pm-multi-tag', 'Multi-step question · Part ' + (pIdx + 1) + ' of ' + q.parts.length));
      card.appendChild(el('p', 'q-text', q.text));
      (session.partResults || []).forEach(function (pr, n) {
        var done = el('p', 'pm-part-done ' + (pr.status === 'correct' ? 'ok' : 'no'));
        done.textContent = (pr.status === 'correct' ? '✓ ' : '✗ ') + '(' + kinds().LETTERS[n] + ') ' + pr.ask + ' ' + pr.answer;
        card.appendChild(done);
      });
      card.appendChild(el('p', 'q-text pm-part-ask', '(' + kinds().LETTERS[pIdx] + ') ' + pq.text));
    } else {
      card.appendChild(el('p', 'q-text', questionText(q)));
    }
    if (q.status === 'draft') card.appendChild(el('p', 'q-draft', 'Draft: waiting for tutor review'));

    var form = el('form', 'pm-form');
    form.noValidate = true;
    var label = el('label', null, 'Your answer');
    label.setAttribute('for', 'pm-input');
    form.appendChild(label);
    var pair = el('div', 'pair single pm-pair');
    var input = el('input');
    input.id = 'pm-input';
    input.type = 'text';
    input.setAttribute('inputmode', 'decimal');
    input.setAttribute('autocomplete', 'off');
    input.placeholder = 'e.g. 2.5';
    pair.appendChild(input);
    pair.appendChild(el('span', 'suffix', kinds().unit(pq)));
    form.appendChild(pair);
    var check = el('button', 'primary pm-check', 'Check answer');
    check.type = 'submit';
    form.appendChild(check);
    card.appendChild(form);

    var fbBox = el('div', 'pm-feedback');
    fbBox.setAttribute('aria-live', 'polite');
    card.appendChild(fbBox);
    quizEl.appendChild(card);

    quizEl.appendChild(button(session.style === 'timed' ? 'Stop the challenge' : 'Stop practice', 'ghost pm-stop', function () {
      if (session.style === 'timed') { session.stoppedEarly = true; finishTimed(); return; }
      stopTimer();
      session = null;
      renderSetup();
      showPanel('setup');
    }));

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (session.finished) return;
      var res = grader.gradeAnswer(pq, input.value);
      if (res.status === 'invalid') {
        fbBox.textContent = '';
        var warn = el('div', 'pm-fb wrong');
        warn.appendChild(el('strong', null, res.title));
        warn.appendChild(el('p', null, res.message));
        fbBox.appendChild(warn);
        input.focus();
        return;
      }
      input.disabled = true;
      check.disabled = true;
      if (multi) { partFeedback(fbBox, q, pq, res, input.value.trim()); return; }
      if (res.status === 'correct') session.score++;
      session.results.push({ q: q, typed: input.value.trim(), status: res.status });
      if (res.status !== 'correct' && NS.saved) NS.saved.addMistake(q, questionText(q), input.value.trim(), kinds().solve(q).answerText);
      if (session.style === 'timed') { timedFeedback(fbBox, q, res); return; }
      showFeedback(fbBox, q, res);
    });

    input.focus();
  }

  function showFeedback(box, q, res) {
    box.textContent = '';
    var solution = kinds().solve(q);
    var right = res.status === 'correct';
    var fb = el('div', 'pm-fb ' + res.status);
    fb.setAttribute('tabindex', '-1');
    fb.appendChild(el('strong', null, res.title));
    fb.appendChild(el('p', null, res.message));
    if (!right) fb.appendChild(el('p', 'pm-right', 'The answer is ' + solution.answerText + '.'));
    if (session.style === 'mastery' && !right) fb.appendChild(el('p', 'pm-again', 'This question will come back in a moment.'));
    box.appendChild(fb);

    var det = el('details', 'pm-steps');
    det.open = !right;
    det.appendChild(el('summary', null, 'See the steps'));
    var holder = el('div');
    ui.renderResult(holder, solution);
    det.appendChild(holder);
    box.appendChild(det);
    if (NS.star) box.appendChild(NS.star('questions', { id: q.id, title: q.drug, data: q.generated ? q : null }));
    proceed(box, q, right);
    fb.focus();
  }

  // After a whole question is answered: mastery bookkeeping and the Next button.
  function proceed(box, q, right) {
    var last;
    if (session.style === 'mastery') {
      var before = session.m.done.length;
      drills.masteryAnswer(session.m, right);
      if (session.m.done.length > before && NS.saved) NS.saved.markMastered(q, questionText(q));
      last = drills.masteryFinished(session.m);
    } else {
      last = session.i === session.items.length - 1;
    }
    box.appendChild(button(last ? 'See my results' : 'Next question', 'primary pm-next', function () {
      if (session.style !== 'mastery') session.i++;
      session.partIdx = 0;
      session.partResults = [];
      if (last) renderResults(); else renderQuestion();
    }));
  }

  /* One part of a multi-step question answered. The question counts as right only if every part is right. */
  function partFeedback(box, q, pq, res, typed) {
    box.textContent = '';
    var solution = kinds().solve(pq);
    var right = res.status === 'correct';
    var answerText = pq.kind === 'safe' ? pq.expected + ' ' + pq.unit : solution.answerText;
    session.partResults = session.partResults || [];
    session.partResults.push({ status: res.status, typed: typed, ask: pq.text, answer: answerText });
    var fb = el('div', 'pm-fb ' + res.status);
    fb.setAttribute('tabindex', '-1');
    fb.appendChild(el('strong', null, res.title));
    fb.appendChild(el('p', null, res.message));
    if (!right) fb.appendChild(el('p', 'pm-right', 'The answer is ' + answerText + '. Use it for the next part.'));
    box.appendChild(fb);
    var det = el('details', 'pm-steps');
    det.open = !right;
    det.appendChild(el('summary', null, 'See the steps for this part'));
    var holder = el('div');
    ui.renderResult(holder, solution);
    det.appendChild(holder);
    box.appendChild(det);

    var lastPart = (session.partIdx || 0) >= q.parts.length - 1;
    if (!lastPart) {
      box.appendChild(button('Next part', 'primary pm-next', function () { session.partIdx = (session.partIdx || 0) + 1; renderQuestion(); }));
      fb.focus();
      return;
    }
    var allRight = session.partResults.every(function (r) { return r.status === 'correct'; });
    var got = session.partResults.filter(function (r) { return r.status === 'correct'; }).length;
    if (allRight) session.score++;
    var typedAll = session.partResults.map(function (r, n) { return '(' + kinds().LETTERS[n] + ') ' + (r.typed || '-'); }).join('  ');
    session.results.push({ q: q, typed: typedAll, status: allRight ? 'correct' : 'wrong' });
    if (!allRight && NS.saved) NS.saved.addMistake(q, questionText(q), typedAll, kinds().solve(q).answerText);
    box.appendChild(el('p', 'pm-multi-sum', allRight ? 'All ' + q.parts.length + ' parts right. Well done.' : got + ' of ' + q.parts.length + ' parts right. A multi-step question counts when every part is right.'));
    if (NS.star) box.appendChild(NS.star('questions', { id: q.id, title: q.drug, data: q.generated ? q : null }));
    proceed(box, q, allRight);
    fb.focus();
  }

  /* ---------- timed challenge ---------- */
  function nextTimedQuestion() {
    var single = function (q) { return q.kind !== 'multi'; };
    var list = drills.makeSet({ bank: bank, category: session.category, level: session.level, count: 1, fresh: true, filter: single });
    if (!list.length) list = drills.makeSet({ bank: bank, category: session.category, level: 'any', count: 1, fresh: false, filter: single });
    return list[0];
  }
  function beginTimed(cat, level) {
    var secs = drills.timedSeconds(cat);
    begin({ style: 'timed', category: cat, level: level, fresh: true, items: [] });
    session.seconds = secs;
    session.endAt = Date.now() + secs * 1000;
    session.items.push(nextTimedQuestion());
    renderQuestion();
    timerId = setInterval(tickTimed, 250);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function tickTimed() {
    if (!session || session.style !== 'timed' || session.finished) { stopTimer(); return; }
    var left = session.endAt - Date.now();
    var t = document.getElementById('pm-timer');
    if (t) { t.textContent = NS.examlogic.clock(left); t.classList.toggle('ex-low', left <= 15000); }
    var f = document.getElementById('pm-fill');
    if (f) f.style.width = Math.round(Math.max(0, left / (session.seconds * 1000)) * 100) + '%';
    if (left <= 0) finishTimed();
  }
  function timedNext() {
    if (!session || session.finished || session.style !== 'timed') return;
    session.i++;
    session.items.push(nextTimedQuestion());
    renderQuestion();
  }
  function timedFeedback(box, q, res) {
    box.textContent = '';
    var fb = el('div', 'pm-fb ' + res.status);
    fb.appendChild(el('strong', null, res.status === 'correct' ? 'Correct' : res.title));
    if (res.status === 'correct') {
      box.appendChild(fb);
      setTimeout(timedNext, 500);
      return;
    }
    fb.appendChild(el('p', 'pm-right', 'The answer is ' + kinds().solve(q).answerText + '.'));
    box.appendChild(fb);
    var next = button('Next question', 'primary pm-next', timedNext);
    box.appendChild(next);
    next.focus();
  }
  function finishTimed() {
    if (!session || session.finished) return;
    stopTimer();
    renderResults();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && timerId) tickTimed(); });

  /* ---------- results ---------- */
  function renderResults() {
    stopTimer();
    session.finished = true;
    var mastery = session.style === 'mastery';
    var total = mastery ? session.m.total : session.results.length;
    var right = mastery ? session.m.firstTryRight : session.score;
    if (NS.results && !session.saved && total > 0) {
      session.saved = true;
      var topics = {};
      session.results.forEach(function (r) {
        var t = topics[r.q.category] || (topics[r.q.category] = [0, 0]);
        t[1]++;
        if (r.status === 'correct') t[0]++;
      });
      NS.results.add({ kind: 'practice', category: session.category, total: total, correct: right, topics: topics });
      if (NS.cloud) NS.cloud.syncSoon();
    }
    var newBest = session.style === 'timed' ? setBest(session.category, session.level, session.score) : false;

    showPanel('results');
    resultsEl.textContent = '';
    if (session.title) resultsEl.appendChild(el('p', 'pm-session-title', session.title));

    var card = el('div', 'pm-result');
    var pct = total ? Math.round(right / total * 100) : 0;
    if (session.style === 'timed') {
      card.appendChild(el('span', 'give', session.stoppedEarly ? 'Challenge stopped' : 'Time is up'));
      card.appendChild(el('span', 'big', session.score + ' right'));
      card.appendChild(el('span', 'pm-msg', session.results.length + ' tried' + (session.stoppedEarly ? '' : ' in ' + minutes(session.seconds)) + '. ' +
        (newBest ? 'New best score!' : 'Your best: ' + getBest(session.category, session.level) + '.')));
    } else if (mastery) {
      card.appendChild(el('span', 'give', 'All mastered'));
      card.appendChild(el('span', 'big', right + ' of ' + total));
      card.appendChild(el('span', 'pm-msg', 'right first time. You answered ' + session.m.answered + ' questions to master all ' + total + '.'));
    } else {
      card.appendChild(el('span', 'give', 'Your score'));
      card.appendChild(el('span', 'big', right + ' of ' + total));
      var msg = pct >= 80 ? 'Strong result. Try the next level up.'
        : pct >= 50 ? 'Good effort. Go through the steps for the ones you missed.'
          : 'Keep going. Read the steps for each one you missed, then try again.';
      card.appendChild(el('span', 'pm-msg', pct + '%. ' + msg));
    }
    resultsEl.appendChild(card);
    if (NS.share) {
      var catLabel = (CATS.filter(function (c) { return c.key === session.category; })[0] || {}).label;
      var info = {
        kind: session.style === 'timed' ? 'timed' : 'practice',
        right: session.style === 'timed' ? session.score : right, total: total,
        topic: session.title || catLabel, level: drills.LEVEL_NAMES[session.level],
        streak: NS.results && NS.results.streak ? NS.results.streak().current : 0
      };
      var sb = NS.share.bar(function () { return NS.share.scoreText(info); });
      if (sb) resultsEl.appendChild(sb);
    }

    function table(title, keyFn, nameFn) {
      var by = {};
      session.results.forEach(function (r) {
        var k = keyFn(r.q);
        var c = by[k] || (by[k] = { right: 0, total: 0 });
        c.total++;
        if (r.status === 'correct') c.right++;
      });
      var keys = Object.keys(by);
      if (keys.length < 2) return;
      resultsEl.appendChild(el('h2', 'pm-label', title));
      var dl = el('dl', 'steps');
      keys.forEach(function (k) {
        var row = el('div');
        row.appendChild(el('dt', null, nameFn(k)));
        row.appendChild(el('dd', null, by[k].right + ' of ' + by[k].total));
        dl.appendChild(row);
      });
      resultsEl.appendChild(dl);
    }
    table('By type', function (q) { return q.category; }, function (k) { return NAMES[k] || k; });
    table('By level', function (q) { return drills.levelOf(q); }, function (k) { return drills.LEVEL_NAMES[k]; });

    var missedMap = {}, order = [];
    session.results.forEach(function (r) {
      if (r.status === 'correct' || missedMap[r.q.id]) return;
      missedMap[r.q.id] = r; order.push(r);
    });
    var missed = order;
    if (missed.length) {
      resultsEl.appendChild(el('h2', 'pm-label', mastery ? 'The ones that came back' : 'To go over again'));
      missed.forEach(function (r) {
        var d = el('details', 'q ex-review wrong');
        var sum = el('summary');
        sum.appendChild(el('span', 'q-drug', r.q.drug));
        d.appendChild(sum);
        d.appendChild(el('p', 'q-text', questionText(r.q)));
        var sol = kinds().solve(r.q);
        d.appendChild(el('p', 'ex-yours', 'You typed ' + r.typed + '. The answer is ' + sol.answerText + '.'));
        var holder = el('div', 'pm-steps');
        ui.renderResult(holder, sol);
        d.appendChild(holder);
        resultsEl.appendChild(d);
      });
    }

    var actions = el('div', 'pm-actions');
    var s = session;
    if (missed.length && !mastery) {
      actions.appendChild(button('Master the ones I missed', 'primary', function () {
        begin({ style: 'mastery', category: s.category, level: s.level, items: missed.map(function (r) { return r.q; }) });
      }));
    }
    actions.appendChild(button(s.style === 'timed' ? 'Try again' : 'Practise again', missed.length && !mastery ? 'ghost' : 'primary', function () {
      if (s.style === 'timed') { beginTimed(s.category, s.level); return; }
      if (s.style === 'lesson' && s.spec) { startLesson(s.spec, s.lessonTitle, s.category); return; }
      choice = { category: s.category, level: s.level, fresh: s.fresh, style: s.style };
      startChosen();
    }));
    if (s.style === 'normal' && s.level !== 'difficult' && pct >= 80) {
      var up = s.level === 'easy' ? 'intermediate' : 'difficult';
      actions.appendChild(button('Try ' + drills.LEVEL_NAMES[up] + ' questions', 'ghost', function () {
        choice = { category: s.category, level: up, fresh: true, style: 'normal' };
        startChosen();
      }));
    }
    actions.appendChild(button('Change what I practise', 'ghost', function () {
      session = null;
      renderSetup();
      showPanel('setup');
    }));
    resultsEl.appendChild(actions);
    window.scrollTo(0, 0);
  }

  /* ---------- wiring ---------- */
  function onShow() {
    if (session && !session.finished) { showPanel('quiz'); if (session.style === 'timed') tickTimed(); return; }
    if (session && session.finished) { showPanel('results'); return; }
    renderSetup();
    showPanel('setup');
  }

  // Used by Exam mode: practise a given list of questions until mastered.
  function startWith(list, cat) {
    if (!list || !list.length) return;
    begin({ style: 'mastery', category: cat || 'all', items: list });
  }

  // Used by Lessons: open Practice mode with a topic already chosen.
  function selectCategory(cat) {
    var ok = CATS.some(function (c) { return c.key === cat; });
    if (!ok) return;
    choice.category = cat;
    if (!session || session.finished) { stopTimer(); session = null; renderSetup(); showPanel('setup'); }
  }

  // Used by Lessons: "Practise this lesson" (5 questions with fresh numbers).
  function startLesson(spec, title, cat) {
    function go() {
      var items = drills.lessonSet(bank, spec);
      if (!items.length) { selectCategory(cat || 'all'); return; }
      var known = CATS.some(function (c) { return c.key === cat; });
      begin({ style: 'lesson', category: known ? cat : 'all', items: items, title: 'Lesson practice: ' + title });
      session.spec = spec;
      session.lessonTitle = title;
    }
    if (bank.length) go(); else qs.whenLoaded.then(go);
  }

  NS.practice = { onShow: onShow, startWith: startWith, selectCategory: selectCategory, startLesson: startLesson };

  renderSetup();
  showPanel('setup');
  qs.whenLoaded.then(function () {
    bank = qs.getAll();
    if (!session) renderSetup();
  });
})();
