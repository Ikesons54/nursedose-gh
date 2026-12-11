// Run with:  node tests/updates.test.js
// Menus stay on screen, and open apps learn about new versions.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok - ' + name); }

const shell = read('js/shell.js');
const src = shell.slice(shell.indexOf('function fitShift'), shell.indexOf('function fit(panel)'));
const fitShift = new Function(src + '; return fitShift;')();

test('a menu that runs past the right edge slides left', () => {
  assert.strictEqual(fitShift(204, 425, 375, 8), -58);     // the Nursing menu on a 375 px phone
});
test('a menu that runs past the left edge slides right', () => {
  assert.strictEqual(fitShift(-20, 200, 375, 8), 28);
});
test('a menu that fits does not move', () => {
  assert.strictEqual(fitShift(50, 300, 375, 8), 0);
});
test('a menu wider than the screen keeps its left side visible', () => {
  assert.strictEqual(fitShift(100, 500, 320, 8), -92);
});
test('the note beside a menu item never wraps or squeezes', () => {
  assert.ok(/\.pop-note\s*{[^}]*white-space:\s*nowrap/.test(read('css/layout.css')));
});

const pwa = read('js/pwa.js');
test('the app checks for updates when it comes back to the front', () => {
  assert.ok(/visibilitychange/.test(pwa) && /reg\.update\(\)/.test(pwa));
});
test('sw.js is never taken from an old saved copy', () => {
  assert.ok(/updateViaCache:\s*'none'/.test(pwa));
});
test('a new version reloads, but never in the middle of an exam or practice set', () => {
  assert.ok(/controllerchange/.test(pwa) && /exam\|practice/.test(pwa) && /update-bar/.test(pwa));
});
test('the service worker takes over at once so the update can apply', () => {
  const sw = read('sw.js');
  assert.ok(/skipWaiting\(\)/.test(sw) && /clients\.claim\(\)/.test(sw));
});

console.log('updates: ' + passed + ' tests passed');
