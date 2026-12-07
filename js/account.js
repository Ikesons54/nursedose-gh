/* NurseDose GH - Account screen: sign in, create account, sign out, back up, reset password.
   The app works fully without an account. */
(function () {
  var NS = window.NurseDose;
  var el = NS.ui.el;
  var cloud = NS.cloud;
  var root = document.getElementById('ac-root');

  var tab = 'in';          // 'in' or 'up'
  var message = null;      // { type: 'ok' | 'error', text }
  var busy = false;

  // Emails from Supabase land here with tokens in the address. This must run before the menu reads the address.
  cloud.handleRedirect();

  var draft = { email: '', name: '' };   // what was typed, so errors never wipe the form

  function fillMsg(box) {
    box.textContent = '';
    if (message) {
      var inner = el('div', 'pm-fb ' + (message.type === 'ok' ? 'correct' : 'wrong'));
      inner.appendChild(el('p', null, message.text));
      box.appendChild(inner);
    }
  }
  function say(type, text) {
    message = { type: type, text: text };
    Array.prototype.forEach.call(root.querySelectorAll('.ac-msg'), fillMsg);   // change the message only, keep the typing
  }
  function msgBox() {
    var box = el('div', 'ac-msg');
    box.setAttribute('aria-live', 'polite');
    fillMsg(box);
    return box;
  }
  function field(label, id, type, opts) {
    opts = opts || {};
    var wrap = el('div', 'field');
    var l = el('label', null, label);
    l.setAttribute('for', id);
    wrap.appendChild(l);
    var input = el('input', 'plain-input');
    input.id = id; input.type = type;
    if (opts.autocomplete) input.setAttribute('autocomplete', opts.autocomplete);
    if (opts.placeholder) input.placeholder = opts.placeholder;
    if (opts.value) input.value = opts.value;
    if (opts.draft) { input.addEventListener('input', function () { draft[opts.draft] = input.value; }); }
    if (opts.maxlength) input.maxLength = opts.maxlength;
    if (type === 'email') input.setAttribute('inputmode', 'email');
    wrap.appendChild(input);
    return { wrap: wrap, input: input };
  }
  function button(text, cls, onClick) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  /* Run an async action with a "please wait" state.
     The action may resolve to false to keep the screen as it is (for example after a wrong password). */
  function run(btn, label, fn) {
    if (busy) return;
    busy = true;
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = label;
    var finish = function (redraw) {
      busy = false;
      if (redraw === false) { btn.disabled = false; btn.textContent = old; } else render();
    };
    fn().then(finish, function () { say('error', 'Something went wrong. Please try again.'); finish(false); });
  }

  /* ---------- signed out ---------- */
  function renderSignedOut() {
    root.appendChild(el('p', 'muted', 'You do not need an account to use NurseDose GH. An account backs up your scores, saved items and mistakes, and keeps them safe if you change phone.'));

    var seg = el('fieldset', 'seg');
    seg.appendChild(el('legend', 'sr', 'Sign in or create an account'));
    [['in', 'Sign in'], ['up', 'Create account']].forEach(function (t) {
      var lab = el('label');
      var r = el('input'); r.type = 'radio'; r.name = 'actab'; r.value = t[0]; r.checked = tab === t[0];
      r.addEventListener('change', function () { tab = t[0]; message = null; render(); });
      lab.appendChild(r); lab.appendChild(el('span', null, t[1]));
      seg.appendChild(lab);
    });
    root.appendChild(seg);

    var card = el('div', 'calc');
    var form = el('form');
    form.noValidate = true;
    var name = tab === 'up' ? field('Your name (optional)', 'ac-name', 'text', { autocomplete: 'name', maxlength: 60, draft: 'name', value: draft.name }) : null;
    var email = field('Email', 'ac-email', 'email', { autocomplete: 'email', placeholder: 'you@example.com', draft: 'email', value: draft.email });
    var pw = field(tab === 'up' ? 'Password (at least 8 characters)' : 'Password', 'ac-pw', 'password', { autocomplete: tab === 'up' ? 'new-password' : 'current-password' });
    if (name) form.appendChild(name.wrap);
    form.appendChild(email.wrap);
    form.appendChild(pw.wrap);

    var consent = null;
    if (tab === 'up') {
      var row = el('label', 'ob-check');
      consent = el('input'); consent.type = 'checkbox';
      row.appendChild(consent);
      row.appendChild(el('span', null, 'I understand what is saved (see below)'));
      form.appendChild(row);
    }
    var submit = el('button', 'primary install-btn', tab === 'up' ? 'Create account' : 'Sign in');
    submit.type = 'submit';
    form.appendChild(submit);
    card.appendChild(form);
    card.appendChild(msgBox());
    if (tab === 'in') {
      card.appendChild(button('Forgot password?', 'ghost ac-link', function () {
        var e = email.input.value.trim();
        if (!validEmail(e)) { say('error', 'Type your email above first, then tap Forgot password.'); return; }
        run(this, 'Sending\u2026', function () {
          return cloud.resetPassword(e).then(function (r) {
            say(r.ok ? 'ok' : 'error', r.ok ? 'If there is an account for that email, we have sent a link to choose a new password.' : r.error);
            return false;
          });
        });
      }));
    }
    root.appendChild(card);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var e = email.input.value.trim(), p = pw.input.value;
      if (!validEmail(e)) { say('error', 'Enter a valid email address.'); return; }
      if (tab === 'up') {
        if (p.length < 8) { say('error', 'Use a password with at least 8 characters.'); return; }
        if (!consent.checked) { say('error', 'Please tick the box to say you understand what is saved.'); return; }
        run(submit, 'Please wait\u2026', function () {
          return cloud.signUp(e, p, name.input.value.trim()).then(function (r) {
            if (!r.ok) { say('error', r.error); return false; }
            if (r.needsConfirm) { tab = 'in'; say('ok', 'Almost done. If this email is new, we have sent you a link to confirm it. Open the link, then sign in. If you already have an account, just sign in.'); }
            else say('ok', 'Your account is ready.');
            return true;
          });
        });
      } else {
        if (!p) { say('error', 'Enter your password.'); return; }
        run(submit, 'Please wait\u2026', function () {
          return cloud.signIn(e, p).then(function (r) { if (r.ok) { message = null; return true; } say('error', r.error); return false; });
        });
      }
    });

    var info = el('div', 'ref-card');
    info.appendChild(el('h2', null, 'What is saved'));
    info.appendChild(el('p', null, 'Your email, your name, your mode (student or professional), and your practice and exam scores. No patient information is ever entered into this app.'));
    info.appendChild(el('p', 'muted', 'You can delete your saved scores at any time from this screen after you sign in.'));
    root.appendChild(info);
  }

  /* ---------- signed in ---------- */
  function renderSignedIn() {
    var u = cloud.user();
    var card = el('div', 'ref-card');
    card.appendChild(el('h2', null, 'You are signed in'));
    card.appendChild(el('p', 'ac-email', u.email || 'Account'));
    var planLine = el('p', 'muted', 'Plan: Free');
    card.appendChild(planLine);
    root.appendChild(card);

    var f = el('div', 'calc');
    var nameField = field('Your name', 'ac-dname', 'text', { autocomplete: 'name', maxlength: 60 });
    f.appendChild(nameField.wrap);
    f.appendChild(button('Save name', 'ghost ac-link', function () {
      run(this, 'Saving\u2026', function () {
        return cloud.updateProfile({ display_name: nameField.input.value.trim() }).then(function (r) { say(r.ok ? 'ok' : 'error', r.ok ? 'Saved.' : r.error); });
      });
    }));
    f.appendChild(msgBox());
    root.appendChild(f);

    cloud.getProfile().then(function (r) {
      if (!r.ok || !document.getElementById('ac-dname')) return;
      nameField.input.value = r.profile.display_name || '';
      planLine.textContent = 'Plan: ' + (r.profile.plan === 'premium' ? 'Premium' : 'Free') + (r.profile.verified_professional ? ' \u00B7 Verified professional' : '');
    });

    var sync = el('div', 'ref-card');
    sync.appendChild(el('h2', null, 'Backup'));
    var left = NS.results.unsynced().length;
    var last = cloud.lastSync();
    sync.appendChild(el('p', null, left ? left + ' score' + (left === 1 ? '' : 's') + ' not backed up yet.' : 'All your scores are backed up.'));
    if (last) sync.appendChild(el('p', 'muted', 'Last backed up ' + new Date(last).toLocaleString()));
    sync.appendChild(button('Back up now', 'ghost ac-link', function () {
      run(this, 'Backing up\u2026', function () {
        return cloud.sync().then(function (r) { say(r.ok ? 'ok' : 'error', r.ok ? 'Backed up.' : (r.error || 'Could not back up right now.')); });
      });
    }));
    root.appendChild(sync);

    var danger = el('div', 'ref-card');
    danger.appendChild(el('h2', null, 'Your data'));
    var confirmBox = el('div');
    var delBtn = button('Delete my saved scores', 'ghost ac-link', function () {
      confirmBox.textContent = '';
      confirmBox.appendChild(el('p', 'ex-confirm-text', 'This deletes your scores from this phone and from your account. It cannot be undone.'));
      var row = el('div', 'ex-confirm-row');
      row.appendChild(button('Keep them', 'ghost', function () { confirmBox.textContent = ''; }));
      row.appendChild(button('Delete', 'primary', function () {
        run(this, 'Deleting\u2026', function () {
          return cloud.deleteMyScores().then(function (r) { say(r.ok ? 'ok' : 'error', r.ok ? 'Your saved scores were deleted.' : r.error); });
        });
      }));
      confirmBox.appendChild(row);
    });
    danger.appendChild(delBtn);
    danger.appendChild(confirmBox);
    danger.appendChild(el('p', 'muted', 'To delete your whole account, contact us. We will add a button for this later.'));
    root.appendChild(danger);

    root.appendChild(button('Sign out', 'ghost install-btn', function () {
      run(this, 'Signing out\u2026', function () { message = null; return cloud.signOut(); });
    }));
  }

  /* ---------- choose a new password (from the email link) ---------- */
  function renderRecovery() {
    var card = el('div', 'calc');
    card.appendChild(el('h2', null, 'Choose a new password'));
    var form = el('form');
    form.noValidate = true;
    var pw = field('New password (at least 8 characters)', 'ac-newpw', 'password', { autocomplete: 'new-password' });
    form.appendChild(pw.wrap);
    var submit = el('button', 'primary install-btn', 'Save password');
    submit.type = 'submit';
    form.appendChild(submit);
    card.appendChild(form);
    card.appendChild(msgBox());
    root.appendChild(card);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (pw.input.value.length < 8) { say('error', 'Use a password with at least 8 characters.'); return; }
      run(submit, 'Saving\u2026', function () {
        return cloud.setPassword(pw.input.value).then(function (r) {
          if (r.ok) { cloud.takePending(); say('ok', 'Your password was changed.'); return true; }
          say('error', r.error);
          return false;
        });
      });
    });
  }

  function render() {
    root.textContent = '';
    var pending = cloud.peekPending();
    if (pending && pending.error) { say('error', pending.error); cloud.takePending(); }
    if (pending && pending.type === 'recovery' && cloud.user()) { renderRecovery(); return; }
    if (pending && pending.type && pending.type !== 'recovery') { say('ok', 'Your email is confirmed. You are signed in.'); cloud.takePending(); }
    if (cloud.user()) renderSignedIn(); else renderSignedOut();
  }

  NS.account = { onShow: function () { message = null; render(); } };
  cloud.onChange(function () { if (!busy) render(); });

  // keep the mode saved in the account
  NS.mode.onChange(function (m) { if (cloud.user()) cloud.updateProfile({ mode: m }); });

  render();
})();
