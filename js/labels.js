/* NurseDose GH - training label drawings.
   Draws FICTIONAL medicine containers and labels as SVG, always marked "TRAINING ONLY". Every part of a label
   (name, strength, volume, diluent, expiry, batch ...) has a plain explanation, so a student learns what to read
   before they calculate. The drawings use made-up "Drug A" names. The numbers on them are for practice only:
   the app never supplies a dose, a safe range, a diluent or a volume for real care.
   Day 8 (label-reading questions) reuses build(), samples() and PARTS from here. */
(function () {
  var NS = window.NurseDose = window.NurseDose || {};

  var KINDS = {
    vial:     { name: 'Liquid vial',     colour: '#1769E0', ink: '#FFFFFF' },
    ampoule:  { name: 'Ampoule',         colour: '#12A889', ink: '#06382E' },
    powder:   { name: 'Powder vial',     colour: '#8055D9', ink: '#FFFFFF' },
    diluent:  { name: 'Diluent',         colour: '#09264C', ink: '#FFFFFF' }
  };
  var ORDER = ['vial', 'ampoule', 'powder', 'diluent'];

  /* What each part of a label means, in plain words. "check" is what the student should do with it. */
  var PARTS = {
    name:    { title: 'Medicine name', means: 'Which medicine is in the container. Real labels show the generic name first, and sometimes a brand name too.', check: 'Read the name aloud and match it to the order word for word. Look-alike names are a common cause of mix-ups.' },
    form:    { title: 'Form', means: 'What the container holds: a ready liquid, a powder that must be mixed first, or a diluent.', check: 'A powder is not ready to give. It needs the mixing steps first.' },
    strength:{ title: 'Strength', means: 'How much drug is in a stated amount of liquid, for example 50 mg in 1 ml. It tells you how strong the liquid is.', check: 'Strength is amount of drug divided by volume. Use it with the dose ordered to work out the volume to draw up.' },
    amount:  { title: 'Amount of drug in the container', means: 'The total amount of drug in the whole vial, for example 500 mg. This is not the strength, because the volume is not yet known.', check: 'After mixing, Strength after mixing = Amount of drug in the vial ÷ Final volume.' },
    volume:  { title: 'Volume', means: 'How much liquid is in the container.', check: 'A bigger volume does not mean a bigger dose. Always look at the strength too.' },
    diluentLine: { title: 'Diluent to add', means: 'For a powder: which diluent to mix it with and how much, as the maker states. The student reads this from the label or product information. The app never supplies it.', check: 'Use the named diluent only. Mixing with a different liquid can be unsafe.' },
    finalVolume: { title: 'Volume after mixing', means: 'The total volume once the powder is dissolved. The powder takes up some space, so this can be more than the diluent added.', check: 'Use this number, not the diluent volume, to find the strength after mixing.' },
    route:   { title: 'Route', means: 'How the medicine may be given, for example into a muscle (IM) or into a vein (IV).', check: 'Match the route on the label to the route ordered. Some medicines must never be given by the wrong route.' },
    storage: { title: 'Storage', means: 'How to keep the container, for example below a stated temperature or away from light.', check: 'A medicine stored the wrong way may not work. Report it instead of using it.' },
    expiry:  { title: 'Expiry date', means: 'The last month the medicine may be used. Written as month and year.', check: 'Do not use it after the end of that month. Check again for a mixed liquid, which may have a much shorter time to use.' },
    batch:   { title: 'Batch number', means: 'A code that identifies the lot the container came from, so the maker can trace a problem.', check: 'Record it if your ward asks you to. Report any container with a damaged or unreadable batch number.' }
  };

  /* Sample fictional labels. Names are always "Drug A" to "Drug R" and "Diluent B" etc., never a real medicine.
     Numbers are made up and chosen so the students practise reading, not so they learn any real dose. */
  var SAMPLES = {
    vial: [
      { drug: 'Drug A', form: 'injection (liquid)', strength: '50 mg in 1 ml', volume: '10 ml vial', route: 'For injection into a muscle (IM)', storage: 'Store below 25 °C', expiry: 'EXP 06/2028', batch: 'BATCH A1204' },
      { drug: 'Drug C', form: 'injection (liquid)', strength: '10 mg in 2 ml', volume: '20 ml vial', route: 'For injection into a vein (IV)', storage: 'Keep in the dark', expiry: 'EXP 11/2027', batch: 'BATCH C7731' },
      { drug: 'Drug F', form: 'injection (liquid)', strength: '250 mcg in 1 ml', volume: '5 ml vial', route: 'For injection into a vein (IV)', storage: 'Store below 25 °C', expiry: 'EXP 03/2029', batch: 'BATCH F0482' }
    ],
    ampoule: [
      { drug: 'Drug B', form: 'injection (liquid)', strength: '100 mg in 2 ml', volume: '2 ml ampoule', route: 'For injection into a muscle (IM)', storage: 'Store below 25 °C', expiry: 'EXP 09/2028', batch: 'BATCH B3318' },
      { drug: 'Drug D', form: 'injection (liquid)', strength: '4 mg in 1 ml', volume: '1 ml ampoule', route: 'For injection into a vein (IV)', storage: 'Keep in the dark', expiry: 'EXP 01/2028', batch: 'BATCH D5527' },
      { drug: 'Drug G', form: 'injection (liquid)', strength: '40 mg in 2 ml', volume: '2 ml ampoule', route: 'For injection into a muscle (IM)', storage: 'Store below 25 °C', expiry: 'EXP 07/2029', batch: 'BATCH G9016' }
    ],
    powder: [
      { drug: 'Drug E', form: 'powder for injection', amount: '500 mg powder in the vial', diluentLine: 'Add 4.2 ml of Diluent B', finalVolume: 'Volume after mixing: 5 ml', route: 'For injection into a vein (IV)', storage: 'Store below 25 °C', expiry: 'EXP 08/2028', batch: 'BATCH E2260' },
      { drug: 'Drug H', form: 'powder for injection', amount: '1 g powder in the vial', diluentLine: 'Add 9.4 ml of Diluent B', finalVolume: 'Volume after mixing: 10 ml', route: 'For injection into a vein (IV)', storage: 'Store below 25 °C', expiry: 'EXP 12/2027', batch: 'BATCH H4409' },
      { drug: 'Drug J', form: 'powder for injection', amount: '250 mg powder in the vial', diluentLine: 'Add 1.8 ml of Diluent B', finalVolume: 'Volume after mixing: 2 ml', route: 'For injection into a muscle (IM)', storage: 'Keep in the dark', expiry: 'EXP 05/2029', batch: 'BATCH J1873' }
    ],
    diluent: [
      { drug: 'Diluent B', form: 'liquid for mixing powders', volume: '10 ml ampoule', storage: 'Store below 25 °C', expiry: 'EXP 10/2029', batch: 'BATCH B0071' },
      { drug: 'Diluent B', form: 'liquid for mixing powders', volume: '20 ml vial', storage: 'Store below 25 °C', expiry: 'EXP 04/2028', batch: 'BATCH B0112' },
      { drug: 'Diluent K', form: 'liquid for mixing powders', volume: '5 ml ampoule', storage: 'Store below 25 °C', expiry: 'EXP 02/2029', batch: 'BATCH K0345' }
    ]
  };

  /* Which parts each kind of label shows, top to bottom. */
  var LAYOUT = {
    vial:    ['name', 'form', 'strength', 'volume', 'route', 'storage', 'expiry', 'batch'],
    ampoule: ['name', 'form', 'strength', 'volume', 'route', 'storage', 'expiry', 'batch'],
    powder:  ['name', 'form', 'amount', 'diluentLine', 'finalVolume', 'route', 'storage', 'expiry', 'batch'],
    diluent: ['name', 'form', 'volume', 'storage', 'expiry', 'batch']
  };
  /* Text size on the drawing (the drawing is 280 wide and scales with the phone). */
  var SIZE = { name: 24, strength: 21, amount: 17, diluentLine: 16, finalVolume: 16, volume: 17, form: 15, route: 15, storage: 15, expiry: 16, batch: 15 };
  var BOLD = { name: 1, strength: 1, amount: 1, diluentLine: 1, finalVolume: 1 };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function samples(kind) { return (SAMPLES[kind] || []).slice(); }

  /* The container picture (decorative): a vial, an ampoule or a powder vial. */
  function container(kind) {
    var c = KINDS[kind].colour, g = '';
    if (kind === 'ampoule') {
      g += '<path d="M150 8 h20 v6 l-3 10 v6 c14 6 22 18 22 34 v8 a8 8 0 0 1 -8 8 h-46 a8 8 0 0 1 -8 -8 v-8 c0 -16 8 -28 22 -34 v-6 l-3 -10 z" fill="#EAF2FF" stroke="#09264C" stroke-width="2"/>';
      g += '<path d="M129 54 h62 v16 a8 8 0 0 1 -8 8 h-46 a8 8 0 0 1 -8 -8 z" fill="' + c + '" opacity=".35"/>';
      g += '<circle cx="160" cy="11" r="3" fill="' + c + '"/>';
      return g;
    }
    // vial family: cap, neck and body
    g += '<rect x="138" y="6" width="44" height="12" rx="3" fill="' + c + '" stroke="#09264C" stroke-width="2"/>';
    g += '<rect x="144" y="18" width="32" height="8" fill="#EAF2FF" stroke="#09264C" stroke-width="2"/>';
    g += '<rect x="130" y="26" width="60" height="56" rx="8" fill="#EAF2FF" stroke="#09264C" stroke-width="2"/>';
    if (kind === 'powder') {
      g += '<rect x="132" y="68" width="56" height="12" rx="5" fill="#F3E9C6"/>';
      [[140, 72], [150, 75], [160, 71], [171, 74], [180, 72], [146, 77], [166, 78]].forEach(function (p) { g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#B79A3A"/>'; });
    } else {
      g += '<rect x="132" y="42" width="56" height="38" rx="6" fill="' + c + '" opacity="' + (kind === 'diluent' ? '.18' : '.35') + '"/>';
    }
    return g;
  }

  /* Build one label. Returns { svg, parts:[{id,title,text,means,check}], text, kind, spec }.
     spec is one of SAMPLES. */
  function build(kind, spec) {
    if (!KINDS[kind]) throw new Error('Unknown label kind: ' + kind);
    spec = spec || SAMPLES[kind][0];
    var ids = LAYOUT[kind], k = KINDS[kind];
    var W = 280, top = 92, bandH = 28, pad = 10, y = top + bandH + 6;
    var rows = [], i, id, h, size, text;
    for (i = 0; i < ids.length; i++) {
      id = ids[i]; size = SIZE[id] || 13; text = id === 'name' ? spec.drug : spec[id];
      if (text == null) continue;
      h = Math.round(size * 1.35) + 12;
      rows.push({ id: id, size: size, text: String(text), y: y, h: h });
      y += h;
    }
    var footerY = y + 8, H = footerY + 26;
    var out = '<svg class="lb-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="Fictional training label for ' + esc(spec.drug) + '. Training only.">';
    out += '<g aria-hidden="true" transform="translate(-20 0)">' + container(kind) + '</g>';
    // the label card
    out += '<rect x="2" y="' + top + '" width="' + (W - 4) + '" height="' + (H - top - 2) + '" rx="12" fill="#FFFFFF" stroke="#09264C" stroke-width="2"/>';
    // training band: always on top of the label
    out += '<path d="M2 ' + (top + bandH) + ' V' + (top + 12) + ' a12 12 0 0 1 12 -12 H' + (W - 14) + ' a12 12 0 0 1 12 12 V' + (top + bandH) + ' z" fill="#F6C445"/>';
    out += '<text x="' + (W / 2) + '" y="' + (top + 20) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#09264C" letter-spacing="1.5">TRAINING ONLY</text>';
    out += '<rect x="2" y="' + (top + bandH) + '" width="' + (W - 4) + '" height="4" fill="' + k.colour + '"/>';
    rows.forEach(function (r) {
      var p = PARTS[r.id];
      out += '<g class="lb-part" data-part="' + r.id + '" tabindex="0" role="button" aria-label="' + esc(p.title + ': ' + r.text + '. Tap to learn what it means.') + '">';
      out += '<rect class="lb-hit" x="' + pad + '" y="' + r.y + '" width="' + (W - 2 * pad) + '" height="' + r.h + '" rx="6"/>';
      out += '<text x="' + (pad + 8) + '" y="' + (r.y + r.h - 8) + '" font-size="' + r.size + '"' + (BOLD[r.id] ? ' font-weight="700"' : '') + ' fill="#15243B">' + esc(r.text) + '</text>';
      out += '</g>';
    });
    out += '<text x="' + (W / 2) + '" y="' + (footerY + 14) + '" text-anchor="middle" font-size="12" fill="#5D6B82">Made-up label for practice only.</text>';
    out += '</svg>';

    var parts = rows.map(function (r) { var p = PARTS[r.id]; return { id: r.id, title: p.title, text: r.text, means: p.means, check: p.check }; });
    var plain = k.name + ' label, training only, not a real medicine. ' + parts.map(function (p) { return (p.id === 'diluentLine' || p.id === 'finalVolume') ? p.text + '.' : p.title + ': ' + p.text + '.'; }).join(' ');
    return { kind: kind, spec: spec, svg: out, parts: parts, text: plain };
  }

  NS.labels = { KINDS: KINDS, ORDER: ORDER, PARTS: PARTS, LAYOUT: LAYOUT, SAMPLES: SAMPLES, samples: samples, build: build, esc: esc };
})();
