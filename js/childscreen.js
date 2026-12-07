/* NurseDose GH - Child dose rules screen: Young, Fried, Clark and body surface area (BSA). */
(function () {
  var NS = window.NurseDose;
  var ui = NS.ui;
  function $(id) { return document.getElementById(id); }
  function readNumber(v) { v = String(v == null ? '' : v).trim().replace(/\s+/g, '').replace(',', '.'); return v === '' ? 0 : Number(v); }
  function num(id) { return readNumber($(id).value); }

  var form = $('ch-form');
  if (!form) return;
  var result = $('ch-result');
  var INFO = {
    young: { when: 'For children aged 1 to 12 years.', formula: 'Child dose = Age in years ÷ (Age in years + 12) × Average adult dose' },
    fried: { when: 'For babies under 1 year.', formula: 'Infant’s dose = Age in months ÷ 150 × Average adult dose' },
    clark: { when: 'By weight. Pounds or kg.', formula: 'Child dose = Weight in pounds ÷ 150 × Average adult dose' },
    bsa: { when: 'By body surface area, from weight and height.', formula: 'BSA (m²) = √(Weight in kg × Height in cm ÷ 3600). Child dose = BSA ÷ 1.73 × Average adult dose' }
  };

  function rule() { return form.elements.chrule.value; }
  function use() { return form.elements.chuse.value; }
  function update() {
    var r = rule(), u = use();
    $('ch-age-row').hidden = r !== 'young';
    $('ch-months-row').hidden = r !== 'fried';
    $('ch-weight-row').hidden = !(r === 'clark' || r === 'bsa');
    $('ch-weight-note').hidden = r !== 'clark';
    $('ch-bsa-part').hidden = r !== 'bsa';
    $('ch-ftin').hidden = $('ch-hunit').value !== 'ftin';
    $('ch-height').hidden = $('ch-hunit').value === 'ftin';
    var knownBsa = num('ch-bsa') > 0;
    $('ch-height-row').hidden = knownBsa;
    if (r === 'bsa') $('ch-weight-row').hidden = knownBsa;
    $('ch-adult-row').hidden = r === 'bsa' && u !== 'adult';
    $('ch-perm2-row').hidden = !(r === 'bsa' && u === 'perM2');
    var f = INFO[r].formula;
    if (r === 'clark' && $('ch-wunit').value === 'kg') f = 'Child dose = Weight in kg ÷ 68 × Average adult dose';
    if (r === 'bsa') {
      var lb = $('ch-wunit').value === 'lb';
      f = (lb ? 'BSA (m²) = √(Weight in pounds × Height in inches ÷ 3131). ' : 'BSA (m²) = √(Weight in kg × Height in cm ÷ 3600). ') +
        (u === 'perM2' ? 'Dose = Dose per m² × BSA' : u === 'adult' ? 'Child dose = BSA ÷ 1.73 × Average adult dose' : '');
    }
    $('ch-when').textContent = INFO[r].when;
    $('ch-formula').textContent = f;
  }
  function refresh() { update(); result.textContent = ''; }
  Array.prototype.forEach.call(form.elements.chrule, function (x) { x.addEventListener('change', refresh); });
  Array.prototype.forEach.call(form.elements.chuse, function (x) { x.addEventListener('change', refresh); });
  ['ch-wunit', 'ch-hunit'].forEach(function (id) { $(id).addEventListener('change', update); });
  $('ch-bsa').addEventListener('input', update);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var r = rule(), u = use();
    var res = NS.childdose.calculateChildDose({
      rule: r,
      age: num('ch-age'),
      ageMonths: num('ch-months'),
      weight: num('ch-weight'),
      weightUnit: $('ch-wunit').value,
      bsa: num('ch-bsa'),
      height: num('ch-height'),
      heightUnit: $('ch-hunit').value,
      feet: num('ch-feet'),
      inches: num('ch-inches'),
      use: u,
      adultDose: num('ch-adult'),
      dosePerM2: num('ch-perm2'),
      unit: r === 'bsa' && u === 'perM2' ? $('ch-unit2').value : $('ch-unit').value
    });
    ui.renderResult(result, res);
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  $('ch-clear').addEventListener('click', function () {
    var keep = rule();
    form.reset();
    form.querySelector('input[name="chrule"][value="' + keep + '"]').checked = true;
    refresh();
    var first = form.querySelector('.field:not([hidden]) input');
    if (first) first.focus();
  });

  // Other screens can pick a rule: NS.childscreen.open('bsa')
  NS.childscreen = {
    open: function (r) {
      var x = form.querySelector('input[name="chrule"][value="' + r + '"]');
      if (x) { x.checked = true; refresh(); }
    }
  };

  update();
})();
