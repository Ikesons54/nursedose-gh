var assert = require('assert');
global.window = { NurseDose: {} };
global.document = { createElement: function () { return {}; } };
require('../js/mascot.js');
var M = window.NurseDose.mascot;
var passed = 0;
function t(name, fn) { fn(); passed++; console.log('ok - ' + name); }

t('taps cycle hop, spin, squish with a tip each', function () {
  var tap = M.reactor();
  assert.strictEqual(tap(0).move, 'hop');
  assert.strictEqual(tap(5000).move, 'spin');
  var r = tap(10000);
  assert.strictEqual(r.move, 'squish');
  assert.ok(r.text.length > 5);
});
t('five quick taps make Dosi dizzy, then it resets', function () {
  var tap = M.reactor(), r;
  for (var i = 0; i < 5; i++) r = tap(i * 300);
  assert.strictEqual(r.move, 'dizzy');
  assert.notStrictEqual(tap(2000).move, 'dizzy');
});
t('slow taps are never dizzy', function () {
  var tap = M.reactor();
  for (var i = 0; i < 12; i++) assert.notStrictEqual(tap(i * 4000).move, 'dizzy');
});
t('no tip gives a dose, a range or a diluent', function () {
  var tap = M.reactor();
  for (var i = 0; i < 30; i++) { var x = tap(i * 4000).text; assert.ok(!/\d+\s*(mg|ml|mcg|kg)/i.test(x), x); }
});
function fake() { var added = []; return { className: '', added: added, classList: { add: function (x) { added.push(x); } }, setAttribute: function () {}, addEventListener: function () {} }; }
t('a normal mascot is tappable', function () {
  var c = fake(); M.mount(c, 'calm', 'mascot-md');
  assert.ok(c.innerHTML.indexOf('mascot-svg') > -1);
  assert.deepStrictEqual(c.added, ['tappable']);
});
t('the opening splash mascot and { tap: false } are not tappable', function () {
  var a = fake(); M.mount(a, 'wave', 'mascot-xl'); assert.strictEqual(a.added.length, 0);
  var b = fake(); M.mount(b, 'calm', 'mascot-md', { tap: false }); assert.strictEqual(b.added.length, 0);
});
console.log(passed + ' passed');
