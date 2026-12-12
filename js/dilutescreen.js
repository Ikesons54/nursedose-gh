/* NurseDose GH - the Dilute screen. The student types three of the four numbers (stock strength, volume of
   stock, final strength, final volume) and chooses the one to find. The logic is in js/dilute.js and never
   supplies a strength, a volume or a diluent. */
(function () {
  var NS = window.NurseDose;
  var ui = NS.ui;
  var form = document.getElementById('dl-form');
  if (!form || !NS.dilute || !ui) return;

  function $(id) { return document.getElementById(id); }
  function readNumber(v) { v = String(v == null ? '' : v).trim().replace(/\s+/g, '').replace(',', '.'); return v === '' ? 0 : Number(v); }
  function find() { return form.elements.dlfind.value; }

  var BOXES = { stockStrength: 'dl-ss', stockVolume: 'dl-sv', finalStrength: 'dl-fs', finalVolume: 'dl-fv' };
  var LABELS = { stockVolume: 'Volume of stock to use', finalVolume: 'Final volume', finalStrength: 'Final strength', stockStrength: 'Stock strength' };
  var result = $('dl-result');

  function update() {
    var f = find();
    Object.keys(BOXES).forEach(function (k) {
      var box = $(BOXES[k]), on = k === f;
      box.disabled = on;
      if (on) box.value = '';
      box.placeholder = on ? 'we find this' : box.getAttribute('data-ph') || box.placeholder;
    });
    result.textContent = '';
  }
  Object.keys(BOXES).forEach(function (k) { var b = $(BOXES[k]); b.setAttribute('data-ph', b.placeholder); });
  Array.prototype.forEach.call(form.elements.dlfind, function (r) { r.addEventListener('change', update); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = find();
    var r = NS.dilute.calculateDilution({
      find: f,
      stockStrength: readNumber($('dl-ss').value), stockUnit: $('dl-su').value, stockVolume: readNumber($('dl-sv').value),
      finalStrength: readNumber($('dl-fs').value), finalUnit: $('dl-fu').value, finalVolume: readNumber($('dl-fv').value)
    });
    if (r.ok) {
      r.label = LABELS[f];
      if (r.diluentText) r.extra = r.diluentText;
    }
    ui.renderResult(result, r);
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  $('dl-clear').addEventListener('click', function () {
    form.reset();
    update();
    $('dl-ss').focus();
  });

  update();
})();
