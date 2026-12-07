/* NurseDose GH - My progress: lessons, practice and exam scores, weak areas. */
(function () {
  var NS = window.NurseDose;
  var el = NS.ui.el;
  var root = document.getElementById('pg-root');
  var NAMES = { all: 'Mixed', tablets: 'Tablets', syrups: 'Syrups', injections: 'Injections', weight: 'Weight-based', mgml: 'mg and ml', iv: 'IV and time', child: 'Child dose rules' };

  function button(text, cls, onClick) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function go(route) { if (NS.nav) NS.nav.go(route); }
  function stat(title, big, small) {
    var c = el('div', 'pg-stat');
    c.appendChild(el('span', 'pg-stat-title', title));
    c.appendChild(el('span', 'pg-stat-big', big));
    if (small) c.appendChild(el('span', 'pg-stat-small', small));
    return c;
  }

  function render() {
    root.textContent = '';
    var s = NS.results.summary();
    var lessonsDone = NS.lessons && NS.lessons.doneCount ? NS.lessons.doneCount() : 0;
    var lessonsTotal = NS.lessons && NS.lessons.total ? NS.lessons.total() : 0;

    // where the scores are kept
    var signedIn = NS.cloud && NS.cloud.user();
    var left = NS.results.unsynced().length;
    var where = el('div', 'pg-where');
    where.appendChild(el('span', null, signedIn
      ? (left ? left + ' score' + (left === 1 ? '' : 's') + ' not backed up yet.' : 'Backed up to your account.')
      : 'Saved on this phone only.'));
    where.appendChild(button(signedIn ? 'Account' : 'Sign in to back up', 'ghost pg-link', function () { go('account'); }));
    root.appendChild(where);

    if (!s.count && !lessonsDone) {
      var empty = el('div', 'ls-finish');
      var m = el('div');
      NS.mascot.mount(m, 'calm', 'mascot-md');
      empty.appendChild(m);
      empty.appendChild(el('p', 'ob-text', 'No results yet. Finish a lesson, a practice round or an exam and your progress will show here.'));
      var a = el('div', 'pm-actions');
      a.appendChild(button('Start a lesson', 'primary', function () { go('lessons'); }));
      a.appendChild(button('Try practice mode', 'ghost', function () { go('practice-mode'); }));
      a.appendChild(button('Take an exam', 'ghost', function () { go('exam'); }));
      empty.appendChild(a);
      root.appendChild(empty);
      return;
    }

    // streak and readiness
    var st = NS.results.streak();
    var rd = NS.results.readiness();
    var top = el('div', 'pg-stats pg-top');
    top.appendChild(stat('Study streak', st.current + (st.current === 1 ? ' day' : ' days'),
      st.activeToday ? 'You studied today. Best: ' + st.best + '.' : st.current ? 'Practise today to keep it going.' : 'Practise today to start one.'));
    var ready = el('div', 'pg-stat pg-ready');
    ready.appendChild(el('span', 'pg-stat-title', 'Exam readiness'));
    ready.appendChild(el('span', 'pg-stat-big', rd.percent + '%'));
    ready.appendChild(el('span', 'pg-stat-small', rd.percent >= 80 ? 'Looking strong across the topics.'
      : rd.percent >= 50 ? 'Getting there. Work on your weakest topics.' : rd.tried < NS.results.TOPICS.length ? 'Try all ' + NS.results.TOPICS.length + ' topics to raise this.' : 'Keep practising your weak topics.'));
    var meter = el('div', 'pm-bar');
    var fill = el('div', 'pm-fill');
    fill.style.width = rd.percent + '%';
    meter.appendChild(fill);
    ready.appendChild(meter);
    top.appendChild(ready);
    root.appendChild(top);

    var NAMES6 = NAMES;
    var rdl = el('details', 'pg-ready-more');
    rdl.appendChild(el('summary', null, 'How readiness is worked out'));
    rdl.appendChild(el('p', 'muted', 'Your accuracy in each of the ' + NS.results.TOPICS.length + ' topics over your last 3 practice rounds or exams that included it, in the last 30 days. A topic you have not tried counts as 0. It is a guide to what to practise, not a prediction of an exam mark.'));
    var rlist = el('dl', 'steps');
    Object.keys(rd.topics).forEach(function (k) {
      var row = el('div');
      row.appendChild(el('dt', null, NAMES6[k]));
      row.appendChild(el('dd', null, rd.topics[k] === null ? 'Not tried yet' : rd.topics[k] + '%'));
      rlist.appendChild(row);
    });
    rdl.appendChild(rlist);
    var weakest = Object.keys(rd.topics).sort(function (a, b) { return (rd.topics[a] || 0) - (rd.topics[b] || 0); })[0];
    if (NS.practice && NS.practice.selectCategory) {
      rdl.appendChild(button('Practise ' + NAMES6[weakest], 'ghost', function () { go('practice-mode'); NS.practice.selectCategory(weakest); }));
    }
    root.appendChild(rdl);

    var grid = el('div', 'pg-stats');
    grid.appendChild(stat('Lessons', lessonsDone + ' of ' + lessonsTotal, 'done'));
    grid.appendChild(stat('Exams', String(s.exams.count), s.exams.count ? 'average ' + s.exams.average + '% \u00B7 best ' + s.exams.best + '%' : 'none yet'));
    grid.appendChild(stat('Practice rounds', String(s.practice.count), s.practice.count ? 'average ' + s.practice.average + '%' : 'none yet'));
    root.appendChild(grid);

    var cats = Object.keys(s.byCategory);
    if (cats.length) {
      root.appendChild(el('h2', 'pm-label', 'Accuracy by topic'));
      cats.map(function (k) { return { k: k, p: Math.round(s.byCategory[k].right / s.byCategory[k].total * 100), n: s.byCategory[k].total }; })
        .sort(function (a, b) { return a.p - b.p; })
        .forEach(function (c) {
          var row = el('div', 'pg-row');
          var top = el('div', 'pg-row-top');
          top.appendChild(el('span', null, NAMES[c.k] || c.k));
          top.appendChild(el('strong', null, c.p + '%'));
          row.appendChild(top);
          var bar = el('div', 'pm-bar');
          var fill = el('div', 'pm-fill');
          fill.style.width = c.p + '%';
          bar.appendChild(fill);
          row.appendChild(bar);
          row.appendChild(el('span', 'pg-row-note', c.n + ' question' + (c.n === 1 ? '' : 's') + ' answered'));
          root.appendChild(row);
        });
    }

    if (s.mistakes.length) {
      root.appendChild(el('h2', 'pm-label', 'Most common mistakes in exams'));
      var ul = el('ul', 'ex-weak');
      s.mistakes.slice(0, 3).forEach(function (m) {
        var label = NS.examlogic && NS.examlogic.labelFor ? NS.examlogic.labelFor(m.reason) : m.reason;
        ul.appendChild(el('li', null, label + ' (' + m.count + ')'));
      });
      root.appendChild(ul);
    }

    root.appendChild(el('h2', 'pm-label', 'Recent results'));
    var list = el('ul', 'pg-recent');
    s.recent.forEach(function (r) {
      var li = el('li');
      var left1 = el('span', 'pg-r-main');
      left1.appendChild(el('strong', null, (r.kind === 'exam' ? 'Exam' : 'Practice') + ' \u00B7 ' + (NAMES[r.category] || r.category)));
      left1.appendChild(el('span', 'pg-r-date', new Date(r.at).toLocaleDateString()));
      li.appendChild(left1);
      li.appendChild(el('span', 'pg-r-score', r.correct + ' of ' + r.total + ' (' + NS.results.percent(r) + '%)'));
      list.appendChild(li);
    });
    root.appendChild(list);
  }

  NS.progress = { onShow: render };
  NS.results.onChange(function () { if (!document.getElementById('view-progress').hidden) render(); });
  if (NS.cloud) NS.cloud.onChange(function () { if (!document.getElementById('view-progress').hidden) render(); });
  render();
})();
