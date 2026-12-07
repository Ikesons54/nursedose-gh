/* NurseDose GH - screens for the weight-based dose and the converters. */
(function () {
  var NS = window.NurseDose;
  var ui = NS.ui;

  function $(id) { return document.getElementById(id); }
  function radio(form, name) { return form.elements[name].value; }
  function readNumber(v) { v = String(v == null ? '' : v).trim().replace(/\s+/g, '').replace(',', '.'); return v === '' ? 0 : Number(v); }
  function num(id) { return readNumber($(id).value); }
  // empty box -> undefined (so "optional" really means optional)
  function optNum(id) { var v = $(id).value.trim(); return v === '' ? undefined : readNumber(v); }
  function show(node, visible) { node.hidden = !visible; }
  function wire(form, name, fn) {
    Array.prototype.forEach.call(form.elements[name], function (r) { r.addEventListener('change', fn); });
  }

  /* ------------------------ weight-based dose ------------------------ */
  (function () {
    var form = $('wt-form');
    if (!form) return;
    var result = $('wt-result');
    var perEl = $('wt-per');
    var nRow = $('wt-n-row');
    var optBox = $('wt-opt');
    var volRow = $('wt-vol-row');

    function update() {
      var day = radio(form, 'wtbasis') === 'day';
      show(nRow, day);
      perEl.textContent = day ? 'per kg per day' : 'per kg for each dose';
      show(volRow, radio(form, 'wtform') !== 'tablet');
      result.textContent = '';
    }
    wire(form, 'wtbasis', update);
    wire(form, 'wtform', update);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var stock = null;
      if (optBox.open) {
        stock = {
          form: radio(form, 'wtform'),
          amount: num('wt-stock'), unit: $('wt-sunit').value,
          volume: radio(form, 'wtform') === 'tablet' ? 1 : num('wt-vol')
        };
      }
      var r = NS.weight.calculateWeightDose({
        weight: num('wt-weight'), weightUnit: $('wt-wunit').value,
        dosePerKg: num('wt-dose'), doseUnit: $('wt-dunit').value,
        basis: radio(form, 'wtbasis'), dosesPerDay: num('wt-n'),
        maxDose: optNum('wt-max'), stock: stock
      });
      ui.renderResult(result, r);
      result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    $('wt-clear').addEventListener('click', function () {
      form.reset();
      optBox.open = false;
      update();
      $('wt-weight').focus();
    });
    update();
  })();

  /* ------------------------ converters ------------------------ */
  (function () {
    var tabsForm = $('cv-tabs');
    if (!tabsForm) return;
    var panels = { mgml: $('cv-mgml'), units: $('cv-units'), time: $('cv-time'), half: $('cv-half') };

    function showTab(name) {
      Object.keys(panels).forEach(function (k) { show(panels[k], k === name); });
      var r = tabsForm.querySelector('input[value="' + name + '"]');
      if (r) r.checked = true;
    }
    wire(tabsForm, 'cvtab', function () { showTab(radio(tabsForm, 'cvtab')); });

    // ---- half-life
    var hf = $('cv-half-form');
    if (hf) {
      var hres = $('hl-result');
      hf.addEventListener('submit', function (e) {
        e.preventDefault();
        var r = NS.halflife.calculateHalfLife({
          amount: num('hl-amount'), unit: $('hl-unit').value,
          halfLife: num('hl-half'), halfLifeUnit: $('hl-hunit').value,
          time: num('hl-time'), timeUnit: $('hl-tunit').value
        });
        ui.renderResult(hres, r);
        hres.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      $('hl-clear').addEventListener('click', function () { hf.reset(); hres.textContent = ''; $('hl-amount').focus(); });
    }

    // ---- mg <-> ml
    var mm = $('cv-mgml-form');
    var mmResult = $('cv-mgml-result');
    function mmUpdate() {
      var toMl = radio(mm, 'cvdir') === 'toMl';
      var label = radio(mm, 'cvst') === 'label';
      show($('cv-amount-row'), toMl);
      show($('cv-volume-row'), !toMl);
      show($('cv-label-row'), label);
      show($('cv-percent-row'), !label);
      mmResult.textContent = '';
    }
    wire(mm, 'cvdir', mmUpdate);
    wire(mm, 'cvst', mmUpdate);
    mm.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = NS.convert.convertMgMl({
        direction: radio(mm, 'cvdir'),
        amount: num('cv-amount'), amountUnit: $('cv-amount-unit').value,
        volume: num('cv-volume'),
        strengthType: radio(mm, 'cvst'),
        strengthAmount: num('cv-s-amount'), strengthUnit: $('cv-s-unit').value, strengthVolume: num('cv-s-vol'),
        percent: num('cv-percent')
      });
      ui.renderResult(mmResult, r);
      mmResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    $('cv-mgml-clear').addEventListener('click', function () { mm.reset(); mmUpdate(); $('cv-amount').focus(); });
    mmUpdate();

    // ---- units
    var un = $('cv-units-form');
    var unResult = $('cv-units-result');
    un.addEventListener('submit', function (e) {
      e.preventDefault();
      ui.renderResult(unResult, NS.convert.convertUnit(num('cv-u-value'), $('cv-u-from').value, $('cv-u-to').value));
      unResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    $('cv-units-clear').addEventListener('click', function () { un.reset(); unResult.textContent = ''; $('cv-u-value').focus(); });

    // ---- hours and minutes
    var tm = $('cv-time-form');
    var tmResult = $('cv-time-result');
    function tmUpdate() {
      var toHM = radio(tm, 'cvtm') === 'toHM';
      show($('cv-dec-row'), toHM);
      show($('cv-hm-row'), !toHM);
      tmResult.textContent = '';
    }
    wire(tm, 'cvtm', tmUpdate);
    tm.addEventListener('submit', function (e) {
      e.preventDefault();
      var toHM = radio(tm, 'cvtm') === 'toHM';
      var r = NS.convert.convertTime(toHM
        ? { mode: 'toHM', decimalHours: num('cv-dec') }
        : { mode: 'toDecimal', hours: num('cv-h'), minutes: num('cv-m') });
      ui.renderResult(tmResult, r);
      tmResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    $('cv-time-clear').addEventListener('click', function () { tm.reset(); tmUpdate(); $('cv-dec').focus(); });
    tmUpdate();

    NS.toolscreens = {
      openConvert: function (tab) {
        showTab(tab || 'mgml');
        if (NS.nav) NS.nav.go('convert');
      }
    };
    showTab('mgml');
  })();

  // The IV screen can send people to the hours and minutes converter.
  var link = $('iv-convert-link');
  if (link) link.addEventListener('click', function () { NS.toolscreens.openConvert('time'); });
})();
