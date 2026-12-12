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

  // Every screen. tab = which tab it belongs to (home holds the dashboard, Progress, Saved and Mistakes). chip = its label in the chips row.
  // chipOf = a hidden route that lights up another route's chip. sub = a screen inside Me.
  var ROUTES = [
    { id: 'calculator', chip: 'Dose', view: 'calculator', tab: 'calc' },
    { id: 'finder', chip: 'Which formula?', view: 'finder', tab: 'calc' },
    { id: 'weight', chip: 'Weight', view: 'weight', tab: 'calc' },
    { id: 'child', chip: 'Child', view: 'child', tab: 'calc' },
    { id: 'iv', chip: 'IV', view: 'iv', tab: 'calc' },
    { id: 'reconstitute', chip: 'Reconstitute', view: 'reconstitute', tab: 'calc' },
    { id: 'dilute', chip: 'Dilute', view: 'dilute', tab: 'calc' },
    { id: 'convert', chip: 'Convert', view: 'convert', tab: 'calc' },

    { id: 'lessons', chip: 'Lessons', view: 'lessons', tab: 'learn', modes: ['student'] },
    { id: 'formulas', chip: 'Formulas', view: 'formulas', tab: 'learn' },
    { id: 'reference', chip: 'Reference', view: 'reference', tab: 'learn' },
    { id: 'labels', chip: 'Labels', view: 'labels', tab: 'learn' },
    { id: 'sim-lab', chip: 'Simulation Lab', view: 'sim-lab', tab: 'learn', modes: ['student'] },   // V2.5: an honest "coming" page, never a dead link
    { id: 'saved-pro', chip: 'Saved', view: 'saved', tab: 'learn', modes: ['professional'] },

    { id: 'practice-mode', chip: 'Practice', view: 'practice-mode', tab: 'practice', modes: ['student'] },
    { id: 'exam', chip: 'Exam', view: 'exam', tab: 'practice', modes: ['student'] },
    { id: 'practice', chip: 'Questions', view: 'practice', tab: 'practice', filter: 'all', modes: ['student'] },
    { id: 'practice-tablets', view: 'practice', tab: 'practice', filter: 'tablets', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-syrups', view: 'practice', tab: 'practice', filter: 'syrups', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-injections', view: 'practice', tab: 'practice', filter: 'injections', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-weight', view: 'practice', tab: 'practice', filter: 'weight', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-mgml', view: 'practice', tab: 'practice', filter: 'mgml', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-iv', view: 'practice', tab: 'practice', filter: 'iv', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-child', view: 'practice', tab: 'practice', filter: 'child', chipOf: 'practice', modes: ['student'] },
    { id: 'practice-recon', view: 'practice', tab: 'practice', filter: 'recon', chipOf: 'practice', modes: ['student'] },

    { id: 'home', chip: 'Home', view: 'home', tab: 'home', modes: ['student'] },
    { id: 'progress', chip: 'Progress', view: 'progress', tab: 'home', modes: ['student'] },
    { id: 'saved', chip: 'Saved', view: 'saved', tab: 'home', modes: ['student'] },
    { id: 'mistakes', chip: 'Mistakes', view: 'mistakes', tab: 'home', modes: ['student'] },

    { id: 'me', view: 'me', tab: 'me' },
    { id: 'account', view: 'account', tab: 'me', sub: true },
    { id: 'sources', view: 'sources', tab: 'me', sub: true },
    { id: 'install', view: 'install', tab: 'me', sub: true },
    { id: 'about', view: 'about', tab: 'me', sub: true }
  ];

  var TABS = [
    { id: 'home', label: 'Home', icon: 'home', modes: ['student'] },
    { id: 'calc', label: 'Calculate', icon: 'calc' },
    { id: 'learn', label: 'Learn', labelPro: 'Reference', icon: 'book' },
    { id: 'practice', label: 'Practice', icon: 'check', modes: ['student'] },
    { id: 'me', label: 'Me', icon: 'person' }
  ];

  var FORMULA_GROUPS = ['Doses', 'Units', 'IV fluids', 'Strengths'];
  var TOPICS = [
    ['practice', 'All questions'], ['practice-tablets', 'Tablets'], ['practice-syrups', 'Syrups'], ['practice-injections', 'Injections'],
    ['practice-weight', 'Weight-based'], ['practice-mgml', 'mg and ml'], ['practice-iv', 'IV and time'], ['practice-child', 'Child dose rules'],
    ['practice-recon', 'Reconstitution and dilution']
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
    // a route needs its screen in index.html; skip it if an older cached page lacks it
    ROUTES.filter(allowed).forEach(function (r) { if (document.querySelector('[data-view="' + r.view + '"]')) routes[r.id] = r; });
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
    return NS.icons ? NS.icons.svg(name, 24) : '';   // icons.js loads first; blank if an old index.html is still cached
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
    document.dispatchEvent(new Event('nd:nav'));   // the sidebar mirrors the tabs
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
  var HOOKS = { home: 'home', 'practice-mode': 'practice', exam: 'exam', lessons: 'lessons', finder: 'finderScreen', progress: 'progress', saved: 'savedScreen', mistakes: 'mistakesScreen', account: 'account', me: 'me' };

  function showRoute(id, force) {
    var r = routes[id] || routes.home || routes.calculator;
    if (r.id === currentId && !force) return;
    // a screen this mode cannot open (for example #sim-lab in Professional mode): show the fallback and fix the address
    if (id && id !== r.id && history.replaceState) history.replaceState(null, '', '#' + r.id);
    currentId = r.id;
    if (!r.sub && r.chip) lastInTab[r.tab] = r.id;
    if (r.chipOf) lastInTab[r.tab] = r.chipOf;

    Array.prototype.forEach.call(document.querySelectorAll('[data-view]'), function (sec) {
      sec.hidden = sec.getAttribute('data-view') !== r.view;
    });
    buildChips();
    markCurrent();

    var name = r.chip || ({ progress: 'My progress', me: 'Me', account: 'Account', sources: 'Sources', install: 'Install the app', about: 'About and safety' })[r.id] || '';
    document.title = (r.id === 'calculator' || r.id === 'home') ? 'NurseDose GH' : name + ' | NurseDose GH';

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
  window.addEventListener('hashchange', function () { closeDrawer(false); showRoute(location.hash.slice(1)); });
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
    // Switching mode opens the new mode's landing screen: Home for a student, Calculate for a professional.
    go(routes.home ? 'home' : 'calculator');
  });

  rebuildRoutes();
  buildTabbar();
  NS.nav = {
    go: go, closeDrawer: closeDrawer, current: function () { return currentId; },
    // screens a student or professional can open now (used by search)
    routes: function () {
      return ROUTES.filter(function (r) { return r.chip && routes[r.id]; }).map(function (r) { return { id: r.id, title: r.chip }; });
    }
  };
  showRoute(location.hash.slice(1), true);
})();
