/* NurseDose GH - weight screen switch (Dose from weight | Safe dose check) and the safe dose form. */
(function () {
  var NS = window.NurseDose;
  var ui = NS.ui;
  function $(id) { return document.getElementById(id); }
  function readNumber(v) { v = String(v == null ? '' : v).trim().replace(/\s+/g, '').replace(',', '.'); return v === '' ? 0 : Number(v); }
  function num(id) { return readNumber($(id).value); }

  var sw = $('wt-switch');
  if (!sw) return;
  function part() { return sw.querySelector('input:checked').value; }
  function showPart() {
    var p = part();
    $('wt-dose-part').hidden = p !== 'dose';
    $('wt-safe-part').hidden = p !== 'safe';
    $('wt-hint').textContent = p === 'safe'
      ? 'Check whether an ordered dose is inside the safe range for the patient’s weight.'
      : 'Use this when the order is written per kg of body weight.';
  }
  Array.prototype.forEach.call(sw.querySelectorAll('input'), function (r) { r.addEventListener('change', showPart); });

  var form = $('sf-form');
  var res = $('sf-result');
  function syncUnits() {
    var u = $('sf-unit').value;
    $('sf-unit-show').textContent = u;
    $('sf-max-unit').textContent = u;
  }
  $('sf-unit').addEventListener('change', syncUnits);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var high = $('sf-high').value.trim() === '' ? undefined : num('sf-high');
    var r = NS.safedose.checkSafeDose({
      weight: num('sf-weight'), weightUnit: $('sf-wunit').value,
      low: num('sf-low'), high: high, unit: $('sf-unit').value, per: $('sf-per').value,
      everyHours: num('sf-every'),
      ordered: num('sf-ordered'), orderedUnit: $('sf-ounit').value, orderedPer: 'dose',
      maxPerDay: $('sf-max').value.trim() === '' ? undefined : num('sf-max')
    });
    ui.renderResult(res, r);
    if (r.ok) {
      var card = res.querySelector('.answer-card');
      if (card) card.classList.add(r.status === 'within' ? 'safe-ok' : 'safe-no');
    }
    res.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('sf-clear').addEventListener('click', function () {
    form.reset();
    syncUnits();
    res.textContent = '';
    $('sf-weight').focus();
  });

  NS.weightscreen = { open: function (which) { var r = sw.querySelector('input[value="' + (which === 'safe' ? 'safe' : 'dose') + '"]'); if (r) { r.checked = true; showPart(); } } };
  syncUnits();
  showPart();
})();
