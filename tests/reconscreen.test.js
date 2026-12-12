// Run with:  node tests/reconscreen.test.js
// The Reconstitute screen is wired in: markup, route, scripts, offline list, share bar and finder.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let passed = 0;
function test(name, fn) { try { fn(); passed++; } catch (e) { console.log('FAIL  ' + name + '\n  ' + e.message); process.exitCode = 1; } }

const html = read('index.html'), menu = read('js/menu.js'), sw = read('sw.js'), app = read('js/app.js'), screen = read('js/reconstitutescreen.js');

test('the screen has every field the logic needs, and nothing prefilled with a dose', () => {
  ['rc-form', 'rc-vial', 'rc-vunit', 'rc-diluent', 'rc-final', 'rc-desired', 'rc-dunit', 'rc-result', 'rc-clear'].forEach(id => assert.ok(html.includes('id="' + id + '"'), id));
  const sec = html.slice(html.indexOf('id="view-reconstitute"'), html.indexOf('<!-- Convert units -->'));
  assert.ok(!/<input[^>]*value=/.test(sec.replace(/type="radio"[^>]*value="\w+"|name="rcfind" value="\w+"/g, '')), 'an input has a ready-made value');
  assert.ok(/never supplies the diluent, the volume or the dose/.test(sec));
});
test('the route opens in both modes and sits in the Calculate tab', () => {
  const line = menu.split('\n').find(l => l.includes("id: 'reconstitute'"));
  assert.ok(line && /tab: 'calc'/.test(line) && !/modes:/.test(line));
});
test('scripts load in order and work offline', () => {
  assert.ok(html.indexOf('js/reconstitute.js') < html.indexOf('js/reconstitutescreen.js'));
  assert.ok(html.indexOf('js/reconstitutescreen.js') < html.indexOf('js/menu.js'));
  assert.ok(sw.includes("'js/reconstitute.js'") && sw.includes("'js/reconstitutescreen.js'"));
});
test('answers on the new screen get the share button', () => {
  assert.ok(/CALC_VIEWS = \[[^\]]*'reconstitute'/.test(app));
});
test('the screen labels the answer and sends no hidden numbers', () => {
  assert.ok(/Draw up/.test(screen) && /Strength after mixing/.test(screen));
  assert.ok(!/\b(diluentVolume|vialAmount|desiredDose):\s*\d/.test(screen));
});
console.log('reconscreen: ' + passed + ' tests passed');
