/* NurseDose GH - syringe picture. Draws how far a syringe is filled for a volume the calculator has already
   worked out (or, for insulin, a number of units). It only DRAWS the student's answer: it never chooses a dose,
   a volume or a syringe for real care. Sizes follow common graduations: 1, 3, 5, 10 and 20 ml, and U-100 insulin
   syringes of 30, 50 and 100 units. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.NurseDose = root.NurseDose || {}; root.NurseDose.syringe = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  // cap = capacity, tick = distance between the small marks drawn, label = distance between numbers,
  // read = step between marks on a real syringe of this size (a 1 ml syringe is marked every 0.01 ml; the picture draws fewer so it stays readable)
  var SIZES = [
    { cap: 1,  tick: 0.05, label: 0.2, read: 0.01 },
    { cap: 3,  tick: 0.1,  label: 0.5 },
    { cap: 5,  tick: 0.2,  label: 1 },
    { cap: 10, tick: 0.2,  label: 1 },
    { cap: 20, tick: 1,    label: 5 }
  ];
  var INSULIN = [
    { cap: 30,  tick: 1, label: 5 },
    { cap: 50,  tick: 1, label: 10 },
    { cap: 100, tick: 2, label: 10 }
  ];

  var X0 = 44, X1 = 244, W = 300, H = 110, TOP = 40, BOT = 74;   // barrel runs from X0 (needle end) to X1 (flange end)

  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  function fmt(n) { return String(Number(n.toFixed(2))); }
  function pick(list, v) { for (var i = 0; i < list.length; i++) if (v <= list[i].cap + 1e-9) return list[i]; return null; }

  /* Draw one syringe. spec = { cap, tick, label }, value in ml (or units), unitName 'ml' or 'units'. */
  function draw(spec, value, unitName, insulin) {
    var x = X0 + (X1 - X0) * (value / spec.cap);
    var s = '<svg class="syr-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Syringe of ' + fmt(spec.cap) + ' ' + unitName + ' filled to ' + fmt(value) + ' ' + unitName + '. Training picture.">';
    s += '<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="10" fill="#FFFFFF" stroke="#E1E8F2" stroke-width="2"/>';
    // needle and hub
    s += '<rect x="2" y="55" width="26" height="2" fill="#5D6B82"/>';
    s += '<path d="M28 50 h10 l6 4 v8 l-6 4 h-10 z" fill="' + (insulin ? '#F6A623' : '#EAF2FF') + '" stroke="#09264C" stroke-width="2"/>';
    // plunger rod and thumb pad (behind the barrel)
    s += '<rect x="' + x.toFixed(1) + '" y="' + (TOP + 12) + '" width="' + (W - 14 - x).toFixed(1) + '" height="10" fill="#9AA7BA" stroke="#09264C" stroke-width="1.5"/>';
    s += '<rect x="' + (W - 16) + '" y="' + (TOP + 2) + '" width="8" height="30" rx="3" fill="#5D6B82" stroke="#09264C" stroke-width="1.5"/>';
    // barrel with liquid
    s += '<rect x="' + X0 + '" y="' + TOP + '" width="' + (X1 - X0) + '" height="' + (BOT - TOP) + '" fill="#FFFFFF" stroke="#09264C" stroke-width="2"/>';
    if (x > X0) s += '<rect x="' + X0 + '" y="' + (TOP + 1) + '" width="' + (x - X0).toFixed(1) + '" height="' + (BOT - TOP - 2) + '" fill="#1769E0" opacity=".35"/>';
    // plunger stopper
    s += '<rect x="' + (x - 6).toFixed(1) + '" y="' + (TOP + 1) + '" width="8" height="' + (BOT - TOP - 2) + '" fill="#15243B"/>';
    // flange
    s += '<rect x="' + (X1 - 2) + '" y="' + (TOP - 5) + '" width="6" height="' + (BOT - TOP + 10) + '" rx="2" fill="#EAF2FF" stroke="#09264C" stroke-width="2"/>';
    // marks and numbers (along the bottom edge)
    var n = Math.round(spec.cap / spec.tick), i, v, px, major;
    for (i = 0; i <= n; i++) {
      v = i * spec.tick; px = X0 + (X1 - X0) * (v / spec.cap);
      major = near(Math.round(v / spec.label) * spec.label, v);
      s += '<line x1="' + px.toFixed(1) + '" y1="' + BOT + '" x2="' + px.toFixed(1) + '" y2="' + (BOT - (major ? 12 : 6)) + '" stroke="#09264C" stroke-width="' + (major ? 1.5 : 1) + '"/>';
      if (major) s += '<text x="' + px.toFixed(1) + '" y="' + (BOT + 16) + '" text-anchor="middle" font-size="13" fill="#15243B">' + fmt(v) + '</text>';
    }
    // the fill line, with its number above
    s += '<line x1="' + (x - 2).toFixed(1) + '" y1="' + (TOP - 8) + '" x2="' + (x - 2).toFixed(1) + '" y2="' + (BOT + 3) + '" stroke="#D58B19" stroke-width="2.5"/>';
    var lx = Math.min(Math.max(x - 2, 30), X1);
    s += '<text x="' + lx.toFixed(1) + '" y="' + (TOP - 14) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#15243B">' + fmt(value) + ' ' + unitName + '</text>';
    s += '<text x="' + (W / 2) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="11" fill="#5D6B82">' + (unitName === 'ml' ? 'ml' : 'units') + ' scale (training picture)</text>';
    return s + '</svg>';
  }

  /* A syringe for an answer in ml. Returns { ok, svg, text, size } or { ok:false, reason }. */
  function forMl(ml) {
    if (!(ml > 0) || !isFinite(ml)) return { ok: false, reason: 'No picture: the volume is not above 0.' };
    var spec = pick(SIZES, ml);
    if (!spec) return { ok: false, reason: 'No picture: more than 20 ml does not fit in one common syringe. Check the order and the label.' };
    var step = spec.read || spec.tick;
    var text = 'A ' + fmt(spec.cap) + ' ml syringe filled to ' + fmt(ml) + ' ml.';
    var onMark = near(Math.round(ml / step) * step, ml) || Math.abs(Math.round(ml / step) * step - ml) < 1e-6;
    if (!onMark) text += ' The marks go up in steps of ' + fmt(step) + ' ml, so ' + fmt(ml) + ' ml falls between the marks at ' + fmt(Math.floor(ml / step + 1e-9) * step) + ' and ' + fmt(Math.floor(ml / step + 1e-9) * step + step) + ' ml. Ask your tutor how to measure it.';
    return { ok: true, size: spec.cap, onMark: onMark, svg: draw(spec, ml, 'ml', false), text: text };
  }

  /* An insulin syringe for a number of units (U-100). */
  function forUnits(units) {
    if (!(units > 0) || !isFinite(units)) return { ok: false, reason: 'No picture: the number of units is not above 0.' };
    var spec = pick(INSULIN, units);
    if (!spec) return { ok: false, reason: 'No picture: more than 100 units does not fit in one insulin syringe. Check the order.' };
    var text = 'A ' + fmt(spec.cap) + ' unit insulin syringe filled to ' + fmt(units) + ' units.';
    var lo = Math.floor(units / spec.tick + 1e-9) * spec.tick;
    var onMark = Math.abs(lo - units) < 1e-6;
    if (!onMark) text += ' The marks go up in steps of ' + fmt(spec.tick) + ' unit' + (spec.tick === 1 ? '' : 's') + ', so ' + fmt(units) + ' units falls between the marks at ' + fmt(lo) + ' and ' + fmt(lo + spec.tick) + '. Ask your tutor how to measure it.';
    return { ok: true, size: spec.cap, onMark: onMark, svg: draw(spec, units, 'units', true), text: text };
  }

  return { forMl: forMl, forUnits: forUnits, SIZES: SIZES, INSULIN: INSULIN };
}));
