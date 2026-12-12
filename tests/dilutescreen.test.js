// Run with:  node tests/dilutescreen.test.js
// The Dilute screen is wired in: markup, route, scripts, offline list, share bar and finder.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let passed = 0;
function test(name, fn) { try { fn(); passed++; } catch (e) { console.log('FAIL  ' + name + '\n  ' + e.message); process.exitCode = 1; } }
const html = read('index.html'), menu = read('js/menu.js'), sw = read('sw.js'), app = read('js/app.js'), screen = read('js/dilutescreen.js');

test('the screen has every field the logic needs, and nothing prefilled', () => {
  ['dl-form', 'dl-ss', 'dl-su', 'dl-sv', 'dl-fs', 'dl-fu', 'dl-fv', 'dl-result', 'dl-clear'].forEach(id => assert.ok(html.includes('id="' + id + '"'), id));
  const sec = html.slice(html.indexOf('id="view-dilute"'), html.indexOf('<!-- Convert units -->'));
  assert.ok(!/<input[^>]*type="text"[^>]*value=/.test(sec), 'a text box has a ready-made value');
  assert.ok(/never supplies a strength, a volume or a diluent/.test(sec));
  ['stockVolume', 'finalVolume', 'finalStrength', 'stockStrength'].forEach(v => assert.ok(sec.includes('value="' + v + '"'), v));
});
test('the route opens in both modes and sits in the Calculate tab', () => {
  const line = menu.split('\n').find(l => l.includes("id: 'dilute'"));
  assert.ok(line && /tab: 'calc'/.test(line) && !/modes:/.test(line));
});
test('scripts load in order and work offline', () => {
  assert.ok(html.indexOf('js/dilute.js') < html.indexOf('js/dilutescreen.js'));
  assert.ok(html.indexOf('js/dilutescreen.js') < html.indexOf('js/menu.js'));
  assert.ok(sw.includes("'js/dilute.js'") && sw.includes("'js/dilutescreen.js'"));
});
test('answers on the new screen get the share button', () => {
  assert.ok(/CALC_VIEWS = \[[^\]]*'dilute'/.test(app));
});
test('the screen labels the answer and never sends a hidden number', () => {
  assert.ok(/Volume of stock to use/.test(screen) && /diluentText/.test(screen));
  assert.ok(!/(stockStrength|stockVolume|finalStrength|finalVolume):\s*\d/.test(screen));
});
console.log('dilutescreen: ' + passed + ' tests passed');
