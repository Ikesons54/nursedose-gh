/* NurseDose GH - "Which formula do I use?" screen. */
(function () {
  var NS = window.NurseDose;
  var finder = NS.finder;
  var el = NS.ui.el;
  function $(id) { return document.getElementById(id); }

  var root = $('fd-root');
  if (!root || !finder) return;
  var state = { ask: null, give: null };

  function button(text, cls, onClick) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  /* Open the calculator already set to the right job. */
  function openTool(open) {
    if (!open || !NS.nav) return;
    NS.nav.go(open.route);
    if (open.route === 'weight' && NS.weightscreen) NS.weightscreen.open(open.part);
    if (open.route === 'child' && NS.childscreen) {
      NS.childscreen.open(open.part);
      var wu = $('ch-wunit');
      if (open.weightUnit && wu) { wu.value = open.weightUnit; wu.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    if (open.route === 'iv' && NS.ivscreen) {
      NS.ivscreen.open(open.part);
      if (open.mode) {
        var sel = $('iv-mode');
        if (sel) { sel.value = open.mode; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      }
    }
    if (open.route === 'convert' && open.tab) {
      var r = document.querySelector('#cv-tabs input[name="cvtab"][value="' + open.tab + '"]');
      if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    setTimeout(function () {
      var view = document.querySelector('[data-view="' + open.route + '"]');
      var first = view && view.querySelector('.calc:not([hidden]) .field:not([hidden]) input');
      if (first) first.focus({ preventScroll: true });
    }, 50);
  }
  function openLesson(id) {
    if (!NS.nav || !NS.lessons) return;
    NS.nav.go('lessons');
    NS.lessons.open(id);
  }

  function stepHead(n, text, done, onChange) {
    var h = el('div', 'fd-step' + (done ? ' fd-done' : ''));
    h.appendChild(el('span', 'fd-num', String(n)));
    h.appendChild(el('h2', 'fd-q', text));
    if (done && onChange) h.appendChild(button('Change', 'ghost fd-change', onChange));
    return h;
  }

  function render() {
    root.textContent = '';
    var a = state.ask ? finder.ask(state.ask) : null;

    // Step 1
    root.appendChild(stepHead(1, 'What does the question ask you to find?', !!a, function () { state = { ask: null, give: null }; render(); }));
    if (!a) {
      var list = el('div', 'fd-list');
      finder.ASKS.forEach(function (x) {
        list.appendChild(button(x.label, 'fd-option', function () {
          state.ask = x.key;
          state.give = x.gives.length === 1 ? x.gives[0].key : null;
          render();
          var focus = root.querySelector('.fd-option, .fd-result h3');
          if (focus) focus.focus();
        }));
      });
      root.appendChild(list);
      return;
    }
    root.appendChild(el('p', 'fd-picked', a.label));

    // Step 2
    var g = state.give ? a.gives.filter(function (x) { return x.key === state.give; })[0] : null;
    root.appendChild(stepHead(2, 'What does the question give you?', !!g, a.gives.length > 1 ? function () { state.give = null; render(); } : null));
    if (!g) {
      var list2 = el('div', 'fd-list');
      a.gives.forEach(function (x) {
        var b = button('', 'fd-option', function () {
          state.give = x.key;
          render();
          var h = root.querySelector('.fd-result h3');
          if (h) h.focus();
        });
        b.appendChild(el('span', 'fd-opt-label', x.label));
        b.appendChild(el('span', 'fd-opt-eg', 'For example: ' + x.example));
        list2.appendChild(b);
      });
      root.appendChild(list2);
      return;
    }
    root.appendChild(el('p', 'fd-picked', g.label));

    // Result
    var r = g.result;
    var card = el('div', 'fd-result');
    var h3 = el('h3', null, r.title);
    h3.tabIndex = -1;
    card.appendChild(h3);
    card.appendChild(el('p', 'fd-formula', r.formula));
    if (r.also) card.appendChild(el('p', 'fd-also', r.also));
    var why = el('p', 'fd-why');
    why.appendChild(el('strong', null, 'Why this one: '));
    why.appendChild(document.createTextNode(r.why));
    card.appendChild(why);
    var watch = el('p', 'fd-watch');
    watch.appendChild(el('strong', null, 'Watch out: '));
    watch.appendChild(document.createTextNode(r.watch));
    card.appendChild(watch);
    card.appendChild(el('p', 'fd-eg muted', 'Like: ' + g.example));
    var acts = el('div', 'pm-actions');
    acts.appendChild(button('Open the calculator', 'primary', function () { openTool(r.open); }));
    if (r.lesson) acts.appendChild(button('Read the lesson', 'ghost', function () { openLesson(r.lesson); }));
    acts.appendChild(button('Start again', 'ghost', function () { state = { ask: null, give: null }; render(); window.scrollTo(0, 0); }));
    card.appendChild(acts);
    root.appendChild(card);
  }

  /* Search box */
  var search = $('fd-search'), results = $('fd-search-results');
  search.addEventListener('input', function () {
    results.textContent = '';
    var found = finder.search(search.value);
    if (!search.value.trim()) return;
    if (!found.length) { results.appendChild(el('p', 'muted', 'Nothing found. Try the two questions below.')); return; }
    var list = el('div', 'fd-list');
    found.forEach(function (f) {
      var b = button('', 'fd-option fd-hit', function () {
        state = { ask: f.ask, give: f.give };
        search.value = '';
        results.textContent = '';
        render();
        var h = root.querySelector('.fd-result h3');
        if (h) h.focus();
      });
      b.appendChild(el('span', 'fd-opt-label', f.title));
      b.appendChild(el('span', 'fd-opt-eg', f.label));
      list.appendChild(b);
    });
    results.appendChild(list);
  });

  NS.finderScreen = { onShow: function () { if (!state.ask) render(); } };
  render();
})();
