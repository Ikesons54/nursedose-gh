/* NurseDose GH - Saved and Mistakes screens (Progress tab), and the star button
   used on lessons, formulas and questions. */
(function () {
  var NS = window.NurseDose;
  var store = NS.saved;
  var ui = NS.ui;
  var el = ui.el;

  function go(route) { if (NS.nav) NS.nav.go(route); }
  function button(text, cls, onClick) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  /* ---------- star button ---------- */
  // type: 'lessons' | 'formulas' | 'questions'. item: { id, title, data? }
  function star(type, item) {
    var b = el('button', 'ghost star-btn');
    b.type = 'button';
    function paint() {
      var on = store.has(type, item.id);
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? '★ Saved' : '☆ Save';
      b.setAttribute('aria-label', (on ? 'Remove from saved: ' : 'Save: ') + item.title);
    }
    b.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      store.toggle(type, item);
      paint();
    });
    paint();
    return b;
  }

  /* ---------- Saved ---------- */
  var savedRoot = document.getElementById('sv-root');
  function renderSaved() {
    savedRoot.textContent = '';
    // Professional mode has no lessons or questions, so it shows saved formulas only.
    var pro = NS.mode && NS.mode.get() === 'professional';
    var lessons = pro ? [] : store.list('lessons'), formulas = store.list('formulas'), questions = pro ? [] : store.list('questions');
    if (!lessons.length && !formulas.length && !questions.length) {
      savedRoot.appendChild(el('p', 'muted', pro
        ? 'Nothing saved yet. Tap ☆ Save on a formula and it will show here, ready to open again, even offline.'
        : 'Nothing saved yet. Tap ☆ Save on a lesson, a formula or a question and it will show here, ready to open again, even offline.'));
      var a = el('div', 'pm-actions');
      a.appendChild(button('Browse formulas', 'ghost', function () { go('formulas'); }));
      if (!pro) a.appendChild(button('Browse questions', 'ghost', function () { go('practice'); }));
      savedRoot.appendChild(a);
      return;
    }
    if (pro && (store.list('lessons').length || store.list('questions').length)) {
      savedRoot.appendChild(el('p', 'muted', 'Saved lessons and questions show in Student mode.'));
    }

    if (lessons.length) {
      savedRoot.appendChild(el('h2', 'pm-label', 'Lessons (' + lessons.length + ')'));
      var ul = el('div', 'sv-list');
      lessons.forEach(function (l) {
        var row = el('div', 'sv-row');
        row.appendChild(button(l.title, 'ghost sv-open', function () {
          go('lessons');
          if (NS.lessons) NS.lessons.open(l.id);
        }));
        row.appendChild(star('lessons', l));
        ul.appendChild(row);
      });
      savedRoot.appendChild(ul);
    }

    if (formulas.length) {
      savedRoot.appendChild(el('h2', 'pm-label', 'Formulas (' + formulas.length + ')'));
      var all = NS.formulas && NS.formulas.all ? NS.formulas.all() : [];
      formulas.forEach(function (s) {
        var f = all.filter(function (x) { return x.id === s.id; })[0];
        if (f && NS.formulas.card) savedRoot.appendChild(NS.formulas.card(f));
        else {
          var row = el('div', 'sv-row');
          row.appendChild(button(s.title, 'ghost sv-open', function () { go('formulas'); }));
          row.appendChild(star('formulas', s));
          savedRoot.appendChild(row);
        }
      });
    }

    if (questions.length) {
      savedRoot.appendChild(el('h2', 'pm-label', 'Questions (' + questions.length + ')'));
      var bank = NS.questions ? NS.questions.getAll() : [];
      questions.forEach(function (s) {
        var q = s.data || bank.filter(function (x) { return x.id === s.id; })[0];
        if (q && NS.questions.card) savedRoot.appendChild(NS.questions.card(q));
      });
      var list = questions.map(function (s) { return s.data || bank.filter(function (x) { return x.id === s.id; })[0]; }).filter(Boolean);
      if (list.length && NS.practice) {
        savedRoot.appendChild(button('Practise my saved questions', 'primary install-btn', function () {
          go('practice-mode');
          NS.practice.startWith(list.slice(0, 15));
        }));
      }
    }
  }

  /* ---------- Mistakes ---------- */
  var mistakesRoot = document.getElementById('mk-root');
  var NAMES = { tablets: 'Tablets', syrups: 'Syrups', injections: 'Injections', weight: 'Weight-based', mgml: 'mg and ml', iv: 'IV and time', child: 'Child dose rules' };
  var confirmClear = false;

  function renderMistakes() {
    mistakesRoot.textContent = '';
    var list = store.mistakes();
    var mastered = store.mastered();
    var masteredTotal = Object.keys(mastered).reduce(function (n, k) { return n + mastered[k]; }, 0);

    if (masteredTotal) {
      var line = Object.keys(mastered).map(function (k) { return (NAMES[k] || 'Mixed') + ' ' + mastered[k]; }).join(' · ');
      mistakesRoot.appendChild(el('p', 'ex-info', 'Mastered so far: ' + masteredTotal + ' (' + line + ')'));
    }

    if (!list.length) {
      mistakesRoot.appendChild(el('p', 'muted', masteredTotal
        ? 'No mistakes waiting. Well done. New mistakes from Practice and Exam mode will show here.'
        : 'No mistakes yet. Questions you get wrong in Practice or Exam mode will show here, so you can go over them and master them.'));
      mistakesRoot.appendChild(button('Go to Practice mode', 'ghost', function () { go('practice-mode'); }));
      return;
    }

    mistakesRoot.appendChild(el('p', 'muted', list.length + (list.length === 1 ? ' question' : ' questions') +
      ' to go over. A question leaves this list when you get it right twice in Mastery mode.'));
    mistakesRoot.appendChild(button('Master my mistakes (' + Math.min(list.length, 10) + ')', 'primary install-btn', function () {
      go('practice-mode');
      NS.practice.startWith(list.slice(0, 10).map(function (m) { return m.q; }));
    }));

    // by topic
    var by = {};
    list.forEach(function (m) { by[m.category] = (by[m.category] || 0) + 1; });
    var keys = Object.keys(by);
    if (keys.length > 1) {
      var dl = el('dl', 'steps');
      keys.sort(function (a, b) { return by[b] - by[a]; }).forEach(function (k) {
        var row = el('div');
        row.appendChild(el('dt', null, NAMES[k] || 'Mixed'));
        row.appendChild(el('dd', null, String(by[k])));
        dl.appendChild(row);
      });
      mistakesRoot.appendChild(dl);
    }

    list.forEach(function (m) {
      var d = el('details', 'q ex-review wrong');
      var sum = el('summary');
      sum.appendChild(el('span', 'q-drug', m.q.drug));
      if (m.times > 1) sum.appendChild(el('span', 'q-tag', 'Wrong ' + m.times + ' times'));
      d.appendChild(sum);
      d.appendChild(el('p', 'q-text', m.text || NS.qkinds.text(m.q)));
      d.appendChild(el('p', 'ex-yours', (m.typed ? 'You typed ' + m.typed + '. ' : 'No answer given. ') + 'The answer is ' + m.answer + '.'));
      var holder = el('div', 'pm-steps');
      var shown = false;
      var acts = el('div', 'q-actions');
      acts.appendChild(button('Show the steps', 'ghost', function (e) {
        shown = !shown;
        if (shown) ui.renderResult(holder, NS.qkinds.solve(m.q)); else holder.textContent = '';
        e.currentTarget.textContent = shown ? 'Hide the steps' : 'Show the steps';
      }));
      acts.appendChild(button('Remove', 'ghost', function () { store.removeMistake(m.key); renderMistakes(); }));
      d.appendChild(acts);
      d.appendChild(holder);
      mistakesRoot.appendChild(d);
    });

    var clear = button(confirmClear ? 'Tap again to clear all mistakes' : 'Clear the list', 'ghost sv-clear', function () {
      if (!confirmClear) { confirmClear = true; renderMistakes(); return; }
      confirmClear = false;
      store.clearMistakes();
      renderMistakes();
    });
    mistakesRoot.appendChild(clear);
  }

  function visible(id) { var v = document.getElementById(id); return v && !v.hidden; }
  store.onChange(function () {
    if (NS.cloud && NS.cloud.user && NS.cloud.user() && store.isDirty()) NS.cloud.syncSoon();
    if (visible('view-saved')) renderSaved();
    if (visible('view-mistakes')) renderMistakes();
  });

  NS.star = star;
  NS.savedScreen = { onShow: renderSaved };
  NS.mistakesScreen = { onShow: function () { confirmClear = false; renderMistakes(); } };
})();
