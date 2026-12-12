/* NurseDose GH - the Reconstitute screen. The student types every number from the label, the product
   information or the order; the logic is in js/reconstitute.js and never supplies a diluent, volume or dose. */
(function () {
  var NS = window.NurseDose;
  var ui = NS.ui;
  var form = document.getElementById('rc-form');
  if (!form || !NS.reconstitute || !ui) return;

  function $(id) { return document.getElementById(id); }
  function readNumber(v) { v = String(v == null ? '' : v).trim().replace(/\s+/g, '').replace(',', '.'); return v === '' ? 0 : Number(v); }
  // an empty box is "not given", so optional really means optional
  function optNum(id) { var v = $(id).value.trim(); return v === '' ? undefined : readNumber(v); }
  function find() { return form.elements.rcfind.value; }

  var result = $('rc-result');
  var desiredRow = $('rc-desired-row');
  var dunitTouched = false;

  function update() {
    desiredRow.hidden = find() !== 'volume';
    result.textContent = '';
  }
  Array.prototype.forEach.call(form.elements.rcfind, function (r) { r.addEventListener('change', update); });

  // the order is usually written in the same unit as the vial, so follow the vial until the student picks one
  $('rc-dunit').addEventListener('change', function () { dunitTouched = true; });
  $('rc-vunit').addEventListener('change', function () { if (!dunitTouched) $('rc-dunit').value = $('rc-vunit').value; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var wantsVolume = find() === 'volume';
    var r = NS.reconstitute.calculateReconstitution({
      vialAmount: readNumber($('rc-vial').value), vialUnit: $('rc-vunit').value,
      diluentVolume: optNum('rc-diluent'), finalVolume: optNum('rc-final'),
      desiredDose: wantsVolume ? readNumber($('rc-desired').value) : undefined,
      desiredUnit: $('rc-dunit').value
    });
    if (r.ok) {
      r.label = r.find === 'volume' ? 'Draw up' : 'Strength after mixing';
      if (r.find === 'volume') r.extra = 'Strength after mixing: ' + r.strengthText;
    }
    ui.renderResult(result, r);
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  $('rc-clear').addEventListener('click', function () {
    form.reset();
    dunitTouched = false;
    update();
    $('rc-vial').focus();
  });

  update();
})();
