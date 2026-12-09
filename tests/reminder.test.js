// Run with:  node tests/reminder.test.js
// Optional daily study reminder: settings, calendar file and the in-app note.
const assert = require('assert');
const m = {};
global.localStorage = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } };
const rem = require('../js/reminder.js');

let passed = 0;
function test(name, fn) { fn(); passed++; }

test('off by default at 7:00 pm', () => {
  const s = rem.get();
  assert.strictEqual(s.on, false);
  assert.strictEqual(s.time, '19:00');
  assert.strictEqual(rem.label('19:00'), '7:00 pm');
  assert.strictEqual(rem.label('00:05'), '12:05 am');
  assert.strictEqual(rem.label('12:30'), '12:30 pm');
});

test('times are cleaned', () => {
  assert.strictEqual(rem.cleanTime('7:5'), '19:00');
  assert.strictEqual(rem.cleanTime('7:05'), '07:05');
  assert.strictEqual(rem.cleanTime('25:99'), '23:59');
  assert.strictEqual(rem.cleanTime(''), '19:00');
});

test('settings are saved', () => {
  rem.set({ on: true, time: '06:30' });
  const s = rem.get();
  assert.strictEqual(s.on, true);
  assert.strictEqual(s.time, '06:30');
});

test('first reminder is today if the time is still ahead, otherwise tomorrow', () => {
  const morning = new Date(2026, 11, 9, 8, 0);
  assert.strictEqual(rem.firstStart('19:00', morning).getDate(), 9);
  const night = new Date(2026, 11, 9, 21, 0);
  const d = rem.firstStart('19:00', night);
  assert.strictEqual(d.getDate(), 10);
  assert.strictEqual(d.getHours(), 19);
});

test('calendar file repeats daily with an alert', () => {
  const t = rem.ics('19:00', new Date(2026, 11, 9, 8, 0));
  assert.ok(t.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(t.includes('DTSTART:20261209T190000\r\n'));
  assert.ok(t.includes('RRULE:FREQ=DAILY\r\n'));
  assert.ok(t.includes('BEGIN:VALARM\r\n'));
  assert.ok(t.includes('SUMMARY:NurseDose GH: 10 minutes of practice'));
  assert.ok(t.trim().endsWith('END:VCALENDAR'));
});

test('in-app note: only when on, after the time, nothing practised, not closed today', () => {
  const at8pm = new Date(2026, 11, 9, 20, 0), at6pm = new Date(2026, 11, 9, 18, 0);
  const on = { on: true, time: '19:00', dismissed: '' };
  assert.strictEqual(rem.shouldNudge(on, false, at8pm), true);
  assert.strictEqual(rem.shouldNudge(on, false, at6pm), false);
  assert.strictEqual(rem.shouldNudge(on, true, at8pm), false);
  assert.strictEqual(rem.shouldNudge({ on: false, time: '19:00' }, false, at8pm), false);
  rem.dismissToday(at8pm);
  assert.strictEqual(rem.shouldNudge(rem.get(), false, new Date(2026, 11, 9, 20, 0)), false);
  assert.strictEqual(rem.shouldNudge(Object.assign(rem.get(), { time: '19:00' }), false, new Date(2026, 11, 10, 20, 0)), true);
});

console.log('reminder: ' + passed + ' tests passed');
