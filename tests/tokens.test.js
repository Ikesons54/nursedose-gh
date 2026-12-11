// Run with:  node tests/tokens.test.js
// Design tokens: every text colour pair passes WCAG 2.2 AA contrast, in light and dark,
// and every var(--name) used in the CSS is defined in css/tokens.css.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const css = name => fs.readFileSync(path.join(__dirname, '..', 'css', name), 'utf8');
const tokens = css('tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');

let passed = 0;
function test(name, fn) { fn(); passed++; }

// Read the light values (first :root) and the dark values (the :root inside the dark media query).
function block(src, start) {
  const i = src.indexOf('{', start);
  let depth = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}' && --depth === 0) return src.slice(i + 1, j);
  }
  return '';
}
function vars(text) {
  const out = {};
  text.replace(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g, (m, k, v) => { out[k] = v.trim(); });
  return out;
}
const light = vars(block(tokens, tokens.indexOf(':root')));
const darkStart = tokens.indexOf('prefers-color-scheme: dark');
const dark = Object.assign({}, light, vars(block(tokens, tokens.indexOf(':root', darkStart))));

function hex(v, theme) {
  if (/^var\(/.test(v)) return hex(theme[v.slice(4, -1).trim()], theme);
  assert.ok(/^#[0-9A-Fa-f]{6}$/.test(v), 'not a hex colour: ' + v);
  return v;
}
function lum(h) {
  return [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)))
    .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
}
function ratio(a, b, theme) {
  const la = lum(hex(theme[a], theme)), lb = lum(hex(theme[b], theme));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const TEXT = [ // [foreground, background] pairs used for normal-size text: 4.5 to 1
  ['--color-text-primary', '--color-background'], ['--color-text-primary', '--color-surface'],
  ['--color-text-secondary', '--color-background'], ['--color-text-secondary', '--color-surface'],
  ['--color-heading', '--color-surface'], ['--color-heading', '--color-background'],
  ['--color-primary', '--color-surface'], ['--color-primary', '--color-background'],
  ['--color-on-primary', '--color-primary'],
  ['--color-success-text', '--color-surface'], ['--color-danger-text', '--color-surface'],
  ['--color-warning-text', '--color-warning-bg'],
  ['--color-text-primary', '--color-surface-soft'], ['--color-heading', '--color-surface-soft'],
  ['--color-text-secondary', '--color-surface-soft'],   // "Which formula?" help card (0.31)
  ['--color-on-primary', '--color-success-text']        // number on a finished lesson (0.31)
];
const NON_TEXT = [ // borders and controls: 3 to 1
  ['--color-border-input', '--color-surface'], ['--color-focus', '--color-surface'], ['--color-focus', '--color-background']
];

[['light', light], ['dark', dark]].forEach(([name, theme]) => {
  test(name + ': text pairs pass 4.5 to 1', () => {
    TEXT.forEach(([f, b]) => {
      const r = ratio(f, b, theme);
      assert.ok(r >= 4.5, name + ' ' + f + ' on ' + b + ' is ' + r.toFixed(2));
    });
  });
  test(name + ': inputs and focus outlines pass 3 to 1', () => {
    NON_TEXT.forEach(([f, b]) => {
      const r = ratio(f, b, theme);
      assert.ok(r >= 3, name + ' ' + f + ' on ' + b + ' is ' + r.toFixed(2));
    });
  });
});

test('gold buttons use navy text (passes 4.5 to 1)', () => {
  assert.ok(ratio('--color-on-gold', '--color-brand-gold', light) >= 4.5);
});

test('the approved brand colours are kept', () => {
  assert.strictEqual(light['--color-primary-navy'], '#09264C');
  assert.strictEqual(light['--color-primary-blue'], '#1769E0');
  assert.strictEqual(light['--color-brand-gold'], '#F6C445');
  assert.strictEqual(light['--color-medical-teal'], '#12A889');
  assert.strictEqual(light['--color-background'], '#F5F8FD');
});

test('every var(--name) used in the CSS is defined in tokens.css', () => {
  const defined = new Set(Object.keys(vars(tokens)));
  ['base.css', 'components.css', 'styles.css', 'layout.css', 'tokens.css'].forEach(file => {
    const used = css(file).match(/var\(--[a-z0-9-]+/g) || [];
    used.forEach(u => assert.ok(defined.has(u.slice(4)), file + ' uses ' + u.slice(4) + ', which is not defined'));
  });
});

test('colours are only set in tokens.css', () => {
  ['base.css', 'components.css', 'styles.css', 'layout.css'].forEach(file => {
    const src = css(file).replace(/\/\*[\s\S]*?\*\//g, '');
    const found = (src.match(/#[0-9A-Fa-f]{6}\b/g) || []).filter(h => h.toUpperCase() !== '#FFFFFF');
    assert.deepStrictEqual(found, [], file + ' sets its own colours: ' + found.join(', '));
  });
});

test('index.html loads the five stylesheets in order', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const order = ['css/tokens.css', 'css/base.css', 'css/components.css', 'css/styles.css', 'css/layout.css'].map(f => html.indexOf(f));
  order.forEach(i => assert.ok(i > 0));
  assert.deepStrictEqual(order.slice().sort((a, b) => a - b), order);
});

console.log('tokens: ' + passed + ' tests passed');
