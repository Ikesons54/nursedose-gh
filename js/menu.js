/* NurseDose GH - navigation.
   * Bottom tabs (like a chat app): the main places.
   * Chips under the header: the screens inside the current tab.
   * Side menu ("Browse"): jump straight to a lesson, a question topic or a formula group.
   Settings, account and mode live in the Me tab. */
(function () {
  var NS = window.NurseDose;
  // Safety net: if index.html was pasted twice, this file loads twice. Run only once,
  // and remove the second copy of any screen, header or menu so nothing shows double.
  function removeDoubles() {
    var seenIds = {};
    Array.prototype.forEach.call(document.querySelectorAll('[id]'), function (el) {
      if (!el.isConnected) return;
      if (seenIds[el.id]) el.parentNode.removeChild(el); else seenIds[el.id] = true;
    });
    ['header', 'main', 'footer', 'nav'].forEach(function (tag) {
      var all = document.querySelectorAll('body > ' + tag);
      for (var i = 1; i < all.length; i++) if (all[i].isConnected && !all[i].id) all[i].parentNode.removeChild(all[i]);
    });
  }
  if (NS.nav) { removeDoubles(); return; }
  document.addEventListener('DOMContentLoaded', removeDoubles);
  var mode = NS.mode;

  // Every screen. tab = which tab it belongs to. chip = its label in the chips row.
  // chipOf = a hidden route that lights up another route's chip. sub = a screen inside Me.
  var ROUTES = [
    { id: 'calculator', chip: 'Dose', view: 'calculator', tab: 'calc' },
    { id: 'weight', chip: 'Weight', view: 'weight', tab: 'calc' },
    { id: 'iv', chip: 'IV', view: 'iv', tab: 'calc' },
    { id: 'convert', chip: 'Convert', view: 'convert', tab: 'calc' },

    { id: 'lessons', chip: 'Lessons', view: 'lessons', tab: 'learn', modes: ['student'] },
    { id: 'formulas', chip: 'Formulas', view: 'formulas', tab: 'learn' },
    { id: 'reference', chip: 'Reference', view: 'reference', tab: 'learn' },

    { id: 'practice-mode', chip: 'Practice', view: 'practice-mode', tab: 'practice', modes: ['student'] },
    { id: 'exam', chip: 'Exam', view: 'exam', tab: 'practice', modes: ['student'] },
    { id: 'practice', chip: 'Questions', view: 'practice', tab: 'practice', filter: 'all', modes: ['student'] },
    { id: 'practice-tablets', view: 'practice', tab: 'practice', filter: 'tablets', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-syrups', view: 'practice', tab: 'practice', filter: 'syrups', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-injections', view: 'practice', tab: 'practice', filter: 'injections', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-weight', view: 'practice', tab: 'practice', filter: 'weight', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-mgml', view: 'practice', tab: 'practice', filter: 'mgml', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-iv', view: 'practice', tab: 'practice', filter: 'iv', chipOf: 'practice', modes: ['student'] },

    { id: 'progress', view: 'progress', tab: 'progress', modes: ['student'] },

    { id: 'me', view: 'me', tab: 'me' },
    { id: 'account', view: 'account', tab: 'me', sub: true },
    { id: 'sources', view: 'sources', tab: 'me', sub: true },
    { id: 'install', view: 'install', tab: 'me', sub: true },
    { id: 'about', view: 'about', tab: 'me', sub: true }
  ];

  var TABS = [
    { id: 'calc', label: 'Calculate', icon: 'calc' },
    { id: 'learn', label: 'Learn', labelPro: 'Reference', icon: 'book' },
    { id: 'practice', label: 'Practice', icon: 'check', modes: ['student'] },
    { id: 'progress', label: 'Progress', icon: 'chart', modes: ['student'] },
    { id: 'me', label: 'Me', icon: 'person' }
  ];

  var ICONS = {
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
    book: '<path d="M12 6c-1.5-1.2-3.7-2-6.5-2v14c2.8 0 5 .8 6.5 2 1.5-1.2 3.7-2 6.5-2V4c-2.8 0-5 .8-6.5 2zM12 6v14"/>',
    check: '<path d="M9 6h11M9 12h11M9 18h11M3.5 6l1.2 1.2L7 4.8M3.5 12l1.2 1.2L7 10.8M3.5 18l1.2 1.2L7 16.8"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-6.5 8-6.5s8 2.300 8 6.500"/>'
  };

  var FORMULA_GROUPS = ['Doses', 'Units', 'IV fluids', 'Strengths'];
  var TOPICS = [
    ['practice', 'All questions'], ['practice-tablets', 'Tablets'], ['practice-syrups', 'Syrups'], ['practice-injections', 'Injections'],
    ['practice-weight', 'Weight-based'], ['practice-mgml', 'mg and ml'], ['practice-iv', 'IV and time']
  ];

  var drawer = document.getElementById('drawer');
  var scrim = document.getElementById('scrim');
  var menuBtn = document.getElementById('menuBtn');
  var closeBtn = document.getElementById('closeBtn');
  var listEl = document.getElementById('menu-list');
  var tabbar = document.getElementById('tabbar');
  var chipsEl = document.getElementById('tabchips');
  var main = document.querySelector('main');
  var footer = document.querySelector('footer');

  var routes = {};        // id -> route allowed in this mode
  var currentId = null;
  var lastInTab = {};     // tab id -> last chip route opened there

  function allowed(x) { return mode.allowed(x, mode.get()); }
  function rebuildRoutes() {
    routes = {};
    ROUTES.filter(allowed).forEach(function (r) { routes[r.id] = r; });
  }
  function tabsNow() { return TABS.filter(allowed); }
  function chipId(r) { return r.chipOf || r.id; }

  function firstRoute(tabId) {
    var last = lastInTab[tabId];
    if (last && routes[last]) return last;
    var found = ROUTES.filter(function (r) { return r.tab === tabId && !r.sub && !r.chipOf && routes[r.id]; })[0];
    return found ? found.id : 'calculator';
  }

  function svg(name) {
    return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  }

  /* ---------- bottom tabs ---------- */
  function buildTabbar() {
    tabbar.textContent = '';
    tabsNow().forEach(function (t) {
      var a = document.createElement('a');
      a.href = '#' + firstRoute(t.id);
      a.className = 'tab';
      a.setAttribute('data-tab', t.id);
      var label = mode.get() === 'professional' && t.labelPro ? t.labelPro : t.label;
      a.innerHTML = '<span class="tab-ico">' + svg(t.icon) + '</span><span class="tab-label"></span>';
      a.querySelector('.tab-label').textContent = label;
      a.addEventListener('click', function (e) { e.preventDefault(); go(firstRoute(t.id)); });
      tabbar.appendChild(a);
    });
  }

  /* ---------- chips under the header ---------- */
  function buildChips() {
    chipsEl.textContent = '';
    var cur = routes[currentId];
    var chips = cur ? ROUTES.filter(function (r) { return r.tab === cur.tab && r.chip && routes[r.id]; }) : [];
    chipsEl.hidden = chips.length < 2 || !!cur.sub;
    if (chipsEl.hidden) return;
    chips.forEach(function (r) {
      var a = document.createElement('a');
      a.href = '#' + r.id;
      a.className = 'chip';
      a.textContent = r.chip;
      a.setAttribute('data-route', r.id);
      a.addEventListener('click', function (e) { e.preventDefault(); go(r.id); });
      chipsEl.appendChild(a);
    });
  }

  function markCurrent() {
    var cur = routes[currentId];
    Array.prototype.forEach.call(tabbar.querySelectorAll('a'), function (a) {
      if (cur && a.getAttribute('data-tab') === cur.tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(chipsEl.querySelectorAll('a'), function (a) {
      if (cur && a.getAttribute('data-route') === chipId(cur)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(tabbar.querySelectorAll('a'), function (a) {
      var t = TABS.filter(function (x) { return x.id === a.getAttribute('data-tab'); })[0];
      if (t) a.href = '#' + firstRoute(t.id);
    });
    // chip may scroll out of view on a narrow phone
    var on = chipsEl.querySelector('[aria-current]');
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* ignore */ } }
  }

  /* ---------- the Browse drawer ---------- */
  function head(text) {
    var li = document.createElement('li');
    li.className = 'menu-head';
    li.textContent = text;
    return li;
  }
  function item(label, id, onClick) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#' + id;
    a.textContent = label;
    if (id === currentId) a.setAttribute('aria-current', 'page');
    a.addEventListener('click', function (e) { e.preventDefault(); onClick(); closeDrawer(false); });
    li.appendChild(a);
    return li;
  }
  function buildDrawer() {
    listEl.textContent = '';
    var student = mode.get() === 'student';
    var lessons = student && NS.lessons && NS.lessons.list ? NS.lessons.list() : [];
    if (lessons.length) {
      listEl.appendChild(head('Lessons'));
      lessons.forEach(function (l, i) {
        listEl.appendChild(item((i + 1) + '. ' + l.title, 'lessons', function () { go('lessons'); NS.lessons.open(l.id); }));
      });
    }
    if (student) {
      listEl.appendChild(head('Question topics'));
      TOPICS.forEach(function (t) { listEl.appendChild(item(t[1], t[0], function () { go(t[0]); })); });
    }
    listEl.appendChild(head('Formulas'));
    FORMULA_GROUPS.forEach(function (g) {
      listEl.appendChild(item(g, 'formulas', function () { go('formulas'); if (NS.formulas) NS.formulas.setCategory(g); }));
    });
    var hint = document.createElement('li');
    hint.className = 'menu-hint';
    hint.textContent = 'Settings, account and mode are in the Me tab.';
    listEl.appendChild(hint);
  }

  function setInert(on) { main.inert = on; footer.inert = on; }
  function openDrawer() {
    buildDrawer();
    drawer.inert = false;
    drawer.classList.add('open');
    scrim.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    setInert(true);
    var first = listEl.querySelector('a');
    if (first) first.focus();
  }
  function closeDrawer(returnFocus) {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open');
    drawer.inert = true;
    scrim.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    setInert(false);
    if (returnFocus !== false) menuBtn.focus();
  }

  /* ---------- showing a screen ---------- */
  var HOOKS = { 'practice-mode': 'practice', exam: 'exam', lessons: 'lessons', progress: 'progress', account: 'account', me: 'me' };

  function showRoute(id, force) {
    var r = routes[id] || routes.calculator;
    if (r.id === currentId && !force) return;
    currentId = r.id;
    if (!r.sub && r.chip) lastInTab[r.tab] = r.id;
    if (r.chipOf) lastInTab[r.tab] = r.chipOf;

    Array.prototype.forEach.call(document.querySelectorAll('[data-view]'), function (sec) {
      sec.hidden = sec.getAttribute('data-view') !== r.view;
    });
    buildChips();
    markCurrent();

    var name = r.chip || ({ progress: 'My progress', me: 'Me', account: 'Account', sources: 'Sources', install: 'Install the app', about: 'About and safety' })[r.id] || '';
    document.title = r.id === 'calculator' ? 'NurseDose GH' : name + ' | NurseDose GH';

    if (r.filter && NS.questions) NS.questions.setFilter(r.filter);
    var hook = HOOKS[r.view];
    if (hook && NS[hook] && NS[hook].onShow) NS[hook].onShow();

    window.scrollTo(0, 0);
    var view = document.querySelector('[data-view="' + r.view + '"]');
    var heading = view && view.querySelector('h1');
    if (heading) heading.focus({ preventScroll: true });
  }

  function go(id) {
    if (!routes[id]) id = 'calculator';
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    showRoute(id, true);
  }

  /* ---------- wiring ---------- */
  menuBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', function () { closeDrawer(true); });
  scrim.addEventListener('click', function () { closeDrawer(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(true); });
  window.addEventListener('hashchange', function () { showRoute(location.hash.slice(1)); });
  window.addEventListener('popstate', function () { showRoute(location.hash.slice(1)); });

  // small "back" buttons inside Me sub-screens: <button data-go="me">
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go]') : null;
    if (t) { e.preventDefault(); go(t.getAttribute('data-go')); }
  });

  // On a phone, hide the tab bar while the keyboard is open so it never covers the fields.
  function isTextField(t) {
    return t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t.type !== 'radio' && t.type !== 'checkbox' && t.type !== 'button' && t.type !== 'submit';
  }
  document.addEventListener('focusin', function (e) { if (isTextField(e.target)) document.documentElement.classList.add('kbd'); });
  document.addEventListener('focusout', function () {
    setTimeout(function () { if (!isTextField(document.activeElement)) document.documentElement.classList.remove('kbd'); }, 150);
  });

  mode.onChange(function () {
    rebuildRoutes();
    buildTabbar();
    if (routes[currentId]) showRoute(currentId, true); else go('calculator');
  });

  rebuildRoutes();
  buildTabbar();
  NS.nav = { go: go, closeDrawer: closeDrawer, current: function () { return currentId; } };
  showRoute(location.hash.slice(1), true);
})();    { id: 'install', view: 'install', tab: 'me', sub: true },
    { id: 'about', view: 'about', tab: 'me', sub: true }
  ];

  var TABS = [
    { id: 'calc', label: 'Calculate', icon: 'calc' },
    { id: 'learn', label: 'Learn', labelPro: 'Reference', icon: 'book' },
    { id: 'practice', label: 'Practice', icon: 'check', modes: ['student'] },
    { id: 'progress', label: 'Progress', icon: 'chart', modes: ['student'] },
    { id: 'me', label: 'Me', icon: 'person' }
  ];

  var ICONS = {
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
    book: '<path d="M12 6c-1.5-1.2-3.7-2-6.5-2v14c2.8 0 5 .8 6.5 2 1.5-1.2 3.7-2 6.5-2V4c-2.8 0-5 .8-6.5 2zM12 6v14"/>',
    check: '<path d="M9 6h11M9 12h11M9 18h11M3.5 6l1.2 1.2L7 4.8M3.5 12l1.2 1.2L7 10.8M3.5 18l1.2 1.2L7 16.8"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-6.5 8-6.5s8 2.300 8 6.500"/>'
  };

  var FORMULA_GROUPS = ['Doses', 'Units', 'IV fluids', 'Strengths'];
  var TOPICS = [
    ['practice', 'All questions'], ['practice-tablets', 'Tablets'], ['practice-syrups', 'Syrups'], ['practice-injections', 'Injections'],
    ['practice-weight', 'Weight-based'], ['practice-mgml', 'mg and ml'], ['practice-iv', 'IV and time']
  ];

  var drawer = document.getElementById('drawer');
  var scrim = document.getElementById('scrim');
  var menuBtn = document.getElementById('menuBtn');
  var closeBtn = document.getElementById('closeBtn');
  var listEl = document.getElementById('menu-list');
  var tabbar = document.getElementById('tabbar');
  var chipsEl = document.getElementById('tabchips');
  var main = document.querySelector('main');
  var footer = document.querySelector('footer');

  var routes = {};        // id -> route allowed in this mode
  var currentId = null;
  var lastInTab = {};     // tab id -> last chip route opened there

  function allowed(x) { return mode.allowed(x, mode.get()); }
  function rebuildRoutes() {
    routes = {};
    ROUTES.filter(allowed).forEach(function (r) { routes[r.id] = r; });
  }
  function tabsNow() { return TABS.filter(allowed); }
  function chipId(r) { return r.chipOf || r.id; }

  function firstRoute(tabId) {
    var last = lastInTab[tabId];
    if (last && routes[last]) return last;
    var found = ROUTES.filter(function (r) { return r.tab === tabId && !r.sub && !r.chipOf && routes[r.id]; })[0];
    return found ? found.id : 'calculator';
  }

  function svg(name) {
    return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  }

  /* ---------- bottom tabs ---------- */
  function buildTabbar() {
    tabbar.textContent = '';
    tabsNow().forEach(function (t) {
      var a = document.createElement('a');
      a.href = '#' + firstRoute(t.id);
      a.className = 'tab';
      a.setAttribute('data-tab', t.id);
      var label = mode.get() === 'professional' && t.labelPro ? t.labelPro : t.label;
      a.innerHTML = '<span class="tab-ico">' + svg(t.icon) + '</span><span class="tab-label"></span>';
      a.querySelector('.tab-label').textContent = label;
      a.addEventListener('click', function (e) { e.preventDefault(); go(firstRoute(t.id)); });
      tabbar.appendChild(a);
    });
  }

  /* ---------- chips under the header ---------- */
  function buildChips() {
    chipsEl.textContent = '';
    var cur = routes[currentId];
    var chips = cur ? ROUTES.filter(function (r) { return r.tab === cur.tab && r.chip && routes[r.id]; }) : [];
    chipsEl.hidden = chips.length < 2 || !!cur.sub;
    if (chipsEl.hidden) return;
    chips.forEach(function (r) {
      var a = document.createElement('a');
      a.href = '#' + r.id;
      a.className = 'chip';
      a.textContent = r.chip;
      a.setAttribute('data-route', r.id);
      a.addEventListener('click', function (e) { e.preventDefault(); go(r.id); });
      chipsEl.appendChild(a);
    });
  }

  function markCurrent() {
    var cur = routes[currentId];
    Array.prototype.forEach.call(tabbar.querySelectorAll('a'), function (a) {
      if (cur && a.getAttribute('data-tab') === cur.tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(chipsEl.querySelectorAll('a'), function (a) {
      if (cur && a.getAttribute('data-route') === chipId(cur)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(tabbar.querySelectorAll('a'), function (a) {
      var t = TABS.filter(function (x) { return x.id === a.getAttribute('data-tab'); })[0];
      if (t) a.href = '#' + firstRoute(t.id);
    });
    // chip may scroll out of view on a narrow phone
    var on = chipsEl.querySelector('[aria-current]');
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* ignore */ } }
  }

  /* ---------- the Browse drawer ---------- */
  function head(text) {
    var li = document.createElement('li');
    li.className = 'menu-head';
    li.textContent = text;
    return li;
  }
  function item(label, id, onClick) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#' + id;
    a.textContent = label;
    if (id === currentId) a.setAttribute('aria-current', 'page');
    a.addEventListener('click', function (e) { e.preventDefault(); onClick(); closeDrawer(false); });
    li.appendChild(a);
    return li;
  }
  function buildDrawer() {
    listEl.textContent = '';
    var student = mode.get() === 'student';
    var lessons = student && NS.lessons && NS.lessons.list ? NS.lessons.list() : [];
    if (lessons.length) {
      listEl.appendChild(head('Lessons'));
      lessons.forEach(function (l, i) {
        listEl.appendChild(item((i + 1) + '. ' + l.title, 'lessons', function () { go('lessons'); NS.lessons.open(l.id); }));
      });
    }
    if (student) {
      listEl.appendChild(head('Question topics'));
      TOPICS.forEach(function (t) { listEl.appendChild(item(t[1], t[0], function () { go(t[0]); })); });
    }
    listEl.appendChild(head('Formulas'));
    FORMULA_GROUPS.forEach(function (g) {
      listEl.appendChild(item(g, 'formulas', function () { go('formulas'); if (NS.formulas) NS.formulas.setCategory(g); }));
    });
    var hint = document.createElement('li');
    hint.className = 'menu-hint';
    hint.textContent = 'Settings, account and mode are in the Me tab.';
    listEl.appendChild(hint);
  }

  function setInert(on) { main.inert = on; footer.inert = on; }
  function openDrawer() {
    buildDrawer();
    drawer.inert = false;
    drawer.classList.add('open');
    scrim.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    setInert(true);
    var first = listEl.querySelector('a');
    if (first) first.focus();
  }
  function closeDrawer(returnFocus) {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open');
    drawer.inert = true;
    scrim.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    setInert(false);
    if (returnFocus !== false) menuBtn.focus();
  }

  /* ---------- showing a screen ---------- */
  var HOOKS = { 'practice-mode': 'practice', exam: 'exam', lessons: 'lessons', progress: 'progress', account: 'account', me: 'me' };

  function showRoute(id, force) {
    var r = routes[id] || routes.calculator;
    if (r.id === currentId && !force) return;
    currentId = r.id;
    if (!r.sub && r.chip) lastInTab[r.tab] = r.id;
    if (r.chipOf) lastInTab[r.tab] = r.chipOf;

    Array.prototype.forEach.call(document.querySelectorAll('[data-view]'), function (sec) {
      sec.hidden = sec.getAttribute('data-view') !== r.view;
    });
    buildChips();
    markCurrent();

    var name = r.chip || ({ progress: 'My progress', me: 'Me', account: 'Account', sources: 'Sources', install: 'Install the app', about: 'About and safety' })[r.id] || '';
    document.title = r.id === 'calculator' ? 'NurseDose GH' : name + ' | NurseDose GH';

    if (r.filter && NS.questions) NS.questions.setFilter(r.filter);
    var hook = HOOKS[r.view];
    if (hook && NS[hook] && NS[hook].onShow) NS[hook].onShow();

    window.scrollTo(0, 0);
    var view = document.querySelector('[data-view="' + r.view + '"]');
    var heading = view && view.querySelector('h1');
    if (heading) heading.focus({ preventScroll: true });
  }

  function go(id) {
    if (!routes[id]) id = 'calculator';
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    showRoute(id, true);
  }

  /* ---------- wiring ---------- */
  menuBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', function () { closeDrawer(true); });
  scrim.addEventListener('click', function () { closeDrawer(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(true); });
  window.addEventListener('hashchange', function () { showRoute(location.hash.slice(1)); });
  window.addEventListener('popstate', function () { showRoute(location.hash.slice(1)); });

  // small "back" buttons inside Me sub-screens: <button data-go="me">
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go]') : null;
    if (t) { e.preventDefault(); go(t.getAttribute('data-go')); }
  });

  // On a phone, hide the tab bar while the keyboard is open so it never covers the fields.
  function isTextField(t) {
    return t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t.type !== 'radio' && t.type !== 'checkbox' && t.type !== 'button' && t.type !== 'submit';
  }
  document.addEventListener('focusin', function (e) { if (isTextField(e.target)) document.documentElement.classList.add('kbd'); });
  document.addEventListener('focusout', function () {
    setTimeout(function () { if (!isTextField(document.activeElement)) document.documentElement.classList.remove('kbd'); }, 150);
  });

  mode.onChange(function () {
    rebuildRoutes();
    buildTabbar();
    if (routes[currentId]) showRoute(currentId, true); else go('calculator');
  });

  rebuildRoutes();
  buildTabbar();
  NS.nav = { go: go, closeDrawer: closeDrawer, current: function () { return currentId; } };
  showRoute(location.hash.slice(1), true);
})();    // { id: 'progress', label: 'My progress', view: 'progress', enabled: false },
    // { id: 'pharmacy', label: 'Pharmacy tools', view: 'pharmacy', enabled: false, highlight: true }
  ];

  // Quick links shown as icons in the top bar. Change this list to change the toolbar.
  var BAR = [
    { id: 'calculator', icon: 'calc', label: 'Dose calculator' },
    { id: 'lessons', icon: 'book', label: 'Lessons', modes: ['student'] },
    { id: 'practice-mode', icon: 'check', label: 'Practice mode', modes: ['student'] },
    { id: 'iv', icon: 'drop', label: 'IV fluids', modes: ['professional'] },
    { id: 'formulas', icon: 'fx', label: 'Formula library', modes: ['professional'] }
  ];

  var ICONS = {
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
    book: '<path d="M12 6c-1.5-1.2-3.7-2-6.5-2v14c2.8 0 5 .8 6.5 2 1.5-1.2 3.7-2 6.5-2V4c-2.8 0-5 .8-6.5 2zM12 6v14"/>',
    check: '<path d="M9 6h11M9 12h11M9 18h11M3.5 6l1.2 1.2L7 4.8M3.5 12l1.2 1.2L7 10.8M3.5 18l1.2 1.2L7 16.8"/>',
    drop: '<path d="M12 3c3 4 6 7 6 10a6 6 0 0 1-12 0c0-3 3-6 6-10z"/>',
    fx: '<path d="M4 20c2 0 3-1 3.5-4L9 8c.5-3 1.5-4 3.500-4M5 11h6M14 12l6 8M20 12l-6 8"/>'
  };

  var drawer = document.getElementById('drawer');
  var scrim = document.getElementById('scrim');
  var menuBtn = document.getElementById('menuBtn');
  var closeBtn = document.getElementById('closeBtn');
  var listEl = document.getElementById('menu-list');
  var barEl = document.getElementById('barIcons');
  var main = document.querySelector('main');
  var footer = document.querySelector('footer');

  var routes = {};       // id -> item
  var links = {};        // id -> <a> in the menu
  var barLinks = {};     // id -> <a> in the toolbar
  var groupOf = {};      // item id -> group id
  var groupEls = {};     // group id -> { btn, ul }
  var expanded = {};     // group id -> true when open
  var currentId = null;

  function isOn(item) { return item.enabled !== false && mode.allowed(item, mode.get()); }

  function makeLink(item) {
    var a = document.createElement('a');
    a.href = '#' + item.id;
    a.textContent = item.label;
    if (item.highlight) {
      var badge = document.createElement('span');
      badge.className = 'new';
      badge.textContent = 'New';
      a.appendChild(badge);
    }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      go(item.id);
      closeDrawer(false);
    });
    links[item.id] = a;
    routes[item.id] = item;
    return a;
  }

  function setExpanded(groupId, open) {
    expanded[groupId] = open;
    var g = groupEls[groupId];
    if (!g) return;
    g.btn.setAttribute('aria-expanded', String(open));
    g.ul.hidden = !open;
  }

  function makeGroup(item, kids) {
    var li = document.createElement('li');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-group';
    btn.setAttribute('aria-controls', 'sub-' + item.id);
    btn.appendChild(document.createTextNode(item.label));
    var chev = document.createElement('span');
    chev.className = 'chev';
    chev.setAttribute('aria-hidden', 'true');
    btn.appendChild(chev);
    var ul = document.createElement('ul');
    ul.className = 'sub';
    ul.id = 'sub-' + item.id;
    kids.forEach(function (k) {
      var kli = document.createElement('li');
      kli.appendChild(makeLink(k));
      ul.appendChild(kli);
      groupOf[k.id] = item.id;
    });
    li.appendChild(btn);
    li.appendChild(ul);
    groupEls[item.id] = { btn: btn, ul: ul };
    btn.addEventListener('click', function () { setExpanded(item.id, !expanded[item.id]); });
    setExpanded(item.id, !!expanded[item.id]);
    return li;
  }

  function buildMenu() {
    listEl.textContent = '';
    routes = {}; links = {}; groupOf = {}; groupEls = {};
    ITEMS.filter(isOn).forEach(function (item) {
      if (item.group) {
        var kids = (item.children || []).filter(isOn);
        if (kids.length) listEl.appendChild(makeGroup(item, kids));
        return;
      }
      var li = document.createElement('li');
      li.appendChild(makeLink(item));
      listEl.appendChild(li);
    });
  }

  function buildBar() {
    barEl.textContent = '';
    barLinks = {};
    BAR.filter(function (b) { return mode.allowed(b, mode.get()) && routes[b.id]; }).forEach(function (b) {
      var a = document.createElement('a');
      a.href = '#' + b.id;
      a.className = 'bar-icon';
      a.setAttribute('aria-label', b.label);
      a.title = b.label;
      a.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS[b.icon] + '</svg>';
      a.addEventListener('click', function (e) { e.preventDefault(); go(b.id); });
      barLinks[b.id] = a;
      barEl.appendChild(a);
    });
  }

  function markCurrent() {
    Object.keys(links).forEach(function (k) {
      if (k === currentId) links[k].setAttribute('aria-current', 'page'); else links[k].removeAttribute('aria-current');
    });
    Object.keys(barLinks).forEach(function (k) {
      if (k === currentId) barLinks[k].setAttribute('aria-current', 'page'); else barLinks[k].removeAttribute('aria-current');
    });
  }

  function setInert(on) {
    main.inert = on;
    footer.inert = on;
  }

  function openDrawer() {
    drawer.inert = false;
    drawer.classList.add('open');
    scrim.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    setInert(true);
    var cur = links[currentId] || listEl.querySelector('a, button');
    if (cur) cur.focus();
  }

  function closeDrawer(returnFocus) {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open');
    drawer.inert = true;
    scrim.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    setInert(false);
    if (returnFocus !== false) menuBtn.focus();
  }

  function showRoute(id, force) {
    var item = routes[id] || routes.calculator;
    if (item.id === currentId && !force) return;
    currentId = item.id;

    Array.prototype.forEach.call(document.querySelectorAll('[data-view]'), function (sec) {
      sec.hidden = sec.getAttribute('data-view') !== item.view;
    });

    if (groupOf[item.id]) setExpanded(groupOf[item.id], true);   // open the group that holds this screen
    markCurrent();

    document.title = item.id === 'calculator' ? 'NurseDose GH' : item.label + ' | NurseDose GH';

    if (item.filter && window.NurseDose.questions) window.NurseDose.questions.setFilter(item.filter);
    if (item.view === 'practice-mode' && window.NurseDose.practice) window.NurseDose.practice.onShow();
    if (item.view === 'exam' && window.NurseDose.exam) window.NurseDose.exam.onShow();
    if (item.view === 'lessons' && window.NurseDose.lessons) window.NurseDose.lessons.onShow();
    if (item.view === 'progress' && window.NurseDose.progress) window.NurseDose.progress.onShow();
    if (item.view === 'account' && window.NurseDose.account) window.NurseDose.account.onShow();

    window.scrollTo(0, 0);
    var view = document.querySelector('[data-view="' + item.view + '"]');
    var heading = view && view.querySelector('h1');
    if (heading) heading.focus({ preventScroll: true });
  }

  function go(id) {
    if (!routes[id]) id = 'calculator';
    if (location.hash !== '#' + id) {
      history.pushState(null, '', '#' + id);
    }
    showRoute(id, true);
  }

  menuBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', function () { closeDrawer(true); });
  scrim.addEventListener('click', function () { closeDrawer(true); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer(true);
  });
  window.addEventListener('hashchange', function () { showRoute(location.hash.slice(1)); });
  window.addEventListener('popstate', function () { showRoute(location.hash.slice(1)); });

  // The menu and toolbar follow the chosen mode.
  mode.onChange(function () {
    buildMenu();
    buildBar();
    if (routes[currentId]) showRoute(currentId, true);
    else go('calculator');
  });

  buildMenu();
  buildBar();
  window.NurseDose.nav = { go: go, closeDrawer: closeDrawer };
  showRoute(location.hash.slice(1), true);
})();
