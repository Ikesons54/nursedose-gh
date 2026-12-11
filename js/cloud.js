/* NurseDose GH - accounts and backup (Supabase over plain web requests).
   The app works fully without this. Signing in only adds backup of scores and your mode.
   Works in the browser and in Node (tests pass in a fake fetch). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NurseDose = root.NurseDose || {};
    var NS = root.NurseDose;
    NS.cloud = factory().create({
      config: NS.config, results: NS.results, saved: NS.saved,
      fetch: function () { return root.fetch.apply(root, arguments); },
      storage: {
        get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
        remove: function (k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
      },
      now: function () { return Date.now(); },
      hash: function () { return root.location ? root.location.hash : ''; },
      // Where the email links (confirm, new password) should open: this app, not the Supabase default.
      appUrl: function () { var l = root.location; return l && /^https?:$/.test(l.protocol) ? l.origin + l.pathname : ''; },
      clearHash: function (h) { if (root.history && root.location) root.history.replaceState(null, '', h); }
    });
  }
}(typeof self !== 'undefined' ? self : this, function () {

  var SESSION_KEY = 'nd_session';
  var FRIENDLY = {
    invalid_credentials: 'The email or password is not right.',
    email_not_confirmed: 'Please confirm your email first. Check your inbox and your spam folder.',
    user_already_exists: 'There is already an account with this email. Try signing in.',
    weak_password: 'That password is too weak. Use at least 8 characters.',
    over_email_send_rate_limit: 'Too many emails were sent. Please wait a few minutes and try again.',
    over_request_rate_limit: 'Too many tries. Please wait a few minutes and try again.',
    same_password: 'Choose a password that is different from your old one.',
    otp_expired: 'That link has expired. Please ask for a new one.',
    signup_disabled: 'Sign-up is switched off right now.',
    email_address_not_authorized: 'We could not send the email to this address yet. Please try again later, or contact us.',
    email_address_invalid: 'That email address does not look right. Check it and try again.',
    validation_failed: 'Check your email and password and try again.'
  };

  // "#access_token=...&type=signup"  ->  { access_token, refresh_token, expires_in, type } or { error }
  function parseHash(hash) {
    var h = String(hash || '').replace(/^#/, '');
    if (h.indexOf('access_token=') === -1 && h.indexOf('error_description=') === -1) return null;
    var out = {};
    h.split('&').forEach(function (pair) {
      var i = pair.indexOf('=');
      if (i < 0) return;
      try { out[decodeURIComponent(pair.slice(0, i))] = decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' ')); } catch (e) { /* skip */ }
    });
    return out;
  }

  function friendly(status, data) {
    data = data || {};
    var code = data.error_code || data.code || data.error;
    if (typeof code === 'string' && FRIENDLY[code]) return FRIENDLY[code];
    if (status === 429) return FRIENDLY.over_request_rate_limit;
    var msg = data.msg || data.message || data.error_description;
    if (/invalid login/i.test(msg || '')) return FRIENDLY.invalid_credentials;
    if (/not confirmed/i.test(msg || '')) return FRIENDLY.email_not_confirmed;
    if (/sending .*email|not authorized/i.test(msg || '')) return FRIENDLY.email_address_not_authorized;
    return 'Something went wrong. Please try again.';
  }

  function create(deps) {
    var cfg = deps.config, results = deps.results, store = deps.storage;
    var listeners = [];
    var syncing = false;
    var lastSync = null;
    var soonTimer = null;
    var pending = null;            // message from an email link (recovery / error)

    // "?redirect_to=..." so the links in our emails come back to this app.
    function back() {
      var u = deps.appUrl ? deps.appUrl() : '';
      return u ? '?redirect_to=' + encodeURIComponent(u) : '';
    }

    function emit() { listeners.slice().forEach(function (cb) { cb(); }); }
    function onChange(cb) { listeners.push(cb); }

    /* ---------- session ---------- */
    function getSession() {
      try { return JSON.parse(store.get(SESSION_KEY) || 'null'); } catch (e) { return null; }
    }
    function saveSession(data) {
      var user = data.user || (getSession() || {}).user || {};
      var s = {
        access_token: data.access_token, refresh_token: data.refresh_token,
        expires_at: data.expires_at || Math.floor(deps.now() / 1000) + (data.expires_in || 3600),
        user: { id: user.id, email: user.email }
      };
      store.set(SESSION_KEY, JSON.stringify(s));
      return s;
    }
    function clearSession() { store.remove(SESSION_KEY); }

    /* ---------- web requests ---------- */
    function request(method, path, opts) {
      opts = opts || {};
      var headers = { apikey: cfg.publishableKey, 'Content-Type': 'application/json' };
      if (opts.token) headers.Authorization = 'Bearer ' + opts.token;
      if (opts.prefer) headers.Prefer = opts.prefer;
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
      return deps.fetch(cfg.supabaseUrl + path, {
        method: method, headers: headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
        signal: ctl ? ctl.signal : undefined
      }).then(function (res) {
        if (timer) clearTimeout(timer);
        return res.text().then(function (text) {
          var data = null;
          try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
          if (res.ok) return { ok: true, status: res.status, data: data };
          return { ok: false, status: res.status, data: data, error: friendly(res.status, data) };
        });
      }).catch(function () {
        if (timer) clearTimeout(timer);
        return { ok: false, status: 0, error: 'No internet connection. Try again when you are online.' };
      });
    }

    // Make sure the sign-in is still valid. Returns the access token, or null.
    function token() {
      var s = getSession();
      if (!s) return Promise.resolve(null);
      if (s.expires_at - Math.floor(deps.now() / 1000) > 60) return Promise.resolve(s.access_token);
      return request('POST', '/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: s.refresh_token } }).then(function (r) {
        if (r.ok && r.data && r.data.access_token) { return saveSession(r.data).access_token; }
        if (r.status === 400 || r.status === 401) { clearSession(); emit(); }   // refresh no longer valid
        return null;
      });
    }
    function authed(method, path, opts) {
      return token().then(function (t) {
        if (!t) return { ok: false, status: 401, error: 'Please sign in.' };
        opts = opts || {};
        opts.token = t;
        return request(method, path, opts);
      });
    }

    /* ---------- accounts ---------- */
    function user() { var s = getSession(); return s ? s.user : null; }

    function signUp(email, password, displayName) {
      return request('POST', '/auth/v1/signup' + back(), { body: { email: email, password: password, data: { display_name: String(displayName || '').slice(0, 60) } } }).then(function (r) {
        if (!r.ok) return { ok: false, error: r.error };
        if (r.data && r.data.access_token) {
          saveSession(r.data); emit();
          return afterSignIn().then(function () { return { ok: true, signedIn: true }; });
        }
        return { ok: true, needsConfirm: true };
      });
    }

    function signIn(email, password) {
      return request('POST', '/auth/v1/token?grant_type=password', { body: { email: email, password: password } }).then(function (r) {
        if (!r.ok || !r.data || !r.data.access_token) return { ok: false, error: r.error || friendly(r.status, r.data) };
        saveSession(r.data); emit();
        return afterSignIn().then(function () { return { ok: true }; });
      });
    }

    function signOut() {
      var s = getSession();
      var done = function () { clearSession(); lastSync = null; emit(); return { ok: true }; };
      if (!s) return Promise.resolve(done());
      return request('POST', '/auth/v1/logout?scope=local', { token: s.access_token }).then(done, done);
    }

    function resetPassword(email) { return request('POST', '/auth/v1/recover' + back(), { body: { email: email } }).then(function (r) { return r.ok ? { ok: true } : { ok: false, error: r.error }; }); }
    function setPassword(password) { return authed('PUT', '/auth/v1/user', { body: { password: password } }).then(function (r) { return r.ok ? { ok: true } : { ok: false, error: r.error }; }); }

    /* ---------- profile ---------- */
    function getProfile() {
      var u = user();
      if (!u) return Promise.resolve({ ok: false });
      return authed('GET', '/rest/v1/profiles?id=eq.' + encodeURIComponent(u.id) + '&select=display_name,mode,plan,verified_professional').then(function (r) {
        return r.ok && r.data && r.data[0] ? { ok: true, profile: r.data[0] } : { ok: false, error: r.error };
      });
    }
    // Only display_name and mode can be changed. The database refuses anything else.
    function updateProfile(fields) {
      var u = user();
      if (!u) return Promise.resolve({ ok: false });
      var body = {};
      if (typeof fields.display_name === 'string') body.display_name = fields.display_name.slice(0, 60);
      if (typeof fields.mode === 'string') body.mode = fields.mode;
      if (!Object.keys(body).length) return Promise.resolve({ ok: true });
      return authed('PATCH', '/rest/v1/profiles?id=eq.' + encodeURIComponent(u.id), { body: body, prefer: 'return=minimal' }).then(function (r) { return r.ok ? { ok: true } : { ok: false, error: r.error }; });
    }

    /* ---------- backup of scores ---------- */
    function sync() {
      var u = user();
      if (!u) return Promise.resolve({ ok: false, reason: 'signed-out' });
      if (syncing) return Promise.resolve({ ok: false, reason: 'busy' });
      syncing = true;
      var todo = results.unsynced();
      var push = todo.length ? authed('POST', '/rest/v1/results?on_conflict=id', {
        body: todo.map(function (r) { return results.toRow(r, u.id); }),
        prefer: 'resolution=ignore-duplicates,return=minimal'
      }) : Promise.resolve({ ok: true });
      return push.then(function (p) {
        if (!p.ok) return p;
        if (todo.length) results.markSynced(todo.map(function (r) { return r.id; }));
        return authed('GET', '/rest/v1/results?select=id,kind,category,total,correct,used_seconds,allowed_seconds,mistakes,topics,created_at&order=created_at.desc&limit=100').then(function (g) {
          if (!g.ok) return g;
          results.mergeRemote(g.data);
          return syncStudy(u).then(function (s) { return s.ok ? { ok: true, pushed: todo.length } : s; });
        });
      }).then(function (r) {
        syncing = false;
        if (r.ok) lastSync = new Date(deps.now()).toISOString();
        emit();
        return r.ok ? r : { ok: false, error: r.error || 'Could not back up right now.' };
      });
    }

    /* Saved items, mistakes and mastered counts: one row per student.
       nd_study_seen = the copy of the account row this phone last matched. */
    var SEEN_KEY = 'nd_study_seen';
    function syncStudy(u) {
      var sv = deps.saved;
      if (!sv) return Promise.resolve({ ok: true });
      return authed('GET', '/rest/v1/study_items?user_id=eq.' + encodeURIComponent(u.id) + '&select=saved,mistakes,mastered,updated_at').then(function (g) {
        if (!g.ok) return g;
        var row = Array.isArray(g.data) && g.data[0] ? g.data[0] : null;
        var seen = store.get(SEEN_KEY);
        var remoteChanged = !!row && Date.parse(row.updated_at) !== Date.parse(seen || '');
        var dirty = sv.isDirty();
        if (!dirty) {
          if (remoteChanged) sv.importAll(row);
          if (row) { store.set(SEEN_KEY, row.updated_at); return { ok: true }; }
          if (sv.isEmpty()) return { ok: true };
        } else if (remoteChanged) {
          sv.importAll(sv.merge(sv.exportAll(), row));
        }
        var data = sv.exportAll();
        var at = new Date(deps.now()).toISOString();
        return authed('POST', '/rest/v1/study_items?on_conflict=user_id', {
          body: { user_id: u.id, saved: data.saved, mistakes: data.mistakes, mastered: data.mastered, updated_at: at },
          prefer: 'resolution=merge-duplicates,return=minimal'
        }).then(function (p) {
          if (!p.ok) return p;
          sv.markClean();
          store.set(SEEN_KEY, at);
          return { ok: true };
        });
      });
    }

    function afterSignIn() {
      var mode = (typeof window !== 'undefined' && window.NurseDose && window.NurseDose.mode) ? window.NurseDose.mode.get() : null;
      return updateProfile(mode ? { mode: mode } : {}).then(function () { return sync(); });
    }

    function deleteMyScores() {
      var u = user();
      var local = function () { results.clear(); return { ok: true }; };
      if (!u) return Promise.resolve(local());
      return authed('DELETE', '/rest/v1/results?user_id=eq.' + encodeURIComponent(u.id), { prefer: 'return=minimal' }).then(function (r) {
        if (!r.ok) return { ok: false, error: r.error };
        return local();
      });
    }

    /* ---------- email links (confirm, reset) ---------- */
    function handleRedirect() {
      var p = parseHash(deps.hash());
      if (!p) return null;
      deps.clearHash('#account');
      if (p.access_token) {
        saveSession({ access_token: p.access_token, refresh_token: p.refresh_token, expires_in: Number(p.expires_in) || 3600, expires_at: Number(p.expires_at) || undefined, user: undefined });
        // fill in the user from the server
        pending = { type: p.type || 'signup' };
        return request('GET', '/auth/v1/user', { token: p.access_token }).then(function (r) {
          if (r.ok && r.data) saveSession({ access_token: p.access_token, refresh_token: p.refresh_token, expires_in: Number(p.expires_in) || 3600, user: r.data });
          emit();
          if (pending && pending.type !== 'recovery') afterSignIn();
        });
      }
      pending = { error: friendly(0, { error_code: p.error_code }) === 'Something went wrong. Please try again.' ? (p.error_description || 'That link did not work.') : friendly(0, { error_code: p.error_code }) };
      emit();
      return null;
    }
    function takePending() { var p = pending; pending = null; return p; }
    function peekPending() { return pending; }

    return {
      getSession: getSession, user: user, signUp: signUp, signIn: signIn, signOut: signOut, resetPassword: resetPassword, setPassword: setPassword,
      getProfile: getProfile, updateProfile: updateProfile, sync: sync, deleteMyScores: deleteMyScores,
      handleRedirect: handleRedirect, takePending: takePending, peekPending: peekPending, onChange: onChange,
      lastSync: function () { return lastSync; }, syncSoon: function () { if (!user()) return; clearTimeout(soonTimer); soonTimer = setTimeout(function () { sync().then(function (r) { if (r && r.reason === 'busy') { clearTimeout(soonTimer); soonTimer = setTimeout(sync, 2000); } }); }, 800); }
    };
  }

  return { create: create, parseHash: parseHash, friendly: friendly };
}));
