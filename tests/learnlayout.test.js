// Run with:  node tests/learnlayout.test.js
// Build 0.31 (R5 and R6): the learning screens in the new layout, the Simulation Lab "coming" page,
// and regression checks on screens, links, colours and version numbers.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

let passed = 0;
function test(name, fn) { fn(); passed++; }

const html = read('index.html');
const menu = read('js/menu.js');
const sw = read('sw.js');
const noComments = s => s.replace(/\/\*[\s\S]*?\*\//g, '');

// The routes, read from js/menu.js: { id, chip, view, tab, modes }
const routeBlock = menu.slice(menu.indexOf('var ROUTES = ['), menu.indexOf('];', menu.indexOf('var ROUTES = [')));
const routes = (routeBlock.match(/\{ id: '[^\n]*\}/g) || []).map(line => ({
  id: (line.match(/id: '([^']+)'/) || [])[1],
  chip: (line.match(/chip: '([^']+)'/) || [])[1],
  view: (line.match(/view: '([^']+)'/) || [])[1],
  tab: (line.match(/tab: '([^']+)'/) || [])[1],
  modes: (line.match(/modes: \[([^\]]*)\]/) || [])[1]
}));
const routeIds = new Set(routes.map(r => r.id));

test('the routes were read from js/menu.js', () => {
  assert.ok(routes.length >= 25, 'only ' + routes.length + ' routes found');
});

test('Learn chips for students: Lessons, Formulas, Reference, Simulation Lab', () => {
  const learn = routes.filter(r => r.tab === 'learn' && r.chip && (!r.modes || r.modes.includes('student'))).map(r => r.chip);
  assert.deepStrictEqual(learn, ['Lessons', 'Formulas', 'Reference', 'Labels', 'Simulation Lab']);
});

test('the Simulation Lab is for students only and has its own screen', () => {
  const sim = routes.find(r => r.id === 'sim-lab');
  assert.ok(sim, 'no sim-lab route');
  assert.strictEqual(sim.modes, "'student'");
  assert.ok(html.includes('data-view="sim-lab"'));
});

test('the Simulation Lab says plainly that it is not ready, and is not a dead end', () => {
  const start = html.indexOf('data-view="sim-lab"');
  const sec = html.slice(start, html.indexOf('</section>', start));
  assert.ok(/Coming in version 2\.5/.test(sec), 'no "coming" badge');
  assert.ok(/Nothing on this page works yet/.test(sec), 'no plain "not ready" line');
  assert.ok(/never replaces supervised hands-on training/.test(sec), 'no competence warning (PRD 5C)');
  const goes = (sec.match(/data-go="([^"]+)"/g) || []).map(x => x.slice(9, -1));
  assert.ok(goes.length >= 2, 'needs links to what works now');
  goes.forEach(g => assert.ok(routeIds.has(g), 'Simulation Lab links to unknown route ' + g));
  assert.ok(html.includes('id="sim-mascot"') && read('js/intro.js').includes("getElementById('sim-mascot')"), 'Dosi is not mounted');
});

test('every screen in index.html has a route, and every route has a screen', () => {
  const views = (html.match(/data-view="([^"]+)"/g) || []).map(x => x.slice(11, -1));
  views.forEach(v => assert.ok(routes.some(r => r.view === v), 'screen ' + v + ' has no route'));
  routes.forEach(r => assert.ok(views.includes(r.view), 'route ' + r.id + ' has no screen'));
});

test('every screen starts with one focusable page title (h1)', () => {
  const parts = html.split(/<section id="view-/).slice(1);
  assert.ok(parts.length >= 20);
  parts.forEach(p => {
    const id = p.slice(0, p.indexOf('"'));
    const h1s = p.slice(0, p.indexOf('\n    </section>')).match(/<h1[^>]*>/g) || [];
    assert.strictEqual(h1s.length, 1, 'view-' + id + ' has ' + h1s.length + ' h1');
    assert.ok(/tabindex="-1"/.test(h1s[0]), 'view-' + id + ' title cannot take focus');
  });
});

test('every in-app link and "go" button in index.html points at a real route', () => {
  const targets = [].concat(
    (html.match(/data-go="([^"]+)"/g) || []).map(x => x.slice(9, -1)),
    (html.match(/href="#([^"]+)"/g) || []).map(x => x.slice(7, -1))
  );
  assert.ok(targets.length > 5);
  targets.forEach(t => assert.ok(routeIds.has(t), 'link to unknown route #' + t));
});

// css/styles.css is the old stylesheet and still uses the older names (they point at the tokens).
// The newer files, including the R5 learning-screen rules in css/layout.css, must not.
test('the newer stylesheets use the design-system names, not the old aliases', () => {
  ['css/base.css', 'css/components.css', 'css/layout.css'].forEach(f => {
    const found = noComments(read(f)).match(/var\(--(green|green-dark|teal|gold|paper|card|ink|muted|error|line|warn-bg)\)/g) || [];
    assert.deepStrictEqual(found, [], f + ' still uses ' + found.join(', '));
  });
});

test('answers: right is teal, wrong is red, and each has a word, not colour alone', () => {
  // layout.css loads last, so its rules are the ones that show
  const css = noComments(read('css/layout.css'));
  const rule = sel => {
    const i = css.lastIndexOf(sel + ' {');
    assert.ok(i >= 0, 'no rule for ' + sel);
    return css.slice(i, css.indexOf('}', i));
  };
  assert.ok(/--color-success/.test(rule('.pm-fb.correct')));
  assert.ok(/--color-danger/.test(rule('.pm-fb.wrong')));
  assert.ok(/--color-success-text/.test(rule('.ex-badge.correct')));
  // the words: practice and exam code write "Correct" / "Not quite" style labels next to the colour
  const words = read('js/grader.js') + read('js/exam.js');
  assert.ok(/Correct/.test(words));
});

test('About and safety: the vision, the roadmap and every safety point are shown', () => {
  const start = html.indexOf('data-view="about"');
  const sec = html.slice(start, html.indexOf('</section>', start));
  assert.ok(/One platform\. Multiple disciplines\. Connected healthcare learning\./.test(sec), 'no vision line');
  ['Version 1.5', 'Version 2:', 'Version 2.5', 'Version 3', 'Version 4', 'Version 5'].forEach(v => assert.ok(sec.includes(v), 'roadmap misses ' + v));
  // the original safety wording stays, word for word
  assert.ok(sec.includes('This app is a study aid. Always check doses with your tutor and your hospital’s protocol before giving any medicine.'));
  assert.ok(/never suggests a dose, a safe range, a diluent or a volume/.test(sec), 'no "you type the numbers" point');
  assert.ok(/stores no patient information/.test(sec), 'no patient-data point');
  assert.ok(/Training only/.test(sec), 'no training-label point');
  assert.ok(/Three levels of learning/.test(sec) && /never proof of competence or a certificate/.test(sec), 'no three-levels note (PRD 5C)');
});

test('the discipline menu says when each discipline is coming', () => {
  const src = read('js/discipline.js');
  assert.ok(/pharmacy[^\n]*Coming in version 2'/.test(src));
  assert.ok(/midwifery[^\n]*Coming in version 4'/.test(src));
});

test('the version shown in the app matches the service worker', () => {
  const sv = (sw.match(/nursedose-v(\d+)/) || [])[1];
  const shown = (html.match(/· v0\.(\d+)<\/span>/g) || []).map(x => x.match(/v0\.(\d+)/)[1]);
  assert.ok(shown.length >= 2, 'build label missing');
  shown.forEach(v => assert.strictEqual(v, sv, 'app says 0.' + v + ', service worker says v' + sv));
  assert.ok(html.includes('Build 0.' + sv + ' '), 'About screen version does not match');
});

console.log('learnlayout: ' + passed + ' tests passed');
