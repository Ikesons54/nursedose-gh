// Run with:  node tests/shell.test.js
// App shell wiring: tabs, icons, discipline menu, files listed in index.html and the service worker.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

let passed = 0;
function test(name, fn) { fn(); passed++; }

global.window = { NurseDose: {} };
require('../js/icons.js');
const icons = window.NurseDose.icons;
const menu = read('js/menu.js');
const html = read('index.html');
const sw = read('sw.js');

test('the bottom tabs are Home, Calculate, Learn, Practice, Me, in that order', () => {
  const block = menu.slice(menu.indexOf('var TABS = ['), menu.indexOf('];', menu.indexOf('var TABS = [')));
  const labels = (block.match(/label: '([^']+)'/g) || []).map(x => x.slice(8, -1));
  assert.deepStrictEqual(labels, ['Home', 'Calculate', 'Learn', 'Practice', 'Me']);
});
test('every tab icon exists in the shared icon set', () => {
  const block = menu.slice(menu.indexOf('var TABS = ['), menu.indexOf('];', menu.indexOf('var TABS = [')));
  (block.match(/icon: '([^']+)'/g) || []).forEach(m => {
    const name = m.slice(7, -1);
    assert.ok(icons.has(name), 'missing icon ' + name);
  });
});
test('icons render as hidden decorative SVG', () => {
  const s = icons.svg('search', 20);
  assert.ok(s.startsWith('<svg') && s.includes('aria-hidden="true"') && s.includes('width="20"'));
});
test('every route points at a tab that exists', () => {
  const tabs = (menu.slice(menu.indexOf('var TABS = ['), menu.indexOf('];', menu.indexOf('var TABS = ['))).match(/id: '([^']+)'/g) || []).map(x => x.slice(5, -1));
  (menu.match(/tab: '([^']+)'/g) || []).forEach(m => assert.ok(tabs.includes(m.slice(6, -1)), 'unknown tab ' + m));
});
test('the discipline menu offers Nursing only, others marked coming later', () => {
  global.document = { getElementById: () => null };
  delete require.cache[require.resolve('../js/discipline.js')];
  require('../js/discipline.js');
  const d = window.NurseDose.discipline;
  assert.strictEqual(d.active(), 'nursing');
  assert.deepStrictEqual(d.list().filter(x => x.ready).map(x => x.id), ['nursing']);
  assert.ok(d.list().length >= 4);
});
test('index.html has the sidebar, search, discipline and account controls', () => {
  ['id="sidebar"', 'id="sidebar-nav"', 'id="disciplineBtn"', 'id="disciplineMenu"', 'id="searchBtn"', 'id="accountBtn"', 'id="accountMenu"', 'id="tabbar"'].forEach(x => assert.ok(html.includes(x), 'missing ' + x));
});
test('new scripts load, in an order that works', () => {
  const at = f => html.indexOf('src="js/' + f + '"');
  ['icons.js', 'menu.js', 'shell.js', 'discipline.js', 'search.js'].forEach(f => assert.ok(at(f) > 0, f + ' not loaded'));
  assert.ok(at('mode.js') < at('icons.js') && at('icons.js') < at('menu.js'));
  assert.ok(at('menu.js') < at('shell.js') && at('shell.js') < at('discipline.js') && at('shell.js') < at('search.js'));
});
test('every file index.html loads is cached for offline use', () => {
  const files = (html.match(/(?:src|href)="((?:js|css)\/[^"]+)"/g) || []).map(x => x.replace(/^[^"]+"|"$/g, ''));
  files.forEach(f => { assert.ok(sw.includes("'" + f + "'"), f + ' missing from sw.js'); assert.ok(fs.existsSync(path.join(root, f)), f + ' missing'); });
});
test('the layout has a rail at 640 px and a full sidebar at 1024 px', () => {
  const css = read('css/layout.css');
  assert.ok(/min-width:\s*640px/.test(css) && /min-width:\s*1024px/.test(css));
});
test('the footer and version agree', () => {
  assert.ok(html.includes('v0.31'));
  assert.ok(sw.includes('nursedose-v31'));
});

console.log('shell: ' + passed + ' tests passed');
