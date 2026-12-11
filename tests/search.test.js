// Run with:  node tests/search.test.js
// Search matching: every word must appear, titles rank first, nothing is returned for an empty box.
const assert = require('assert');
global.window = { NurseDose: {} };
global.document = { getElementById: () => null, addEventListener() {} };
require('../js/search.js');
const s = window.NurseDose.search;

let passed = 0;
function test(name, fn) { fn(); passed++; }

const items = [
  { kind: 'Formula', title: 'Liquid and injection dose', keywords: 'syrup ml volume' },
  { kind: 'Formula', title: 'Drip rate', keywords: 'iv drops per minute' },
  { kind: 'Lesson', title: '11. Drug drips (infusions)', keywords: '' },
  { kind: 'Screen', title: 'Convert', keywords: 'convert' }
];

test('an empty or blank query returns nothing', () => {
  assert.deepStrictEqual(s.match(items, ''), []);
  assert.deepStrictEqual(s.match(items, '   '), []);
});
test('every typed word must appear', () => {
  assert.deepStrictEqual(s.match(items, 'drip rate').map(x => x.title), ['Drip rate']);
  assert.strictEqual(s.match(items, 'drip banana').length, 0);
});
test('keywords are searched, and are case and punctuation tolerant', () => {
  assert.deepStrictEqual(s.match(items, 'SYRUP').map(x => x.title), ['Liquid and injection dose']);
  assert.strictEqual(s.match(items, '(infusions)').length, 1);
});
test('a title match ranks above a keyword-only match', () => {
  const list = [{ kind: 'F', title: 'Other', keywords: 'drip' }, { kind: 'F', title: 'Drip rate', keywords: '' }];
  assert.strictEqual(s.match(list, 'drip')[0].title, 'Drip rate');
});
test('results are limited', () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ kind: 'F', title: 'dose ' + i, keywords: '' }));
  assert.strictEqual(s.match(many, 'dose').length, 12);
  assert.strictEqual(s.match(many, 'dose', 5).length, 5);
});
test('the index never contains a dose, strength or safe range', () => {
  const src = require('fs').readFileSync(__dirname + '/../js/search.js', 'utf8');
  assert.ok(!/safe range|max(imum)? dose/i.test(src.replace(/\/\*[\s\S]*?\*\//g, '')));
});

console.log('search: ' + passed + ' tests passed');
