/* NurseDose GH - app shell: the desktop sidebar (a slim rail on tablets), the account menu,
   and the small pop-up helper used by the top-bar menus.
   The sidebar mirrors the bottom tabs, so there is one list of places and one router (js/menu.js). */
(function () {
  var NS = window.NurseDose = window.NurseDose || {};
  if (NS.shell) return;

  /* ---------- pop-up menus under a button ---------- */
  var openPop = null;
  function closePop(returnFocus) {
    if (!openPop) return;
    var p = openPop;
    openPop = null;
    p.panel.hidden = true;
    p.btn.setAttribute('aria-expanded', 'false');
    if (returnFocus) p.btn.focus();
  }
  // How far (px) to slide a menu so it stays on screen with a small margin. Pure, so it can be tested.
  function fitShift(left, right, viewport, margin) {
    if (right > viewport - margin) return Math.max(margin - left, viewport - margin - right);
    if (left < margin) return margin - left;
    return 0;
  }
  function fit(panel) {
    panel.style.transform = '';
    panel.style.maxWidth = 'calc(100vw - 1rem)';
    var r = panel.getBoundingClientRect();
    var dx = fitShift(r.left, r.right, document.documentElement.clientWidth || window.innerWidth, 8);
    if (dx) panel.style.transform = 'translateX(' + Math.round(dx) + 'px)';
  }

  function attachPopover(btn, panel) {
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (openPop && openPop.panel === panel) { closePop(true); return; }
      closePop(false);
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      openPop = { btn: btn, panel: panel };
      fit(panel);                                  // never run past the edge of a phone screen
      var first = panel.querySelector('button:not([disabled]), a');
      if (first) first.focus();
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('button, a')) closePop(false);
    });
  }
  document.addEventListener('click', function (e) {
    if (openPop && !openPop.panel.contains(e.target)) closePop(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openPop) closePop(true);
  });
  window.addEventListener('resize', function () { if (openPop) fit(openPop.panel); });

  /* ---------- sidebar (mirrors the bottom tabs) ---------- */
  var sidebar = document.getElementById('sidebar');
  var sideNav = document.getElementById('sidebar-nav');
  var tabbar = document.getElementById('tabbar');

  function renderSidebar() {
    if (!sideNav || !tabbar) return;
    sideNav.textContent = '';
    Array.prototype.forEach.call(tabbar.querySelectorAll('a.tab'), function (t) {
      var a = document.createElement('a');
      a.className = 'side-link';
      a.href = t.getAttribute('href');
      a.setAttribute('data-tab', t.getAttribute('data-tab'));
      var ico = t.querySelector('.tab-ico');
      a.innerHTML = '<span class="side-ico">' + (ico ? ico.innerHTML : '') + '</span><span class="side-label"></span>';
      a.querySelector('.side-label').textContent = t.querySelector('.tab-label').textContent;
      if (t.getAttribute('aria-current') === 'page') a.setAttribute('aria-current', 'page');
      sideNav.appendChild(a);
    });
  }
  document.addEventListener('nd:nav', renderSidebar);

  /* ---------- account menu ---------- */
  var accBtn = document.getElementById('accountBtn');
  var accMenu = document.getElementById('accountMenu');
  var ACCOUNT_ITEMS = [
    ['Me and settings', 'me'], ['Account and backup', 'account'], ['Sources', 'sources'],
    ['Install the app', 'install'], ['About and safety', 'about']
  ];
  if (accBtn && accMenu) {
    accBtn.innerHTML = NS.icons ? NS.icons.svg('person', 22) : '';
    ACCOUNT_ITEMS.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pop-item';
      b.setAttribute('data-go', it[1]);
      b.textContent = it[0];
      accMenu.appendChild(b);
    });
    attachPopover(accBtn, accMenu);
  }

  NS.shell = { attachPopover: attachPopover, fitShift: fitShift, closePopovers: function () { closePop(false); }, renderSidebar: renderSidebar, accountItems: ACCOUNT_ITEMS };
  renderSidebar();
})();
