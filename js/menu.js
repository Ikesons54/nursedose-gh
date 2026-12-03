/* NurseDose GH - side menu, toolbar icons and screen switching.
   To hide a menu item, set enabled:false. To show a "New" badge, set highlight:true.
   To show an item only in some modes, set modes:['student'] (or ['professional']).
   A group (group:true) is a drop-down that holds several items.
   Later features are listed at the bottom, switched off until they are built. */
(function () {
  var mode = window.NurseDose.mode;

  var ITEMS = [
    { id: 'grp-calc', label: 'Calculators', group: true, children: [
      { id: 'calculator', label: 'Dose calculator', view: 'calculator' },
      { id: 'weight', label: 'Weight-based dose', view: 'weight' },
      { id: 'convert', label: 'Convert units', view: 'convert' },
      { id: 'iv', label: 'IV fluids', view: 'iv' }
    ] },
    { id: 'lessons', label: 'Lessons', view: 'lessons', modes: ['student'] },
    { id: 'practice-mode', label: 'Practice mode', view: 'practice-mode', modes: ['student'] },
    { id: 'exam', label: 'Exam mode', view: 'exam', modes: ['student'] },
    { id: 'progress', label: 'My progress', view: 'progress', modes: ['student'], highlight: true },
    { id: 'grp-bank', label: 'Question bank', group: true, modes: ['student'], children: [
      { id: 'practice', label: 'All questions', view: 'practice', filter: 'all' },
      { id: 'practice-tablets', label: 'Tablets', view: 'practice', filter: 'tablets' },
      { id: 'practice-syrups', label: 'Syrups', view: 'practice', filter: 'syrups' },
      { id: 'practice-injections', label: 'Injections', view: 'practice', filter: 'injections' },
      { id: 'practice-weight', label: 'Weight-based', view: 'practice', filter: 'weight' },
      { id: 'practice-mgml', label: 'mg and ml', view: 'practice', filter: 'mgml' },
      { id: 'practice-iv', label: 'IV and time', view: 'practice', filter: 'iv' }
    ] },
    { id: 'formulas', label: 'Formula library', view: 'formulas' },
    { id: 'reference', label: 'Quick reference', view: 'reference' },
    { id: 'sources', label: 'Sources', view: 'sources' },
    { id: 'account', label: 'Account', view: 'account' },
    { id: 'install', label: 'Install the app', view: 'install' },
    { id: 'about', label: 'About and safety', view: 'about' }

    // Later (switched off until built):
    // { id: 'progress', label: 'My progress', view: 'progress', enabled: false },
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
