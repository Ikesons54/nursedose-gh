// Run with:  node tests/results.test.js
const assert = require('assert');
const R = require('../js/results.js');

let passed = 0;
function test(name, fn) {
  try { R.clear(); fn(); passed++; console.log('PASS  ' + name); }
  catch (e) { console.log('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; }
}

test('Saves a valid exam and practice score', () => {
  const a = R.add({ kind: 'exam', category: 'iv', total: 8, correct: 6, usedSeconds: 500, allowedSeconds: 720, mistakes: { 'time-decimal': 2 } });
  const b = R.add({ kind: 'practice', category: 'all', total: 10, correct: 7 });
  assert.ok(a.id && a.at && a.synced === false);
  assert.strictEqual(R.all().length, 2);
  assert.strictEqual(R.all()[0].id, b.id, 'newest first');
  assert.strictEqual(b.usedSeconds, null);
});

test('Rejects invalid scores', () => {
  [{ kind: 'quiz', category: 'iv', total: 8, correct: 6 }, { kind: 'exam', category: 'cars', total: 8, correct: 6 },
   { kind: 'exam', category: 'iv', total: 0, correct: 0 }, { kind: 'exam', category: 'iv', total: 8, correct: 9 },
   { kind: 'exam', category: 'iv', total: 101, correct: 5 }, { kind: 'exam', category: 'iv', total: 8, correct: -1 }, null, {}]
    .forEach(r => assert.strictEqual(R.add(r), null, JSON.stringify(r)));
  assert.strictEqual(R.all().length, 0);
});

test('Mistakes are cleaned: odd keys and bad counts are dropped', () => {
  const r = R.add({ kind: 'exam', category: 'all', total: 5, correct: 1, mistakes: { 'Bad Key': 3, units: 2.4, decimal: -1, ok: 'x', 'time-unit': 1 } });
  assert.deepStrictEqual(r.mistakes, { units: 2, 'time-unit': 1 });
});

test('Seconds are clipped to a sensible range', () => {
  const r = R.add({ kind: 'exam', category: 'all', total: 5, correct: 1, usedSeconds: 999999, allowedSeconds: -5 });
  assert.strictEqual(r.usedSeconds, 86400);
  assert.strictEqual(r.allowedSeconds, 0);
});

test('Keeps only the newest 100', () => {
  for (let i = 0; i < 105; i++) R.add({ kind: 'practice', category: 'all', total: 10, correct: i % 11 });
  assert.strictEqual(R.all().length, 100);
});

test('Summary: counts, averages, best, by topic, common mistakes', () => {
  R.add({ kind: 'exam', category: 'tablets', total: 10, correct: 8, mistakes: { units: 1, decimal: 1 } });
  R.add({ kind: 'exam', category: 'iv', total: 8, correct: 4, mistakes: { 'time-decimal': 3, decimal: 1 } });
  R.add({ kind: 'practice', category: 'tablets', total: 10, correct: 10 });
  const s = R.summary();
  assert.strictEqual(s.count, 3);
  assert.strictEqual(s.exams.count, 2);
  assert.strictEqual(s.exams.average, 65);          // (80 + 50) / 2
  assert.strictEqual(s.exams.best, 80);
  assert.strictEqual(s.practice.average, 100);
  assert.deepStrictEqual(s.byCategory.tablets, { right: 18, total: 20 });
  assert.deepStrictEqual(s.byCategory.iv, { right: 4, total: 8 });
  assert.deepStrictEqual(s.mistakes.map(m => [m.reason, m.count]), [['time-decimal', 3], ['decimal', 2], ['units', 1]]);
  assert.strictEqual(s.recent.length, 3);
});

test('Summary of nothing is zeros, not errors', () => {
  const s = R.summary();
  assert.strictEqual(s.count, 0); assert.strictEqual(s.exams.average, 0); assert.strictEqual(s.exams.best, 0);
});

test('Unsynced and markSynced', () => {
  const a = R.add({ kind: 'practice', category: 'all', total: 10, correct: 5 });
  const b = R.add({ kind: 'practice', category: 'all', total: 10, correct: 6 });
  assert.strictEqual(R.unsynced().length, 2);
  R.markSynced([a.id]);
  assert.deepStrictEqual(R.unsynced().map(r => r.id), [b.id]);
});

test('Database rows have the right shape', () => {
  const r = R.add({ kind: 'exam', category: 'weight', total: 8, correct: 5, usedSeconds: 300, allowedSeconds: 720, mistakes: { units: 1 } });
  const row = R.toRow(r, 'user-1');
  assert.deepStrictEqual(Object.keys(row).sort(), ['allowed_seconds', 'category', 'correct', 'created_at', 'id', 'kind', 'mistakes', 'topics', 'total', 'used_seconds', 'user_id']);
  assert.strictEqual(row.user_id, 'user-1');
  assert.strictEqual(row.used_seconds, 300);
});

test('Merging cloud results skips duplicates and bad rows, and marks them synced', () => {
  const mine = R.add({ kind: 'practice', category: 'all', total: 10, correct: 5 });
  const added = R.mergeRemote([
    { id: mine.id, kind: 'practice', category: 'all', total: 10, correct: 5, created_at: mine.at },
    { id: 'r1', kind: 'exam', category: 'iv', total: 8, correct: 7, used_seconds: 400, allowed_seconds: 720, mistakes: { units: 1 }, created_at: '2020-01-01T00:00:00Z' },
    { id: 'r2', kind: 'nope', category: 'iv', total: 8, correct: 7, created_at: '2020-01-02T00:00:00Z' },
    { id: 'r3', kind: 'exam', category: 'zzz', total: 8, correct: 7, created_at: '2020-01-03T00:00:00Z' }
  ]);
  assert.strictEqual(added, 1);
  const all = R.all();
  assert.strictEqual(all.length, 2);
  assert.strictEqual(all[1].id, 'r1');
  assert.strictEqual(all[1].synced, true);
  assert.strictEqual(all[1].usedSeconds, 400);
});

test('Tells listeners when scores change', () => {
  let n = 0; R.onChange(() => n++);
  R.add({ kind: 'practice', category: 'all', total: 10, correct: 5 });
  R.clear();
  assert.ok(n >= 2);
});

// helpers for dated rows
function row(id, daysAgo, cat, right, total, topics) {
  const d = new Date(2026, 11, 6, 12, 0, 0); d.setDate(d.getDate() - daysAgo);
  return { id, kind: 'practice', category: cat, total, correct: right, mistakes: {}, topics: topics || {}, created_at: d.toISOString() };
}
const NOW = new Date(2026, 11, 6, 18, 0, 0).getTime();

test('Streak counts days in a row, and is kept until the end of today', () => {
  R.mergeRemote([row('a', 0, 'tablets', 5, 10), row('b', 1, 'iv', 5, 10), row('c', 2, 'iv', 5, 10), row('d', 4, 'iv', 5, 10)]);
  let s = R.streak(NOW);
  assert.strictEqual(s.current, 3); assert.strictEqual(s.activeToday, true); assert.strictEqual(s.best, 3);
  R.clear();
  R.mergeRemote([row('b', 1, 'iv', 5, 10), row('c', 2, 'iv', 5, 10)]);
  s = R.streak(NOW);
  assert.strictEqual(s.current, 2); assert.strictEqual(s.activeToday, false);
  R.clear();
  R.mergeRemote([row('c', 2, 'iv', 5, 10)]);
  assert.strictEqual(R.streak(NOW).current, 0);
  assert.strictEqual(R.streak(NOW).best, 1);
});

test('Readiness: average of the reviewed topics, untried topics count 0, mixed sets use their topics', () => {
  R.mergeRemote([
    row('t1', 0, 'tablets', 10, 10),
    row('m1', 1, 'all', 7, 10, { syrups: [3, 4], iv: [4, 6] }),
    row('old', 40, 'weight', 10, 10)          // older than 30 days: ignored
  ]);
  const r = R.readiness(NOW);
  assert.strictEqual(r.topics.tablets, 100);
  assert.strictEqual(r.topics.syrups, 75);
  assert.strictEqual(r.topics.iv, 67);
  assert.strictEqual(r.topics.weight, null);
  assert.strictEqual(r.tried, 3);
  assert.strictEqual(r.percent, Math.round((100 + 75 + 67) / 7));
});

test('Readiness uses only the last 3 sets per topic', () => {
  R.mergeRemote([row('a', 0, 'iv', 10, 10), row('b', 1, 'iv', 10, 10), row('c', 2, 'iv', 10, 10), row('d', 3, 'iv', 0, 10)]);
  assert.strictEqual(R.readiness(NOW).topics.iv, 100);
});

test('Topic scores are cleaned and kept', () => {
  const rec = R.add({ kind: 'practice', category: 'all', total: 4, correct: 2, topics: { tablets: [1, 2], iv: [1, 2], bogus: [1, 1], weight: [5, 2] } });
  assert.deepStrictEqual(rec.topics, { tablets: [1, 2], iv: [1, 2] });
});

test('A Draft topic (recon) is saved and backed up, but kept out of exam readiness', () => {
  assert.ok(R.add({ kind: 'practice', category: 'recon', total: 10, correct: 2 }), 'recon score not saved');
  assert.ok(!R.TOPICS.includes('recon'));
  const r = R.readiness();
  assert.strictEqual(r.tried, 0);
  assert.ok(!('recon' in r.topics));
});

console.log('\n' + passed + ' passed');
