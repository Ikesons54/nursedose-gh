// Run with:  node tests/home.test.js
// Home dashboard: only real numbers, sensible empty states, greeting by hour.
const assert = require('assert');
const fs = require('fs');
global.window = { NurseDose: {} };
global.document = { getElementById: () => null, addEventListener() {} };
require('../js/home.js');
const h = window.NurseDose.home;

let passed = 0;
function test(name, fn) { fn(); passed++; }
const byId = list => Object.fromEntries(list.map(t => [t.id, t]));

test('greeting follows the hour', () => {
  assert.strictEqual(h.greeting(6), 'Good morning');
  assert.strictEqual(h.greeting(13), 'Good afternoon');
  assert.strictEqual(h.greeting(20), 'Good evening');
});
test('a new student sees empty states, not made-up numbers', () => {
  const t = byId(h.tiles({ streak: 0, readiness: { tried: 0, percent: 0 }, lessonsDone: 0, lessonsTotal: 14, practiceSets: 0, examSets: 0 }));
  assert.strictEqual(t.streak.value, '0 days');
  assert.strictEqual(t.readiness.value, 'Not started');
  assert.strictEqual(t.lessons.value, '0 of 14');
  assert.strictEqual(t.sets.value, '0');
  assert.ok(/will appear/.test(t.sets.note));
});
test('real numbers are shown as given, with correct singular and plural', () => {
  const t = byId(h.tiles({ streak: 1, readiness: { tried: 1, percent: 83 }, lessonsDone: 14, lessonsTotal: 14, practiceSets: 1, examSets: 2 }));
  assert.strictEqual(t.streak.value, '1 day');
  assert.strictEqual(t.readiness.value, '83%');
  assert.ok(/1 topic /.test(t.readiness.note));
  assert.ok(/All lessons done/.test(t.lessons.note));
  assert.strictEqual(t.sets.value, '3');
  assert.ok(/1 practice set, 2 exams/.test(t.sets.note));
});
test('lessons still loading shows Loading, never a zero total', () => {
  assert.strictEqual(byId(h.tiles({ lessonsTotal: 0 })).lessons.value, 'Loading');
});
test('continue card: start, next lesson, or all done', () => {
  assert.strictEqual(h.continueCard({ lessonsTotal: 0 }).kind, 'start');
  const n = h.continueCard({ lessonsTotal: 14, lessonsDone: 2, next: { id: 'l3', title: 'Child doses', number: 3 } });
  assert.strictEqual(n.kind, 'next');
  assert.strictEqual(n.title, 'Continue: 3. Child doses');
  assert.strictEqual(n.lessonId, 'l3');
  assert.strictEqual(h.continueCard({ lessonsTotal: 14, lessonsDone: 14, next: null }).kind, 'done');
});
test('quick access points at real screens', () => {
  const menu = fs.readFileSync(__dirname + '/../js/menu.js', 'utf8');
  h.quick.forEach(q => assert.ok(menu.includes("id: '" + q.route + "'"), 'no route ' + q.route));
});
test('the dashboard never mentions a dose, member count or premium plan', () => {
  const src = fs.readFileSync(__dirname + '/../js/home.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/upgrade|premium|members|followers/i.test(src));
});

console.log('home: ' + passed + ' tests passed');
