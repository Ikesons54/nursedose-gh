/* NurseDose GH - search across screens, lessons and formulas.
   It only searches titles and keywords already in the app. It never returns a dose or a safe range. */
(function () {
  var NS = window.NurseDose = window.NurseDose || {};
  if (NS.search) return;

  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9À-ɏ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }

  /* Pure matching: every word typed must appear; title matches rank above keyword matches. */
  function match(items, query, limit) {
    var terms = norm(query).split(' ').filter(Boolean);
    if (!terms.length) return [];
    var out = [];
    items.forEach(function (it) {
      var t = norm(it.title), h = t + ' ' + norm(it.keywords);
      var ok = terms.every(function (w) { return h.indexOf(w) !== -1; });
      if (!ok) return;
      var score = terms.every(function (w) { return t.indexOf(w) !== -1; }) ? 0 : 1;
      if (t.indexOf(terms[0]) === 0) score -= 0.5;
      out.push({ item: it, score: score });
    });
    out.sort(function (a, b) { return a.score - b.score; });
    return out.slice(0, limit || 12).map(function (x) { return x.item; });
  }

  /* Build the list of things to search from what the app has loaded right now. */
  function buildIndex() {
    var items = [];
    if (NS.nav && NS.nav.routes) {
      NS.nav.routes().forEach(function (r) {
        items.push({ kind: 'Screen', title: r.title, keywords: r.id, run: function () { NS.nav.go(r.id); } });
      });
    }
    var mode = NS.mode && NS.mode.get ? NS.mode.get() : 'student';
    if (mode === 'student' && NS.lessons && NS.lessons.list) {
      NS.lessons.list().forEach(function (l, i) {
        items.push({ kind: 'Lesson', title: (i + 1) + '. ' + l.title, keywords: l.title, run: function () { NS.nav.go('lessons'); NS.lessons.open(l.id); } });
      });
    }
    if (NS.formulas && NS.formulas.all) {
      NS.formulas.all().forEach(function (f) {
        items.push({
          kind: 'Formula', title: f.title, keywords: (f.keywords || '') + ' ' + (f.category || ''),
          run: function () {
            NS.nav.go('formulas');
            var box = document.getElementById('fl-search');
            if (box) { box.value = f.title; box.dispatchEvent(new Event('input')); }
          }
        });
      });
    }
    return items;
  }

  NS.search = { match: match, buildIndex: buildIndex, normalise: norm };

  /* ---------- the search panel ---------- */
  var btn = document.getElementById('searchBtn');
  if (!btn) return;
  var layer, input, list, status, results = [], active = -1, lastFocus = null;

  function build() {
    layer = document.createElement('div');
    layer.className = 'search-layer';
    layer.hidden = true;
    layer.innerHTML =
      '<div class="search-panel" role="dialog" aria-modal="true" aria-label="Search">' +
      '<div class="search-row"><span class="search-ico"></span>' +
      '<input id="search-input" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Search lessons, formulas and screens" aria-label="Search lessons, formulas and screens">' +
      '<button type="button" class="icon-btn search-close" aria-label="Close search"></button></div>' +
      '<p id="search-status" class="search-status" role="status" aria-live="polite"></p>' +
      '<ul id="search-list" class="search-list"></ul></div>';
    document.body.appendChild(layer);
    layer.querySelector('.search-ico').innerHTML = NS.icons.svg('search', 20);
    layer.querySelector('.search-close').innerHTML = NS.icons.svg('close', 22);
    input = layer.querySelector('#search-input');
    list = layer.querySelector('#search-list');
    status = layer.querySelector('#search-status');
    layer.addEventListener('click', function (e) { if (e.target === layer) close(); });
    layer.querySelector('.search-close').addEventListener('click', close);
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' && results.length) { e.preventDefault(); setActive((active + 1) % results.length); }
      else if (e.key === 'ArrowUp' && results.length) { e.preventDefault(); setActive((active - 1 + results.length) % results.length); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(active >= 0 ? active : 0); }
    });
  }

  function setActive(i) {
    active = i;
    Array.prototype.forEach.call(list.children, function (li, n) {
      var a = li.firstChild;
      if (n === i) { a.setAttribute('aria-current', 'true'); a.scrollIntoView && a.scrollIntoView({ block: 'nearest' }); } else a.removeAttribute('aria-current');
    });
  }

  function render() {
    var q = input.value;
    list.textContent = '';
    active = -1;
    if (!norm(q)) { results = []; status.textContent = 'Type a word, like "drip", "kg" or "lesson".'; return; }
    results = match(buildIndex(), q, 12);
    status.textContent = results.length ? results.length + (results.length === 1 ? ' result' : ' results') : 'Nothing found. Try a shorter word.';
    results.forEach(function (it, i) {
      var li = document.createElement('li');
      var a = document.createElement('button');
      a.type = 'button';
      a.className = 'search-item';
      var t = document.createElement('span'); t.textContent = it.title;
      var k = document.createElement('span'); k.className = 'search-kind'; k.textContent = it.kind;
      a.appendChild(t); a.appendChild(k);
      a.addEventListener('click', function () { choose(i); });
      li.appendChild(a);
      list.appendChild(li);
    });
    if (results.length) setActive(0);
  }

  function choose(i) {
    var it = results[i];
    if (!it) return;
    close(true);
    it.run();
  }

  function open() {
    if (!layer) build();
    if (NS.shell) NS.shell.closePopovers();
    lastFocus = document.activeElement;
    layer.hidden = false;
    document.documentElement.classList.add('searching');
    input.value = '';
    render();
    input.focus();
  }
  function close(skipFocus) {
    if (!layer || layer.hidden) return;
    layer.hidden = true;
    document.documentElement.classList.remove('searching');
    if (skipFocus !== true && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  NS.search.open = open;
  NS.search.close = close;

  btn.innerHTML = NS.icons.svg('search', 22) + '<span class="search-text">Search lessons, formulas…</span>';
  btn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && layer && !layer.hidden) { close(); return; }
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); open(); }
  });
})();
