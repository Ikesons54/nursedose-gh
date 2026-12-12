/* NurseDose GH - calculator screen and shared display helpers */
(function () {
  var calc = window.NurseDose.calculator;

  var form = document.getElementById('calc-form');
  var resultEl = document.getElementById('result');
  var volumeRow = document.getElementById('volumeRow');
  var clearBtn = document.getElementById('clear');

  function currentForm() {
    return form.elements['form'].value; // 'liquid' or 'tablet'
  }

  function updateFormType() {
    volumeRow.hidden = currentForm() === 'tablet';
    resultEl.textContent = '';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Draw a calculator result (answer, warnings, steps) or its errors into any container.
  function renderResult(container, r) {
    container.textContent = '';

    if (!r.ok) {
      var box = el('div', 'msg error');
      box.setAttribute('role', 'alert');
      box.appendChild(el('strong', null, 'Check your numbers'));
      var eul = el('ul');
      r.errors.forEach(function (e) { eul.appendChild(el('li', null, e)); });
      box.appendChild(eul);
      container.appendChild(box);
      return;
    }

    var card = el('div', 'answer-card');
    card.appendChild(el('span', 'give', r.label || 'Give'));
    card.appendChild(el('span', 'big', r.answerText));
    if (r.extra) card.appendChild(el('span', 'give-extra', r.extra));
    container.appendChild(card);
    container.appendChild(el('p', 'learn-note', 'Learning aid only. Check with your tutor.'));
    var pic = syringeFor(r);
    if (pic) {
      var fig = el('figure', 'syr-fig');
      fig.style.margin = '1rem 0';
      if (pic.ok) {
        var holder = el('div', 'syr-holder');
        holder.style.maxWidth = '26rem';
        holder.innerHTML = pic.svg;
        var svg = holder.firstChild;
        if (svg && svg.style) { svg.style.display = 'block'; svg.style.width = '100%'; svg.style.height = 'auto'; }
        fig.appendChild(holder);
        fig.appendChild(el('figcaption', 'muted', pic.text + ' This only draws the answer above. Use the syringe your ward uses.'));
      } else {
        fig.appendChild(el('figcaption', 'muted', pic.reason));
      }
      container.appendChild(fig);
    }

    if (r.warnings.length) {
      var warn = el('div', 'msg warn');
      var wul = el('ul');
      r.warnings.forEach(function (w) { wul.appendChild(el('li', null, w)); });
      warn.appendChild(wul);
      container.appendChild(warn);
    }

    var list = el('ol', 'working');
    r.steps.forEach(function (s) {
      var li = el('li');
      li.appendChild(el('span', 'step-title', s.title));
      li.appendChild(el('span', 'step-text', s.text));
      if (s.why) li.appendChild(el('span', 'step-why', s.why));
      list.appendChild(li);
    });
    container.appendChild(el('h3', 'working-head', 'How we got it'));
    container.appendChild(list);

    // Share button, on the Calculate screens only (not inside practice or exam reviews).
    var view = container.closest ? container.closest('[data-view]') : null;
    var share = window.NurseDose.share;
    if (share && view && CALC_VIEWS.indexOf(view.getAttribute('data-view')) !== -1) {
      var sec = container.closest('section');
      var head = sec && (sec.querySelector('h2') || sec.querySelector('h1'));
      var title = head ? head.textContent.trim() : '';
      var shareBar = share.bar(function () { return share.resultText(r, title); });
      if (shareBar) container.appendChild(shareBar);
    }
  }
  // Which answers get a syringe picture: liquid doses (ml), the volume to draw up after mixing a powder, the volume of stock in a dilution,
  // and insulin in units when a mixed liquid is exactly 100 units in each ml (so the answer reads in units on an insulin syringe).
  function syringeFor(r) {
    var S = window.NurseDose.syringe;
    if (!S) return null;
    if (r.find === 'volume' && r.workUnit === 'units' && Math.abs(r.strength - 100) < 1e-9) return S.forUnits(Number((r.answer * 100).toFixed(2)));
    var ml = null;
    if (r.syringeMl != null) ml = r.syringeMl;
    else if (r.unit === 'ml' && !r.label) ml = r.answer;
    else if (r.find === 'volume' || r.find === 'stockVolume') ml = r.answer;
    return ml == null ? null : S.forMl(ml);
  }
  var CALC_VIEWS = ['calculator', 'weight', 'child', 'iv', 'reconstitute', 'dilute', 'convert'];

  // Accepts 2.5, 2,5 and spaces. Empty counts as 0 (as before); the calculator then explains what to type.
  function readNumber(v) {
    v = String(v == null ? '' : v).trim().replace(/\s+/g, '').replace(',', '.');
    return v === '' ? 0 : Number(v);
  }
  function num(id) {
    return readNumber(document.getElementById(id).value);
  }

  // Put a practice question's numbers into the calculator.
  function fillCalculator(q) {
    form.elements['form'].value = q.form;
    updateFormType();
    document.getElementById('ordered').value = q.ordered;
    document.getElementById('orderedUnit').value = q.orderedUnit;
    document.getElementById('stock').value = q.stock;
    document.getElementById('stockUnit').value = q.stockUnit;
    document.getElementById('volume').value = q.form === 'liquid' ? q.volume : '';
    if (window.NurseDose.nav) window.NurseDose.nav.go('calculator');
    document.getElementById('calc-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var r = calc.calculateDose({
      form: currentForm(),
      ordered: num('ordered'),
      orderedUnit: document.getElementById('orderedUnit').value,
      stock: num('stock'),
      stockUnit: document.getElementById('stockUnit').value,
      volume: num('volume')
    });
    renderResult(resultEl, r);
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  Array.prototype.forEach.call(form.elements['form'], function (radio) {
    radio.addEventListener('change', updateFormType);
  });

  clearBtn.addEventListener('click', function () {
    form.reset();
    updateFormType();
    document.getElementById('ordered').focus();
  });

  window.NurseDose.ui = { el: el, renderResult: renderResult, fillCalculator: fillCalculator };

  updateFormType();
})();
