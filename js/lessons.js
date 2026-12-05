/* NurseDose GH - short lessons. Read a page at a time, check yourself, then try the tool or practise.
   Which lessons are finished is saved on the device only. */
(function () {
  var NS = window.NurseDose;
  var ui = NS.ui;
  var el = ui.el;

  var KEY = 'nd_lessons';
  var listEl = document.getElementById('ls-list');
  var readerEl = document.getElementById('ls-reader');

  var lessons = [];
  var current = null;
  var pageIdx = 0;
  var finished = false;
  var correctSet = {};   // check questions answered correctly in this visit
  var memory = [];

  /* ---------- saved progress (device only) ---------- */
  function loadDone() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v : memory;
    } catch (e) { return memory; }
  }
  function markDone(id) {
    var done = loadDone();
    if (done.indexOf(id) === -1) done.push(id);
    memory = done;
    try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* storage blocked: kept in memory */ }
  }

  function button(text, cls, onClick) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function go(route) { if (NS.nav) NS.nav.go(route); }

  /* ---------- the list ---------- */
  function renderList() {
    current = null;
    readerEl.hidden = true;
    listEl.hidden = false;
    listEl.textContent = '';
    if (!lessons.length) return;

    var done = loadDone();
    var doneCount = lessons.filter(function (l) { return done.indexOf(l.id) !== -1; }).length;
    var nextId = null;
    lessons.forEach(function (l) { if (nextId === null && done.indexOf(l.id) === -1) nextId = l.id; });

    listEl.appendChild(el('p', 'muted', 'Short lessons that lead into the tools and the practice questions. Start at the top.'));
    listEl.appendChild(el('p', 'ls-progress', doneCount + ' of ' + lessons.length + ' lessons done'));

    lessons.forEach(function (l, i) {
      var isDone = done.indexOf(l.id) !== -1;
      var card = el('button', 'ls-card' + (isDone ? ' done' : '') + (l.id === nextId ? ' next' : ''));
      card.type = 'button';
      card.appendChild(el('span', 'ls-num', isDone ? '\u2713' : String(i + 1)));
      var body = el('span', 'ls-body');
      body.appendChild(el('strong', null, l.title));
      body.appendChild(el('span', 'ls-sub', l.minutes + ' min \u00B7 ' + l.summary));
      card.appendChild(body);
      card.appendChild(el('span', 'ls-tag', isDone ? 'Review' : (l.id === nextId ? 'Next up' : 'Start')));
      card.setAttribute('aria-label', 'Lesson ' + (i + 1) + ': ' + l.title + '. ' + (isDone ? 'Done. Review' : l.id === nextId ? 'Next up' : 'Start'));
      card.addEventListener('click', function () { open(l.id); });
      listEl.appendChild(card);
    });
    listEl.appendChild(el('p', 'q-draft', 'Draft: waiting for tutor review'));
  }

  /* ---------- opening a lesson ---------- */
  function open(id) {
    current = lessons.filter(function (l) { return l.id === id; })[0];
    if (!current) return;
    pageIdx = 0;
    finished = false;
    correctSet = {};
    renderReader();
    window.scrollTo(0, 0);
  }

  function nextLesson() {
    var i = lessons.indexOf(current);
    return i >= 0 && i < lessons.length - 1 ? lessons[i + 1] : null;
  }

  /* ---------- page types ---------- */
  function drawIdea(p, card) {
    card.appendChild(el('p', 'q-text', p.text));
    if (p.formula) card.appendChild(el('p', 'fl-formula', p.formula));
    if (p.points && p.points.length) {
      var ul = el('ul', 'tips');
      p.points.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      card.appendChild(ul);
    }
  }

  function drawExample(p, card) {
    var box = el('div', 'fl-example');
    box.appendChild(el('p', 'fl-q', p.question));
    var ol = el('ol', 'fl-steps');
    p.steps.forEach(function (s) { ol.appendChild(el('li', null, s)); });
    box.appendChild(ol);
    box.appendChild(el('p', 'fl-answer', 'Answer: ' + p.answer));
    card.appendChild(box);
  }

  function drawMistakes(p, card) {
    var ul = el('ul', 'ls-mistakes');
    p.items.forEach(function (t) { ul.appendChild(el('li', null, t)); });
    card.appendChild(ul);
  }

  function drawCheck(p, card) {
    p.items.forEach(function (it, i) {
      var key = current.id + ':' + i;
      var form = el('form', 'ls-check');
      form.noValidate = true;
      form.appendChild(el('p', 'q-text', (i + 1) + '. ' + it.text));
      var pair = el('div', 'pair single pm-pair');
      var input = el('input');
      input.type = 'text';
      input.setAttribute('inputmode', 'decimal');
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('aria-label', 'Your answer to question ' + (i + 1));
      input.placeholder = 'Your answer';
      pair.appendChild(input);
      pair.appendChild(el('span', 'suffix', it.unit));
      form.appendChild(pair);

      var row = el('div', 'ls-check-row');
      var checkBtn = el('button', 'primary', 'Check');
      checkBtn.type = 'submit';
      row.appendChild(checkBtn);
      form.appendChild(row);

      var fb = el('div', 'ls-fb');
      fb.setAttribute('aria-live', 'polite');
      form.appendChild(fb);

      var showBtn = null;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var res = NS.grader.gradeAnswer({ kind: 'lesson', expected: it.expected, traps: [] }, input.value);
        fb.textContent = '';
        var box;
        if (res.status === 'correct') {
          correctSet[key] = true;
          box = el('div', 'pm-fb correct');
          box.appendChild(el('strong', null, 'Correct'));
        } else if (res.status === 'close') {
          box = el('div', 'pm-fb close');
          box.appendChild(el('strong', null, 'Very close'));
          box.appendChild(el('p', null, 'Check your rounding.'));
        } else if (res.status === 'invalid') {
          box = el('div', 'pm-fb wrong');
          box.appendChild(el('strong', null, res.title));
          box.appendChild(el('p', null, res.message));
        } else {
          box = el('div', 'pm-fb wrong');
          box.appendChild(el('strong', null, 'Not quite'));
          box.appendChild(el('p', null, it.hint));
        }
        fb.appendChild(box);
        if (res.status !== 'correct' && !showBtn) {
          showBtn = button('Show the answer', 'ghost ls-show', function () {
            fb.appendChild(el('p', 'fl-answer', 'Answer: ' + String(it.expected) + ' ' + it.unit));
            showBtn.hidden = true;
          });
          row.appendChild(showBtn);
        }
      });
      card.appendChild(form);
    });
  }

  /* ---------- the reader ---------- */
  function renderReader() {
    listEl.hidden = true;
    readerEl.hidden = false;
    readerEl.textContent = '';
    if (finished) { renderFinish(); return; }

    var total = current.pages.length;
    var page = current.pages[pageIdx];

    readerEl.appendChild(button('\u2190 All lessons', 'ghost ls-back', function () { renderList(); window.scrollTo(0, 0); }));

    var title = el('h2', 'ls-title', current.title);
    title.tabIndex = -1;
    readerEl.appendChild(title);

    var top = el('div', 'pm-top');
    top.appendChild(el('span', 'pm-count', 'Page ' + (pageIdx + 1) + ' of ' + total));
    readerEl.appendChild(top);
    var bar = el('div', 'pm-bar');
    var fill = el('div', 'pm-fill');
    fill.style.width = Math.round((pageIdx + 1) / total * 100) + '%';
    bar.appendChild(fill);
    readerEl.appendChild(bar);

    var card = el('div', 'pm-card ls-page');
    card.appendChild(el('h3', 'ls-page-title', page.title));
    if (page.type === 'idea') drawIdea(page, card);
    else if (page.type === 'example') drawExample(page, card);
    else if (page.type === 'mistakes') drawMistakes(page, card);
    else if (page.type === 'check') drawCheck(page, card);
    readerEl.appendChild(card);

    var nav = el('div', 'ex-nav');
    var back = button('Back', 'ghost', function () { pageIdx--; renderReader(); });
    back.disabled = pageIdx === 0;
    nav.appendChild(back);
    var last = pageIdx === total - 1;
    nav.appendChild(button(last ? 'Finish lesson' : 'Next', 'primary', function () {
      if (last) { finished = true; markDone(current.id); } else { pageIdx++; }
      renderReader();
    }));
    readerEl.appendChild(nav);

    if (current.status === 'draft') readerEl.appendChild(el('p', 'q-draft', 'Draft: waiting for tutor review'));
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function renderFinish() {
    var box = el('div', 'ls-finish');
    var m = el('div');
    NS.mascot.mount(m, 'wave', 'mascot-md');
    box.appendChild(m);
    var title = el('h2', 'ls-title', 'Lesson complete');
    title.tabIndex = -1;
    box.appendChild(title);
    box.appendChild(el('p', 'ob-text', current.title));

    var checkTotal = 0, checkRight = 0;
    current.pages.forEach(function (p) {
      if (p.type !== 'check') return;
      p.items.forEach(function (it, i) { checkTotal++; if (correctSet[current.id + ':' + i]) checkRight++; });
    });
    if (checkTotal) box.appendChild(el('p', 'ls-score', 'Check yourself: ' + checkRight + ' of ' + checkTotal + ' answered correctly'));

    var actions = el('div', 'pm-actions');
    actions.appendChild(button(current.try.label, 'primary', function () { go(current.try.route); }));
    actions.appendChild(button(current.practise.label, 'ghost', function () {
      go(current.practise.route);
      if (current.practise.category && NS.practice && NS.practice.selectCategory) NS.practice.selectCategory(current.practise.category);
    }));
    var next = nextLesson();
    if (next) actions.appendChild(button('Next lesson: ' + next.title, 'ghost', function () { open(next.id); }));
    actions.appendChild(button('All lessons', 'ghost', function () { renderList(); window.scrollTo(0, 0); }));
    box.appendChild(actions);
    box.appendChild(el('p', 'ob-fine', 'This app is a learning aid. Always follow the prescriber\u2019s order and your hospital\u2019s protocol.'));
    readerEl.appendChild(box);
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ---------- wiring ---------- */
  function onShow() {
    if (current && !finished) { renderReader(); return; }
    renderList();
  }
  NS.lessons = {
    onShow: onShow, open: open,
    doneCount: function () { var d = loadDone(); return lessons.filter(function (l) { return d.indexOf(l.id) !== -1; }).length || (lessons.length ? 0 : d.length); },
    total: function () { return lessons.length; },
    list: function () { return lessons.slice(); }
  };

  listEl.textContent = 'Loading lessons\u2026';
  fetch('data/lessons.json').then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }).then(function (data) {
    lessons = data.lessons;
    renderList();
  }).catch(function () {
    listEl.textContent = 'Could not load the lessons. Connect to the internet once, then they will work offline.';
  });
})();    return b;
  }
  function go(route) { if (NS.nav) NS.nav.go(route); }

  /* ---------- the list ---------- */
  function renderList() {
    current = null;
    readerEl.hidden = true;
    listEl.hidden = false;
    listEl.textContent = '';
    if (!lessons.length) return;

    var done = loadDone();
    var doneCount = lessons.filter(function (l) { return done.indexOf(l.id) !== -1; }).length;
    var nextId = null;
    lessons.forEach(function (l) { if (nextId === null && done.indexOf(l.id) === -1) nextId = l.id; });

    listEl.appendChild(el('p', 'muted', 'Short lessons that lead into the tools and the practice questions. Start at the top.'));
    listEl.appendChild(el('p', 'ls-progress', doneCount + ' of ' + lessons.length + ' lessons done'));

    lessons.forEach(function (l, i) {
      var isDone = done.indexOf(l.id) !== -1;
      var card = el('button', 'ls-card' + (isDone ? ' done' : '') + (l.id === nextId ? ' next' : ''));
      card.type = 'button';
      card.appendChild(el('span', 'ls-num', isDone ? '\u2713' : String(i + 1)));
      var body = el('span', 'ls-body');
      body.appendChild(el('strong', null, l.title));
      body.appendChild(el('span', 'ls-sub', l.minutes + ' min \u00B7 ' + l.summary));
      card.appendChild(body);
      card.appendChild(el('span', 'ls-tag', isDone ? 'Review' : (l.id === nextId ? 'Next up' : 'Start')));
      card.setAttribute('aria-label', 'Lesson ' + (i + 1) + ': ' + l.title + '. ' + (isDone ? 'Done. Review' : l.id === nextId ? 'Next up' : 'Start'));
      card.addEventListener('click', function () { open(l.id); });
      listEl.appendChild(card);
    });
    listEl.appendChild(el('p', 'q-draft', 'Draft: waiting for tutor review'));
  }

  /* ---------- opening a lesson ---------- */
  function open(id) {
    current = lessons.filter(function (l) { return l.id === id; })[0];
    if (!current) return;
    pageIdx = 0;
    finished = false;
    correctSet = {};
    renderReader();
    window.scrollTo(0, 0);
  }

  function nextLesson() {
    var i = lessons.indexOf(current);
    return i >= 0 && i < lessons.length - 1 ? lessons[i + 1] : null;
  }

  /* ---------- page types ---------- */
  function drawIdea(p, card) {
    card.appendChild(el('p', 'q-text', p.text));
    if (p.formula) card.appendChild(el('p', 'fl-formula', p.formula));
    if (p.points && p.points.length) {
      var ul = el('ul', 'tips');
      p.points.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      card.appendChild(ul);
    }
  }

  function drawExample(p, card) {
    var box = el('div', 'fl-example');
    box.appendChild(el('p', 'fl-q', p.question));
    var ol = el('ol', 'fl-steps');
    p.steps.forEach(function (s) { ol.appendChild(el('li', null, s)); });
    box.appendChild(ol);
    box.appendChild(el('p', 'fl-answer', 'Answer: ' + p.answer));
    card.appendChild(box);
  }

  function drawMistakes(p, card) {
    var ul = el('ul', 'ls-mistakes');
    p.items.forEach(function (t) { ul.appendChild(el('li', null, t)); });
    card.appendChild(ul);
  }

  function drawCheck(p, card) {
    p.items.forEach(function (it, i) {
      var key = current.id + ':' + i;
      var form = el('form', 'ls-check');
      form.noValidate = true;
      form.appendChild(el('p', 'q-text', (i + 1) + '. ' + it.text));
      var pair = el('div', 'pair single pm-pair');
      var input = el('input');
      input.type = 'text';
      input.setAttribute('inputmode', 'decimal');
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('aria-label', 'Your answer to question ' + (i + 1));
      input.placeholder = 'Your answer';
      pair.appendChild(input);
      pair.appendChild(el('span', 'suffix', it.unit));
      form.appendChild(pair);

      var row = el('div', 'ls-check-row');
      var checkBtn = el('button', 'primary', 'Check');
      checkBtn.type = 'submit';
      row.appendChild(checkBtn);
      form.appendChild(row);

      var fb = el('div', 'ls-fb');
      fb.setAttribute('aria-live', 'polite');
      form.appendChild(fb);

      var showBtn = null;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var res = NS.grader.gradeAnswer({ kind: 'lesson', expected: it.expected, traps: [] }, input.value);
        fb.textContent = '';
        var box;
        if (res.status === 'correct') {
          correctSet[key] = true;
          box = el('div', 'pm-fb correct');
          box.appendChild(el('strong', null, 'Correct'));
        } else if (res.status === 'close') {
          box = el('div', 'pm-fb close');
          box.appendChild(el('strong', null, 'Very close'));
          box.appendChild(el('p', null, 'Check your rounding.'));
        } else if (res.status === 'invalid') {
          box = el('div', 'pm-fb wrong');
          box.appendChild(el('strong', null, res.title));
          box.appendChild(el('p', null, res.message));
        } else {
          box = el('div', 'pm-fb wrong');
          box.appendChild(el('strong', null, 'Not quite'));
          box.appendChild(el('p', null, it.hint));
        }
        fb.appendChild(box);
        if (res.status !== 'correct' && !showBtn) {
          showBtn = button('Show the answer', 'ghost ls-show', function () {
            fb.appendChild(el('p', 'fl-answer', 'Answer: ' + String(it.expected) + ' ' + it.unit));
            showBtn.hidden = true;
          });
          row.appendChild(showBtn);
        }
      });
      card.appendChild(form);
    });
  }

  /* ---------- the reader ---------- */
  function renderReader() {
    listEl.hidden = true;
    readerEl.hidden = false;
    readerEl.textContent = '';
    if (finished) { renderFinish(); return; }

    var total = current.pages.length;
    var page = current.pages[pageIdx];

    readerEl.appendChild(button('\u2190 All lessons', 'ghost ls-back', function () { renderList(); window.scrollTo(0, 0); }));

    var title = el('h2', 'ls-title', current.title);
    title.tabIndex = -1;
    readerEl.appendChild(title);

    var top = el('div', 'pm-top');
    top.appendChild(el('span', 'pm-count', 'Page ' + (pageIdx + 1) + ' of ' + total));
    readerEl.appendChild(top);
    var bar = el('div', 'pm-bar');
    var fill = el('div', 'pm-fill');
    fill.style.width = Math.round((pageIdx + 1) / total * 100) + '%';
    bar.appendChild(fill);
    readerEl.appendChild(bar);

    var card = el('div', 'pm-card ls-page');
    card.appendChild(el('h3', 'ls-page-title', page.title));
    if (page.type === 'idea') drawIdea(page, card);
    else if (page.type === 'example') drawExample(page, card);
    else if (page.type === 'mistakes') drawMistakes(page, card);
    else if (page.type === 'check') drawCheck(page, card);
    readerEl.appendChild(card);

    var nav = el('div', 'ex-nav');
    var back = button('Back', 'ghost', function () { pageIdx--; renderReader(); });
    back.disabled = pageIdx === 0;
    nav.appendChild(back);
    var last = pageIdx === total - 1;
    nav.appendChild(button(last ? 'Finish lesson' : 'Next', 'primary', function () {
      if (last) { finished = true; markDone(current.id); } else { pageIdx++; }
      renderReader();
    }));
    readerEl.appendChild(nav);

    if (current.status === 'draft') readerEl.appendChild(el('p', 'q-draft', 'Draft: waiting for tutor review'));
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function renderFinish() {
    var box = el('div', 'ls-finish');
    var m = el('div');
    NS.mascot.mount(m, 'wave', 'mascot-md');
    box.appendChild(m);
    var title = el('h2', 'ls-title', 'Lesson complete');
    title.tabIndex = -1;
    box.appendChild(title);
    box.appendChild(el('p', 'ob-text', current.title));

    var checkTotal = 0, checkRight = 0;
    current.pages.forEach(function (p) {
      if (p.type !== 'check') return;
      p.items.forEach(function (it, i) { checkTotal++; if (correctSet[current.id + ':' + i]) checkRight++; });
    });
    if (checkTotal) box.appendChild(el('p', 'ls-score', 'Check yourself: ' + checkRight + ' of ' + checkTotal + ' answered correctly'));

    var actions = el('div', 'pm-actions');
    actions.appendChild(button(current.try.label, 'primary', function () { go(current.try.route); }));
    actions.appendChild(button(current.practise.label, 'ghost', function () {
      go(current.practise.route);
      if (current.practise.category && NS.practice && NS.practice.selectCategory) NS.practice.selectCategory(current.practise.category);
    }));
    var next = nextLesson();
    if (next) actions.appendChild(button('Next lesson: ' + next.title, 'ghost', function () { open(next.id); }));
    actions.appendChild(button('All lessons', 'ghost', function () { renderList(); window.scrollTo(0, 0); }));
    box.appendChild(actions);
    box.appendChild(el('p', 'ob-fine', 'This app is a learning aid. Always follow the prescriber\u2019s order and your hospital\u2019s protocol.'));
    readerEl.appendChild(box);
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ---------- wiring ---------- */
  function onShow() {
    if (current && !finished) { renderReader(); return; }
    renderList();
  }
  NS.lessons = {
    onShow: onShow, open: open,
    doneCount: function () { var d = loadDone(); return lessons.filter(function (l) { return d.indexOf(l.id) !== -1; }).length || (lessons.length ? 0 : d.length); },
    total: function () { return lessons.length; }
  };

  listEl.textContent = 'Loading lessons\u2026';
  fetch('data/lessons.json').then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }).then(function (data) {
    lessons = data.lessons;
    renderList();
  }).catch(function () {
    listEl.textContent = 'Could not load the lessons. Connect to the internet once, then they will work offline.';
  });
})();
