/* NurseDose GH - IV screen: IV fluids (seven jobs) and Drug drips. */
(function () {
  var NS = window.NurseDose;
  var iv = NS.iv;
  var ui = NS.ui;
  function $(id) { return document.getElementById(id); }
  function readNumber(v) { v = String(v == null ? '' : v).trim().replace(/\s+/g, '').replace(',', '.'); return v === '' ? 0 : Number(v); }
  function num(id) { return readNumber($(id).value); }

  var HINTS = {
    rate: 'Find how many ml must run every hour.',
    drops: 'Find how many drops to count every minute.',
    dropsFromRate: 'Change a flow rate in ml per hour to drops per minute (Flow rate × Drop factor ÷ 60).',
    time: 'Find how long a bag will take to run in.',
    timeFromDrops: 'Find how long a bag takes when you know the drops per minute.',
    volumeFromRate: 'Find how much fluid goes in over a time, from the ml per hour.',
    volumeFromDrops: 'Find how much fluid goes in over a time, from the drops per minute.'
  };
  // Which boxes each job needs
  var NEEDS = {
    rate: ['volume', 'time'],
    drops: ['volume', 'time', 'drop'],
    dropsFromRate: ['rate', 'drop'],
    time: ['volume', 'rate', 'start'],
    timeFromDrops: ['volume', 'dpm', 'drop'],
    volumeFromRate: ['rate', 'time'],
    volumeFromDrops: ['dpm', 'drop', 'time']
  };

  /* ---------- switch between IV fluids and Drug drips ---------- */
  var sw = $('iv-switch');
  function part() { return sw.querySelector('input:checked').value; }
  function mode() { return $('iv-mode').value; }
  function showPart() {
    var p = part();
    $('iv-fluids').hidden = p !== 'fluids';
    $('iv-drip').hidden = p !== 'drip';
    $('iv-hint').textContent = p === 'drip' ? 'For a medicine mixed in fluid and run on a pump, such as heparin, dopamine or dobutamine.' : HINTS[mode()];
  }
  Array.prototype.forEach.call(sw.querySelectorAll('input'), function (r) { r.addEventListener('change', showPart); });

  /* ---------- IV fluids ---------- */
  var form = $('iv-form');
  var resultEl = $('iv-result');
  function update() {
    var need = NEEDS[mode()] || NEEDS.rate;
    function on(x) { return need.indexOf(x) !== -1; }
    $('iv-volume-row').hidden = !on('volume');
    $('iv-time-row').hidden = !on('time');
    $('iv-rate-row').hidden = !on('rate');
    $('iv-dpm-row').hidden = !on('dpm');
    $('iv-start-row').hidden = !on('start');
    $('iv-drop-row').hidden = !on('drop');
    $('iv-drop-custom-row').hidden = !on('drop') || $('iv-drop').value !== 'other';
    $('iv-time-label').textContent = mode().indexOf('volume') === 0 ? 'How long it runs' : 'Time to run over';
    if (part() === 'fluids') $('iv-hint').textContent = HINTS[mode()];
    resultEl.textContent = '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var r = iv.calculateIV({
      mode: mode(),
      volume: num('iv-volume'),
      hours: num('iv-hours'),
      minutes: num('iv-minutes'),
      rate: num('iv-rate'),
      dropsPerMin: num('iv-dpm'),
      dropFactor: $('iv-drop').value === 'other' ? num('iv-drop-custom') : num('iv-drop'),
      start: $('iv-start').value
    });
    ui.renderResult(resultEl, r);
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('iv-mode').addEventListener('change', update);
  $('iv-drop').addEventListener('change', update);
  $('iv-clear').addEventListener('click', function () {
    var keep = mode();
    form.reset();
    $('iv-mode').value = keep;
    update();
    var first = form.querySelector('.field:not([hidden]) input');
    if (first) first.focus();
  });

  /* ---------- Drug drips ---------- */
  var dform = $('dr-form');
  var dres = $('dr-result');
  function find() { return dform.elements.drfind.value; }
  function dupdate() {
    var f = find();
    $('dr-rate-part').hidden = f !== 'rate';
    $('dr-pump-row').hidden = f !== 'dose';
    $('dr-weight-row').hidden = !(f === 'dose' || $('dr-perkg').checked);
    $('dr-weight-label').textContent = f === 'dose' ? 'Patient’s weight (optional, to see the dose per kg)' : 'Patient’s weight';
    dres.textContent = '';
  }
  Array.prototype.forEach.call(dform.elements.drfind, function (r) { r.addEventListener('change', dupdate); });
  $('dr-perkg').addEventListener('change', dupdate);
  dform.addEventListener('submit', function (e) {
    e.preventDefault();
    var r = NS.drip.calculateDrip({
      find: find(),
      drugAmount: num('dr-amount'), drugUnit: $('dr-unit').value, fluidVolume: num('dr-vol'),
      doseRate: num('dr-dose'), doseUnit: $('dr-dunit').value, per: dform.elements.drper.value, perKg: $('dr-perkg').checked,
      rate: num('dr-rate'), outUnit: $('dr-out').value,
      weight: num('dr-weight'), weightUnit: $('dr-wunit').value
    });
    ui.renderResult(dres, r);
    dres.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('dr-clear').addEventListener('click', function () {
    var keep = find();
    dform.reset();
    dform.querySelector('input[name="drfind"][value="' + keep + '"]').checked = true;
    dupdate();
    $('dr-amount').focus();
  });

  // Other screens can open a part: NS.ivscreen.open('drip')
  NS.ivscreen = {
    open: function (which) {
      var r = sw.querySelector('input[value="' + (which === 'drip' ? 'drip' : 'fluids') + '"]');
      if (r) { r.checked = true; showPart(); }
    }
  };

  update();
  dupdate();
  showPart();
})();
