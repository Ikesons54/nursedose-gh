/* NurseDose GH - registers the service worker (offline mode) and handles the install button. */
(function () {
  var statusEl = document.getElementById('offline-status');
  var installBtn = document.getElementById('installBtn');
  var standaloneNote = document.getElementById('standalone-note');
  var deferredPrompt = null;

  function say(text) { if (statusEl) statusEl.textContent = text; }

  // Already opened from the home screen?
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;
  if (standalone && standaloneNote) standaloneNote.hidden = false;

  // Android / Chrome can show a one-tap install button.
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn && !standalone) installBtn.hidden = false;
  });
  if (installBtn) {
    installBtn.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt = null;
      installBtn.hidden = true;
    });
  }
  window.addEventListener('appinstalled', function () {
    if (installBtn) installBtn.hidden = true;
    if (standaloneNote) standaloneNote.hidden = false;
  });

  if (!('serviceWorker' in navigator)) {
    say('Offline mode is not available in this browser.');
    return;
  }

  /* ---------- Updates ----------
     App files are fetched from the internet first (see sw.js), so a normal refresh gets the newest files.
     An app opened from the home screen often just resumes without refreshing, so we also check for a new
     version when it comes back to the front, when the phone goes online, and every 15 minutes.
     When a new version arrives we reload straight away, unless the student is in the middle of an exam,
     a practice set or typing; then a small bar offers "Refresh" instead, so no work is lost. */
  var reg = null, lastCheck = 0, reloading = false;
  var hadController = !!navigator.serviceWorker.controller;

  function check() {
    if (!reg || navigator.onLine === false) return;
    var now = Date.now();
    if (now - lastCheck < 60000) return;            // at most once a minute
    lastCheck = now;
    reg.update().catch(function () { /* offline or blocked: try again later */ });
  }

  function busy() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'radio' && a.type !== 'checkbox' && a.value) return true;
    var nav = window.NurseDose && window.NurseDose.nav;
    var cur = nav && nav.current ? nav.current() || '' : '';
    return /^(exam|practice)/.test(cur);
  }

  function showBar() {
    if (document.getElementById('update-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'update-bar';
    bar.className = 'update-bar';
    bar.setAttribute('role', 'status');
    var text = document.createElement('span');
    text.textContent = 'A new version of NurseDose GH is ready.';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'primary';
    btn.textContent = 'Refresh';
    btn.addEventListener('click', function () { reloading = true; location.reload(); });
    bar.appendChild(text);
    bar.appendChild(btn);
    document.body.appendChild(bar);
  }

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController) { hadController = true; return; }   // first install: nothing to refresh
    if (reloading) return;
    if (document.hidden || !busy()) { reloading = true; location.reload(); } else showBar();
  });

  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  window.addEventListener('pageshow', check);
  window.addEventListener('online', check);
  setInterval(function () { if (!document.hidden) check(); }, 15 * 60 * 1000);

  window.addEventListener('load', function () {
    // updateViaCache 'none': the phone always asks the server for sw.js, never an old saved copy
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (r) {
      reg = r;
      return navigator.serviceWorker.ready;
    }).then(function () {
      say('Offline mode is ready. You can use the app without internet.');
    }).catch(function () {
      say('Offline mode needs the app to be opened from its web link.');
    });
  });
})();
