// Run with:  node tests/emaillinks.test.js
// Sign-up and new-password emails must link back to the app, and email errors must read plainly.
const assert = require('assert');
const results = require('../js/results.js');
const { create } = require('../js/cloud.js');

const URL = 'https://example.supabase.co';
const APP = 'https://ikesons54.github.io/nursedose-gh/';

function setup(answer, appUrl) {
  const calls = [];
  const mem = {};
  const fetch = (url, o) => {
    calls.push(url.replace(URL, ''));
    const r = answer(url);
    return Promise.resolve({ ok: r.status < 300, status: r.status, text: () => Promise.resolve(JSON.stringify(r.body)) });
  };
  const cloud = create({
    config: { supabaseUrl: URL, publishableKey: 'sb_publishable_test_key' }, results, fetch,
    storage: { get: k => (k in mem ? mem[k] : null), set: (k, v) => { mem[k] = v; }, remove: k => { delete mem[k]; } },
    now: () => 1700000000000, hash: () => '', clearHash: () => {}, appUrl: appUrl
  });
  return { cloud, calls };
}

let passed = 0;
async function test(name, fn) {
  results.clear();
  try { await fn(); passed++; console.log('PASS  ' + name); }
  catch (e) { console.log('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; }
}

(async () => {
  await test('Sign-up and new-password emails link back to the app', async () => {
    const t = setup(() => ({ status: 200, body: {} }), () => APP);
    await t.cloud.signUp('a@b.com', 'password1', 'Ama');
    await t.cloud.resetPassword('a@b.com');
    const back = '?redirect_to=' + encodeURIComponent(APP);
    assert.deepStrictEqual(t.calls, ['/auth/v1/signup' + back, '/auth/v1/recover' + back]);
  });

  await test('With no app address (tests, Node), no redirect is added', async () => {
    const t = setup(() => ({ status: 200, body: {} }));
    await t.cloud.resetPassword('a@b.com');
    assert.deepStrictEqual(t.calls, ['/auth/v1/recover']);
  });

  await test('An email Supabase cannot send gets a plain message, not "Something went wrong"', async () => {
    const a = setup(() => ({ status: 500, body: { code: 'unexpected_failure', msg: 'Error sending confirmation email' } }));
    assert.ok(/could not send the email/.test((await a.cloud.signUp('a@b.com', 'password1', '')).error));
    const b = setup(() => ({ status: 400, body: { error_code: 'email_address_not_authorized', msg: 'Email address not authorized' } }));
    assert.ok(/could not send the email/.test((await b.cloud.signUp('a@b.com', 'password1', '')).error));
  });

  console.log('\n' + passed + ' passed');
})();
