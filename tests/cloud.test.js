// Run with:  node tests/cloud.test.js
// Uses a pretend internet. Checks what the app would send to Supabase, and how it reacts to answers.
const assert = require('assert');
const results = require('../js/results.js');
const { create, parseHash } = require('../js/cloud.js');

const URL = 'https://example.supabase.co';
const KEY = 'sb_publishable_test_key';

function setup(handler, opts) {
  opts = opts || {};
  const calls = [];
  const mem = {};
  let hash = opts.hash || '';
  let cleared = null;
  let clock = opts.now || 1700000000000;
  const fetch = (url, o) => {
    const call = { url: url.replace(URL, ''), method: o.method, headers: o.headers, body: o.body ? JSON.parse(o.body) : undefined };
    calls.push(call);
    return Promise.resolve(handler(call)).then(r => {
      if (r === 'offline') throw new Error('offline');
      r = r || { status: 200, body: null };
      return { ok: r.status >= 200 && r.status < 300, status: r.status, text: () => Promise.resolve(r.body === null || r.body === undefined ? '' : JSON.stringify(r.body)) };
    });
  };
  const cloud = create({
    config: { supabaseUrl: URL, publishableKey: KEY }, results, fetch, saved: opts.saved,
    storage: { get: k => (k in mem ? mem[k] : null), set: (k, v) => { mem[k] = v; }, remove: k => { delete mem[k]; } },
    now: () => clock, hash: () => hash, clearHash: h => { cleared = h; hash = h; }
  });
  return { cloud, calls, mem, advance: ms => { clock += ms; }, cleared: () => cleared };
}
const session = (extra) => Object.assign({ access_token: 'tok1', refresh_token: 'ref1', expires_in: 3600, user: { id: 'u1', email: 'a@b.com' } }, extra || {});

let passed = 0;
async function test(name, fn) {
  results.clear();
  try { await fn(); passed++; console.log('PASS  ' + name); }
  catch (e) { console.log('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; }
}

(async () => {
  await test('Sign in sends the right request, saves the session, then backs up', async () => {
    const t = setup(c => {
      if (c.url.startsWith('/auth/v1/token')) return { status: 200, body: session() };
      if (c.url.startsWith('/rest/v1/results')) return { status: 200, body: [] };
    });
    const r = await t.cloud.signIn('a@b.com', 'password1');
    assert.strictEqual(r.ok, true);
    const first = t.calls[0];
    assert.strictEqual(first.url, '/auth/v1/token?grant_type=password');
    assert.strictEqual(first.method, 'POST');
    assert.deepStrictEqual(first.body, { email: 'a@b.com', password: 'password1' });
    assert.strictEqual(first.headers.apikey, KEY);
    assert.strictEqual(first.headers.Authorization, undefined);
    assert.strictEqual(t.cloud.user().email, 'a@b.com');
    assert.ok(t.calls.some(c => c.method === 'GET' && c.url.startsWith('/rest/v1/results?')), 'pulled scores');
  });

  await test('The publishable key is never used as a Bearer token', async () => {
    const t = setup(c => (c.url.startsWith('/auth/v1/token') ? { status: 200, body: session() } : { status: 200, body: [] }));
    await t.cloud.signIn('a@b.com', 'password1');
    await t.cloud.sync();
    t.calls.forEach(c => assert.ok(!c.headers.Authorization || c.headers.Authorization !== 'Bearer ' + KEY));
    assert.ok(t.calls.filter(c => c.headers.Authorization).every(c => c.headers.Authorization === 'Bearer tok1'));
  });

  await test('Wrong password gives a friendly message', async () => {
    const t = setup(() => ({ status: 400, body: { error_code: 'invalid_credentials', msg: 'Invalid login credentials' } }));
    const r = await t.cloud.signIn('a@b.com', 'nope');
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.error, 'The email or password is not right.');
    assert.strictEqual(t.cloud.user(), null);
  });

  await test('Unconfirmed email and rate limits are explained', async () => {
    let t = setup(() => ({ status: 400, body: { error_code: 'email_not_confirmed', msg: 'Email not confirmed' } }));
    assert.ok((await t.cloud.signIn('a@b.com', 'x')).error.includes('confirm your email'));
    t = setup(() => ({ status: 429, body: {} }));
    assert.ok((await t.cloud.signIn('a@b.com', 'x')).error.includes('Too many'));
  });

  await test('No internet gives a clear message', async () => {
    const t = setup(() => 'offline');
    const r = await t.cloud.signIn('a@b.com', 'password1');
    assert.strictEqual(r.ok, false);
    assert.ok(r.error.includes('No internet'));
  });

  await test('Sign up that needs email confirmation sends the name and asks to confirm', async () => {
    const t = setup(() => ({ status: 200, body: { id: 'u9', email: 'new@b.com' } }));
    const r = await t.cloud.signUp('new@b.com', 'password1', 'Ama');
    assert.deepStrictEqual(r, { ok: true, needsConfirm: true });
    assert.deepStrictEqual(t.calls[0].body, { email: 'new@b.com', password: 'password1', data: { display_name: 'Ama' } });
    assert.strictEqual(t.cloud.user(), null);
  });

  await test('Sign up with automatic confirmation signs the person in', async () => {
    const t = setup(c => (c.url === '/auth/v1/signup' ? { status: 200, body: session() } : { status: 200, body: [] }));
    const r = await t.cloud.signUp('a@b.com', 'password1', 'Ama');
    assert.strictEqual(r.signedIn, true);
    assert.strictEqual(t.cloud.user().id, 'u1');
  });

  await test('Long names are cut to 60 characters', async () => {
    const t = setup(() => ({ status: 200, body: { id: 'u9' } }));
    await t.cloud.signUp('a@b.com', 'password1', 'x'.repeat(200));
    assert.strictEqual(t.calls[0].body.data.display_name.length, 60);
  });

  await test('Back-up sends only unsaved scores, in the right shape, then marks them saved and merges cloud ones', async () => {
    const t = setup(c => {
      if (c.url.startsWith('/auth/v1/token')) return { status: 200, body: session() };
      if (c.method === 'GET') return { status: 200, body: [{ id: 'cloud1', kind: 'exam', category: 'iv', total: 8, correct: 6, used_seconds: 300, allowed_seconds: 720, mistakes: {}, created_at: '2020-02-02T00:00:00Z' }] };
      return { status: 201, body: null };
    });
    const a = results.add({ kind: 'practice', category: 'tablets', total: 10, correct: 8 });
    await t.cloud.signIn('a@b.com', 'password1');
    const post = t.calls.find(c => c.method === 'POST' && c.url.startsWith('/rest/v1/results'));
    assert.ok(post, 'posted scores');
    assert.strictEqual(post.url, '/rest/v1/results?on_conflict=id');
    assert.strictEqual(post.headers.Prefer, 'resolution=ignore-duplicates,return=minimal');
    assert.strictEqual(post.body.length, 1);
    assert.strictEqual(post.body[0].id, a.id);
    assert.strictEqual(post.body[0].user_id, 'u1');
    assert.strictEqual(results.unsynced().length, 0);
    assert.ok(results.all().some(r => r.id === 'cloud1'), 'cloud score merged');
  });

  await test('Failed back-up keeps scores marked as not saved', async () => {
    const t = setup(c => (c.url.startsWith('/auth/v1/token') ? { status: 200, body: session() } : 'offline'));
    results.add({ kind: 'practice', category: 'all', total: 10, correct: 5 });
    await t.cloud.signIn('a@b.com', 'password1');
    assert.strictEqual(results.unsynced().length, 1);
    const r = await t.cloud.sync();
    assert.strictEqual(r.ok, false);
  });

  await test('Back-up while signed out does nothing', async () => {
    const t = setup(() => ({ status: 200, body: [] }));
    const r = await t.cloud.sync();
    assert.strictEqual(r.reason, 'signed-out');
    assert.strictEqual(t.calls.length, 0);
  });

  await test('An expired sign-in is refreshed before the request; a dead refresh signs out', async () => {
    let t = setup(c => (c.url.includes('refresh_token') ? { status: 200, body: session({ access_token: 'tok2', refresh_token: 'ref2' }) } : { status: 200, body: [{ display_name: 'Ama', mode: 'student', plan: 'free', verified_professional: false }] }));
    t.mem.nd_session = JSON.stringify({ access_token: 'old', refresh_token: 'ref1', expires_at: Math.floor(1700000000000 / 1000) - 10, user: { id: 'u1', email: 'a@b.com' } });
    const p = await t.cloud.getProfile();
    assert.strictEqual(p.ok, true);
    assert.strictEqual(t.calls[0].url, '/auth/v1/token?grant_type=refresh_token');
    assert.deepStrictEqual(t.calls[0].body, { refresh_token: 'ref1' });
    assert.strictEqual(t.calls[1].headers.Authorization, 'Bearer tok2');

    t = setup(() => ({ status: 400, body: { error: 'invalid_grant' } }));
    t.mem.nd_session = JSON.stringify({ access_token: 'old', refresh_token: 'dead', expires_at: 1, user: { id: 'u1', email: 'a@b.com' } });
    const p2 = await t.cloud.getProfile();
    assert.strictEqual(p2.ok, false);
    assert.strictEqual(t.cloud.user(), null, 'signed out');
  });

  await test('Profile update sends only name and mode, and nothing when there is nothing to send', async () => {
    const t = setup(() => ({ status: 204, body: null }));
    t.mem.nd_session = JSON.stringify({ access_token: 'tok1', refresh_token: 'r', expires_at: 1700000000 + 3600, user: { id: 'u1', email: 'a@b.com' } });
    await t.cloud.updateProfile({ display_name: 'Ama', mode: 'professional', plan: 'premium', verified_professional: true });
    assert.deepStrictEqual(t.calls[0].body, { display_name: 'Ama', mode: 'professional' });
    assert.strictEqual(t.calls[0].url, '/rest/v1/profiles?id=eq.u1');
    assert.strictEqual(t.calls[0].method, 'PATCH');
    const n = t.calls.length;
    await t.cloud.updateProfile({});
    assert.strictEqual(t.calls.length, n, 'no request for an empty update');
  });

  await test('Delete my scores removes them in the cloud and on the phone', async () => {
    const t = setup(() => ({ status: 204, body: null }));
    t.mem.nd_session = JSON.stringify({ access_token: 'tok1', refresh_token: 'r', expires_at: 1700000000 + 3600, user: { id: 'u1', email: 'a@b.com' } });
    results.add({ kind: 'practice', category: 'all', total: 10, correct: 5 });
    const r = await t.cloud.deleteMyScores();
    assert.strictEqual(r.ok, true);
    assert.strictEqual(t.calls[0].method, 'DELETE');
    assert.strictEqual(t.calls[0].url, '/rest/v1/results?user_id=eq.u1');
    assert.strictEqual(results.all().length, 0);
  });

  await test('Sign out clears the sign-in even if the server cannot be reached', async () => {
    const t = setup(() => 'offline');
    t.mem.nd_session = JSON.stringify({ access_token: 'tok1', refresh_token: 'r', expires_at: 1700000000 + 3600, user: { id: 'u1', email: 'a@b.com' } });
    await t.cloud.signOut();
    assert.strictEqual(t.cloud.user(), null);
    assert.strictEqual(t.calls[0].url, '/auth/v1/logout?scope=local');
  });

  await test('Password reset and new password requests', async () => {
    const t = setup(() => ({ status: 200, body: {} }));
    t.mem.nd_session = JSON.stringify({ access_token: 'tok1', refresh_token: 'r', expires_at: 1700000000 + 3600, user: { id: 'u1', email: 'a@b.com' } });
    await t.cloud.resetPassword('a@b.com');
    assert.deepStrictEqual([t.calls[0].method, t.calls[0].url, t.calls[0].body], ['POST', '/auth/v1/recover', { email: 'a@b.com' }]);
    await t.cloud.setPassword('newpassword1');
    assert.deepStrictEqual([t.calls[1].method, t.calls[1].url, t.calls[1].body], ['PUT', '/auth/v1/user', { password: 'newpassword1' }]);
  });

  await test('Email-link addresses are read, cleaned, and the person is signed in', async () => {
    assert.deepStrictEqual(parseHash('#access_token=a&refresh_token=r&expires_in=3600&type=recovery'), { access_token: 'a', refresh_token: 'r', expires_in: '3600', type: 'recovery' });
    assert.strictEqual(parseHash('#calculator'), null);
    assert.strictEqual(parseHash(''), null);
    assert.strictEqual(parseHash('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired').error_code, 'otp_expired');

    const t = setup(c => (c.url === '/auth/v1/user' ? { status: 200, body: { id: 'u1', email: 'a@b.com' } } : { status: 200, body: [] }), { hash: '#access_token=a1&refresh_token=r1&expires_in=3600&type=recovery' });
    await t.cloud.handleRedirect();
    assert.strictEqual(t.cleared(), '#account');
    assert.strictEqual(t.cloud.user().email, 'a@b.com');
    assert.strictEqual(t.cloud.peekPending().type, 'recovery');
    assert.strictEqual(t.calls[0].headers.Authorization, 'Bearer a1');
  });

  await test('An expired email link shows a friendly message', async () => {
    const t = setup(() => ({ status: 200, body: {} }), { hash: '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired' });
    t.cloud.handleRedirect();
    assert.strictEqual(t.cloud.peekPending().error, 'That link has expired. Please ask for a new one.');
    assert.strictEqual(t.cleared(), '#account');
  });

  await test('Normal page addresses are left alone', async () => {
    const t = setup(() => ({ status: 200, body: {} }), { hash: '#lessons' });
    assert.strictEqual(t.cloud.handleRedirect(), null);
    assert.strictEqual(t.cleared(), null);
  });

  // ---- saved items and mistakes ----
  const savedMod = require('../js/saved.js');
  function memStore() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; }
  function studyServer(rowRef) {
    return c => {
      if (c.url.startsWith('/auth/v1/token')) return { status: 200, body: session() };
      if (c.url.startsWith('/rest/v1/study_items') && c.method === 'GET') return { status: 200, body: rowRef.row ? [rowRef.row] : [] };
      if (c.url.startsWith('/rest/v1/study_items') && c.method === 'POST') { rowRef.row = c.body; return { status: 201, body: null }; }
      if (c.method === 'GET') return { status: 200, body: [] };
      return { status: 201, body: null };
    };
  }

  await test('Saved items are sent to the account the first time', async () => {
    const sv = savedMod.create(memStore());
    sv.toggle('formulas', { id: 'f01', title: 'Dose' });
    sv.addMistake({ id: 't01', category: 'tablets' }, 'Q', '5', '2 tablets');
    const ref = {};
    const t = setup(studyServer(ref), { saved: sv });
    await t.cloud.signIn('a@b.com', 'password1');
    const post = t.calls.find(c => c.method === 'POST' && c.url.startsWith('/rest/v1/study_items'));
    assert.ok(post, 'posted study items');
    assert.strictEqual(post.url, '/rest/v1/study_items?on_conflict=user_id');
    assert.strictEqual(post.headers.Prefer, 'resolution=merge-duplicates,return=minimal');
    assert.strictEqual(post.body.user_id, 'u1');
    assert.strictEqual(post.body.saved.formulas[0].id, 'f01');
    assert.strictEqual(post.body.mistakes.length, 1);
    assert.strictEqual(sv.isDirty(), false);
  });

  await test('A new phone gets the saved items from the account', async () => {
    const sv = savedMod.create(memStore());
    const ref = { row: { saved: { lessons: [{ id: 'l2', title: 'Tablets' }] }, mistakes: [], mastered: { iv: 3 }, updated_at: '2026-12-01T10:00:00.000Z' } };
    const t = setup(studyServer(ref), { saved: sv });
    await t.cloud.signIn('a@b.com', 'password1');
    assert.strictEqual(sv.has('lessons', 'l2'), true);
    assert.deepStrictEqual(sv.mastered(), { iv: 3 });
    assert.ok(!t.calls.some(c => c.method === 'POST' && c.url.startsWith('/rest/v1/study_items')), 'nothing to send back');
    assert.strictEqual(sv.isDirty(), false);
  });

  await test('Changes on both phone and account are joined, not lost', async () => {
    const sv = savedMod.create(memStore());
    sv.toggle('formulas', { id: 'f05', title: 'Drops' });
    const ref = { row: { saved: { formulas: [{ id: 'f01', title: 'Dose' }] }, mistakes: [], mastered: { iv: 1 }, updated_at: '2026-12-01T10:00:00.000Z' } };
    const t = setup(studyServer(ref), { saved: sv });
    await t.cloud.signIn('a@b.com', 'password1');
    const ids = sv.list('formulas').map(x => x.id).sort();
    assert.deepStrictEqual(ids, ['f01', 'f05']);
    assert.deepStrictEqual(ref.row.saved.formulas.map(x => x.id).sort(), ['f01', 'f05']);
  });

  await test('Unstarring on this phone is kept when the account has not changed since', async () => {
    const sv = savedMod.create(memStore());
    const ref = { row: { saved: { formulas: [{ id: 'f01', title: 'Dose' }] }, mistakes: [], mastered: {}, updated_at: '2026-12-01T10:00:00.000Z' } };
    const t = setup(studyServer(ref), { saved: sv });
    await t.cloud.signIn('a@b.com', 'password1');
    assert.strictEqual(sv.has('formulas', 'f01'), true);
    sv.toggle('formulas', { id: 'f01', title: 'Dose' });   // unstar
    await t.cloud.sync();
    assert.strictEqual(sv.has('formulas', 'f01'), false);
    assert.deepStrictEqual(ref.row.saved.formulas, []);
  });

  await test('If saving to the account fails, the phone keeps its changes for next time', async () => {
    const sv = savedMod.create(memStore());
    sv.toggle('lessons', { id: 'l1', title: 'Units' });
    const t = setup(c => {
      if (c.url.startsWith('/auth/v1/token')) return { status: 200, body: session() };
      if (c.url.startsWith('/rest/v1/study_items') && c.method === 'POST') return { status: 500, body: { message: 'down' } };
      if (c.method === 'GET') return { status: 200, body: [] };
      return { status: 201, body: null };
    }, { saved: sv });
    await t.cloud.signIn('a@b.com', 'password1');
    assert.strictEqual(sv.isDirty(), true);
    assert.strictEqual(sv.has('lessons', 'l1'), true);
  });

  console.log('\n' + passed + ' passed');
})();
