/* NurseDose GH - the Me tab: profile, mode, account and the other settings, laid out like a phone settings list. */
(function () {
  var NS = window.NurseDose;
  var el = NS.ui.el;
  var root = document.getElementById('me-root');

  var modeOpen = false;
  var remindOpen = false;
  var shownName = null;

  var ICONS = {
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.200 3.600-6.500 8-6.500s8 2.300 8 6.500"/>',
    swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    cloud: '<path d="M7 18a4 4 0 0 1-.5-7.970A5.500 5.500 0 0 1 17 9.500 4.250 4.250 0 0 1 17 18z"/>',
    download: '<path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/>',
    shield: '<path d="M12 3l8 3v6c0 4.500-3.200 7.500-8 9-4.800-1.500-8-4.500-8-9V6z"/>',
    book: '<path d="M12 6c-1.500-1.200-3.700-2-6.500-2v14c2.800 0 5 .8 6.500 2 1.500-1.200 3.700-2 6.500-2V4c-2.800 0-5 .8-6.500 2zM12 6v14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    replay: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20a2 2 0 0 0 4 0"/>'
  };
  function icon(name) {
    var s = document.createElement('span');
    s.className = 'set-ico';
    s.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
    return s;
  }

  function row(label, value, iconName, onClick, expanded) {
    var b = el('button', 'set-row');
    b.type = 'button';
    b.appendChild(icon(iconName));
    b.appendChild(el('span', 'set-label', label));
    if (value) b.appendChild(el('span', 'set-value', value));
    b.appendChild(el('span', 'set-chev' + (expanded ? ' open' : '')));
    if (expanded !== undefined) b.setAttribute('aria-expanded', String(!!expanded));
    b.addEventListener('click', onClick);
    return b;
  }
  function go(route) { if (NS.nav) NS.nav.go(route); }

  function modeName() { return NS.mode.get() === 'professional' ? 'Professional' : 'Student'; }

  function render() {
    root.textContent = '';
    var user = NS.cloud && NS.cloud.user();

    // profile card
    var card = el('button', 'set-profile');
    card.type = 'button';
    var avatar = el('span', 'set-avatar');
    var letter = (shownName || (user && user.email) || '').trim().charAt(0).toUpperCase();
    if (letter) avatar.textContent = letter; else avatar.innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS.person + '</svg>';
    card.appendChild(avatar);
    var who = el('span', 'set-who');
    who.appendChild(el('strong', null, shownName || (user ? user.email : 'Guest')));
    who.appendChild(el('span', null, modeName() + ' mode · ' + (user ? 'Signed in' : 'Saved on this phone')));
    card.appendChild(who);
    card.appendChild(el('span', 'set-chev'));
    card.addEventListener('click', function () { go('account'); });
    root.appendChild(card);

    // preferences
    root.appendChild(el('h2', 'set-head', 'Preferences'));
    var group1 = el('div', 'set-group');
    group1.appendChild(row('Mode', modeName(), 'swap', function () { modeOpen = !modeOpen; render(); var r = root.querySelector('.set-modes input:checked'); if (r && modeOpen) r.focus(); }, modeOpen));
    if (modeOpen) {
      var panel = el('fieldset', 'set-modes');
      panel.appendChild(el('legend', 'sr', 'Choose your mode'));
      [['student', 'Student', 'Lessons, practice, exams and progress.'], ['professional', 'Professional', 'Calculators, formulas and sources, without the practice screens.']].forEach(function (m) {
        var lab = el('label', 'role');
        var r = el('input'); r.type = 'radio'; r.name = 'memode'; r.value = m[0]; r.checked = NS.mode.get() === m[0];
        r.addEventListener('change', function () { NS.mode.set(m[0]); render(); var again = root.querySelector('.set-modes input:checked'); if (again) again.focus(); });
        lab.appendChild(r);
        var body = el('span', 'role-body');
        body.appendChild(el('strong', null, m[1]));
        body.appendChild(el('small', null, m[2]));
        lab.appendChild(body);
        panel.appendChild(lab);
      });
      panel.appendChild(el('p', 'ob-fine', 'Your choice is not checked yet. Later, professional access will need verification.'));
      group1.appendChild(panel);
    }
    var rem = NS.reminder;
    if (rem && NS.mode.get() === 'student') {
      var st = rem.get();
      group1.appendChild(row('Daily study reminder', st.on ? rem.label(st.time) : 'Off', 'bell', function () { remindOpen = !remindOpen; render(); }, remindOpen));
      if (remindOpen) group1.appendChild(reminderPanel(rem, st));
    }
    root.appendChild(group1);

    // account and data
    root.appendChild(el('h2', 'set-head', 'Account and data'));
    var group2 = el('div', 'set-group');
    group2.appendChild(row('Account', user ? user.email : 'Sign in', 'person', function () { go('account'); }));
    var left = NS.results ? NS.results.unsynced().length : 0;
    group2.appendChild(row('Backup', user ? (left ? left + ' waiting' : 'Up to date') : 'Not signed in', 'cloud', function () { go('account'); }));
    root.appendChild(group2);

    // the app
    root.appendChild(el('h2', 'set-head', 'The app'));
    var group3 = el('div', 'set-group');
    group3.appendChild(row('Install the app', '', 'download', function () { go('install'); }));
    group3.appendChild(row('Sources', '', 'shield', function () { go('sources'); }));
    group3.appendChild(row('About and safety', '', 'info', function () { go('about'); }));
    group3.appendChild(row('Replay the intro', '', 'replay', function () { var b = document.getElementById('replayBtn'); if (b) b.click(); }));
    root.appendChild(group3);

    root.appendChild(el('p', 'set-version', 'NurseDose GH · Powered by FWXplus'));

    // fill in the saved name once, if signed in
    if (user && shownName === null && NS.cloud.getProfile) {
      shownName = '';
      NS.cloud.getProfile().then(function (r) {
        if (r.ok && r.profile && r.profile.display_name) { shownName = r.profile.display_name; if (!document.getElementById('view-me').hidden) render(); }
      });
    }
    if (!user) shownName = null;
  }

  // The reminder settings, opened from the Me list.
  function reminderPanel(rem, st) {
    var panel = el('div', 'set-modes rem-panel');
    panel.appendChild(el('p', 'muted', 'Optional. A short practice every day keeps your streak going. Nothing is sent anywhere.'));

    var tf = el('div', 'field');
    var tl = el('label', null, 'Time');
    tl.setAttribute('for', 'rem-time');
    var ti = el('input');
    ti.type = 'time'; ti.id = 'rem-time'; ti.value = st.time;
    ti.style.cssText = 'width:100%;min-height:3rem;padding:.5rem .75rem;font:inherit;font-size:1.1rem;color:var(--ink);background:var(--paper);border:2px solid var(--line);border-radius:.6rem';
    ti.addEventListener('change', function () { rem.set({ time: ti.value }); render(); var again = document.getElementById('rem-time'); if (again) again.focus(); });
    tf.appendChild(tl); tf.appendChild(ti);
    panel.appendChild(tf);

    var lab = el('label', 'role');
    var cb = el('input'); cb.type = 'checkbox'; cb.checked = st.on;
    cb.addEventListener('change', function () { rem.set({ on: cb.checked, dismissed: '' }); render(); checkNudge(); });
    lab.appendChild(cb);
    var body = el('span', 'role-body');
    body.appendChild(el('strong', null, 'Remind me inside the app'));
    body.appendChild(el('small', null, 'After ' + rem.label(st.time) + ', if you have not practised yet that day, the app shows a short note when you open it.'));
    lab.appendChild(body);
    panel.appendChild(lab);

    var add = el('button', 'primary install-btn', 'Add to my calendar');
    add.type = 'button';
    add.addEventListener('click', function () { rem.set({ on: true }); rem.download(rem.get().time); render(); });
    panel.appendChild(add);
    panel.appendChild(el('p', 'ob-fine', 'Your phone’s calendar then reminds you every day at ' + rem.label(st.time) + ', even when the app is closed. To stop it, delete the event in your calendar.'));
    return panel;
  }

  // The in-app note, on days with no practice yet.
  function checkNudge() {
    var old = document.getElementById('rem-nudge');
    if (old) old.parentNode.removeChild(old);
    var rem = NS.reminder;
    if (!rem || NS.mode.get() !== 'student' || !NS.results || !NS.results.streak) return;
    var s = NS.results.streak();
    if (!rem.shouldNudge(rem.get(), s.activeToday)) return;
    var box = el('div', 'ex-banner rem-nudge');
    box.id = 'rem-nudge';
    box.setAttribute('role', 'status');
    box.appendChild(el('p', null, s.current > 0
      ? 'Time for today’s practice. Keep your ' + s.current + '-day streak going.'
      : 'Time for today’s practice. Ten questions take about five minutes.'));
    var acts = el('div', 'pm-actions');
    var go1 = el('button', 'primary', 'Start practice'); go1.type = 'button';
    go1.addEventListener('click', function () { rem.dismissToday(); checkNudge(); go('practice-mode'); });
    var later = el('button', 'ghost', 'Not today'); later.type = 'button';
    later.addEventListener('click', function () { rem.dismissToday(); checkNudge(); });
    acts.appendChild(go1); acts.appendChild(later);
    box.appendChild(acts);
    var main = document.querySelector('main');
    if (main) main.insertBefore(box, main.firstChild);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkNudge(); });
  if (NS.results) NS.results.onChange(checkNudge);
  NS.mode.onChange(checkNudge);
  setTimeout(checkNudge, 1500);

  NS.me = { onShow: render };
  NS.mode.onChange(function () { if (!document.getElementById('view-me').hidden) render(); });
  if (NS.cloud) NS.cloud.onChange(function () { if (!document.getElementById('view-me').hidden) render(); });
  if (NS.results) NS.results.onChange(function () { if (!document.getElementById('view-me').hidden) render(); });
  render();
})();
