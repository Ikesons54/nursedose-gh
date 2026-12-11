/* NurseDose GH - Home dashboard (student mode).
   Shows only real numbers from this phone: study streak, exam readiness, lessons done, practice sets.
   When there is nothing yet, it shows an empty state that tells the student what to do. Nothing is invented. */
(function () {
  var NS = window.NurseDose = window.NurseDose || {};

  function greeting(hour) {
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  /* Pure: turn the numbers into the tiles to show. input = { streak, readiness, lessonsDone, lessonsTotal, practiceSets, examSets } */
  function tiles(d) {
    var out = [];
    var streak = d.streak || 0;
    out.push({ id: 'streak', label: 'Study streak', value: plural(streak, 'day', 'days'),
      note: streak ? 'Keep it going: do one set today.' : 'Do a practice set to start your streak.' });
    var tried = d.readiness && d.readiness.tried;
    out.push({ id: 'readiness', label: 'Exam readiness', value: tried ? d.readiness.percent + '%' : 'Not started',
      note: tried ? 'Based on ' + plural(d.readiness.tried, 'topic', 'topics') + ' you have tried.' : 'Try a practice set to see this.' });
    var total = d.lessonsTotal || 0, done = d.lessonsDone || 0;
    out.push({ id: 'lessons', label: 'Lessons', value: total ? done + ' of ' + total : 'Loading',
      note: total && done === total ? 'All lessons done. Revise with practice.' : 'Short lessons with worked examples.' });
    var sets = (d.practiceSets || 0) + (d.examSets || 0);
    out.push({ id: 'sets', label: 'Sets completed', value: String(sets),
      note: sets ? plural(d.practiceSets || 0, 'practice set', 'practice sets') + ', ' + plural(d.examSets || 0, 'exam', 'exams') + '.' : 'Your finished sets will appear here.' });
    return out;
  }

  /* Pure: the "continue learning" card. next = { id, title, number } or null. */
  function continueCard(d) {
    if (!d.lessonsTotal) return { kind: 'start', title: 'Start with the lessons', note: 'Short steps, each with the reason behind it.' };
    if (d.next) return { kind: 'next', title: 'Continue: ' + d.next.number + '. ' + d.next.title, note: plural(d.lessonsDone, 'lesson', 'lessons') + ' done so far.', lessonId: d.next.id };
    return { kind: 'done', title: 'You finished every lesson', note: 'Practise with questions or take an exam to keep it fresh.' };
  }

  var QUICK = [
    { label: 'Dose calculator', route: 'calculator' },
    { label: 'Which formula?', route: 'finder' },
    { label: 'Practice', route: 'practice-mode' },
    { label: 'Exam', route: 'exam' }
  ];

  NS.home = { greeting: greeting, tiles: tiles, continueCard: continueCard, quick: QUICK, onShow: render };

  var root = document.getElementById('home-root');
  if (!root) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function go(route) { if (NS.nav) NS.nav.go(route); }

  function gather() {
    var lessons = NS.lessons && NS.lessons.list ? NS.lessons.list() : [];
    var done = NS.lessons && NS.lessons.doneCount ? NS.lessons.doneCount() : 0;
    var nextL = NS.lessons && NS.lessons.next ? NS.lessons.next() : null;
    var sum = NS.results ? NS.results.summary() : { practice: { count: 0 }, exams: { count: 0 } };
    return {
      streak: NS.results ? NS.results.streak().current : 0,
      readiness: NS.results ? NS.results.readiness() : { tried: 0, percent: 0 },
      lessonsDone: done, lessonsTotal: lessons.length,
      next: nextL ? { id: nextL.id, title: nextL.title, number: lessons.indexOf(nextL) + 1 } : null,
      practiceSets: sum.practice.count, examSets: sum.exams.count
    };
  }

  function render() {
    var d = gather();
    root.textContent = '';

    var hero = el('div', 'home-hero');
    var mascot = el('div', 'home-mascot');
    if (NS.mascot) NS.mascot.mount(mascot, 'wave', 'mascot-md');
    var words = el('div', 'home-words');
    words.appendChild(el('p', 'home-greet', greeting(new Date().getHours())));
    words.appendChild(el('p', 'home-tag', 'Learn. Calculate. Practise.'));
    hero.appendChild(mascot);
    hero.appendChild(words);
    root.appendChild(hero);

    var c = continueCard(d);
    var card = el('section', 'card home-continue');
    card.setAttribute('aria-label', 'Continue learning');
    card.appendChild(el('p', 'home-label', 'Continue learning'));
    card.appendChild(el('h2', 'home-card-title', c.title));
    card.appendChild(el('p', 'home-note', c.note));
    var btn = el('button', 'primary', c.kind === 'done' ? 'Go to practice' : (c.kind === 'next' ? 'Open lesson' : 'Open lessons'));
    btn.type = 'button';
    btn.addEventListener('click', function () {
      if (c.kind === 'done') go('practice-mode');
      else { go('lessons'); if (c.lessonId && NS.lessons) NS.lessons.open(c.lessonId); }
    });
    card.appendChild(btn);
    root.appendChild(card);

    var qa = el('section', 'home-section');
    qa.setAttribute('aria-label', 'Quick access');
    qa.appendChild(el('h2', 'home-h2', 'Quick access'));
    var grid = el('div', 'home-quick');
    QUICK.forEach(function (q) {
      var b = el('button', 'ghost home-q', q.label);
      b.type = 'button';
      b.addEventListener('click', function () { go(q.route); });
      grid.appendChild(b);
    });
    qa.appendChild(grid);
    root.appendChild(qa);

    var pr = el('section', 'home-section');
    pr.setAttribute('aria-label', 'Your progress');
    pr.appendChild(el('h2', 'home-h2', 'Your progress'));
    var tg = el('div', 'home-tiles');
    tiles(d).forEach(function (t) {
      var x = el('div', 'card home-tile');
      x.appendChild(el('p', 'home-label', t.label));
      x.appendChild(el('p', 'home-value', t.value));
      x.appendChild(el('p', 'home-note', t.note));
      tg.appendChild(x);
    });
    pr.appendChild(tg);
    var more = el('button', 'ghost', 'See full progress');
    more.type = 'button';
    more.addEventListener('click', function () { go('progress'); });
    pr.appendChild(more);
    root.appendChild(pr);
  }

  function visible() { var s = document.querySelector('[data-view="home"]'); return s && !s.hidden; }
  if (NS.results && NS.results.onChange) NS.results.onChange(function () { if (visible()) render(); });
  document.addEventListener('nd:lessons', function () { if (visible()) render(); });
})();
