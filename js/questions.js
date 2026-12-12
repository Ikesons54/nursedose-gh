/* NurseDose GH - practice question bank */
(function () {
  var calc = window.NurseDose.calculator;
  var ui = window.NurseDose.ui;
  var el = ui.el;

  var CATEGORIES = [
    { key: 'all', label: 'All' },
    { key: 'tablets', label: 'Tablets' },
    { key: 'syrups', label: 'Syrups' },
    { key: 'injections', label: 'Injections' },
    { key: 'weight', label: 'Weight-based' },
    { key: 'mgml', label: 'mg and ml' },
    { key: 'child', label: 'Child dose rules' },
    { key: 'iv', label: 'IV and time' },
    { key: 'recon', label: 'Reconstitution and dilution' }
  ];
  var FILES = ['tablets', 'syrups', 'injections', 'weight', 'mgml', 'iv', 'child', 'recon'];

  var chipsEl = document.getElementById('chips');
  var listEl = document.getElementById('qlist');
  var statusEl = document.getElementById('qstatus');

  var all = [];          // every question, with its category added
  var active = 'all';

  function fmt(n) { return calc.fmt(n); }

  function questionText(q) { return window.NurseDose.qkinds.text(q); }

  function buildCard(q) {
    var d = el('details', 'q');
    var sum = el('summary');
    sum.appendChild(el('span', 'q-drug', q.drug));
    var drills = window.NurseDose.drills;
    if (drills) { var lv = drills.levelOf(q); sum.appendChild(el('span', 'lv-tag lv-' + lv, drills.LEVEL_NAMES[lv])); }
    if (q.orderedUnit && q.orderedUnit !== q.stockUnit) sum.appendChild(el('span', 'q-tag', 'Unit conversion'));
    d.appendChild(sum);

    d.appendChild(el('p', 'q-text', questionText(q)));
    if (q.status === 'draft') {
      d.appendChild(el('p', 'q-draft', 'Draft: waiting for tutor review'));
    }

    var actions = el('div', 'q-actions');
    var showBtn = el('button', 'ghost', 'Show worked answer');
    showBtn.type = 'button';
    var isDose = window.NurseDose.qkinds.kindOf(q) === 'dose';
    var tryBtn = el('button', 'ghost', isDose ? 'Open in calculator' : 'Open the tool');
    tryBtn.type = 'button';
    actions.appendChild(showBtn);
    actions.appendChild(tryBtn);
    if (window.NurseDose.star) actions.appendChild(window.NurseDose.star('questions', { id: q.id, title: q.drug, data: q.generated ? q : null }));
    d.appendChild(actions);

    var solution = el('div', 'q-solution');
    solution.hidden = true;
    d.appendChild(solution);

    showBtn.addEventListener('click', function () {
      if (solution.hidden) {
        ui.renderResult(solution, window.NurseDose.qkinds.solve(q));
        solution.hidden = false;
        showBtn.textContent = 'Hide worked answer';
      } else {
        solution.hidden = true;
        showBtn.textContent = 'Show worked answer';
      }
    });
    tryBtn.addEventListener('click', function () {
      if (isDose) ui.fillCalculator(q);
      else if (window.NurseDose.nav) window.NurseDose.nav.go(window.NurseDose.qkinds.tool(q));
    });
    return d;
  }

  function renderList() {
    listEl.textContent = '';
    var shown = all.filter(function (q) { return active === 'all' || q.category === active; });
    shown.forEach(function (q) { listEl.appendChild(buildCard(q)); });
    statusEl.textContent = shown.length + ' questions';
  }

  function renderChips() {
    chipsEl.textContent = '';
    CATEGORIES.forEach(function (c) {
      var count = c.key === 'all' ? all.length : all.filter(function (q) { return q.category === c.key; }).length;
      var b = el('button', 'chip', c.label + ' (' + count + ')');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(c.key === active));
      b.addEventListener('click', function () {
        active = c.key;
        renderChips();
        renderList();
      });
      chipsEl.appendChild(b);
    });
  }

  function load() {
    statusEl.textContent = 'Loading questions...';
    return Promise.all(FILES.map(function (name) {
      return fetch('data/questions/' + name + '.json').then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      });
    })).then(function (sets) {
      sets.forEach(function (set) {
        set.questions.forEach(function (q) { q.category = set.category; all.push(q); });
      });
      renderChips();
      renderList();
    }).catch(function () {
      statusEl.textContent = 'Could not load the questions. Connect to the internet once, then they will work offline.';
    });
  }

  function setFilter(key) {
    active = key;
    if (all.length) { renderChips(); renderList(); }
  }
  var loaded = load();
  window.NurseDose.questions = {
    setFilter: setFilter,
    getAll: function () { return all.slice(); },
    card: buildCard,
    whenLoaded: loaded
  };
})();
