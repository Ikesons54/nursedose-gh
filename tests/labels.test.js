// Run with:  node tests/labels.test.js
// Build 0.34: fictional training label drawings (js/labels.js) and the Training labels screen.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let passed = 0;
function test(name, fn) { try { fn(); passed++; } catch (e) { console.log('FAIL  ' + name + '\n  ' + e.message); process.exitCode = 1; } }
global.window = {};
require('../js/labels.js');
const L = window.NurseDose.labels;

test('four kinds, three examples each', () => {
  assert.deepStrictEqual(L.ORDER, ['vial', 'ampoule', 'powder', 'diluent']);
  L.ORDER.forEach(k => assert.strictEqual(L.samples(k).length, 3, k));
});
test('every drawing is marked TRAINING ONLY and says it is not a real medicine', () => {
  L.ORDER.forEach(k => L.samples(k).forEach(s => {
    const b = L.build(k, s);
    assert.ok(b.svg.includes('TRAINING ONLY'), k);
    assert.ok(/not a real medicine/i.test(b.text), k);
    assert.ok(/Made-up label for practice/.test(b.svg), k);
  }));
});
test('names are fictional: Drug A to Drug Z and Diluent letters only', () => {
  L.ORDER.forEach(k => L.samples(k).forEach(s => assert.ok(/^(Drug|Diluent) [A-Z]$/.test(s.drug), s.drug)));
});
test('every part on a label has a plain explanation and something to check', () => {
  L.ORDER.forEach(k => {
    const b = L.build(k);
    L.LAYOUT[k].forEach(id => assert.ok(L.PARTS[id] && L.PARTS[id].means.length > 20 && L.PARTS[id].check.length > 20, id));
    assert.strictEqual(b.parts.length, L.LAYOUT[k].length, k + ' is missing a part');
    b.parts.forEach(p => { assert.ok(b.svg.includes('data-part="' + p.id + '"')); assert.ok(p.text); });
  });
});
test('part ids are unique on one label', () => {
  L.ORDER.forEach(k => { const ids = L.build(k).parts.map(p => p.id); assert.strictEqual(new Set(ids).size, ids.length); });
});
test('a powder label shows the amount, the diluent to add and the volume after mixing', () => {
  const b = L.build('powder');
  ['amount', 'diluentLine', 'finalVolume'].forEach(id => assert.ok(b.parts.some(p => p.id === id), id));
  assert.ok(!b.parts.some(p => p.id === 'strength'), 'a powder has no strength until it is mixed');
});
test('only a made-up diluent appears, and the text reads naturally', () => {
  L.samples('powder').forEach(s => assert.ok(/Diluent [A-Z]/.test(s.diluentLine)));
  assert.ok(!/Volume after mixing: Volume after mixing/.test(L.build('powder').text));
});
test('text is escaped and every part can be tapped with a keyboard', () => {
  const b = L.build('vial', Object.assign({}, L.samples('vial')[0], { drug: 'Drug <A> & "B"' }));
  assert.ok(!b.svg.includes('<A>') && b.svg.includes('&lt;A&gt;') && b.svg.includes('&amp;'));
  assert.ok((b.svg.match(/tabindex="0" role="button"/g) || []).length === b.parts.length);
});
test('the drawing is one 280-wide picture that scales with the phone', () => {
  L.ORDER.forEach(k => { const b = L.build(k); assert.ok(/viewBox="0 0 280 \d+"/.test(b.svg), k); assert.ok(!/width="2[9]\d|width="[3-9]\d\d"/.test(b.svg)); });
});
test('the screen is wired in: markup, route, scripts, offline list, version', () => {
  const html = read('index.html'), menu = read('js/menu.js'), sw = read('sw.js');
  ['lb-form', 'lb-stage', 'lb-panel', 'lb-next', 'lb-text'].forEach(id => assert.ok(html.includes('id="' + id + '"'), id));
  ['vial', 'ampoule', 'powder', 'diluent'].forEach(v => assert.ok(html.includes('name="lbkind" value="' + v + '"'), v));
  assert.ok(/id: 'labels'[^\n]*tab: 'learn'/.test(menu) && !/id: 'labels'[^\n]*modes:/.test(menu));
  assert.ok(html.indexOf('js/labels.js') < html.indexOf('js/labelscreen.js') && html.indexOf('js/labelscreen.js') < html.indexOf('js/menu.js'));
  assert.ok(sw.includes("'js/labels.js'") && sw.includes("'js/labelscreen.js'"));
  assert.ok(/never gives a dose, a safe range, a diluent or a volume/.test(html));
});
console.log('labels: ' + passed + ' tests passed');
